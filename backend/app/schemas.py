from pydantic import BaseModel, EmailStr, Field
from typing import Literal
from datetime import datetime


class Coordinates(BaseModel):
    lat: float
    lng: float


class Location(BaseModel):
    address: str
    coordinates: Coordinates


class OrganizationCreate(BaseModel):
    name: str
    code: str = Field(min_length=2, max_length=12)
    fuel_cost_per_liter: float = 100.0
    travel_cost_per_km: float = 8.0


class OrganizationResponse(BaseModel):
    id: str
    name: str
    code: str
    fuel_cost_per_liter: float
    travel_cost_per_km: float
    employee_count: int = 0


class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)
    phone: str = Field(min_length=10, max_length=15)
    organization_code: str
    role: Literal["employee", "admin"] = "employee"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    name: str | None = None
    phone: str | None = None
    avatar: str | None = None


class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    role: str
    organization_id: str
    organization_name: str | None = None
    wallet_balance: float = 0
    avatar: str | None = None
    created_at: datetime | None = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class VehicleCreate(BaseModel):
    model: str
    registration_number: str
    seating_capacity: int = Field(ge=2, le=8)
    color: str | None = None


class VehicleResponse(BaseModel):
    id: str
    user_id: str
    model: str
    registration_number: str
    seating_capacity: int
    color: str | None = None


class RideSearch(BaseModel):
    pickup: Location
    destination: Location
    travel_date: str
    travel_time: str
    seats_needed: int = Field(ge=1, le=4)
    recurring: bool = False


class RideCreate(BaseModel):
    vehicle_id: str
    pickup: Location
    destination: Location
    departure_time: datetime
    available_seats: int = Field(ge=1, le=7)
    fare_per_seat: float = Field(ge=0)
    distance_km: float = Field(ge=0)
    duration_minutes: int = Field(ge=0)
    recurring: bool = False


class RideResponse(BaseModel):
    id: str
    driver_id: str
    driver_name: str | None = None
    driver_phone: str | None = None
    vehicle_id: str
    vehicle_model: str | None = None
    pickup: Location
    destination: Location
    departure_time: datetime
    available_seats: int
    booked_seats: int = 0
    fare_per_seat: float
    distance_km: float
    duration_minutes: int
    status: str
    recurring: bool = False


class TripBook(BaseModel):
    ride_id: str
    seats: int = Field(ge=1, le=4)


class TripStatusUpdate(BaseModel):
    status: Literal["trip_started", "trip_in_progress", "trip_completed", "payment_pending", "payment_completed"]
    location: Coordinates | None = None


class LocationUpdate(BaseModel):
    lat: float
    lng: float


class TripResponse(BaseModel):
    id: str
    ride_id: str
    passenger_id: str
    passenger_name: str | None = None
    driver_id: str
    driver_name: str | None = None
    vehicle: VehicleResponse | None = None
    pickup: Location
    destination: Location
    departure_time: datetime
    seats: int
    fare_total: float
    status: str
    distance_km: float
    created_at: datetime | None = None


class WalletRecharge(BaseModel):
    amount: float = Field(gt=0)


class PaymentCreate(BaseModel):
    trip_id: str
    method: Literal["cash", "card", "upi", "wallet"]
    amount: float = Field(gt=0)


class PaymentResponse(BaseModel):
    id: str
    trip_id: str
    method: str
    amount: float
    status: str
    created_at: datetime


class SavedPlaceCreate(BaseModel):
    label: str
    address: str
    coordinates: Coordinates


class SavedPlaceResponse(BaseModel):
    id: str
    label: str
    address: str
    coordinates: Coordinates


class ChatMessageCreate(BaseModel):
    message: str = Field(min_length=1, max_length=500)


class ChatMessageResponse(BaseModel):
    id: str
    trip_id: str
    sender_id: str
    sender_name: str
    message: str
    created_at: datetime


class ReportSummary(BaseModel):
    total_trips: int
    total_distance_km: float
    total_fuel_liters: float
    total_cost: float
    cost_per_km: float
    avg_fuel_efficiency: float
    vehicle_breakdown: list[dict]
    monthly_trends: list[dict]


class AdminStats(BaseModel):
    total_employees: int
    total_vehicles: int
    total_rides: int
    total_trips: int
    active_trips: int
    participation_rate: float
