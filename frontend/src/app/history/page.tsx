"use client";

import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageHeader, StatusBadge } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Trip } from "@/lib/types";

export default function HistoryPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTripHistory().then(setTrips).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader title="Ride History" subtitle="All your completed trips" />

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-500" />
        </div>
      ) : trips.length === 0 ? (
        <Card hover={false}>
          <div className="py-12 text-center">
            <History className="mx-auto h-12 w-12 text-slate-600 mb-4" />
            <p className="text-slate-400">No ride history yet</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {trips.map((trip, i) => (
            <Card key={trip.id} delay={i * 0.05} hover={false}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={trip.status} />
                    <span className="text-sm font-bold text-white">{formatCurrency(trip.fare_total)}</span>
                  </div>
                  <p className="text-white">{trip.pickup.address} → {trip.destination.address}</p>
                  <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>{formatDate(trip.departure_time)}</span>
                    <span>Driver: {trip.driver_name}</span>
                    <span>Passenger: {trip.passenger_name}</span>
                    {trip.vehicle && <span>{trip.vehicle.model}</span>}
                    <span>{trip.distance_km} km</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
