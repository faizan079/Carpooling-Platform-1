import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth import get_current_user
from app.database import get_db
from app.schemas import PaymentCreate, PaymentResponse, WalletRecharge
from app.models import User, Trip, WalletTransaction, Payment, PaymentMethod, PaymentStatus, TripStatus

router = APIRouter(prefix="/wallet", tags=["Wallet & Payments"])


@router.get("/balance")
async def get_balance(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(WalletTransaction).where(WalletTransaction.user_id == current_user.id).order_by(WalletTransaction.created_at.desc()).limit(20)
    )
    transactions = result.scalars().all()
    return {
        "balance": current_user.wallet_balance,
        "transactions": [
            {
                "id": t.id,
                "amount": t.amount,
                "type": t.type,
                "description": t.description,
                "created_at": t.created_at,
            }
            for t in transactions
        ],
    }


@router.post("/recharge")
async def recharge_wallet(payload: WalletRecharge, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    txn = WalletTransaction(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        amount=payload.amount,
        type="recharge",
        description="Wallet recharge (demo)",
        created_at=datetime.now(timezone.utc),
    )
    db.add(txn)
    current_user.wallet_balance += payload.amount
    await db.commit()
    await db.refresh(current_user)
    return {"balance": current_user.wallet_balance, "transaction": {"id": txn.id, "amount": txn.amount, "type": txn.type}}


@router.post("/pay", response_model=PaymentResponse)
async def process_payment(payload: PaymentCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == payload.trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    if trip.passenger_id != current_user.id:
        raise HTTPException(status_code=403, detail="Only passenger can pay")
    if trip.status not in [TripStatus.trip_completed, TripStatus.payment_pending]:
        raise HTTPException(status_code=400, detail="Trip not ready for payment")

    if payload.method == PaymentMethod.wallet:
        if current_user.wallet_balance < payload.amount:
            raise HTTPException(status_code=400, detail="Insufficient wallet balance")
        current_user.wallet_balance -= payload.amount
        
        result = await db.execute(select(User).where(User.id == trip.driver_id))
        driver = result.scalar_one_or_none()
        if driver:
            driver.wallet_balance += payload.amount * 0.9
        
        txn = WalletTransaction(
            id=str(uuid.uuid4()),
            user_id=current_user.id,
            amount=payload.amount,
            type="payment",
            description=f"Payment for trip {trip.id}",
            created_at=datetime.now(timezone.utc),
        )
        db.add(txn)

    payment = Payment(
        id=str(uuid.uuid4()),
        trip_id=payload.trip_id,
        method=payload.method,
        amount=payload.amount,
        status=PaymentStatus.completed,
        created_at=datetime.now(timezone.utc),
    )
    db.add(payment)
    trip.status = TripStatus.payment_completed
    await db.commit()
    await db.refresh(payment)
    
    return PaymentResponse(
        id=payment.id,
        trip_id=payment.trip_id,
        method=payment.method.value,
        amount=payment.amount,
        status=payment.status.value,
        created_at=payment.created_at,
    )
