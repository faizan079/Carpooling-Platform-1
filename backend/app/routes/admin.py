import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func, and_, or_
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth import get_current_admin, get_current_user
from app.database import get_db
from app.schemas import AdminStats, OrganizationCreate, OrganizationResponse, ReportSummary, SavedPlaceCreate, SavedPlaceResponse, Coordinates
from app.models import Organization, User, Vehicle, Ride, Trip, SavedPlace, UserRole, TripStatus

router = APIRouter(tags=["Admin & Reports"])


@router.post("/organizations", response_model=OrganizationResponse, status_code=201)
async def create_organization(payload: OrganizationCreate, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Organization).where(Organization.code == payload.code.upper()))
    existing = result.scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=400, detail="Organization code already exists")
    org = Organization(
        id=str(uuid.uuid4()),
        name=payload.name,
        code=payload.code.upper(),
        fuel_cost_per_liter=payload.fuel_cost_per_liter,
        travel_cost_per_km=payload.travel_cost_per_km,
        employee_count=0,
        created_at=datetime.now(timezone.utc),
    )
    db.add(org)
    await db.commit()
    await db.refresh(org)
    return OrganizationResponse(
        id=org.id,
        name=org.name,
        code=org.code,
        fuel_cost_per_liter=org.fuel_cost_per_liter,
        travel_cost_per_km=org.travel_cost_per_km,
        employee_count=org.employee_count,
    )


@router.get("/admin/stats", response_model=AdminStats)
async def admin_stats(current_user: User = Depends(get_current_admin), db: AsyncSession = Depends(get_db)):
    org_id = current_user.organization_id
    
    result = await db.execute(
        select(func.count()).select_from(User).where(
            and_(User.organization_id == org_id, User.role == UserRole.employee)
        )
    )
    employees = result.scalar() or 0
    
    result = await db.execute(
        select(func.count()).select_from(User).where(User.organization_id == org_id)
    )
    total_users = result.scalar() or 0
    
    result = await db.execute(select(User.id).where(User.organization_id == org_id))
    user_ids = [row[0] for row in result.all()]
    
    result = await db.execute(
        select(func.count()).select_from(Vehicle).where(Vehicle.user_id.in_(user_ids))
    )
    vehicles = result.scalar() or 0
    
    result = await db.execute(
        select(func.count()).select_from(Ride).where(Ride.driver_id.in_(user_ids))
    )
    rides = result.scalar() or 0
    
    result = await db.execute(
        select(func.count()).select_from(Trip).where(
            or_(Trip.passenger_id.in_(user_ids), Trip.driver_id.in_(user_ids))
        )
    )
    trips = result.scalar() or 0
    
    active_statuses = [TripStatus.trip_started, TripStatus.trip_in_progress]
    result = await db.execute(
        select(func.count()).select_from(Trip).where(
            and_(
                or_(Trip.passenger_id.in_(user_ids), Trip.driver_id.in_(user_ids)),
                Trip.status.in_(active_statuses)
            )
        )
    )
    active = result.scalar() or 0
    
    result = await db.execute(
        select(Trip.passenger_id, Trip.driver_id).where(
            or_(Trip.passenger_id.in_(user_ids), Trip.driver_id.in_(user_ids))
        )
    )
    participant_ids = set()
    for row in result.all():
        participant_ids.add(row[0])
        participant_ids.add(row[1])
    participated = len(participant_ids)
    rate = (participated / total_users * 100) if total_users else 0
    
    return AdminStats(
        total_employees=employees,
        total_vehicles=vehicles,
        total_rides=rides,
        total_trips=trips,
        active_trips=active,
        participation_rate=round(rate, 1),
    )


@router.get("/admin/employees")
async def list_employees(current_user: User = Depends(get_current_admin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(User).where(User.organization_id == current_user.organization_id).limit(200)
    )
    users = result.scalars().all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "role": u.role.value,
            "wallet_balance": u.wallet_balance,
            "created_at": u.created_at,
        }
        for u in users
    ]


