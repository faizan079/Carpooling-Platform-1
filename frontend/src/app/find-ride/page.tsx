"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Calendar, Clock, Users } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageHeader, StatusBadge } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import MapView from "@/components/maps/MapView";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Ride, Location } from "@/lib/types";

const defaultPickup: Location = {
  address: "Andheri West, Mumbai",
  coordinates: { lat: 19.1197, lng: 72.8464 },
};
const defaultDest: Location = {
  address: "BKC, Mumbai",
  coordinates: { lat: 19.0667, lng: 72.8667 },
};

export default function FindRidePage() {
  const [step, setStep] = useState<"search" | "confirm" | "results">("search");
  const [pickup, setPickup] = useState(defaultPickup);
  const [destination, setDestination] = useState(defaultDest);
  const [travelDate, setTravelDate] = useState(new Date().toISOString().split("T")[0]);
  const [travelTime, setTravelTime] = useState("09:00");
  const [seats, setSeats] = useState(1);
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(false);
  const [booking, setBooking] = useState<string | null>(null);

  const handleSearch = async () => {
    setStep("confirm");
  };

  const confirmSearch = async () => {
    setLoading(true);
    try {
      const results = await api.searchRides({
        pickup, destination, travel_date: travelDate, travel_time: travelTime, seats_needed: seats,
      });
      setRides(results);
      setStep("results");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (rideId: string) => {
    setBooking(rideId);
    try {
      await api.bookTrip(rideId, seats);
      alert("Ride booked successfully! Check My Trips.");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Booking failed");
    } finally {
      setBooking(null);
    }
  };

  return (
    <div>
      <PageHeader title="Find a Ride" subtitle="Search for available rides matching your route" />

      <AnimatePresence mode="wait">
        {step === "search" && (
          <motion.div key="search" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <div className="grid gap-6 lg:grid-cols-2">
              <Card hover={false}>
                <div className="space-y-4">
                  <Input label="Pickup Location" value={pickup.address} onChange={(e) => setPickup({ ...pickup, address: e.target.value })} />
                  <Input label="Destination" value={destination.address} onChange={(e) => setDestination({ ...destination, address: e.target.value })} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Date" type="date" value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
                    <Input label="Time" type="time" value={travelTime} onChange={(e) => setTravelTime(e.target.value)} />
                  </div>
                  <Input label="Seats Needed" type="number" min={1} max={4} value={seats} onChange={(e) => setSeats(Number(e.target.value))} />
                  <Button onClick={handleSearch} className="w-full">
                    <Search className="h-4 w-4" /> Search Rides
                  </Button>
                </div>
              </Card>
              <Card hover={false} className="overflow-hidden p-0">
                <MapView pickup={pickup} destination={destination} height="100%" className="min-h-[350px]" />
              </Card>
            </div>
          </motion.div>
        )}

        {step === "confirm" && (
          <motion.div key="confirm" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <Card hover={false}>
              <h3 className="text-lg font-semibold text-white mb-4">Confirm Route</h3>
              <MapView pickup={pickup} destination={destination} height="350px" className="mb-6" />
              <div className="grid gap-3 sm:grid-cols-2 mb-6">
                <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                  <MapPin className="h-5 w-5 text-emerald-400" />
                  <div><p className="text-xs text-slate-400">From</p><p className="text-sm text-white">{pickup.address}</p></div>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                  <MapPin className="h-5 w-5 text-red-400" />
                  <div><p className="text-xs text-slate-400">To</p><p className="text-sm text-white">{destination.address}</p></div>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setStep("search")}>Back</Button>
                <Button onClick={confirmSearch} loading={loading} className="flex-1">Confirm & Search</Button>
              </div>
            </Card>
          </motion.div>
        )}

        {step === "results" && (
          <motion.div key="results" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-slate-400">{rides.length} rides found</p>
              <Button variant="ghost" size="sm" onClick={() => setStep("search")}>Modify Search</Button>
            </div>
            {rides.length === 0 ? (
              <Card hover={false}><p className="text-center text-slate-400 py-8">No rides found. Try different times or offer a ride!</p></Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {rides.map((ride, i) => (
                  <Card key={ride.id} delay={i * 0.1}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="font-semibold text-white">{ride.driver_name}</p>
                        <p className="text-xs text-slate-400">{ride.vehicle_model}</p>
                      </div>
                      <StatusBadge status="published" />
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-slate-300"><Calendar className="h-3.5 w-3.5" />{formatDate(ride.departure_time)}</div>
                      <div className="flex items-center gap-2 text-slate-300"><Users className="h-3.5 w-3.5" />{ride.available_seats - ride.booked_seats} seats left</div>
                      <div className="flex items-center gap-2 text-emerald-400 font-semibold">{formatCurrency(ride.fare_per_seat)}/seat</div>
                    </div>
                    <Button className="w-full mt-4" loading={booking === ride.id} onClick={() => handleBook(ride.id)}>
                      Book Ride
                    </Button>
                  </Card>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
