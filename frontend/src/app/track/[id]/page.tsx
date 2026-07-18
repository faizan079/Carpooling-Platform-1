"use client";

import { useEffect, useState, useRef, use } from "react";
import { motion } from "framer-motion";
import { Navigation, MessageCircle, Send, Phone } from "lucide-react";
import { api, WS_URL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Card, PageHeader, StatusBadge } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import MapView from "@/components/maps/MapView";
import { formatDate } from "@/lib/utils";
import type { Trip, ChatMessage, Coordinates } from "@/lib/types";

export default function TrackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [liveLocation, setLiveLocation] = useState<Coordinates | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMsg, setNewMsg] = useState("");
  const [showChat, setShowChat] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    api.getTrip(id).then((t) => {
      setTrip(t);
      if (t.live_location) setLiveLocation(t.live_location);
    }).catch(() => {});
    api.getChat(id).then(setMessages).catch(() => {});
  }, [id]);

  useEffect(() => {
    const ws = new WebSocket(`${WS_URL}/api/ws/tracking/${id}`);
    wsRef.current = ws;
    ws.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === "location") setLiveLocation(data.location);
    };
    return () => ws.close();
  }, [id]);

  useEffect(() => {
    if (trip && user?.id === trip.driver_id && navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setLiveLocation(loc);
          wsRef.current?.send(JSON.stringify({ type: "location", location: loc }));
        },
        () => {},
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [trip, user]);

  const sendMessage = async () => {
    if (!newMsg.trim()) return;
    try {
      const msg = await api.sendChat(id, newMsg);
      setMessages((m) => [...m, msg]);
      setNewMsg("");
    } catch {}
  };

  if (!trip) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-500" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Live Trip Tracking"
        subtitle={`Tracking trip to ${trip.destination.address}`}
        action={<StatusBadge status={trip.status} />}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card hover={false} className="p-0 overflow-hidden">
            <MapView
              pickup={trip.pickup}
              destination={trip.destination}
              liveLocation={liveLocation || undefined}
              height="450px"
            />
          </Card>
        </div>

        <div className="space-y-4">
          <Card hover={false}>
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
              <Navigation className="h-4 w-4 text-emerald-400" /> Trip Info
            </h3>
            <div className="space-y-2 text-sm">
              <div><span className="text-slate-400">From:</span> <span className="text-white">{trip.pickup.address}</span></div>
              <div><span className="text-slate-400">To:</span> <span className="text-white">{trip.destination.address}</span></div>
              <div><span className="text-slate-400">Time:</span> <span className="text-white">{formatDate(trip.departure_time)}</span></div>
              <div><span className="text-slate-400">Driver:</span> <span className="text-white">{trip.driver_name}</span></div>
              <div><span className="text-slate-400">Passenger:</span> <span className="text-white">{trip.passenger_name}</span></div>
            </div>
            {liveLocation && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 rounded-xl bg-emerald-500/10 p-3 text-xs text-emerald-400">
                Live: {liveLocation.lat.toFixed(4)}, {liveLocation.lng.toFixed(4)}
              </motion.div>
            )}
          </Card>

          <Card hover={false}>
            <button onClick={() => setShowChat(!showChat)} className="flex w-full items-center justify-between">
              <span className="font-semibold text-white flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-blue-400" /> Chat
              </span>
              <span className="text-xs text-slate-400">{messages.length} messages</span>
            </button>
            {showChat && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} className="mt-4">
                <div className="max-h-48 overflow-y-auto space-y-2 mb-3">
                  {messages.map((m) => (
                    <div key={m.id} className={`rounded-lg p-2 text-xs ${m.sender_id === user?.id ? "bg-emerald-500/20 ml-4" : "bg-white/5 mr-4"}`}>
                      <p className="font-medium text-slate-300">{m.sender_name}</p>
                      <p className="text-white">{m.message}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    value={newMsg}
                    onChange={(e) => setNewMsg(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white"
                  />
                  <Button size="sm" onClick={sendMessage}><Send className="h-3.5 w-3.5" /></Button>
                </div>
              </motion.div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
