"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, PlusCircle, Route, Wallet, TrendingUp, MapPin } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Card, PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Trip } from "@/lib/types";

const quickActions = [
  { href: "/find-ride", label: "Find Ride", icon: Search, color: "from-emerald-500 to-teal-500" },
  { href: "/offer-ride", label: "Offer Ride", icon: PlusCircle, color: "from-blue-500 to-cyan-500" },
  { href: "/my-trips", label: "My Trips", icon: Route, color: "from-purple-500 to-pink-500" },
  { href: "/wallet", label: "Wallet", icon: Wallet, color: "from-amber-500 to-orange-500" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [stats, setStats] = useState({ active: 0, completed: 0 });

  useEffect(() => {
    Promise.all([api.getActiveTrips(), api.getTripHistory()])
      .then(([active, history]) => {
        setTrips(active.slice(0, 3));
        setStats({ active: active.length, completed: history.length });
      })
      .catch(() => {});
  }, []);

  return (
    <div>
      <PageHeader
        title={`Hello, ${user?.name?.split(" ")[0] || "there"}! 👋`}
        subtitle="Ready to share your commute today?"
      />

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Wallet Balance", value: formatCurrency(user?.wallet_balance || 0), icon: Wallet, color: "text-emerald-400" },
          { label: "Active Trips", value: stats.active.toString(), icon: Route, color: "text-blue-400" },
          { label: "Completed Rides", value: stats.completed.toString(), icon: TrendingUp, color: "text-purple-400" },
          { label: "Organization", value: user?.organization_name || "—", icon: MapPin, color: "text-amber-400" },
        ].map((stat, i) => (
          <Card key={stat.label} delay={i * 0.1} hover={false}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">{stat.label}</p>
                <p className="mt-1 text-xl font-bold text-white truncate">{stat.value}</p>
              </div>
              <stat.icon className={`h-8 w-8 ${stat.color} opacity-60`} />
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <h2 className="mb-4 text-lg font-semibold text-white">Quick Actions</h2>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map((action, i) => (
          <Link key={action.href} href={action.href}>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              whileHover={{ scale: 1.05, y: -4 }}
              whileTap={{ scale: 0.98 }}
              className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${action.color} p-6 shadow-lg`}
            >
              <action.icon className="mb-3 h-8 w-8 text-white" />
              <p className="text-lg font-bold text-white">{action.label}</p>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Active Trips */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Active Trips</h2>
        <Link href="/my-trips"><Button variant="ghost" size="sm">View All</Button></Link>
      </div>
      {trips.length === 0 ? (
        <Card hover={false}>
          <p className="text-center text-slate-400 py-4">No active trips. Find or offer a ride to get started!</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip, i) => (
            <Card key={trip.id} delay={i * 0.1}>
              <div className="flex items-start justify-between mb-3">
                <span className="text-xs text-emerald-400 font-medium uppercase">{trip.status.replace(/_/g, " ")}</span>
                <span className="text-sm font-bold text-white">{formatCurrency(trip.fare_total)}</span>
              </div>
              <p className="text-sm text-white truncate">{trip.pickup.address}</p>
              <p className="text-xs text-slate-400 truncate">→ {trip.destination.address}</p>
              <p className="mt-2 text-xs text-slate-500">{formatDate(trip.departure_time)}</p>
              <Link href={`/track/${trip.id}`} className="mt-4 block">
                <Button variant="secondary" size="sm" className="w-full">Track Trip</Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
