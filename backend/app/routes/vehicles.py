import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, delete
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth import get_current_user
from app.database import get_db
from app.schemas import VehicleCreate, VehicleResponse
from app.models import Vehicle, User

router = APIRouter(prefix="/vehicles", tags=["Vehicles"])


@router.get("", response_model=list[VehicleResponse])
async def list_vehicles(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Vehicle).where(Vehicle.user_id == current_user.id))
    vehicles = result.scalars().all()
    return [
        VehicleResponse(
            id=v.id,
            user_id=v.user_id,
            model=v.model,
            registration_number=v.registration_number,
            seating_capacity=v.seating_capacity,
            color=v.color,
        )
        for v in vehicles
    ]


@router.post("", response_model=VehicleResponse, status_code=201)
async def create_vehicle(payload: VehicleCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Vehicle).where(Vehicle.registration_number == payload.registration_number.upper())
    )
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="Vehicle registration already exists")

    vehicle = Vehicle(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        model=payload.model,
        registration_number=payload.registration_number.upper(),
        seating_capacity=payload.seating_capacity,
        color=payload.color,
        created_at=datetime.now(timezone.utc),
    )
    db.add(vehicle)
    await db.commit()
    await db.refresh(vehicle)
    
    return VehicleResponse(
        id=vehicle.id,
        user_id=vehicle.user_id,
        model=vehicle.model,
        registration_number=vehicle.registration_number,
        seating_capacity=vehicle.seating_capacity,
        color=vehicle.color,
    )


@router.put("/{vehicle_id}", response_model=VehicleResponse)
async def update_vehicle(vehicle_id: str, payload: VehicleCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.user_id == current_user.id)
    )
    vehicle = result.scalar_one_or_none()
    if not vehicle:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    vehicle.model = payload.model
    vehicle.registration_number = payload.registration_number.upper()
    vehicle.seating_capacity = payload.seating_capacity
    vehicle.color = payload.color
    
    await db.commit()
    await db.refresh(vehicle)
    
    return VehicleResponse(
        id=vehicle.id,
        user_id=vehicle.user_id,
        model=vehicle.model,
        registration_number=vehicle.registration_number,
        seating_capacity=vehicle.seating_capacity,
        color=vehicle.color,
    )


@router.delete("/{vehicle_id}")
async def delete_vehicle(vehicle_id: str, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        delete(Vehicle).where(Vehicle.id == vehicle_id, Vehicle.user_id == current_user.id)
    )
    await db.commit()
    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    return {"message": "Vehicle deleted"}
