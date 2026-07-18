"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Route, Play, CheckCircle, CreditCard } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Card, PageHeader, StatusBadge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Trip } from "@/lib/types";

export default function MyTripsPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.getMyTrips().then(setTrips).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (tripId: string, status: string) => {
    try {
      await api.updateTripStatus(tripId, status);
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Update failed");
    }
  };

  const isDriver = (trip: Trip) => trip.driver_id === user?.id;

  return (
    <div>
      <PageHeader title="My Trips" subtitle="Manage your booked and offered rides" />

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-500" />
        </div>
      ) : trips.length === 0 ? (
        <Card hover={false}>
          <div className="py-12 text-center">
            <Route className="mx-auto h-12 w-12 text-slate-600 mb-4" />
            <p className="text-slate-400">No trips yet. Find or offer a ride!</p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4">
          {trips.map((trip, i) => (
            <motion.div key={trip.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card delay={0}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <StatusBadge status={trip.status} />
                      <span className="text-sm font-bold text-white">{formatCurrency(trip.fare_total)}</span>
                    </div>
                    <p className="text-white font-medium">{trip.pickup.address}</p>
                    <p className="text-sm text-slate-400">→ {trip.destination.address}</p>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span>{formatDate(trip.departure_time)}</span>
                      <span>{isDriver(trip) ? `Passenger: ${trip.passenger_name}` : `Driver: ${trip.driver_name}`}</span>
                      {trip.vehicle && <span>{trip.vehicle.model}</span>}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {["trip_started", "trip_in_progress"].includes(trip.status) && (
                      <Link href={`/track/${trip.id}`}>
                        <Button size="sm" variant="secondary">Track Live</Button>
                      </Link>
                    )}
                    {isDriver(trip) && trip.status === "ride_booked" && (
                      <Button size="sm" onClick={() => updateStatus(trip.id, "trip_started")}>
                        <Play className="h-3.5 w-3.5" /> Start Trip
                      </Button>
                    )}
                    {isDriver(trip) && trip.status === "trip_started" && (
                      <Button size="sm" onClick={() => updateStatus(trip.id, "trip_in_progress")}>In Progress</Button>
                    )}
                    {isDriver(trip) && trip.status === "trip_in_progress" && (
                      <Button size="sm" onClick={() => updateStatus(trip.id, "trip_completed")}>
                        <CheckCircle className="h-3.5 w-3.5" /> Complete
                      </Button>
                    )}
                    {!isDriver(trip) && trip.status === "trip_completed" && (
                      <Link href={`/wallet?pay=${trip.id}&amount=${trip.fare_total}`}>
                        <Button size="sm"><CreditCard className="h-3.5 w-3.5" /> Pay Now</Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
