import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth import get_current_user
from app.database import get_db
from app.schemas import TripBook, TripResponse, TripStatusUpdate, Location, Coordinates, VehicleResponse
from app.models import Trip, Ride, User, Vehicle, TripStatus

router = APIRouter(prefix="/trips", tags=["Trips"])


async def enrich_trip(trip: Trip, db: AsyncSession) -> TripResponse:
    result = await db.execute(select(User).where(User.id == trip.passenger_id))
    passenger = result.scalar_one_or_none()
    result = await db.execute(select(User).where(User.id == trip.driver_id))
    driver = result.scalar_one_or_none()
    result = await db.execute(select(Vehicle).where(Vehicle.id == trip.ride.vehicle_id))
    vehicle = result.scalar_one_or_none()
    
    vehicle_response = None
    if vehicle:
        vehicle_response = VehicleResponse(
            id=vehicle.id,
            user_id=vehicle.user_id,
            model=vehicle.model,
            registration_number=vehicle.registration_number,
            seating_capacity=vehicle.seating_capacity,
            color=vehicle.color,
        )
    
    return TripResponse(
        id=trip.id,
        ride_id=trip.ride_id,
        passenger_id=trip.passenger_id,
        passenger_name=passenger.name if passenger else None,
        driver_id=trip.driver_id,
        driver_name=driver.name if driver else None,
        vehicle=vehicle_response,
        pickup=Location(
            address=trip.pickup_address,
            coordinates=Coordinates(lat=trip.pickup_lat, lng=trip.pickup_lng)
        ),
        destination=Location(
            address=trip.destination_address,
            coordinates=Coordinates(lat=trip.destination_lat, lng=trip.destination_lng)
        ),
        departure_time=trip.departure_time,
        seats=trip.seats,
        fare_total=trip.fare_total,
        status=trip.status.value,
        distance_km=trip.distance_km,
        created_at=trip.created_at,
    )


@router.post("/book", response_model=TripResponse, status_code=201)
async def book_trip(payload: TripBook, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Ride).where(Ride.id == payload.ride_id, Ride.status == RideStatus.active)
    )
    ride = result.scalar_one_or_none()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not available")
    if ride.driver_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot book your own ride")
    if ride.available_seats - ride.booked_seats < payload.seats:
        raise HTTPException(status_code=400, detail="Not enough seats available")

    result = await db.execute(
        select(Trip).where(
            and_(
                Trip.ride_id == payload.ride_id,
                Trip.passenger_id == current_user.id,
                Trip.status.not_in([TripStatus.cancelled, TripStatus.payment_completed]),
            )
        )
    )
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="You already booked this ride")

    fare_total = ride.fare_per_seat * payload.seats
    trip = Trip(
        id=str(uuid.uuid4()),
        ride_id=payload.ride_id,
        passenger_id=current_user.id,
        driver_id=ride.driver_id,
        pickup_address=ride.pickup_address,
        pickup_lat=ride.pickup_lat,
        pickup_lng=ride.pickup_lng,
        destination_address=ride.destination_address,
        destination_lat=ride.destination_lat,
        destination_lng=ride.destination_lng,
        departure_time=ride.departure_time,
        seats=payload.seats,
        fare_total=fare_total,
        distance_km=ride.distance_km,
        status=TripStatus.ride_booked,
        created_at=datetime.now(timezone.utc),
    )
    db.add(trip)
    ride.booked_seats += payload.seats
    await db.commit()
    await db.refresh(trip)
    return await enrich_trip(trip, db)


@router.get("/my", response_model=list[TripResponse])
async def my_trips(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Trip)
        .where(
            or_(
                Trip.passenger_id == current_user.id,
                Trip.driver_id == current_user.id,
            )
        )
        .order_by(Trip.departure_time.desc())
        .limit(100)
    )
    trips = result.scalars().all()
    return [await enrich_trip(t, db) for t in trips]


@router.get("/active", response_model=list[TripResponse])
async def active_trips(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    active_statuses = [TripStatus.ride_booked, TripStatus.trip_started, TripStatus.trip_in_progress, TripStatus.payment_pending]
    result = await db.execute(
        select(Trip)
        .where(
            and_(
                or_(
                    Trip.passenger_id == current_user.id,
                    Trip.driver_id == current_user.id,
                ),
                Trip.status.in_(active_statuses),
            )
        )
        .limit(50)
    )
    trips = result.scalars().all()
    return [await enrich_trip(t, db) for t in trips]


@router.get("/history", response_model=list[TripResponse])
async def trip_history(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    completed_statuses = [TripStatus.payment_completed, TripStatus.trip_completed]
    result = await db.execute(
        select(Trip)
        .where(
            and_(
                or_(
                    Trip.passenger_id == current_user.id,
                    Trip.driver_id == current_user.id,
                ),
                Trip.status.in_(completed_statuses),
            )
        )
        .order_by(Trip.created_at.desc())
        .limit(100)
    )
    trips = result.scalars().all()
    return [await enrich_trip(t, db) for t in trips]


@router.get("/{trip_id}", response_model=TripResponse)
async def get_trip(trip_id: str, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    if trip.passenger_id != current_user.id and trip.driver_id != current_user.id:
        if current_user.role.value != "admin":
            raise HTTPException(status_code=403, detail="Access denied")
    return await enrich_trip(trip, db)


@router.patch("/{trip_id}/status", response_model=TripResponse)
async def update_trip_status(trip_id: str, payload: TripStatusUpdate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")

    is_driver = trip.driver_id == current_user.id
    driver_only_statuses = [TripStatus.trip_started, TripStatus.trip_in_progress, TripStatus.trip_completed]
    if payload.status in driver_only_statuses and not is_driver:
        raise HTTPException(status_code=403, detail="Only driver can update trip progress")

    trip.status = payload.status
    if payload.location:
        trip.current_lat = payload.location.lat
        trip.current_lng = payload.location.lng
    
    await db.commit()
    await db.refresh(trip)
    return await enrich_trip(trip, db)


@router.post("/{trip_id}/cancel")
async def cancel_trip(trip_id: str, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Trip).where(Trip.id == trip_id))
    trip = result.scalar_one_or_none()
    if not trip:
        raise HTTPException(status_code=404, detail="Trip not found")
    if trip.passenger_id != current_user.id and trip.driver_id != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    if trip.status != TripStatus.ride_booked:
        raise HTTPException(status_code=400, detail="Trip cannot be cancelled at this stage")

    trip.status = TripStatus.cancelled
    result = await db.execute(select(Ride).where(Ride.id == trip.ride_id))
    ride = result.scalar_one_or_none()
    if ride:
        ride.booked_seats -= trip.seats
    await db.commit()
    return {"message": "Trip cancelled"}
