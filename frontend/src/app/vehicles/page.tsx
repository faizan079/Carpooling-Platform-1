"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Car, Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import type { Vehicle } from "@/lib/types";

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ model: "", registration_number: "", seating_capacity: 4, color: "" });
  const [loading, setLoading] = useState(false);

  const load = () => api.getVehicles().then(setVehicles).catch(() => {});

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createVehicle(form);
      setShowForm(false);
      setForm({ model: "", registration_number: "", seating_capacity: 4, color: "" });
      load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add vehicle");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this vehicle?")) return;
    await api.deleteVehicle(id);
    load();
  };

  return (
    <div>
      <PageHeader
        title="My Vehicles"
        subtitle="Register vehicles to offer rides"
        action={<Button size="sm" onClick={() => setShowForm(!showForm)}><Plus className="h-4 w-4" /> Add Vehicle</Button>}
      />

      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-6">
          <Card hover={false}>
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
              <Input label="Model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} required />
              <Input label="Registration Number" value={form.registration_number} onChange={(e) => setForm({ ...form, registration_number: e.target.value })} required />
              <Input label="Seating Capacity" type="number" min={2} max={8} value={form.seating_capacity} onChange={(e) => setForm({ ...form, seating_capacity: Number(e.target.value) })} />
              <Input label="Color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} />
              <div className="sm:col-span-2 flex gap-3">
                <Button type="submit" loading={loading}>Save Vehicle</Button>
                <Button variant="secondary" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
              </div>
            </form>
          </Card>
        </motion.div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {vehicles.length === 0 ? (
          <Card hover={false} className="md:col-span-2 lg:col-span-3">
            <div className="py-12 text-center">
              <Car className="mx-auto h-12 w-12 text-slate-600 mb-4" />
              <p className="text-slate-400">No vehicles registered. Add one to start offering rides.</p>
            </div>
          </Card>
        ) : (
          vehicles.map((v, i) => (
            <Card key={v.id} delay={i * 0.1}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20">
                    <Car className="h-6 w-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{v.model}</p>
                    <p className="text-sm text-slate-400">{v.registration_number}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(v.id)} className="text-red-400 hover:text-red-300 p-1">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 flex gap-4 text-xs text-slate-500">
                <span>{v.seating_capacity} seats</span>
                {v.color && <span>{v.color}</span>}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
