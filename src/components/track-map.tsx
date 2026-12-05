import { useEffect, useRef, useState } from "react";
import type { Circle, Map as LeafletMap, Marker, Polyline } from "leaflet";
import { Crosshair } from "lucide-react";

export type MapPin = {
  id: string;
  lat: number;
  lng: number;
  accuracy: number;
  self?: boolean;
};

type Props = {
  pins: MapPin[];
  trail?: Array<{ lat: number; lng: number }>;
  followId?: string;
};

export function TrackMap({ pins, trail = [], followId }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<typeof import("leaflet") | null>(null);
  const markers = useRef<Map<string, Marker>>(new Map());
  const circles = useRef<Map<string, Circle>>(new Map());
  const lineRef = useRef<Polyline | null>(null);
  const followRef = useRef(true);
  const seenFix = useRef(false);
  const [ready, setReady] = useState(false);
  const [following, setFollowing] = useState(true);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    let map: LeafletMap | null = null;
    let observer: ResizeObserver | null = null;

    void import("leaflet").then((L) => {
      if (cancelled || !host.current) return;
      map = L.map(host.current, {
        zoomControl: false,
        attributionControl: true,
      }).setView([-14.23, -51.92], 4);
      L.control.zoom({ position: "topright" }).addTo(map);
      L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
      L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 20,
      }).addTo(map);
      map.on("dragstart", () => {
        followRef.current = false;
        setFollowing(false);
      });
      mapRef.current = map;
      leafletRef.current = L;
      setReady(true);
      observer = new ResizeObserver(() => map?.invalidateSize());
      observer.observe(host.current);
      window.setTimeout(() => map?.invalidateSize(), 80);
    });

    return () => {
      cancelled = true;
      observer?.disconnect();
      map?.remove();
      mapRef.current = null;
      markers.current.clear();
      circles.current.clear();
      lineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L || !ready) return;

    const gold =
      getComputedStyle(document.documentElement).getPropertyValue("--color-gold").trim() ||
      "currentColor";
    const paper =
      getComputedStyle(document.documentElement).getPropertyValue("--color-fg").trim() ||
      "currentColor";

    const seen = new Set<string>();
    let focus: { lat: number; lng: number } | null = null;

    for (const pin of pins) {
      seen.add(pin.id);
      const latlng: [number, number] = [pin.lat, pin.lng];
      if (followId === pin.id) focus = pin;
      let marker = markers.current.get(pin.id);
      const icon = L.divIcon({
        className: pin.self ? "pin-wrap is-self" : "pin-wrap",
        html: "<span class='pin'></span>",
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      if (!marker) {
        marker = L.marker(latlng, { icon, keyboard: false }).addTo(map);
        markers.current.set(pin.id, marker);
      } else {
        marker.setLatLng(latlng);
        marker.setIcon(icon);
      }
      let circle = circles.current.get(pin.id);
      const radius = Math.max(pin.accuracy || 0, 8);
      if (!circle) {
        circle = L.circle(latlng, {
          radius,
          color: pin.self ? paper : gold,
          weight: 1,
          fillColor: pin.self ? paper : gold,
          fillOpacity: 0.12,
        }).addTo(map);
        circles.current.set(pin.id, circle);
      } else {
        circle.setLatLng(latlng);
        circle.setRadius(radius);
      }
    }

    for (const [id, marker] of markers.current) {
      if (!seen.has(id)) {
        marker.remove();
        markers.current.delete(id);
        circles.current.get(id)?.remove();
        circles.current.delete(id);
      }
    }

    if (lineRef.current) {
      lineRef.current.remove();
      lineRef.current = null;
    }
    if (trail.length > 1) {
      lineRef.current = L.polyline(
        trail.map((p) => [p.lat, p.lng] as [number, number]),
        { color: gold, weight: 3, opacity: 0.85 },
      ).addTo(map);
    }

    if (!focus && pins[0]) focus = pins[0];
    if (focus && followRef.current) {
      if (!seenFix.current || map.getZoom() < 14) {
        seenFix.current = true;
        map.setView([focus.lat, focus.lng], 16);
      } else {
        map.panTo([focus.lat, focus.lng]);
      }
    }
  }, [pins, trail, followId, ready]);

  function recenter() {
    const map = mapRef.current;
    if (!map) return;
    followRef.current = true;
    setFollowing(true);
    const pin = pins.find((p) => p.id === followId) ?? pins[0];
    if (pin) map.setView([pin.lat, pin.lng], Math.max(map.getZoom(), 16), { animate: true });
  }

  return (
    <div className="absolute inset-0">
      <div ref={host} className="map-host absolute inset-0" role="application" aria-label="Mapa" />
      {!following && pins.length > 0 ? (
        <button type="button" className="tap recenter" onClick={recenter}>
          <Crosshair className="size-4" aria-hidden="true" />
          Recentralizar
        </button>
      ) : null}
    </div>
  );
}
