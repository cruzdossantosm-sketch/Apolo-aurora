import { useEffect, useRef, useState } from "react";
import type { PeerInfo } from "@/lib/multiplayer";
import { P2PRoom } from "@/lib/multiplayer";
import {
  geoErrorText,
  parseFix,
  roomId,
  toFix,
  toWire,
  type Fix,
  type Role,
} from "@/lib/apolo";
import { deviceId, peerName, rememberFollower, watcherDeviceId } from "@/lib/device";

export type GeoStatus = "seeking" | "live" | "denied" | "error" | "unsupported";

function peerId(): string {
  const id = crypto.randomUUID();
  return id;
}

export function useApoloLink(role: Role, code: string) {
  const [selfId] = useState(peerId);
  const [peers, setPeers] = useState<PeerInfo[]>([]);
  const [registered, setRegistered] = useState(false);
  const [remotes, setRemotes] = useState<Record<string, Fix>>({});
  const [selfFix, setSelfFix] = useState<Fix | null>(null);
  const [geoStatus, setGeoStatus] = useState<GeoStatus>("seeking");
  const [geoMessage, setGeoMessage] = useState<string | null>(null);
  const [linkEpoch, setLinkEpoch] = useState(0);
  const [gpsEpoch, setGpsEpoch] = useState(0);

  const fixRef = useRef<Fix | null>(null);
  const roomRef = useRef<P2PRoom | null>(null);
  const toldRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    toldRef.current = new Set();
    setRegistered(false);
    setPeers([]);
    setRemotes({});

    const mine = deviceId();
    const p2p = new P2PRoom({
      room: roomId(code),
      selfId,
      name: peerName(role, mine),
      onConnected: () => {
        if (!cancelled) setRegistered(true);
      },
      onPeersChanged: (list) => {
        if (cancelled) return;
        setPeers(list);
        const alive = new Set(list.map((p) => p.id));
        setRemotes((prev) => {
          let changed = false;
          const next: Record<string, Fix> = {};
          for (const [id, fix] of Object.entries(prev)) {
            if (alive.has(id)) next[id] = fix;
            else changed = true;
          }
          return changed ? next : prev;
        });
        if (role === "emitter") {
          for (const peer of list) {
            const watched = watcherDeviceId(peer.name);
            if (watched) rememberFollower(watched, mine);
          }
        }
        if (role !== "emitter") return;
        for (const peer of list) {
          const open = peer.connectionState === "connected";
          if (!open) {
            toldRef.current.delete(peer.id);
            continue;
          }
          if (toldRef.current.has(peer.id)) continue;
          toldRef.current.add(peer.id);
          const push = () => {
            const fix = fixRef.current;
            if (fix) p2p.send(toWire(fix), peer.id);
          };
          push();
          window.setTimeout(push, 400);
        }
      },
      onMessage: (_from, data) => {
        if (cancelled || role !== "watcher") return;
        const fix = parseFix(data);
        if (!fix) return;
        setRemotes((prev) => ({ ...prev, [_from]: fix }));
      },
    });

    roomRef.current = p2p;
    void p2p.join();

    const timer = window.setInterval(() => {
      if (role !== "emitter") return;
      const fix = fixRef.current;
      if (fix) p2p.broadcast(toWire(fix));
    }, 4000);

    const onPageHide = () => p2p.close();
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
      window.removeEventListener("pagehide", onPageHide);
      p2p.close();
      if (roomRef.current === p2p) roomRef.current = null;
    };
  }, [code, linkEpoch, role, selfId]);

  useEffect(() => {
    if (!("geolocation" in navigator) || !window.isSecureContext) {
      if (role === "emitter") {
        setGeoStatus("unsupported");
        setGeoMessage(
          "Este navegador não liberou o GPS. Abra o Apolo em uma página segura e permita a localização.",
        );
      }
      return;
    }

    let cancelled = false;
    if (role === "emitter") {
      setGeoStatus("seeking");
      setGeoMessage(null);
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (cancelled) return;
        const fix = toFix(pos);
        setSelfFix(fix);
        if (role === "emitter") {
          fixRef.current = fix;
          setGeoStatus("live");
          setGeoMessage(null);
          roomRef.current?.broadcast(toWire(fix));
        }
      },
      (err) => {
        if (cancelled || role !== "emitter") return;
        setGeoStatus(err.code === 1 ? "denied" : "error");
        setGeoMessage(geoErrorText(err.code));
      },
      role === "emitter"
        ? { enableHighAccuracy: true, maximumAge: 1500, timeout: 20000 }
        : { enableHighAccuracy: false, maximumAge: 15000, timeout: 20000 },
    );

    return () => {
      cancelled = true;
      navigator.geolocation.clearWatch(watchId);
    };
  }, [gpsEpoch, role]);

  return {
    peers,
    registered,
    remotes,
    selfFix,
    geoStatus,
    geoMessage,
    retryLink: () => setLinkEpoch((n) => n + 1),
    retryGps: () => setGpsEpoch((n) => n + 1),
  };
}
