import { useEffect, useState } from "react";
import { geoErrorText, toFix, type Fix } from "@/lib/apolo";
import { deviceId, readFollowers, subscribeFollowers, type Follower } from "@/lib/device";

export type PanicAlert = {
  id: string;
  fromId: string;
  lat: number;
  lng: number;
  accuracy: number;
  at: number;
};

export function useFollowers(): Follower[] {
  const [list, setList] = useState<Follower[]>([]);
  useEffect(() => {
    const pull = () => setList(readFollowers());
    pull();
    return subscribeFollowers(pull);
  }, []);
  return list;
}

export function readPosition(): Promise<Fix> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator) || !window.isSecureContext) {
      reject(new GeolocationPositionErrorLike(0));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve(toFix(pos)),
      (err) => reject(err),
      { enableHighAccuracy: true, maximumAge: 4000, timeout: 20000 },
    );
  });
}

class GeolocationPositionErrorLike extends Error {
  code: number;
  constructor(code: number) {
    super("geolocation");
    this.code = code;
  }
}

export function positionFailure(error: unknown): string {
  if (typeof error === "object" && error && "code" in error && typeof error.code === "number") {
    if (error.code === 0) {
      return "Este navegador não liberou o GPS. Abra o Apolo em uma página segura e permita a localização.";
    }
    return geoErrorText(error.code);
  }
  return "Não foi possível enviar a posição. Deixe o Apolo aberto e tente de novo.";
}

export async function sendPanic(fromId: string, targets: string[], fix: Fix): Promise<number> {
  const res = await fetch("/api/panic", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      op: "send",
      fromId,
      targets,
      lat: fix.lat,
      lng: fix.lng,
      accuracy: fix.accuracy,
    }),
  });
  if (!res.ok) throw new Error("send failed");
  const body = (await res.json()) as { sent?: number };
  return body.sent ?? targets.length;
}

async function pullPanic(id: string): Promise<PanicAlert[]> {
  const res = await fetch("/api/panic", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ op: "pull", deviceId: id }),
  });
  if (!res.ok) return [];
  const body = (await res.json()) as { alerts?: PanicAlert[] };
  return Array.isArray(body.alerts) ? body.alerts : [];
}

export async function ackPanic(id: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  await fetch("/api/panic", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ op: "ack", deviceId: id, ids }),
  }).catch(() => {});
}

export function usePanicInbox(enabled: boolean) {
  const [alerts, setAlerts] = useState<PanicAlert[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let stop = false;
    const mine = deviceId();

    const merge = (incoming: PanicAlert[]) => {
      if (stop || incoming.length === 0) return;
      setAlerts((prev) => {
        const seen = new Set(prev.map((row) => row.id));
        const next = [...prev];
        for (const row of incoming) {
          if (!seen.has(row.id)) next.push(row);
        }
        next.sort((a, b) => b.at - a.at);
        return next;
      });
      if (typeof Notification !== "undefined" && Notification.permission === "granted" && document.hidden) {
        const newest = incoming[0];
        if (newest) {
          new Notification("Apolo · pedido de ajuda", {
            body: "Um aparelho que você acompanhou enviou a posição.",
            tag: newest.id,
          });
        }
      }
    };

    const tick = () => {
      void pullPanic(mine).then(merge).catch(() => {});
    };
    tick();
    const timer = window.setInterval(tick, 2500);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      stop = true;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [enabled]);

  return {
    current: alerts[0] ?? null,
    extra: Math.max(0, alerts.length - 1),
    dismiss: () => {
      const ids = alerts.map((row) => row.id);
      setAlerts([]);
      if (ids.length) void ackPanic(deviceId(), ids);
    },
  };
}
