"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  hover?: boolean;
}

export function Card({ children, className, delay = 0, hover = true }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={cn("glass rounded-2xl p-5 md:p-6", className)}
    >
      {children}
    </motion.div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div>
        <h1 className="text-2xl font-bold text-white md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-400">{subtitle}</p>}
      </div>
      {action}
    </motion.div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    ride_booked: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    trip_started: "bg-amber-500/20 text-amber-300 border-amber-500/30",
    trip_in_progress: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    trip_completed: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    payment_pending: "bg-orange-500/20 text-orange-300 border-orange-500/30",
    payment_completed: "bg-green-500/20 text-green-300 border-green-500/30",
    published: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    cancelled: "bg-red-500/20 text-red-300 border-red-500/30",
  };
  const labels: Record<string, string> = {
    ride_booked: "Booked",
    trip_started: "Started",
    trip_in_progress: "In Progress",
    trip_completed: "Completed",
    payment_pending: "Pay Pending",
    payment_completed: "Paid",
    published: "Active",
    cancelled: "Cancelled",
  };
  return (
    <span className={cn("inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium", colors[status] || "bg-slate-500/20 text-slate-300")}>
      {labels[status] || status}
    </span>
  );
}
