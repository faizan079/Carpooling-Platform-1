import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth import get_current_user
from app.database import get_db
from app.schemas import RideCreate, RideResponse, RideSearch, Location, Coordinates
from app.models import Ride, Vehicle, User, RideStatus

router = APIRouter(prefix="/rides", tags=["Rides"])


async def enrich_ride(ride: Ride, db: AsyncSession) -> RideResponse:
    result = await db.execute(select(User).where(User.id == ride.driver_id))
    driver = result.scalar_one_or_none()
    result = await db.execute(select(Vehicle).where(Vehicle.id == ride.vehicle_id))
    vehicle = result.scalar_one_or_none()
    
    return RideResponse(
        id=ride.id,
        driver_id=ride.driver_id,
        driver_name=driver.name if driver else None,
        driver_phone=driver.phone if driver else None,
        vehicle_id=ride.vehicle_id,
        vehicle_model=vehicle.model if vehicle else None,
        pickup=Location(
            address=ride.pickup_address,
            coordinates=Coordinates(lat=ride.pickup_lat, lng=ride.pickup_lng)
        ),
        destination=Location(
            address=ride.destination_address,
            coordinates=Coordinates(lat=ride.destination_lat, lng=ride.destination_lng)
        ),
        departure_time=ride.departure_time,
        available_seats=ride.available_seats,
        booked_seats=ride.booked_seats,
        fare_per_seat=ride.fare_per_seat,
        distance_km=ride.distance_km,
        duration_minutes=ride.duration_minutes,
        status=ride.status.value,
        recurring=ride.recurring,
    )


@router.post("/search", response_model=list[RideResponse])
async def search_rides(payload: RideSearch, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Ride)
        .where(
            and_(
                Ride.status == RideStatus.active,
                Ride.available_seats >= payload.seats_needed,
                Ride.driver_id != current_user.id,
                Ride.departure_time >= datetime.now(timezone.utc),
            )
        )
        .order_by(Ride.departure_time)
        .limit(50)
    )
    rides = result.scalars().all()
    return [await enrich_ride(r, db) for r in rides]


@router.post("", response_model=RideResponse, status_code=201)
async def publish_ride(payload: RideCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Vehicle).where(Vehicle.id == payload.vehicle_id, Vehicle.user_id == current_user.id)
    )
    vehicle = result.scalar_one_or_none()
    if not vehicle:
        raise HTTPException(status_code=400, detail="Register a vehicle before publishing rides")

    if payload.available_seats >= vehicle.seating_capacity:
        raise HTTPException(status_code=400, detail="Available seats must be less than vehicle capacity")

    ride = Ride(
        id=str(uuid.uuid4()),
        driver_id=current_user.id,
        vehicle_id=payload.vehicle_id,
        pickup_address=payload.pickup.address,
        pickup_lat=payload.pickup.coordinates.lat,
        pickup_lng=payload.pickup.coordinates.lng,
        destination_address=payload.destination.address,
        destination_lat=payload.destination.coordinates.lat,
        destination_lng=payload.destination.coordinates.lng,
        departure_time=payload.departure_time,
        available_seats=payload.available_seats,
        booked_seats=0,
        fare_per_seat=payload.fare_per_seat,
        distance_km=payload.distance_km,
        duration_minutes=payload.duration_minutes,
        status=RideStatus.active,
        recurring=payload.recurring,
        created_at=datetime.now(timezone.utc),
    )
    db.add(ride)
    await db.commit()
    await db.refresh(ride)
    return await enrich_ride(ride, db)


@router.get("/my", response_model=list[RideResponse])
async def my_rides(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Ride).where(Ride.driver_id == current_user.id).order_by(Ride.departure_time.desc()).limit(50)
    )
    rides = result.scalars().all()
    return [await enrich_ride(r, db) for r in rides]


@router.get("/{ride_id}", response_model=RideResponse)
async def get_ride(ride_id: str, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Ride).where(Ride.id == ride_id))
    ride = result.scalar_one_or_none()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
    return await enrich_ride(ride, db)


@router.delete("/{ride_id}")
async def cancel_ride(ride_id: str, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Ride).where(Ride.id == ride_id, Ride.driver_id == current_user.id)
    )
    ride = result.scalar_one_or_none()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
    if ride.booked_seats > 0:
        raise HTTPException(status_code=400, detail="Cannot cancel ride with active bookings")
    ride.status = RideStatus.cancelled
    await db.commit()
    return {"message": "Ride cancelled"}
