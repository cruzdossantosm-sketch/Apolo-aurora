import { useState } from "react";
import { GoogleTrackMap } from "@/components/google-track-map";
import { LeafletTrackMap } from "@/components/leaflet-track-map";
import type { TrackMapProps } from "@/components/map-types";
import { googleMapsEnabled } from "@/lib/google-maps";

export type { MapPin } from "@/components/map-types";

/**
 * Usa o Google Maps quando VITE_GOOGLE_MAPS_API_KEY está definida. Sem chave,
 * ou se o Google recusar a chave ou falhar ao carregar, cai no mapa de reserva
 * (OpenStreetMap) para o app nunca ficar sem mapa.
 */
export function TrackMap(props: TrackMapProps) {
  const [useGoogle, setUseGoogle] = useState(googleMapsEnabled);
  if (useGoogle) return <GoogleTrackMap {...props} onUnavailable={() => setUseGoogle(false)} />;
  return <LeafletTrackMap {...props} />;
}
