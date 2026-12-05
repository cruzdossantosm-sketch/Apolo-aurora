const DEVICE_KEY = "apolo.device";
const FOLLOW_KEY = "apolo.followers";

export const DEVICE_RE = /^[a-zA-Z0-9-]{8,64}$/;
const MAX_FOLLOWERS = 3;

export type Follower = { id: string; at: number };

const listeners = new Set<() => void>();

export function deviceId(): string {
  const existing = localStorage.getItem(DEVICE_KEY);
  if (existing && DEVICE_RE.test(existing)) return existing;
  const id = crypto.randomUUID();
  localStorage.setItem(DEVICE_KEY, id);
  return id;
}

export function peerName(role: "emitter" | "watcher", id: string): string {
  return `${role === "watcher" ? "w" : "e"}:${id}`;
}

export function watcherDeviceId(name: string): string | null {
  if (!name.startsWith("w:")) return null;
  const id = name.slice(2);
  return DEVICE_RE.test(id) ? id : null;
}

function isFollower(value: unknown): value is Follower {
  if (!value || typeof value !== "object") return false;
  const row = value as { id?: unknown; at?: unknown };
  return typeof row.id === "string" && DEVICE_RE.test(row.id) && typeof row.at === "number";
}

export function readFollowers(): Follower[] {
  try {
    const raw = JSON.parse(localStorage.getItem(FOLLOW_KEY) ?? "[]") as unknown;
    if (!Array.isArray(raw)) return [];
    return raw.filter(isFollower).slice(0, MAX_FOLLOWERS);
  } catch {
    return [];
  }
}

export function rememberFollower(id: string, selfId: string): void {
  if (id === selfId || !DEVICE_RE.test(id)) return;
  const prev = readFollowers();
  if (prev[0]?.id === id) return;
  const next = [{ id, at: Date.now() }, ...prev.filter((row) => row.id !== id)].slice(0, MAX_FOLLOWERS);
  localStorage.setItem(FOLLOW_KEY, JSON.stringify(next));
  for (const fn of listeners) fn();
}

export function subscribeFollowers(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
