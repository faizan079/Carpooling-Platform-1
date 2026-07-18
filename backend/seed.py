"""Seed demo data for Carpool Platform. Run: python seed.py"""
import asyncio
import uuid
from datetime import datetime, timedelta, timezone
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy import select, delete
from app.auth import hash_password
from app.models import Base, Organization, User, Vehicle, Ride, SavedPlace, RideStatus, UserRole

DATABASE_URL = "sqlite+aiosqlite:///./carpool_platform.db"


async def seed():
    engine = create_async_engine(DATABASE_URL, echo=False)
    async_session_maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)

    async with async_session_maker() as session:
        # Clear existing data
        await session.execute(delete(SavedPlace))
        await session.execute(delete(Ride))
        await session.execute(delete(Vehicle))
        await session.execute(delete(User))
        await session.execute(delete(Organization))
        await session.commit()

        # Create organization
        org_id = str(uuid.uuid4())
        org = Organization(
            id=org_id,
            name="TechCorp Solutions",
            code="TECHCORP",
            fuel_cost_per_liter=102.5,
            travel_cost_per_km=8.5,
            employee_count=0,
            created_at=datetime.now(timezone.utc),
        )
        session.add(org)
        await session.commit()
        await session.refresh(org)

        # Create admin
        admin_id = str(uuid.uuid4())
        admin = User(
            id=admin_id,
            name="Admin User",
            email="admin@techcorp.com",
            hashed_password=hash_password("admin123"),
            phone="9876543210",
            role=UserRole.admin,
            organization_id=org_id,
            wallet_balance=1000.0,
            created_at=datetime.now(timezone.utc),
        )

        # Create driver
        driver_id = str(uuid.uuid4())
        driver = User(
            id=driver_id,
            name="Rahul Sharma",
            email="rahul@techcorp.com",
            hashed_password=hash_password("demo123"),
            phone="9876543211",
            role=UserRole.employee,
            organization_id=org_id,
            wallet_balance=750.0,
            created_at=datetime.now(timezone.utc),
        )

        # Create passenger
        passenger_id = str(uuid.uuid4())
        passenger = User(
            id=passenger_id,
            name="Priya Patel",
            email="priya@techcorp.com",
            hashed_password=hash_password("demo123"),
            phone="9876543212",
            role=UserRole.employee,
            organization_id=org_id,
            wallet_balance=500.0,
            created_at=datetime.now(timezone.utc),
        )

        session.add_all([admin, driver, passenger])
        await session.commit()

        # Create vehicle
        vehicle_id = str(uuid.uuid4())
        vehicle = Vehicle(
            id=vehicle_id,
            user_id=driver_id,
            model="Hyundai Creta",
            registration_number="MH12AB1234",
            seating_capacity=5,
            color="White",
            created_at=datetime.now(timezone.utc),
        )
        session.add(vehicle)
        await session.commit()

        # Create ride
        tomorrow = datetime.now(timezone.utc) + timedelta(days=1)
        ride = Ride(
            id=str(uuid.uuid4()),
            driver_id=driver_id,
            vehicle_id=vehicle_id,
            pickup_address="Andheri West, Mumbai",
            pickup_lat=19.1197,
            pickup_lng=72.8464,
            destination_address="BKC, Mumbai",
            destination_lat=19.0667,
            destination_lng=72.8667,
            departure_time=tomorrow.replace(hour=9, minute=0, second=0, microsecond=0),
            available_seats=3,
            booked_seats=0,
            fare_per_seat=85.0,
            distance_km=12.5,
            duration_minutes=35,
            status=RideStatus.active,
            recurring=True,
            created_at=datetime.now(timezone.utc),
        )
        session.add(ride)
        await session.commit()

        # Create saved places
        for user_id, places in [
            (driver_id, [
                ("Home", "Andheri West, Mumbai", 19.1197, 72.8464),
                ("Office", "BKC, Mumbai", 19.0667, 72.8667),
            ]),
            (passenger_id, [
                ("Home", "Goregaon East, Mumbai", 19.1555, 72.8530),
                ("Office", "BKC, Mumbai", 19.0667, 72.8667),
            ]),
        ]:
            for label, address, lat, lng in places:
                place = SavedPlace(
                    id=str(uuid.uuid4()),
                    user_id=user_id,
                    label=label,
                    address=address,
                    lat=lat,
                    lng=lng,
                    created_at=datetime.now(timezone.utc),
                )
                session.add(place)
        await session.commit()

    await engine.dispose()

    print("Seed completed!")
    print("Organization Code: TECHCORP")
    print("Admin: admin@techcorp.com / admin123")
    print("Driver: rahul@techcorp.com / demo123")
    print("Passenger: priya@techcorp.com / demo123")


if __name__ == "__main__":
    asyncio.run(seed())
