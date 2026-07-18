"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Search, PlusCircle, Route, Car, Wallet,
  History, BarChart3, Settings, Shield, LogOut, Menu, X, MessageCircle
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { cn, formatCurrency } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/find-ride", label: "Find Ride", icon: Search },
  { href: "/offer-ride", label: "Offer Ride", icon: PlusCircle },
  { href: "/my-trips", label: "My Trips", icon: Route },
  { href: "/vehicles", label: "My Vehicle", icon: Car },
  { href: "/wallet", label: "Wallet", icon: Wallet },
  { href: "/history", label: "Ride History", icon: History },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

const adminItems = [
  { href: "/admin", label: "Admin Panel", icon: Shield },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="gradient-bg flex min-h-screen items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-10 w-10 rounded-full border-2 border-emerald-500/30 border-t-emerald-500"
        />
      </div>
    );
  }

  const allItems = user?.role === "admin" ? [...navItems, ...adminItems] : navItems;

  const Sidebar = ({ mobile = false }: { mobile?: boolean }) => (
    <div className={cn("flex h-full flex-col", mobile ? "p-4" : "p-5")}>
      <Link href="/dashboard" className="mb-8 flex items-center gap-3" onClick={() => setMobileOpen(false)}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 shadow-lg shadow-emerald-500/30">
          <Car className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="font-bold text-white">Carpool</p>
          <p className="text-xs text-slate-400">Enterprise Platform</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {allItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}>
              <motion.div
                whileHover={{ x: 4 }}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-emerald-500/20 text-emerald-400" : "text-slate-400 hover:bg-white/5 hover:text-white"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {user && (
        <div className="mt-4 border-t border-white/10 pt-4">
          <div className="mb-3 rounded-xl bg-white/5 p-3">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <p className="text-xs text-slate-400 truncate">{user.organization_name}</p>
            <p className="mt-1 text-xs text-emerald-400">{formatCurrency(user.wallet_balance)}</p>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="gradient-bg min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/10 glass lg:block">
        <Sidebar />
      </aside>

      {/* Mobile Header */}
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between border-b border-white/10 glass px-4 py-3 lg:hidden">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500">
            <Car className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-white">Carpool</span>
        </Link>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-lg p-2 hover:bg-white/5">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25 }}
              className="fixed inset-y-0 left-0 z-50 w-72 border-r border-white/10 glass lg:hidden"
            >
              <Sidebar mobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-20 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}
