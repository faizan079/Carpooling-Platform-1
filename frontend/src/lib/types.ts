export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Location {
  address: string;
  coordinates: Coordinates;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "employee" | "admin";
  organization_id: string;
  organization_name?: string;
  wallet_balance: number;
  avatar?: string;
}

export interface Vehicle {
  id: string;
  user_id: string;
  model: string;
  registration_number: string;
  seating_capacity: number;
  color?: string;
}

export interface Ride {
  id: string;
  driver_id: string;
  driver_name?: string;
  driver_phone?: string;
  vehicle_id: string;
  vehicle_model?: string;
  pickup: Location;
  destination: Location;
  departure_time: string;
  available_seats: number;
  booked_seats: number;
  fare_per_seat: number;
  distance_km: number;
  duration_minutes: number;
  status: string;
  recurring?: boolean;
}

export interface Trip {
  id: string;
  ride_id: string;
  passenger_id: string;
  passenger_name?: string;
  driver_id: string;
  driver_name?: string;
  vehicle?: Vehicle;
  pickup: Location;
  destination: Location;
  departure_time: string;
  seats: number;
  fare_total: number;
  status: string;
  distance_km: number;
  created_at?: string;
  live_location?: Coordinates;
}

export interface ReportSummary {
  total_trips: number;
  total_distance_km: number;
  total_fuel_liters: number;
  total_cost: number;
  cost_per_km: number;
  avg_fuel_efficiency: number;
  vehicle_breakdown: Array<{
    vehicle: string;
    registration: string;
    trips: number;
    distance: number;
    cost: number;
  }>;
  monthly_trends: Array<{
    month: string;
    trips: number;
    distance: number;
    cost: number;
  }>;
}

export interface AdminStats {
  total_employees: number;
  total_vehicles: number;
  total_rides: number;
  total_trips: number;
  active_trips: number;
  participation_rate: number;
}

export interface SavedPlace {
  id: string;
  label: string;
  address: string;
  coordinates: Coordinates;
}

export interface ChatMessage {
  id: string;
  trip_id: string;
  sender_id: string;
  sender_name: string;
  message: string;
  created_at: string;
}
