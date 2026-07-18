import uuid
from datetime import datetime, timezone
from collections import defaultdict
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth import get_current_user
from app.database import get_db
from app.schemas import ChatMessageCreate, ChatMessageResponse
from app.models import Trip, ChatMessage, User

router = APIRouter(tags=["Real-time"])

tracking_connections: dict[str, set[WebSocket]] = defaultdict(set)
chat_connections: dict[str, set[WebSocket]] = defaultdict(set)


@router.get("/chat/{trip_id}", response_model=list[ChatMessageResponse])
async def get_chat_history(trip_id: str, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    if trip.passenger_id != current_user.id and trip.driver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    result = await db.execute(
        select(ChatMessage).where(ChatMessage.trip_id == trip_id).order_by(ChatMessage.created_at).limit(200)
    )
    messages = result.scalars().all()
    
    return [
        ChatMessageResponse(
            id=m.id,
            trip_id=m.trip_id,
            sender_id=m.sender_id,
            sender_name=m.sender_name,
            message=m.message,
            created_at=m.created_at,
        )
        for m in messages
    ]


@router.post("/chat/{trip_id}", response_model=ChatMessageResponse)
async def send_chat_message(trip_id: str, payload: ChatMessageCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    if trip.passenger_id != current_user.id and trip.driver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    message = ChatMessage(
        id=str(uuid.uuid4()),
        trip_id=trip_id,
        sender_id=current_user.id,
        sender_name=current_user.name,
        message=payload.message,
        created_at=datetime.now(timezone.utc),
    )
    db.add(message)
    await db.commit()
    await db.refresh(message)
    
    serialized = ChatMessageResponse(
        id=message.id,
        trip_id=message.trip_id,
        sender_id=message.sender_id,
        sender_name=message.sender_name,
        message=message.message,
        created_at=message.created_at,
    )

    dead: list[WebSocket] = []
    for ws in chat_connections.get(trip_id, set()):
        try:
            await ws.send_json({"type": "chat", "data": serialized.model_dump()})
        except Exception:
            dead.append(ws)
    for ws in dead:
        chat_connections[trip_id].discard(ws)

    return serialized


@router.websocket("/ws/tracking/{trip_id}")
async def tracking_websocket(websocket: WebSocket, trip_id: str):
    await websocket.accept()
    tracking_connections[trip_id].add(websocket)
    try:
        while True:
            data = await websocket.receive_json()
            if data.get("type") == "location":
                location = data.get("location", {})
                # For simplicity, we'll skip DB update in websocket for now
                # In production, you'd want to inject db session
                broadcast = {"type": "location", "trip_id": trip_id, "location": location}
                dead: list[WebSocket] = []
                for ws in tracking_connections[trip_id]:
                    if ws != websocket:
                        try:
                            await ws.send_json(broadcast)
                        except Exception:
                            dead.append(ws)
                for ws in dead:
                    tracking_connections[trip_id].discard(ws)
    except WebSocketDisconnect:
        tracking_connections[trip_id].discard(websocket)


@router.websocket("/ws/chat/{trip_id}")
async def chat_websocket(websocket: WebSocket, trip_id: str):
    await websocket.accept()
    chat_connections[trip_id].add(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        chat_connections[trip_id].discard(websocket)
