"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { User, Car, Wallet, MapPin, HelpCircle, LogOut, ChevronRight } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Card, PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });

  const handleSave = async () => {
    try {
      await api.updateProfile(form);
      setEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const settingsItems = [
    { href: "/my-trips", icon: Route, label: "My Trips", description: "View your ride history" },
    { href: "/vehicles", icon: Car, label: "My Vehicles", description: "Manage your registered vehicles" },
    { href: "/wallet", icon: Wallet, label: "Payment Methods", description: "Manage wallet and payments" },
    { href: "/history", icon: History, label: "Ride History", description: "View past trips" },
    { href: "/reports", icon: BarChart, label: "Reports", description: "View analytics and insights" },
  ];

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your account and preferences" />

      {/* Profile Section */}
      <Card delay={0.1} className="mb-6">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <motion.div
              whileHover={{ scale: 1.05, rotate: 5 }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-2xl font-bold text-white shadow-lg shadow-emerald-500/30"
            >
              {user?.name?.charAt(0).toUpperCase()}
            </motion.div>
            <div>
              <h3 className="text-lg font-semibold text-white">{user?.name}</h3>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <p className="text-xs text-emerald-400 mt-1">{user?.role === "admin" ? "Administrator" : "Employee"}</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setEditing(!editing)}>
            {editing ? "Cancel" : "Edit Profile"}
          </Button>
        </div>

        {editing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 border-t border-white/10 pt-4"
          >
            <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <div className="flex gap-3">
              <Button variant="secondary" onClick={() => setEditing(false)}>Cancel</Button>
              <Button onClick={handleSave}>Save Changes</Button>
            </div>
          </motion.div>
        )}
      </Card>

      {/* Organization Info */}
      <Card delay={0.2} className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-blue-400" />
          Organization
        </h3>
        <div className="space-y-3">
          <div className="flex justify-between rounded-xl bg-white/5 p-3">
            <span className="text-slate-400">Organization</span>
            <span className="text-white font-medium">{user?.organization_name || "—"}</span>
          </div>
          <div className="flex justify-between rounded-xl bg-white/5 p-3">
            <span className="text-slate-400">Wallet Balance</span>
            <span className="text-emerald-400 font-semibold">{formatCurrency(user?.wallet_balance || 0)}</span>
          </div>
        </div>
      </Card>

      {/* Quick Links */}
      <Card delay={0.3} className="mb-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Access</h3>
        <div className="space-y-2">
          {settingsItems.map((item, i) => (
            <Link key={item.href} href={item.href}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.05 }}
                whileHover={{ x: 4 }}
                className="flex items-center justify-between rounded-xl bg-white/5 p-4 hover:bg-white/10 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20">
                    <item.icon className="h-5 w-5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{item.label}</p>
                    <p className="text-xs text-slate-400">{item.description}</p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-slate-500" />
              </motion.div>
            </Link>
          ))}
        </div>
      </Card>

      {/* Logout */}
      <Card delay={0.5} hover>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/20 p-4 text-red-400 hover:bg-red-500/30 transition-colors"
        >
          <LogOut className="h-5 w-5" />
          <span className="font-medium">Sign Out</span>
        </motion.button>
      </Card>
    </div>
  );
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

import { Route, History, BarChart, Building2 } from "lucide-react";
