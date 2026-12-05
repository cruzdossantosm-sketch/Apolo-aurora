export const CODE_LENGTH = 6;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export type Role = "emitter" | "watcher";

export type Fix = {
  lat: number;
  lng: number;
  accuracy: number;
  heading: number | null;
  speed: number | null;
  at: number;
};

export type Screen =
  | { kind: "home" }
  | { kind: "join" }
  | { kind: "emit"; code: string }
  | { kind: "follow"; code: string };

const SESSION_KEY = "apolo.session";

export function makeCode(): string {
  const bytes = new Uint8Array(CODE_LENGTH);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

export function normalizeCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .split("")
    .filter((ch) => ALPHABET.includes(ch))
    .join("")
    .slice(0, CODE_LENGTH);
}

export function formatCode(code: string): string {
  if (code.length <= 3) return code;
  return `${code.slice(0, 3)}·${code.slice(3)}`;
}

/** OpenStreetMap — no key. Opens the pin on the public map. */
export function osmUrl(lat: number, lng: number): string {
  const la = lat.toFixed(6);
  const ln = lng.toFixed(6);
  return `https://www.openstreetmap.org/?mlat=${la}&mlon=${ln}#map=16/${la}/${ln}`;
}

export function roomId(code: string): string {
  return `apolo-${code}`;
}

export function toFix(pos: GeolocationPosition): Fix {
  const { latitude, longitude, accuracy, heading, speed } = pos.coords;
  return {
    lat: latitude,
    lng: longitude,
    accuracy: Number.isFinite(accuracy) ? accuracy : 0,
    heading: typeof heading === "number" && Number.isFinite(heading) ? heading : null,
    speed: typeof speed === "number" && Number.isFinite(speed) ? speed : null,
    at: pos.timestamp || Date.now(),
  };
}

export function toWire(fix: Fix) {
  return { k: "loc" as const, ...fix };
}

export function parseFix(data: unknown): Fix | null {
  if (!data || typeof data !== "object") return null;
  const o = data as Record<string, unknown>;
  if (o.k !== "loc") return null;
  if (typeof o.lat !== "number" || typeof o.lng !== "number") return null;
  if (!Number.isFinite(o.lat) || !Number.isFinite(o.lng)) return null;
  if (o.lat < -90 || o.lat > 90 || o.lng < -180 || o.lng > 180) return null;
  const accuracy = typeof o.accuracy === "number" && Number.isFinite(o.accuracy) ? o.accuracy : 0;
  return {
    lat: o.lat,
    lng: o.lng,
    accuracy,
    heading: typeof o.heading === "number" && Number.isFinite(o.heading) ? o.heading : null,
    speed: typeof o.speed === "number" && Number.isFinite(o.speed) ? o.speed : null,
    at: typeof o.at === "number" && Number.isFinite(o.at) ? o.at : Date.now(),
  };
}

export function distanceMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6_371_000;
  const p1 = (a.lat * Math.PI) / 180;
  const p2 = (b.lat * Math.PI) / 180;
  const dp = ((b.lat - a.lat) * Math.PI) / 180;
  const dl = ((b.lng - a.lng) * Math.PI) / 180;
  const s = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
}

export function formatAccuracy(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return "precisão indisponível";
  if (meters < 1000) return `± ${Math.round(meters)} m`;
  return `± ${(meters / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
}

export function formatCoord(n: number): string {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 5, maximumFractionDigits: 5 });
}

export function formatSpeed(mps: number | null): string | null {
  if (mps == null || !Number.isFinite(mps) || mps < 0.5) return null;
  const kmh = Math.round(mps * 3.6);
  return `${kmh} km/h`;
}

export function formatAge(at: number, now: number): string {
  const s = Math.max(0, Math.round((now - at) / 1000));
  if (s < 5) return "agora";
  if (s < 60) return `há ${s} s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `há ${m} min`;
  return `há ${Math.floor(m / 60)} h`;
}

export function geoErrorText(code: number): string {
  if (code === 1) {
    return "A localização foi bloqueada. Libere o GPS para o Apolo nas configurações do navegador e tente de novo. A página precisa continuar aberta.";
  }
  if (code === 2) {
    return "O GPS não respondeu. Confira se a localização do aparelho está ligada e tente de novo perto de uma janela.";
  }
  if (code === 3) {
    return "O GPS demorou demais para responder. Tente de novo em um lugar mais aberto.";
  }
  return "Não foi possível ler a posição deste aparelho.";
}

export function linkStatus(
  registered: boolean,
  peers: { connectionState: string }[],
): { tone: "wait" | "live" | "bad"; label: string } {
  if (!registered) return { tone: "wait", label: "Conectando o código" };
  if (peers.some((p) => p.connectionState === "connected")) {
    return { tone: "live", label: "Aparelhos ligados" };
  }
  if (peers.length > 0 && peers.every((p) => p.connectionState === "failed")) {
    return { tone: "bad", label: "Ligação direta falhou" };
  }
  if (peers.length > 0) return { tone: "wait", label: "Conectando os aparelhos" };
  return { tone: "wait", label: "Aguardando o outro aparelho" };
}

export function readSession(): Screen | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Screen;
    if (data.kind === "emit" || data.kind === "follow") {
      const code = normalizeCode(data.code);
      if (code.length === CODE_LENGTH) return { kind: data.kind, code };
    }
  } catch {
    /* ignore broken session */
  }
  return null;
}

export function writeSession(screen: Screen) {
  if (screen.kind === "emit" || screen.kind === "follow") {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(screen));
    return;
  }
  sessionStorage.removeItem(SESSION_KEY);
}