@router.get("/reports/summary", response_model=ReportSummary)
async def report_summary(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Trip).where(
            and_(
                or_(Trip.passenger_id == current_user.id, Trip.driver_id == current_user.id),
                Trip.status == TripStatus.payment_completed
            )
        ).limit(500)
    )
    trips = result.scalars().all()
    total_distance = sum(t.distance_km for t in trips)
    total_cost = sum(t.fare_total for t in trips)
    fuel_liters = total_distance / 15 if total_distance else 0
    
    result = await db.execute(select(Organization).where(Organization.id == current_user.organization_id))
    org = result.scalar_one_or_none()
    fuel_cost = fuel_liters * (org.fuel_cost_per_liter if org else 100)

    vehicle_map = {}
    for trip in trips:
        vid = trip.ride_id
        if vid not in vehicle_map:
            vehicle_map[vid] = {"trips": 0, "distance": 0, "cost": 0}
        vehicle_map[vid]["trips"] += 1
        vehicle_map[vid]["distance"] += trip.distance_km
        vehicle_map[vid]["cost"] += trip.fare_total

    vehicle_breakdown = []
    for vid, data in vehicle_map.items():
        result = await db.execute(select(Ride).where(Ride.id == vid))
        ride = result.scalar_one_or_none()
        if ride:
            result = await db.execute(select(Vehicle).where(Vehicle.id == ride.vehicle_id))
            vehicle = result.scalar_one_or_none()
            vehicle_breakdown.append({
                "vehicle": vehicle.model if vehicle else "Unknown",
                "registration": vehicle.registration_number if vehicle else "N/A",
                **data,
            })

    monthly = {}
    for trip in trips:
        month = trip.created_at.strftime("%Y-%m")
        if month not in monthly:
            monthly[month] = {"month": month, "trips": 0, "distance": 0, "cost": 0}
        monthly[month]["trips"] += 1
        monthly[month]["distance"] += trip.distance_km
        monthly[month]["cost"] += trip.fare_total

    return ReportSummary(
        total_trips=len(trips),
        total_distance_km=round(total_distance, 1),
        total_fuel_liters=round(fuel_liters, 1),
        total_cost=round(total_cost, 2),
        cost_per_km=round(total_cost / total_distance, 2) if total_distance else 0,
        avg_fuel_efficiency=15.0,
        vehicle_breakdown=vehicle_breakdown,
        monthly_trends=list(monthly.values()),
    )


@router.get("/places", response_model=list[SavedPlaceResponse])
async def list_places(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SavedPlace).where(SavedPlace.user_id == current_user.id).limit(20)
    )
    places = result.scalars().all()
    return [
        SavedPlaceResponse(
            id=p.id,
            label=p.label,
            address=p.address,
            coordinates=Coordinates(lat=p.lat, lng=p.lng),
        )
        for p in places
    ]


@router.post("/places", response_model=SavedPlaceResponse, status_code=201)
async def save_place(payload: SavedPlaceCreate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    place = SavedPlace(
        id=str(uuid.uuid4()),
        user_id=current_user.id,
        label=payload.label,
        address=payload.address,
        lat=payload.coordinates.lat,
        lng=payload.coordinates.lng,
        created_at=datetime.now(timezone.utc),
    )
    db.add(place)
    await db.commit()
    await db.refresh(place)
    return SavedPlaceResponse(
        id=place.id,
        label=place.label,
        address=place.address,
        coordinates=Coordinates(lat=place.lat, lng=place.lng),
    )


@router.delete("/places/{place_id}")
async def delete_place(place_id: str, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SavedPlace).where(SavedPlace.id == place_id, SavedPlace.user_id == current_user.id)
    )
    place = result.scalar_one_or_none()
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")
    await db.delete(place)
    await db.commit()
    return {"message": "Place deleted"}
