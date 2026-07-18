"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Car, Fuel, DollarSign, Calendar } from "lucide-react";
import { api } from "@/lib/api";
import { Card, PageHeader } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils";

const COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444"];

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getReportSummary()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Reports & Analytics" subtitle="Track your carpooling impact" />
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

  if (!data) {
    return (
      <div>
        <PageHeader title="Reports & Analytics" subtitle="Track your carpooling impact" />
        <Card hover={false}>
          <p className="text-center text-slate-400 py-8">No report data available yet. Complete some trips to see analytics!</p>
        </Card>
      </div>
    );
  }

  const stats = [
    { label: "Total Trips", value: data.total_trips, icon: Car, color: "text-emerald-400" },
    { label: "Total Distance", value: `${data.total_distance_km.toFixed(1)} km`, icon: TrendingUp, color: "text-blue-400" },
    { label: "Fuel Saved", value: `${data.total_fuel_liters.toFixed(1)} L`, icon: Fuel, color: "text-purple-400" },
    { label: "Total Cost", value: formatCurrency(data.total_cost), icon: DollarSign, color: "text-amber-400" },
  ];

  return (
    <div>
      <PageHeader title="Reports & Analytics" subtitle="Track your carpooling impact" />

      {/* Stats */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Card key={stat.label} delay={i * 0.1} hover>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-400">{stat.label}</p>
                <motion.p 
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="mt-1 text-2xl font-bold text-white"
                >
                  {stat.value}
                </motion.p>
              </div>
              <stat.icon className={`h-8 w-8 ${stat.color} opacity-60`} />
            </div>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Card delay={0.3}>
          <h3 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
            <Calendar className="h-5 w-5 text-emerald-400" />
            Monthly Trends
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.monthly_trends}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: "rgba(15, 23, 42, 0.9)", border: "1px solid rgba(148, 163, 184, 0.2)", borderRadius: "8px" }}
                itemStyle={{ color: "#f8fafc" }}
              />
              <Line type="monotone" dataKey="trips" stroke="#10b981" strokeWidth={2} dot={{ fill: "#10b981" }} />
              <Line type="monotone" dataKey="distance" stroke="#3b82f6" strokeWidth={2} dot={{ fill: "#3b82f6" }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card delay={0.4}>
          <h3 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
            <Car className="h-5 w-5 text-blue-400" />
            Vehicle Breakdown
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.vehicle_breakdown}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
              <XAxis dataKey="vehicle" stroke="#94a3b8" fontSize={12} angle={-45} textAnchor="end" height={60} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip 
                contentStyle={{ backgroundColor: "rgba(15, 23, 42, 0.9)", border: "1px solid rgba(148, 163, 184, 0.2)", borderRadius: "8px" }}
                itemStyle={{ color: "#f8fafc" }}
              />
              <Bar dataKey="trips" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Cost Analysis */}
      <Card delay={0.5}>
        <h3 className="mb-4 text-lg font-semibold text-white flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-amber-400" />
          Cost Analysis
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl bg-white/5 p-4">
            <p className="text-sm text-slate-400">Cost per KM</p>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-2 text-2xl font-bold text-emerald-400"
            >
              {formatCurrency(data.cost_per_km)}
            </motion.p>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <p className="text-sm text-slate-400">Avg Fuel Efficiency</p>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-2 text-2xl font-bold text-blue-400"
            >
              {data.avg_fuel_efficiency.toFixed(1)} km/L
            </motion.p>
          </div>
          <div className="rounded-xl bg-white/5 p-4">
            <p className="text-sm text-slate-400">Total Fuel Cost</p>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-2 text-2xl font-bold text-purple-400"
            >
              {formatCurrency(data.total_fuel_liters * 100)}
            </motion.p>
          </div>
        </div>
      </Card>
    </div>
  );
}
