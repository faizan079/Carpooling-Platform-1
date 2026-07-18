"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { Coordinates, Location } from "@/lib/types";

const MapContainer = dynamic(() => import("react-leaflet").then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((m) => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), { ssr: false });
const Polyline = dynamic(() => import("react-leaflet").then((m) => m.Polyline), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), { ssr: false });

interface MapViewProps {
  pickup?: Location | Coordinates;
  destination?: Location | Coordinates;
  liveLocation?: Coordinates;
  height?: string;
  className?: string;
  interactive?: boolean;
}

function getCoords(loc?: Location | Coordinates): [number, number] | null {
  if (!loc) return null;
  if ("coordinates" in loc) return [loc.coordinates.lat, loc.coordinates.lng];
  return [loc.lat, loc.lng];
}

export default function MapView({ pickup, destination, liveLocation, height = "300px", className, interactive = true }: MapViewProps) {
  const [icons, setIcons] = useState<{ pickup: unknown; dest: unknown; live: unknown } | null>(null);

  useEffect(() => {
    import("leaflet").then((L) => {
      const createIcon = (color: string) =>
        L.divIcon({
          className: "custom-marker",
          html: `<div style="background:${color};width:14px;height:14px;border-radius:50%;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.4)"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });
      setIcons({
        pickup: createIcon("#10b981"),
        dest: createIcon("#ef4444"),
        live: createIcon("#3b82f6"),
      });
    });
  }, []);

  const pickupCoords = getCoords(pickup);
  const destCoords = getCoords(destination);
  const liveCoords = liveLocation ? [liveLocation.lat, liveLocation.lng] as [number, number] : null;

  const center: [number, number] = liveCoords || pickupCoords || destCoords || [19.076, 72.8777];
  const route: [number, number][] = [pickupCoords, liveCoords, destCoords].filter(Boolean) as [number, number][];

  if (!icons) {
    return (
      <div className={className} style={{ height }}>
        <div className="flex h-full items-center justify-center rounded-2xl bg-slate-800/50 animate-pulse">
          <span className="text-slate-400 text-sm">Loading map...</span>
        </div>
      </div>
    );
  }

  return (
    <div className={className} style={{ height }}>
      <MapContainer center={center} zoom={12} scrollWheelZoom={interactive} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {pickupCoords && (
          <Marker position={pickupCoords} icon={icons.pickup as never}>
            <Popup>Pickup</Popup>
          </Marker>
        )}
        {destCoords && (
          <Marker position={destCoords} icon={icons.dest as never}>
            <Popup>Destination</Popup>
          </Marker>
        )}
        {liveCoords && (
          <Marker position={liveCoords} icon={icons.live as never}>
            <Popup>Live Location</Popup>
          </Marker>
        )}
        {route.length >= 2 && <Polyline positions={route} color="#10b981" weight={4} opacity={0.8} dashArray="8 8" />}
      </MapContainer>
    </div>
  );
}
