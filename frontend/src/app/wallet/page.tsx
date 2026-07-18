"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Wallet, Plus, CreditCard, Smartphone, Banknote } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Card, PageHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils";

function WalletContent() {
  const { refreshUser } = useAuth();
  const searchParams = useSearchParams();
  const payTripId = searchParams.get("pay");
  const payAmount = searchParams.get("amount");
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Array<Record<string, unknown>>>([]);
  const [rechargeAmount, setRechargeAmount] = useState(500);
  const [loading, setLoading] = useState(false);
  const [payMethod, setPayMethod] = useState("wallet");

  const load = () => {
    api.getWallet().then((w) => {
      setBalance(w.balance);
      setTransactions(w.transactions);
    }).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const recharge = async () => {
    setLoading(true);
    try {
      await api.rechargeWallet(rechargeAmount);
      load();
      refreshUser();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Recharge failed");
    } finally {
      setLoading(false);
    }
  };

  const pay = async () => {
    if (!payTripId || !payAmount) return;
    setLoading(true);
    try {
      await api.payTrip(payTripId, payMethod, Number(payAmount));
      alert("Payment successful!");
      load();
      refreshUser();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
    }
  };

  const methods = [
    { id: "wallet", label: "Wallet", icon: Wallet },
    { id: "upi", label: "UPI", icon: Smartphone },
    { id: "card", label: "Card", icon: CreditCard },
    { id: "cash", label: "Cash", icon: Banknote },
  ];

  return (
    <div>
      <PageHeader title="Wallet & Payments" subtitle="Manage your balance and payments" />

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} className="lg:col-span-1">
          <Card hover={false} className="bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border-emerald-500/20">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500">
                <Wallet className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-slate-400">Available Balance</p>
                <p className="text-3xl font-bold text-white">{formatCurrency(balance)}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Input type="number" value={rechargeAmount} onChange={(e) => setRechargeAmount(Number(e.target.value))} />
              <Button onClick={recharge} loading={loading} size="sm"><Plus className="h-4 w-4" /></Button>
            </div>
          </Card>
        </motion.div>

        {payTripId && (
          <Card hover={false} className="lg:col-span-2">
            <h3 className="font-semibold text-white mb-4">Complete Payment — {formatCurrency(Number(payAmount))}</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {methods.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPayMethod(m.id)}
                  className={`flex flex-col items-center gap-2 rounded-xl p-4 transition-all ${payMethod === m.id ? "bg-emerald-500/20 border border-emerald-500/50" : "bg-white/5 border border-transparent hover:bg-white/10"}`}
                >
                  <m.icon className={`h-5 w-5 ${payMethod === m.id ? "text-emerald-400" : "text-slate-400"}`} />
                  <span className="text-xs text-white">{m.label}</span>
                </button>
              ))}
            </div>
            <Button onClick={pay} loading={loading} className="w-full">Pay {formatCurrency(Number(payAmount))}</Button>
          </Card>
        )}
      </div>

      <h3 className="mt-8 mb-4 text-lg font-semibold text-white">Recent Transactions</h3>
      <div className="space-y-3">
        {transactions.length === 0 ? (
          <Card hover={false}><p className="text-center text-slate-400 py-4">No transactions yet</p></Card>
        ) : (
          transactions.map((txn, i) => (
            <Card key={i} delay={i * 0.05} hover={false}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-white">{String(txn.description || "Transaction")}</p>
                  <p className="text-xs text-slate-500">{txn.created_at ? formatDate(String(txn.created_at)) : ""}</p>
                </div>
                <span className={`font-semibold ${txn.type === "credit" ? "text-emerald-400" : "text-red-400"}`}>
                  {txn.type === "credit" ? "+" : "-"}{formatCurrency(Number(txn.amount))}
                </span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export default function WalletPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-500" /></div>}>
      <WalletContent />
    </Suspense>
  );
}
