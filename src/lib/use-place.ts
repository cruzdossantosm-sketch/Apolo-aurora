import { useEffect, useRef, useState } from "react";
import { distanceMeters } from "@/lib/apolo";

type Address = {
  road?: string;
  suburb?: string;
  neighbourhood?: string;
  city?: string;
  town?: string;
  municipality?: string;
  village?: string;
};

function formatPlace(address: Address | undefined, name?: string): string | null {
  if (!address) return name || null;
  const area = address.suburb || address.neighbourhood;
  const city = address.city || address.town || address.municipality || address.village;
  const parts = [address.road, area, city].filter((part): part is string => Boolean(part));
  if (parts.length > 0) return parts.join(" · ");
  return name || null;
}

export function usePlace(fix: { lat: number; lng: number } | null): string | null {
  const [label, setLabel] = useState<string | null>(null);
  const cache = useRef<{ lat: number; lng: number; label: string } | null>(null);
  const lat = fix ? Number(fix.lat.toFixed(4)) : null;
  const lng = fix ? Number(fix.lng.toFixed(4)) : null;

  useEffect(() => {
    if (lat == null || lng == null) return;
    const point = { lat, lng };
    const cached = cache.current;
    if (cached && distanceMeters(cached, point) < 80) {
      setLabel(cached.label);
      return;
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => {
      const url = new URL("https://nominatim.openstreetmap.org/reverse");
      url.searchParams.set("format", "jsonv2");
      url.searchParams.set("lat", String(lat));
      url.searchParams.set("lon", String(lng));
      url.searchParams.set("zoom", "18");
      url.searchParams.set("accept-language", "pt-BR");
      void fetch(url, { signal: ctrl.signal, headers: { "Accept-Language": "pt-BR" } })
        .then((res) => (res.ok ? res.json() : null))
        .then((body: { address?: Address; name?: string } | null) => {
          const name = formatPlace(body?.address, body?.name);
          if (!name) return;
          cache.current = { lat, lng, label: name };
          setLabel(name);
        })
        .catch(() => {});
    }, 700);
    return () => {
      ctrl.abort();
      window.clearTimeout(timer);
    };
  }, [lat, lng]);

  return label;
}
