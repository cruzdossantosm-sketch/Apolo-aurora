/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";
import { Crosshair } from "lucide-react";
import type { TrackMapProps } from "@/components/map-types";
import { GOOGLE_MAP_ID, loadGoogleMaps, onGoogleMapsBroken, type GoogleLibs } from "@/lib/google-maps";

type Props = TrackMapProps & { onUnavailable: () => void };

function cssColor(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export function GoogleTrackMap({ pins, trail = [], followId, onUnavailable }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const libsRef = useRef<GoogleLibs | null>(null);
  const markers = useRef<Map<string, google.maps.marker.AdvancedMarkerElement>>(new Map());
  const circles = useRef<Map<string, google.maps.Circle>>(new Map());
  const lineRef = useRef<google.maps.Polyline | null>(null);
  const followRef = useRef(true);
  const seenFix = useRef(false);
  const [ready, setReady] = useState(false);
  const [following, setFollowing] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const stopWatching = onGoogleMapsBroken(onUnavailable);

    loadGoogleMaps()
      .then((libs) => {
        if (cancelled || !host.current) return;
        const map = new libs.maps.Map(host.current, {
          center: { lat: -14.23, lng: -51.92 },
          zoom: 4,
          mapId: GOOGLE_MAP_ID,
          colorScheme: libs.core.ColorScheme.DARK,
          disableDefaultUI: true,
          zoomControl: true,
          zoomControlOptions: { position: libs.core.ControlPosition.RIGHT_TOP },
          gestureHandling: "greedy",
          clickableIcons: false,
          keyboardShortcuts: false,
        });
        map.addListener("dragstart", () => {
          followRef.current = false;
          setFollowing(false);
        });
        mapRef.current = map;
        libsRef.current = libs;
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) onUnavailable();
      });

    return () => {
      cancelled = true;
      stopWatching();
      for (const marker of markers.current.values()) marker.map = null;
      for (const circle of circles.current.values()) circle.setMap(null);
      lineRef.current?.setMap(null);
      markers.current.clear();
      circles.current.clear();
      lineRef.current = null;
      mapRef.current = null;
      libsRef.current = null;
    };
    // onUnavailable é estável o suficiente: só muda o estado do componente pai.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const libs = libsRef.current;
    if (!map || !libs || !ready) return;

    const gold = cssColor("--color-gold", "#e0a23b");
    const paper = cssColor("--color-fg", "#f4f0e6");

    const seen = new Set<string>();
    let focus: { lat: number; lng: number } | null = null;

    for (const pin of pins) {
      seen.add(pin.id);
      const position = { lat: pin.lat, lng: pin.lng };
      if (followId === pin.id) focus = pin;

      let marker = markers.current.get(pin.id);
      if (!marker) {
        const wrap = document.createElement("div");
        wrap.style.width = "22px";
        wrap.style.height = "22px";
        // O marcador avançado ancora na base; deslocar 50% centraliza o ponto.
        wrap.style.transform = "translateY(50%)";
        const dot = document.createElement("span");
        dot.className = "pin";
        wrap.appendChild(dot);
        marker = new libs.marker.AdvancedMarkerElement({ map, position, content: wrap, gmpClickable: false });
        markers.current.set(pin.id, marker);
      } else {
        marker.position = position;
      }
      const content = marker.content as HTMLElement | null;
      if (content) content.className = pin.self ? "pin-wrap is-self" : "pin-wrap";

      const radius = Math.max(pin.accuracy || 0, 8);
      const color = pin.self ? paper : gold;
      let circle = circles.current.get(pin.id);
      if (!circle) {
        circle = new libs.maps.Circle({
          map,
          center: position,
          radius,
          strokeColor: color,
          strokeWeight: 1,
          fillColor: color,
          fillOpacity: 0.12,
          clickable: false,
        });
        circles.current.set(pin.id, circle);
      } else {
        circle.setCenter(position);
        circle.setRadius(radius);
        circle.setOptions({ strokeColor: color, fillColor: color });
      }
    }

    for (const [id, marker] of markers.current) {
      if (!seen.has(id)) {
        marker.map = null;
        markers.current.delete(id);
        circles.current.get(id)?.setMap(null);
        circles.current.delete(id);
      }
    }

    lineRef.current?.setMap(null);
    lineRef.current = null;
    if (trail.length > 1) {
      lineRef.current = new libs.maps.Polyline({
        map,
        path: trail.map((p) => ({ lat: p.lat, lng: p.lng })),
        strokeColor: gold,
        strokeWeight: 3,
        strokeOpacity: 0.85,
        clickable: false,
      });
    }

    if (!focus && pins[0]) focus = pins[0];
    if (focus && followRef.current) {
      const target = { lat: focus.lat, lng: focus.lng };
      if (!seenFix.current || (map.getZoom() ?? 0) < 14) {
        seenFix.current = true;
        map.setCenter(target);
        map.setZoom(16);
      } else {
        map.panTo(target);
      }
    }
  }, [pins, trail, followId, ready]);

  function recenter() {
    const map = mapRef.current;
    if (!map) return;
    followRef.current = true;
    setFollowing(true);
    const pin = pins.find((p) => p.id === followId) ?? pins[0];
    if (pin) {
      map.setCenter({ lat: pin.lat, lng: pin.lng });
      map.setZoom(Math.max(map.getZoom() ?? 0, 16));
    }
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
