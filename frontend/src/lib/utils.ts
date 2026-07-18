import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

export const TRIP_STATUS_LABELS: Record<string, string> = {
  ride_booked: "Ride Booked",
  trip_started: "Trip Started",
  trip_in_progress: "In Progress",
  trip_completed: "Completed",
  payment_pending: "Payment Pending",
  payment_completed: "Paid",
  cancelled: "Cancelled",
};

export const TRIP_STATUS_COLORS: Record<string, string> = {
  ride_booked: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  trip_started: "bg-amber-500/20 text-amber-300 border-amber-500/30",
  trip_in_progress: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  trip_completed: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  payment_pending: "bg-orange-500/20 text-orange-300 border-orange-500/30",
  payment_completed: "bg-green-500/20 text-green-300 border-green-500/30",
  cancelled: "bg-red-500/20 text-red-300 border-red-500/30",
};
