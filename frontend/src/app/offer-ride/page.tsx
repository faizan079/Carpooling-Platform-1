"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PlusCircle, MapPin } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import MapView from "@/components/maps/MapView";
import type { Vehicle, Location } from "@/lib/types";

const defaultPickup: Location = { address: "Andheri West, Mumbai", coordinates: { lat: 19.1197, lng: 72.8464 } };
const defaultDest: Location = { address: "BKC, Mumbai", coordinates: { lat: 19.0667, lng: 72.8667 } };

export default function OfferRidePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [step, setStep] = useState<"form" | "confirm">("form");
  const [pickup, setPickup] = useState(defaultPickup);
  const [destination, setDestination] = useState(defaultDest);
  const [vehicleId, setVehicleId] = useState("");
  const [departureDate, setDepartureDate] = useState(new Date(Date.now() + 86400000).toISOString().split("T")[0]);
  const [departureTime, setDepartureTime] = useState("09:00");
  const [seats, setSeats] = useState(3);
  const [fare, setFare] = useState(85);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getVehicles().then((v) => {
      setVehicles(v);
      if (v.length) setVehicleId(v[0].id);
    }).catch(() => {});
  }, []);

  const publish = async () => {
    if (!vehicleId) { alert("Please register a vehicle first"); return; }
    setLoading(true);
    try {
      const departure = new Date(`${departureDate}T${departureTime}:00`);
      await api.publishRide({
        vehicle_id: vehicleId,
        pickup, destination,
        departure_time: departure.toISOString(),
        available_seats: seats,
        fare_per_seat: fare,
        distance_km: 12.5,
        duration_minutes: 35,
        recurring: false,
      });
      alert("Ride published successfully!");
      setStep("form");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to publish");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="Offer a Ride" subtitle="Share your commute and earn" />

      {vehicles.length === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-300 text-sm">
          You need to register a vehicle first. Go to <a href="/vehicles" className="underline">My Vehicle</a>.
        </motion.div>
      )}

      {step === "form" ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card hover={false}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Select Vehicle</label>
                <select
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white"
                >
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id} className="bg-slate-900">{v.model} - {v.registration_number}</option>
                  ))}
                </select>
              </div>
              <Input label="Pickup" value={pickup.address} onChange={(e) => setPickup({ ...pickup, address: e.target.value })} />
              <Input label="Destination" value={destination.address} onChange={(e) => setDestination({ ...destination, address: e.target.value })} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Date" type="date" value={departureDate} onChange={(e) => setDepartureDate(e.target.value)} />
                <Input label="Time" type="time" value={departureTime} onChange={(e) => setDepartureTime(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Available Seats" type="number" min={1} max={6} value={seats} onChange={(e) => setSeats(Number(e.target.value))} />
                <Input label="Fare/Seat (₹)" type="number" min={0} value={fare} onChange={(e) => setFare(Number(e.target.value))} />
              </div>
              <Button onClick={() => setStep("confirm")} className="w-full" disabled={!vehicleId}>
                <PlusCircle className="h-4 w-4" /> Continue
              </Button>
            </div>
          </Card>
          <Card hover={false} className="p-0 overflow-hidden">
            <MapView pickup={pickup} destination={destination} height="100%" className="min-h-[400px]" />
          </Card>
        </div>
      ) : (
        <Card hover={false}>
          <h3 className="text-lg font-semibold text-white mb-4">Confirm & Publish</h3>
          <MapView pickup={pickup} destination={destination} height="300px" className="mb-6" />
          <div className="grid gap-3 sm:grid-cols-2 mb-6">
            <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
              <MapPin className="h-5 w-5 text-emerald-400" />
              <div><p className="text-xs text-slate-400">Route</p><p className="text-sm text-white">{pickup.address} → {destination.address}</p></div>
            </div>
            <div className="rounded-xl bg-white/5 p-3">
              <p className="text-xs text-slate-400">Fare</p>
              <p className="text-sm text-emerald-400 font-semibold">₹{fare}/seat × {seats} seats</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep("form")}>Back</Button>
            <Button onClick={publish} loading={loading} className="flex-1">Publish Ride</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
