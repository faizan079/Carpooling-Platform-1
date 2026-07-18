from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
from enum import Enum
from app.database import Base


class UserRole(str, Enum):
    employee = "employee"
    admin = "admin"


class RideStatus(str, Enum):
    active = "active"
    completed = "completed"
    cancelled = "cancelled"


class TripStatus(str, Enum):
    ride_booked = "ride_booked"
    trip_started = "trip_started"
    trip_in_progress = "trip_in_progress"
    trip_completed = "trip_completed"
    payment_pending = "payment_pending"
    payment_completed = "payment_completed"
    cancelled = "cancelled"


class PaymentMethod(str, Enum):
    cash = "cash"
    card = "card"
    upi = "upi"
    wallet = "wallet"


class PaymentStatus(str, Enum):
    pending = "pending"
    completed = "completed"
    failed = "failed"


class Organization(Base):
    __tablename__ = "organizations"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    code = Column(String, unique=True, nullable=False, index=True)
    fuel_cost_per_liter = Column(Float, default=100.0)
    travel_cost_per_km = Column(Float, default=8.0)
    employee_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    users = relationship("User", back_populates="organization")


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    role = Column(SQLEnum(UserRole), default=UserRole.employee)
    organization_id = Column(String, ForeignKey("organizations.id"), nullable=False)
    wallet_balance = Column(Float, default=0.0)
    avatar = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    organization = relationship("Organization", back_populates="users")
    vehicles = relationship("Vehicle", back_populates="owner", cascade="all, delete-orphan")
    rides_as_driver = relationship("Ride", back_populates="driver", cascade="all, delete-orphan")
    trips_as_passenger = relationship("Trip", foreign_keys="Trip.passenger_id", back_populates="passenger", cascade="all, delete-orphan")
    trips_as_driver = relationship("Trip", foreign_keys="Trip.driver_id", back_populates="driver")
    wallet_transactions = relationship("WalletTransaction", back_populates="user", cascade="all, delete-orphan")
    saved_places = relationship("SavedPlace", back_populates="user", cascade="all, delete-orphan")
    sent_messages = relationship("ChatMessage", foreign_keys="ChatMessage.sender_id", back_populates="sender")


class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(String, primary_key=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    model = Column(String, nullable=False)
    registration_number = Column(String, nullable=False)
    seating_capacity = Column(Integer, nullable=False)
    color = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    owner = relationship("User", back_populates="vehicles")
    rides = relationship("Ride", back_populates="vehicle", cascade="all, delete-orphan")


class Ride(Base):
    __tablename__ = "rides"

    id = Column(String, primary_key=True)
    driver_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    vehicle_id = Column(String, ForeignKey("vehicles.id"), nullable=False)
    
    pickup_address = Column(String, nullable=False)
    pickup_lat = Column(Float, nullable=False)
    pickup_lng = Column(Float, nullable=False)
    
    destination_address = Column(String, nullable=False)
    destination_lat = Column(Float, nullable=False)
    destination_lng = Column(Float, nullable=False)
    
    departure_time = Column(DateTime, nullable=False, index=True)
    available_seats = Column(Integer, nullable=False)
    booked_seats = Column(Integer, default=0)
    fare_per_seat = Column(Float, nullable=False)
    distance_km = Column(Float, nullable=False)
    duration_minutes = Column(Integer, nullable=False)
    
    status = Column(SQLEnum(RideStatus), default=RideStatus.active, index=True)
    recurring = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    driver = relationship("User", back_populates="rides_as_driver")
    vehicle = relationship("Vehicle", back_populates="rides")
    trips = relationship("Trip", back_populates="ride", cascade="all, delete-orphan")


class Trip(Base):
    __tablename__ = "trips"

    id = Column(String, primary_key=True)
    ride_id = Column(String, ForeignKey("rides.id"), nullable=False, index=True)
    passenger_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    driver_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    
    pickup_address = Column(String, nullable=False)
    pickup_lat = Column(Float, nullable=False)
    pickup_lng = Column(Float, nullable=False)
    
    destination_address = Column(String, nullable=False)
    destination_lat = Column(Float, nullable=False)
    destination_lng = Column(Float, nullable=False)
    
    departure_time = Column(DateTime, nullable=False)
    seats = Column(Integer, nullable=False)
    fare_total = Column(Float, nullable=False)
    distance_km = Column(Float, nullable=False)
    
    status = Column(SQLEnum(TripStatus), default=TripStatus.ride_booked, index=True)
    
    current_lat = Column(Float, nullable=True)
    current_lng = Column(Float, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    ride = relationship("Ride", back_populates="trips")
    passenger = relationship("User", foreign_keys=[passenger_id], back_populates="trips_as_passenger")
    driver = relationship("User", foreign_keys=[driver_id], back_populates="trips_as_driver")
    payment = relationship("Payment", back_populates="trip", uselist=False, cascade="all, delete-orphan")
    messages = relationship("ChatMessage", back_populates="trip", cascade="all, delete-orphan")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(String, primary_key=True)
    trip_id = Column(String, ForeignKey("trips.id"), nullable=False, unique=True)
    method = Column(SQLEnum(PaymentMethod), nullable=False)
    amount = Column(Float, nullable=False)
    status = Column(SQLEnum(PaymentStatus), default=PaymentStatus.pending)
    created_at = Column(DateTime, default=datetime.utcnow)

    trip = relationship("Trip", back_populates="payment")


class WalletTransaction(Base):
    __tablename__ = "wallet_transactions"

    id = Column(String, primary_key=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    type = Column(String, nullable=False)  # "recharge" or "payment"
    description = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="wallet_transactions")


class SavedPlace(Base):
    __tablename__ = "saved_places"

    id = Column(String, primary_key=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False, index=True)
    label = Column(String, nullable=False)
    address = Column(String, nullable=False)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="saved_places")


class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(String, primary_key=True)
    trip_id = Column(String, ForeignKey("trips.id"), nullable=False, index=True)
    sender_id = Column(String, ForeignKey("users.id"), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    trip = relationship("Trip", back_populates="messages")
    sender = relationship("User", foreign_keys=[sender_id], back_populates="sent_messages")
