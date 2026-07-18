"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, Car, Route, Activity, Building2, TrendingUp } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth";

export default function AdminPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== "admin") return;
    
    Promise.all([api.getAdminStats(), api.getAdminEmployees()])
      .then(([s, e]) => {
        setStats(s);
        setEmployees(e);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  if (user?.role !== "admin") {
    return (
      <div>
        <PageHeader title="Admin Dashboard" subtitle="Organization management" />
        <Card hover={false}>
          <p className="text-center text-red-400 py-8">Access denied. Admin only.</p>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        <PageHeader title="Admin Dashboard" subtitle="Organization management" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} hover={false}>
              <div className="h-20 animate-pulse bg-white/10 rounded" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Employees", value: stats.total_employees, icon: Users, color: "from-emerald-500 to-teal-500" },
    { label: "Total Vehicles", value: stats.total_vehicles, icon: Car, color: "from-blue-500 to-cyan-500" },
    { label: "Total Rides", value: stats.total_rides, icon: Route, color: "from-purple-500 to-pink-500" },
    { label: "Active Trips", value: stats.active_trips, icon: Activity, color: "from-amber-500 to-orange-500" },
  ];

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle={`Managing ${user?.organization_name}`} />

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.05, y: -4 }}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${stat.color} p-6 shadow-lg`}
          >
            <stat.icon className="mb-3 h-8 w-8 text-white opacity-80" />
            <p className="text-sm font-medium text-white/80">{stat.label}</p>
            <motion.p 
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 + i * 0.1, type: "spring" }}
              className="text-3xl font-bold text-white"
            >
              {stat.value}
            </motion.p>
          </motion.div>
        ))}
      </div>

      {/* Participation Rate */}
      <Card delay={0.4} className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-emerald-400" />
              Participation Rate
            </h3>
            <p className="mt-1 text-sm text-slate-400">Percentage of employees using carpool</p>
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5, type: "spring" }}
            className="text-right"
          >
            <p className="text-4xl font-bold text-emerald-400">{stats.participation_rate}%</p>
          </motion.div>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${stats.participation_rate}%` }}
            transition={{ delay: 0.6, duration: 1 }}
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
          />
        </div>
      </Card>

      {/* Employees List */}
      <Card delay={0.6}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-400" />
            Employees
          </h3>
          <span className="text-sm text-slate-400">{employees.length} total</span>
        </div>
        <div className="space-y-3 max-h-[400px] overflow-y-auto">
          {employees.map((emp, i) => (
            <motion.div
              key={emp.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + i * 0.05 }}
              className="flex items-center justify-between rounded-xl bg-white/5 p-4 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 font-bold text-white">
                  {emp.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-white">{emp.name}</p>
                  <p className="text-xs text-slate-400">{emp.email}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-white">{emp.role}</p>
                <p className="text-xs text-emerald-400">{formatCurrency(emp.wallet_balance)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}
