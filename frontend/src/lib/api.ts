const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class ApiClient {
  private getToken(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("token");
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    try {
      const res = await fetch(`${API_URL}${path}`, { ...options, headers, cache: 'no-store' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || data.message || `Request failed: ${res.status}`);
      }
      return await res.json() as T;
    } catch (error) {
      console.error(`API Error [${path}]:`, error);
      throw error;
    }
  }

  login(email: string, password: string) {
    return this.request<{ access_token: string; user: import("./types").User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  register(payload: Record<string, string>) {
    return this.request<{ access_token: string; user: import("./types").User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  getMe() {
    return this.request<import("./types").User>("/api/auth/me");
  }

  updateProfile(payload: Record<string, string>) {
    return this.request<import("./types").User>("/api/auth/profile", {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  }

  getVehicles() {
    return this.request<import("./types").Vehicle[]>("/api/vehicles");
  }

  createVehicle(payload: Record<string, string | number>) {
    return this.request<import("./types").Vehicle>("/api/vehicles", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  deleteVehicle(id: string) {
    return this.request<{ message: string }>(`/api/vehicles/${id}`, { method: "DELETE" });
  }

  searchRides(payload: Record<string, unknown>) {
    return this.request<import("./types").Ride[]>("/api/rides/search", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  publishRide(payload: Record<string, unknown>) {
    return this.request<import("./types").Ride>("/api/rides", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  getMyRides() {
    return this.request<import("./types").Ride[]>("/api/rides/my");
  }

  bookTrip(rideId: string, seats: number) {
    return this.request<import("./types").Trip>("/api/trips/book", {
      method: "POST",
      body: JSON.stringify({ ride_id: rideId, seats }),
    });
  }

  getMyTrips() {
    return this.request<import("./types").Trip[]>("/api/trips/my");
  }

  getActiveTrips() {
    return this.request<import("./types").Trip[]>("/api/trips/active");
  }

  getTripHistory() {
    return this.request<import("./types").Trip[]>("/api/trips/history");
  }

  getTrip(id: string) {
    return this.request<import("./types").Trip>(`/api/trips/${id}`);
  }

  updateTripStatus(id: string, status: string, location?: { lat: number; lng: number }) {
    return this.request<import("./types").Trip>(`/api/trips/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, location }),
    });
  }

  cancelTrip(id: string) {
    return this.request<{ message: string }>(`/api/trips/${id}/cancel`, { method: "POST" });
  }

  getWallet() {
    return this.request<{ balance: number; transactions: Array<Record<string, unknown>> }>("/api/wallet/balance");
  }

  rechargeWallet(amount: number) {
    return this.request<{ balance: number }>("/api/wallet/recharge", {
      method: "POST",
      body: JSON.stringify({ amount }),
    });
  }

  payTrip(tripId: string, method: string, amount: number) {
    return this.request<Record<string, unknown>>("/api/wallet/pay", {
      method: "POST",
      body: JSON.stringify({ trip_id: tripId, method, amount }),
    });
  }

  getReportSummary() {
    return this.request<import("./types").ReportSummary>("/api/reports/summary");
  }

  getAdminStats() {
    return this.request<import("./types").AdminStats>("/api/admin/stats");
  }

  getAdminEmployees() {
    return this.request<import("./types").User[]>("/api/admin/employees");
  }

  getSavedPlaces() {
    return this.request<import("./types").SavedPlace[]>("/api/places");
  }

  savePlace(payload: Record<string, unknown>) {
    return this.request<import("./types").SavedPlace>("/api/places", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  getChat(tripId: string) {
    return this.request<import("./types").ChatMessage[]>(`/api/chat/${tripId}`);
  }

  sendChat(tripId: string, message: string) {
    return this.request<import("./types").ChatMessage>(`/api/chat/${tripId}`, {
      method: "POST",
      body: JSON.stringify({ message }),
    });
  }
}

export const api = new ApiClient();
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8000";
