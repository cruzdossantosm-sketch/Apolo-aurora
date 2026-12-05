import { o as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as LocateFixed, c as ChevronRight, i as Radar, l as ChevronLeft, n as Sun, o as Crosshair, r as Share2, s as Copy, u as Check } from "../_libs/lucide-react.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-D1IFnw-W.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var SESSION_KEY = "apolo.session";
function makeCode() {
	const bytes = /* @__PURE__ */ new Uint8Array(6);
	crypto.getRandomValues(bytes);
	return Array.from(bytes, (b) => ALPHABET[b % 32]).join("");
}
function normalizeCode(raw) {
	return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").split("").filter((ch) => ALPHABET.includes(ch)).join("").slice(0, 6);
}
function formatCode(code) {
	if (code.length <= 3) return code;
	return `${code.slice(0, 3)}·${code.slice(3)}`;
}
function roomId(code) {
	return `apolo-${code}`;
}
function toFix(pos) {
	const { latitude, longitude, accuracy, heading, speed } = pos.coords;
	return {
		lat: latitude,
		lng: longitude,
		accuracy: Number.isFinite(accuracy) ? accuracy : 0,
		heading: typeof heading === "number" && Number.isFinite(heading) ? heading : null,
		speed: typeof speed === "number" && Number.isFinite(speed) ? speed : null,
		at: pos.timestamp || Date.now()
	};
}
function toWire(fix) {
	return {
		k: "loc",
		...fix
	};
}
function parseFix(data) {
	if (!data || typeof data !== "object") return null;
	const o = data;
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
		at: typeof o.at === "number" && Number.isFinite(o.at) ? o.at : Date.now()
	};
}
function distanceMeters(a, b) {
	const R = 6371e3;
	const p1 = a.lat * Math.PI / 180;
	const p2 = b.lat * Math.PI / 180;
	const dp = (b.lat - a.lat) * Math.PI / 180;
	const dl = (b.lng - a.lng) * Math.PI / 180;
	const s = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
	return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}
function formatDistance(meters) {
	if (meters < 1e3) return `${Math.round(meters)} m`;
	return `${(meters / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
}
function formatAccuracy(meters) {
	if (!Number.isFinite(meters) || meters <= 0) return "precisão indisponível";
	if (meters < 1e3) return `± ${Math.round(meters)} m`;
	return `± ${(meters / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
}
function formatCoord(n) {
	return n.toLocaleString("pt-BR", {
		minimumFractionDigits: 5,
		maximumFractionDigits: 5
	});
}
function formatSpeed(mps) {
	if (mps == null || !Number.isFinite(mps) || mps < .5) return null;
	return `${Math.round(mps * 3.6)} km/h`;
}
function formatAge(at, now) {
	const s = Math.max(0, Math.round((now - at) / 1e3));
	if (s < 5) return "agora";
	if (s < 60) return `há ${s} s`;
	const m = Math.floor(s / 60);
	if (m < 60) return `há ${m} min`;
	return `há ${Math.floor(m / 60)} h`;
}
function geoErrorText(code) {
	if (code === 1) return "A localização foi bloqueada. Libere o GPS para o Apolo nas configurações do navegador e tente de novo. A página precisa continuar aberta.";
	if (code === 2) return "O GPS não respondeu. Confira se a localização do aparelho está ligada e tente de novo perto de uma janela.";
	if (code === 3) return "O GPS demorou demais para responder. Tente de novo em um lugar mais aberto.";
	return "Não foi possível ler a posição deste aparelho.";
}
function linkStatus(registered, peers) {
	if (!registered) return {
		tone: "wait",
		label: "Conectando o código"
	};
	if (peers.some((p) => p.connectionState === "connected")) return {
		tone: "live",
		label: "Aparelhos ligados"
	};
	if (peers.length > 0 && peers.every((p) => p.connectionState === "failed")) return {
		tone: "bad",
		label: "Ligação direta falhou"
	};
	if (peers.length > 0) return {
		tone: "wait",
		label: "Conectando os aparelhos"
	};
	return {
		tone: "wait",
		label: "Aguardando o outro aparelho"
	};
}
function readSession() {
	try {
		const raw = sessionStorage.getItem(SESSION_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw);
		if (data.kind === "emit" || data.kind === "follow") {
			const code = normalizeCode(data.code);
			if (code.length === 6) return {
				kind: data.kind,
				code
			};
		}
	} catch {}
	return null;
}
function writeSession(screen) {
	if (screen.kind === "emit" || screen.kind === "follow") {
		sessionStorage.setItem(SESSION_KEY, JSON.stringify(screen));
		return;
	}
	sessionStorage.removeItem(SESSION_KEY);
}
var FAST_POLL_MS = 400;
var IDLE_POLL_MS = 2e3;
var PING_INTERVAL_MS = 2e3;
var STALL_MS = 1e4;
var MAX_RECOVERY_ATTEMPTS = 3;
var SIGNAL_RETRY_DELAYS_MS = [250, 750];
function defaultIceServers() {
	return [{ urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"] }];
}
var P2PRoom = class {
	opts;
	peers = /* @__PURE__ */ new Map();
	/** Per-remote-peer signal delivery chains (order-preserving). */
	signalQueues = /* @__PURE__ */ new Map();
	cursor = 0;
	pollTimer = null;
	pingTimer = null;
	closed = false;
	everPolled = false;
	lastPeersFingerprint = "";
	constructor(opts) {
		this.opts = opts;
	}
	/**
	* The first poll IS the join: it registers this peer and returns the
	* roster. A failed first poll (cold DB, offline tab) must not strand the
	* room: the loop and timers start regardless and the next poll retries.
	*/
	async join() {
		try {
			await this.pollOnce();
		} catch {}
		if (this.closed) return;
		this.schedulePoll(this.anyPairConnecting() ? FAST_POLL_MS : IDLE_POLL_MS);
		this.pingTimer = setInterval(() => {
			this.pingAll();
			this.watchdog();
		}, PING_INTERVAL_MS);
	}
	close() {
		this.closed = true;
		if (this.pollTimer) clearTimeout(this.pollTimer);
		if (this.pingTimer) clearInterval(this.pingTimer);
		for (const slot of this.peers.values()) slot.pc.close();
		this.peers.clear();
		fetch("/api/rtc", {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify({
				op: "leave",
				room: this.opts.room,
				peer: this.opts.selfId
			}),
			keepalive: true
		}).catch(() => {});
	}
	/** Send on the unreliable game-state channel (drops stale packets). */
	broadcast(data) {
		const wire = JSON.stringify({
			t: "d",
			d: data
		});
		for (const slot of this.peers.values()) if (slot.state?.readyState === "open") slot.state.send(wire);
	}
	/** Send reliably (ordered) to one peer, or to all when peerId is omitted. */
	send(data, peerId) {
		const wire = JSON.stringify({
			t: "d",
			d: data
		});
		const targets = peerId ? [this.peers.get(peerId)] : [...this.peers.values()];
		for (const slot of targets) if (slot?.reliable?.readyState === "open") slot.reliable.send(wire);
	}
	peerList() {
		return [...this.peers.values()].map((s) => ({ ...s.info }));
	}
	schedulePoll(delay) {
		if (this.closed) return;
		if (this.pollTimer) clearTimeout(this.pollTimer);
		this.pollTimer = setTimeout(() => void this.poll(), delay);
	}
	anyPairConnecting() {
		for (const s of this.peers.values()) {
			if (s.terminal) continue;
			if (s.info.connectionState !== "connected") return true;
		}
		return false;
	}
	async pollOnce() {
		const params = new URLSearchParams({
			room: this.opts.room,
			peer: this.opts.selfId,
			name: this.opts.name ?? "",
			since: String(this.cursor)
		});
		const res = await fetch(`/api/rtc?${params}`);
		if (this.closed) return;
		if (!res.ok) throw new Error(`signaling poll failed: ${res.status}`);
		const body = await res.json();
		if (this.closed) return;
		if (!this.everPolled) {
			this.everPolled = true;
			this.opts.onConnected?.();
		}
		this.reconcileRoster(body.peers);
		const roster = new Set(body.peers.map((p) => p.id));
		for (const sig of body.signals) {
			this.cursor = Math.max(this.cursor, sig.id);
			await this.onSignal(sig.from, sig.kind, sig.payload, roster);
			if (this.closed) return;
		}
	}
	async poll() {
		if (this.closed) return;
		try {
			await this.pollOnce();
		} catch {}
		this.schedulePoll(this.anyPairConnecting() ? FAST_POLL_MS : IDLE_POLL_MS);
	}
	reconcileRoster(peers) {
		const alive = new Set(peers.map((p) => p.id));
		for (const p of peers) {
			if (p.id === this.opts.selfId) continue;
			const existing = this.peers.get(p.id);
			if (existing) existing.info.name = p.name;
			else this.connectTo(p.id, p.name, this.opts.selfId > p.id);
		}
		for (const [id, slot] of this.peers) if (!alive.has(id)) {
			slot.pc.close();
			this.peers.delete(id);
		}
		this.emitPeers();
	}
	connectTo(peerId, name, initiator) {
		if (this.closed) return null;
		const pc = new RTCPeerConnection({ iceServers: this.opts.iceServers ?? defaultIceServers() });
		const slot = {
			pc,
			makingOffer: false,
			ignoreOffer: false,
			pendingCandidates: [],
			lastProgressAt: Date.now(),
			recoveryAttempts: 0,
			info: {
				id: peerId,
				name,
				connectionState: pc.connectionState,
				candidateType: null,
				rttMs: null
			}
		};
		this.peers.set(peerId, slot);
		pc.onicecandidate = (e) => {
			if (e.candidate) this.sendSignal(peerId, "ice", e.candidate.toJSON());
		};
		pc.onconnectionstatechange = () => {
			slot.info.connectionState = pc.connectionState;
			if (pc.connectionState === "connecting" || pc.connectionState === "connected") slot.lastProgressAt = Date.now();
			if (pc.connectionState === "connected") {
				slot.recoveryAttempts = 0;
				slot.terminal = false;
				this.readCandidateType(slot);
			}
			this.emitPeers();
			if (pc.connectionState === "failed") pc.restartIce();
			if (pc.connectionState === "failed" || pc.connectionState === "disconnected") this.schedulePoll(FAST_POLL_MS);
		};
		pc.onnegotiationneeded = async () => {
			try {
				slot.makingOffer = true;
				await pc.setLocalDescription();
				await this.sendSignal(peerId, "offer", pc.localDescription.toJSON());
			} catch {} finally {
				slot.makingOffer = false;
			}
		};
		pc.ondatachannel = (e) => this.attachChannel(slot, e.channel);
		if (initiator) {
			this.attachChannel(slot, pc.createDataChannel("state", {
				ordered: false,
				maxRetransmits: 0
			}));
			this.attachChannel(slot, pc.createDataChannel("reliable", { ordered: true }));
		}
		return slot;
	}
	attachChannel(slot, channel) {
		if (channel.label === "state") slot.state = channel;
		else slot.reliable = channel;
		channel.onopen = () => {
			slot.lastProgressAt = Date.now();
		};
		channel.onmessage = (e) => {
			let msg;
			try {
				msg = JSON.parse(e.data);
			} catch {
				return;
			}
			if (msg.t === "ping") {
				if (slot.state?.readyState === "open") slot.state.send(JSON.stringify({ t: "pong" }));
			} else if (msg.t === "pong") {
				if (slot.pingSentAt) {
					slot.info.rttMs = Math.round(performance.now() - slot.pingSentAt);
					slot.pingSentAt = void 0;
					this.emitPeers();
				}
			} else this.opts.onMessage?.(slot.info.id, msg.d, channel.label === "state" ? "state" : "reliable");
		};
	}
	/** Apply buffered ICE candidates once a remote description is in place. */
	async flushPendingCandidates(slot) {
		while (slot.pendingCandidates.length > 0) {
			const candidate = slot.pendingCandidates.shift();
			try {
				await slot.pc.addIceCandidate(candidate);
			} catch (err) {
				if (!slot.ignoreOffer) console.warn("[p2p] addIceCandidate failed:", err);
			}
			if (this.closed) return;
		}
	}
	async onSignal(from, kind, payload, roster) {
		if (this.closed) return;
		let slot = this.peers.get(from);
		if (!slot) {
			if (!roster.has(from)) return;
			const created = this.connectTo(from, "", false);
			if (!created) return;
			slot = created;
		}
		const polite = this.opts.selfId < from;
		try {
			if (kind === "offer" || kind === "answer") {
				const description = payload;
				const collision = kind === "offer" && (slot.makingOffer || slot.pc.signalingState !== "stable");
				slot.ignoreOffer = !polite && collision;
				if (slot.ignoreOffer) return;
				try {
					await slot.pc.setRemoteDescription(description);
				} catch (err) {
					if (kind !== "offer" || slot.recreatedForOffer) throw err;
					const attempts = slot.recoveryAttempts;
					const name = slot.info.name;
					slot.pc.close();
					this.peers.delete(from);
					const fresh = this.connectTo(from, name, false);
					if (!fresh) return;
					fresh.recoveryAttempts = attempts;
					fresh.recreatedForOffer = true;
					slot = fresh;
					await slot.pc.setRemoteDescription(description);
				}
				if (this.closed) return;
				await this.flushPendingCandidates(slot);
				if (this.closed) return;
				if (kind === "offer") {
					await slot.pc.setLocalDescription();
					if (this.closed) return;
					await this.sendSignal(from, "answer", slot.pc.localDescription.toJSON());
				}
			} else if (kind === "ice") {
				const candidate = payload;
				if (!slot.pc.remoteDescription) {
					slot.pendingCandidates.push(candidate);
					return;
				}
				try {
					await slot.pc.addIceCandidate(candidate);
				} catch (err) {
					if (!slot.ignoreOffer) console.warn("[p2p] addIceCandidate failed:", err);
				}
			}
		} catch {}
	}
	/**
	* Signals are serialized per remote peer (a candidate must never overtake
	* its SDP into the DB) and retried on failure with short backoff.
	*/
	sendSignal(to, kind, payload) {
		const next = (this.signalQueues.get(to) ?? Promise.resolve()).then(() => this.postSignal(to, kind, payload));
		this.signalQueues.set(to, next.catch(() => {}));
		return next;
	}
	async postSignal(to, kind, payload) {
		for (let attempt = 0;; attempt++) {
			if (this.closed) return;
			try {
				const res = await fetch("/api/rtc", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						op: "signal",
						room: this.opts.room,
						from: this.opts.selfId,
						to,
						kind,
						payload
					})
				});
				if (res.ok) return;
				throw new Error(`signal POST failed: ${res.status}`);
			} catch (err) {
				if (attempt >= SIGNAL_RETRY_DELAYS_MS.length) {
					console.warn(`[p2p] signal ${kind} to ${to} failed after retries`, err);
					return;
				}
				await new Promise((r) => setTimeout(r, SIGNAL_RETRY_DELAYS_MS[attempt]));
			}
		}
	}
	pingAll() {
		const wire = JSON.stringify({ t: "ping" });
		for (const slot of this.peers.values()) {
			if (slot.state?.readyState !== "open") continue;
			const stale = slot.pingSentAt !== void 0 && performance.now() - slot.pingSentAt > 2 * PING_INTERVAL_MS;
			if (slot.pingSentAt === void 0 || stale) {
				slot.pingSentAt = performance.now();
				slot.state.send(wire);
			}
		}
	}
	/**
	* Stuck-pair recovery, piggybacked on the ping interval. A pair that has
	* made no progress for STALL_MS gets rebuilt by the dialer with a FRESH
	* RTCPeerConnection (new DTLS identity — fixes the suspend/resume
	* fingerprint wedge). After MAX_RECOVERY_ATTEMPTS the pair is terminal:
	* visible to the app as its last connectionState, ignored by fast-poll.
	*/
	watchdog() {
		if (this.closed) return;
		const now = Date.now();
		for (const [peerId, slot] of this.peers) {
			const live = slot.pc.connectionState;
			if (live !== slot.info.connectionState) {
				slot.info.connectionState = live;
				if (live === "connecting" || live === "connected") slot.lastProgressAt = now;
				this.emitPeers();
			}
			if (slot.terminal || live === "connected") continue;
			if (now - slot.lastProgressAt <= STALL_MS) continue;
			if (slot.recoveryAttempts >= MAX_RECOVERY_ATTEMPTS) {
				slot.terminal = true;
				this.emitPeers();
				continue;
			}
			slot.recoveryAttempts += 1;
			slot.lastProgressAt = now;
			if (this.opts.selfId > peerId) {
				const { name } = slot.info;
				const attempts = slot.recoveryAttempts;
				slot.pc.close();
				this.peers.delete(peerId);
				const fresh = this.connectTo(peerId, name, true);
				if (fresh) fresh.recoveryAttempts = attempts;
				this.schedulePoll(FAST_POLL_MS);
			}
		}
	}
	async readCandidateType(slot) {
		try {
			const stats = await slot.pc.getStats();
			let selected;
			stats.forEach((s) => {
				if (s.type === "candidate-pair" && s.nominated) selected = s;
			});
			const localId = selected?.localCandidateId;
			if (localId) {
				const local = stats.get(localId);
				slot.info.candidateType = local?.candidateType ?? null;
				this.emitPeers();
			}
		} catch {}
	}
	emitPeers() {
		const list = this.peerList();
		const fingerprint = JSON.stringify(list.map((p) => [
			p.id,
			p.name,
			p.connectionState,
			p.candidateType,
			p.rttMs
		]));
		if (fingerprint === this.lastPeersFingerprint) return;
		this.lastPeersFingerprint = fingerprint;
		this.opts.onPeersChanged?.(list);
	}
};
function peerId() {
	return crypto.randomUUID();
}
function useApoloLink(role, code) {
	const [selfId] = (0, import_react.useState)(peerId);
	const [peers, setPeers] = (0, import_react.useState)([]);
	const [registered, setRegistered] = (0, import_react.useState)(false);
	const [remotes, setRemotes] = (0, import_react.useState)({});
	const [selfFix, setSelfFix] = (0, import_react.useState)(null);
	const [geoStatus, setGeoStatus] = (0, import_react.useState)("seeking");
	const [geoMessage, setGeoMessage] = (0, import_react.useState)(null);
	const [linkEpoch, setLinkEpoch] = (0, import_react.useState)(0);
	const [gpsEpoch, setGpsEpoch] = (0, import_react.useState)(0);
	const fixRef = (0, import_react.useRef)(null);
	const roomRef = (0, import_react.useRef)(null);
	const toldRef = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		toldRef.current = /* @__PURE__ */ new Set();
		setRegistered(false);
		setPeers([]);
		setRemotes({});
		const p2p = new P2PRoom({
			room: roomId(code),
			selfId,
			name: role,
			onConnected: () => {
				if (!cancelled) setRegistered(true);
			},
			onPeersChanged: (list) => {
				if (cancelled) return;
				setPeers(list);
				const alive = new Set(list.map((p) => p.id));
				setRemotes((prev) => {
					let changed = false;
					const next = {};
					for (const [id, fix] of Object.entries(prev)) if (alive.has(id)) next[id] = fix;
					else changed = true;
					return changed ? next : prev;
				});
				if (role !== "emitter") return;
				for (const peer of list) {
					if (!(peer.connectionState === "connected")) {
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
				setRemotes((prev) => ({
					...prev,
					[_from]: fix
				}));
			}
		});
		roomRef.current = p2p;
		p2p.join();
		const timer = window.setInterval(() => {
			if (role !== "emitter") return;
			const fix = fixRef.current;
			if (fix) p2p.broadcast(toWire(fix));
		}, 4e3);
		const onPageHide = () => p2p.close();
		window.addEventListener("pagehide", onPageHide);
		return () => {
			cancelled = true;
			window.clearInterval(timer);
			window.removeEventListener("pagehide", onPageHide);
			p2p.close();
			if (roomRef.current === p2p) roomRef.current = null;
		};
	}, [
		code,
		linkEpoch,
		role,
		selfId
	]);
	(0, import_react.useEffect)(() => {
		if (!("geolocation" in navigator) || !window.isSecureContext) {
			if (role === "emitter") {
				setGeoStatus("unsupported");
				setGeoMessage("Este navegador não liberou o GPS. Abra o Apolo em uma página segura e permita a localização.");
			}
			return;
		}
		let cancelled = false;
		if (role === "emitter") {
			setGeoStatus("seeking");
			setGeoMessage(null);
		}
		const watchId = navigator.geolocation.watchPosition((pos) => {
			if (cancelled) return;
			const fix = toFix(pos);
			setSelfFix(fix);
			if (role === "emitter") {
				fixRef.current = fix;
				setGeoStatus("live");
				setGeoMessage(null);
				roomRef.current?.broadcast(toWire(fix));
			}
		}, (err) => {
			if (cancelled || role !== "emitter") return;
			setGeoStatus(err.code === 1 ? "denied" : "error");
			setGeoMessage(geoErrorText(err.code));
		}, role === "emitter" ? {
			enableHighAccuracy: true,
			maximumAge: 1500,
			timeout: 2e4
		} : {
			enableHighAccuracy: false,
			maximumAge: 15e3,
			timeout: 2e4
		});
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
		retryGps: () => setGpsEpoch((n) => n + 1)
	};
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("tap inline-flex items-center justify-center gap-2 rounded-full px-5 text-sm font-medium min-h-11 disabled:pointer-events-none disabled:opacity-40", {
	variants: {
		variant: {
			primary: "bg-gold text-gold-ink",
			quiet: "bg-surface-2 text-fg",
			ghost: "bg-transparent text-muted"
		},
		block: {
			true: "w-full",
			false: ""
		}
	},
	defaultVariants: {
		variant: "primary",
		block: false
	}
});
function Button({ className, variant, block, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn(buttonVariants({
			variant,
			block
		}), className),
		...props
	});
}
function TrackMap({ pins, trail = [], followId }) {
	const host = (0, import_react.useRef)(null);
	const mapRef = (0, import_react.useRef)(null);
	const leafletRef = (0, import_react.useRef)(null);
	const markers = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const circles = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const lineRef = (0, import_react.useRef)(null);
	const followRef = (0, import_react.useRef)(true);
	const seenFix = (0, import_react.useRef)(false);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [following, setFollowing] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (!host.current) return;
		let cancelled = false;
		let map = null;
		let observer = null;
		import("../_libs/leaflet.mjs").then((n) => /* @__PURE__ */ __toESM(n.t())).then((L) => {
			if (cancelled || !host.current) return;
			map = L.map(host.current, {
				zoomControl: false,
				attributionControl: true
			}).setView([-14.23, -51.92], 4);
			L.control.zoom({ position: "topright" }).addTo(map);
			L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
				attribution: "&copy; <a href=\"https://www.openstreetmap.org/copyright\">OpenStreetMap</a> &copy; <a href=\"https://carto.com/attributions\">CARTO</a>",
				subdomains: "abcd",
				maxZoom: 20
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
	(0, import_react.useEffect)(() => {
		const map = mapRef.current;
		const L = leafletRef.current;
		if (!map || !L || !ready) return;
		const gold = getComputedStyle(document.documentElement).getPropertyValue("--color-gold").trim() || "currentColor";
		const paper = getComputedStyle(document.documentElement).getPropertyValue("--color-fg").trim() || "currentColor";
		const seen = /* @__PURE__ */ new Set();
		let focus = null;
		for (const pin of pins) {
			seen.add(pin.id);
			const latlng = [pin.lat, pin.lng];
			if (followId === pin.id) focus = pin;
			let marker = markers.current.get(pin.id);
			const icon = L.divIcon({
				className: pin.self ? "pin-wrap is-self" : "pin-wrap",
				html: "<span class='pin'></span>",
				iconSize: [22, 22],
				iconAnchor: [11, 11]
			});
			if (!marker) {
				marker = L.marker(latlng, {
					icon,
					keyboard: false
				}).addTo(map);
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
					fillOpacity: .12
				}).addTo(map);
				circles.current.set(pin.id, circle);
			} else {
				circle.setLatLng(latlng);
				circle.setRadius(radius);
			}
		}
		for (const [id, marker] of markers.current) if (!seen.has(id)) {
			marker.remove();
			markers.current.delete(id);
			circles.current.get(id)?.remove();
			circles.current.delete(id);
		}
		if (lineRef.current) {
			lineRef.current.remove();
			lineRef.current = null;
		}
		if (trail.length > 1) lineRef.current = L.polyline(trail.map((p) => [p.lat, p.lng]), {
			color: gold,
			weight: 3,
			opacity: .85
		}).addTo(map);
		if (!focus && pins[0]) focus = pins[0];
		if (focus && followRef.current) {
			if (!seenFix.current || map.getZoom() < 14) {
				seenFix.current = true;
				map.setView([focus.lat, focus.lng], 16);
			} else map.panTo([focus.lat, focus.lng]);
		}
	}, [
		pins,
		trail,
		followId,
		ready
	]);
	function recenter() {
		const map = mapRef.current;
		if (!map) return;
		followRef.current = true;
		setFollowing(true);
		const pin = pins.find((p) => p.id === followId) ?? pins[0];
		if (pin) map.setView([pin.lat, pin.lng], Math.max(map.getZoom(), 16), { animate: true });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			ref: host,
			className: "map-host absolute inset-0",
			role: "application",
			"aria-label": "Mapa"
		}), !following && pins.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			className: "tap recenter",
			onClick: recenter,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, {
				className: "size-4",
				"aria-hidden": "true"
			}), "Recentralizar"]
		}) : null]
	});
}
function ApoloApp() {
	const [booted, setBooted] = (0, import_react.useState)(false);
	const [screen, setScreen] = (0, import_react.useState)({ kind: "home" });
	(0, import_react.useEffect)(() => {
		const saved = readSession();
		if (saved) setScreen(saved);
		setBooted(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (!booted) return;
		writeSession(screen);
	}, [booted, screen]);
	if (!booted) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Splash, {});
	if (screen.kind === "emit") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmitScreen, {
		code: screen.code,
		onBack: () => setScreen({ kind: "home" })
	});
	if (screen.kind === "follow") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FollowScreen, {
		code: screen.code,
		onBack: () => setScreen({ kind: "home" })
	});
	if (screen.kind === "join") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JoinScreen, {
		onBack: () => setScreen({ kind: "home" }),
		onJoin: (code) => setScreen({
			kind: "follow",
			code
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Home, {
		onEmit: () => setScreen({
			kind: "emit",
			code: makeCode()
		}),
		onFollow: () => setScreen({ kind: "join" })
	});
}
function Splash() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 grid place-items-center bg-bg",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-4xl text-fg",
			children: "Apolo"
		})
	});
}
function Home({ onEmit, onFollow }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-svh max-w-md flex-col px-5 pt-safe pb-safe",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "rise pt-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid size-14 place-items-center rounded-full bg-surface text-gold shadow-ring",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, {
						className: "size-7",
						strokeWidth: 1.5,
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-sm font-medium tracking-wide text-muted",
					children: "Localização compartilhada"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-6xl leading-none text-fg",
					children: "Apolo"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-sm text-muted",
					children: "Escolha o papel deste aparelho. Um envia a posição. O outro acompanha no mapa, enquanto os dois estiverem abertos."
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-10 flex flex-col gap-3 pb-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleButton, {
					index: "01",
					title: "Ser acompanhado",
					body: "Este aparelho lê o GPS e envia a posição.",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radar, {
						className: "size-6",
						strokeWidth: 1.5,
						"aria-hidden": "true"
					}),
					onClick: onEmit,
					delay: "rise rise-2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleButton, {
					index: "02",
					title: "Acompanhar",
					body: "Digite o código e veja onde o outro aparelho está.",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocateFixed, {
						className: "size-6",
						strokeWidth: 1.5,
						"aria-hidden": "true"
					}),
					onClick: onFollow,
					delay: "rise rise-3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rise rise-3 px-1 pt-3 text-sm text-muted",
					children: "A posição vai direto de um aparelho ao outro. O Apolo não guarda o trajeto, e quem compartilha pode encerrar quando quiser."
				})
			]
		})]
	});
}
function RoleButton({ index, title, body, icon, onClick, delay }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: `tap flex w-full items-center gap-4 rounded-3xl bg-surface p-4 text-left shadow-ring transition-colors duration-150 ease-out hover:bg-surface-2 ${delay}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid size-12 shrink-0 place-items-center rounded-lg bg-bg text-gold",
				children: icon
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0 flex-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-display text-sm text-gold",
						children: index
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 block text-base font-medium text-fg",
						children: title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 block text-sm text-muted",
						children: body
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
				className: "size-5 shrink-0 text-muted",
				"aria-hidden": "true"
			})
		]
	});
}
function JoinScreen({ onBack, onJoin }) {
	const [draft, setDraft] = (0, import_react.useState)("");
	const ready = draft.length === 6;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "fixed inset-0 flex flex-col bg-bg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
			title: "Acompanhar",
			onBack
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-10 pb-safe",
			onSubmit: (e) => {
				e.preventDefault();
				if (ready) onJoin(draft);
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Código do aparelho acompanhado"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-6 block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Código de 6 caracteres"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "code-field code-mark",
						value: draft,
						placeholder: "AB3K9Q",
						inputMode: "text",
						autoCapitalize: "characters",
						autoCorrect: "off",
						spellCheck: false,
						autoComplete: "off",
						enterKeyHint: "go",
						maxLength: 16,
						onChange: (e) => setDraft(normalizeCode(e.target.value))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-muted",
					children: "Peça o código a quem está sendo acompanhado. Os dois aparelhos precisam ficar com o Apolo aberto."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-auto pt-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						block: true,
						disabled: !ready,
						children: "Ver no mapa"
					})
				})
			]
		})]
	});
}
function EmitScreen({ code, onBack }) {
	const link = useApoloLink("emitter", code);
	const now = useNow(true);
	const [copied, setCopied] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const status = linkStatus(link.registered, link.peers);
	const pins = (0, import_react.useMemo)(() => {
		if (!link.selfFix) return [];
		return [{
			id: "self",
			...link.selfFix,
			self: true
		}];
	}, [link.selfFix]);
	async function copy() {
		if (!await writeClipboard(code)) {
			setNotice("Não foi possível copiar. Anote o código na tela.");
			return;
		}
		setCopied(true);
		setNotice(null);
		window.setTimeout(() => setCopied(false), 1600);
	}
	async function share() {
		const text = `Acompanhe este aparelho no Apolo com o código ${formatCode(code)}. Os dois precisam estar com o app aberto.`;
		try {
			if (navigator.share) {
				await navigator.share({
					title: "Apolo",
					text
				});
				return;
			}
		} catch {
			return;
		}
		const ok = await writeClipboard(text);
		setNotice(ok ? "Texto copiado." : "Não foi possível compartilhar.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "fixed inset-0 flex flex-col bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
				title: "Sendo acompanhado",
				hint: formatCode(code),
				onBack
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative min-h-48 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackMap, {
					pins,
					followId: "self"
				}), pins.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pointer-events-none absolute inset-x-6 top-16 text-center text-sm text-muted",
					children: "O mapa mostra a sua posição assim que o GPS responder."
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "max-h-[58%] overflow-y-auto border-t border-line bg-surface px-4 pt-4 pb-safe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex w-full max-w-lg flex-col gap-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, {
							tone: status.tone,
							label: status.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Código para o outro aparelho"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "code-mark mt-2 text-fg",
							"aria-label": `Código ${code}`,
							children: formatCode(code)
						})] }),
						link.geoMessage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-pretty text-fg",
							children: link.geoMessage
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FixLine, {
							fix: link.selfFix,
							now
						}),
						status.tone === "bad" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-pretty text-muted",
							children: "Algumas redes bloqueiam a ligação direta. Deixe os dois com o Apolo aberto e tente de novo."
						}) : null,
						notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: notice
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "Você está compartilhando este aparelho. Encerre quando quiser. A página precisa continuar aberta."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => void copy(),
								children: [copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "size-4",
									"aria-hidden": "true"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {
									className: "size-4",
									"aria-hidden": "true"
								}), copied ? "Copiado" : "Copiar"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "quiet",
								onClick: () => void share(),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Share2, {
									className: "size-4",
									"aria-hidden": "true"
								}), "Enviar"]
							})]
						}),
						link.geoStatus === "denied" || link.geoStatus === "error" || link.geoStatus === "unsupported" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "quiet",
							block: true,
							onClick: link.retryGps,
							children: "Tentar o GPS de novo"
						}) : null,
						status.tone === "bad" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "quiet",
							block: true,
							onClick: link.retryLink,
							children: "Tentar ligar de novo"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							block: true,
							onClick: onBack,
							children: "Encerrar compartilhamento"
						})
					]
				})
			})
		]
	});
}
function FollowScreen({ code, onBack }) {
	const link = useApoloLink("watcher", code);
	const now = useNow(true);
	const [trail, setTrail] = (0, import_react.useState)([]);
	const [last, setLast] = (0, import_react.useState)(null);
	const status = linkStatus(link.registered, link.peers);
	const newest = (0, import_react.useMemo)(() => {
		let best = null;
		for (const [id, fix] of Object.entries(link.remotes)) if (!best || fix.at > best.fix.at) best = {
			id,
			fix
		};
		return best;
	}, [link.remotes]);
	const live = newest?.fix ?? null;
	(0, import_react.useEffect)(() => {
		if (!live) return;
		setLast(live);
		setTrail((prev) => {
			const point = {
				lat: live.lat,
				lng: live.lng
			};
			const tail = prev[prev.length - 1];
			if (tail && distanceMeters(tail, point) < 8) return prev;
			return [...prev, point].slice(-40);
		});
	}, [live]);
	const shown = live ?? (link.peers.length === 0 ? last : null);
	const stale = !live && shown != null;
	const pins = (0, import_react.useMemo)(() => {
		const list = [];
		if (shown) list.push({
			id: newest?.id ?? "last",
			...shown
		});
		if (link.selfFix) list.push({
			id: "self",
			...link.selfFix,
			self: true
		});
		return list;
	}, [
		shown,
		newest?.id,
		link.selfFix
	]);
	const followId = shown ? newest?.id ?? "last" : link.selfFix ? "self" : void 0;
	const apart = link.selfFix && shown ? formatDistance(distanceMeters(link.selfFix, shown)) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "fixed inset-0 flex flex-col bg-bg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopBar, {
				title: "Acompanhando",
				hint: formatCode(code),
				onBack
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative min-h-48 flex-1",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackMap, {
					pins,
					trail,
					followId
				}), !shown ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "pointer-events-none absolute inset-x-6 top-16 text-center text-sm text-muted",
					children: "Aguardando a posição do outro aparelho. Ele precisa estar com o Apolo aberto neste código."
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
				className: "max-h-[58%] overflow-y-auto border-t border-line bg-surface px-4 pt-4 pb-safe",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex w-full max-w-lg flex-col gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusPill, {
							tone: status.tone,
							label: status.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: stale ? "Última posição" : "Aparelho acompanhado"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-lg font-medium text-fg",
							children: shown ? formatAge(shown.at, now) : "Sem sinal ainda"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FixLine, {
							fix: shown,
							now,
							hideAge: true
						}),
						apart ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-fg",
							children: [
								"A cerca de ",
								apart,
								" de você"
							]
						}) : null,
						status.tone === "bad" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-pretty text-muted",
							children: "Algumas redes bloqueiam a ligação direta entre os navegadores. Deixe os dois com o Apolo aberto e tente de novo."
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "quiet",
							block: true,
							onClick: link.retryLink,
							children: "Tentar ligar de novo"
						})] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							block: true,
							onClick: onBack,
							children: "Parar de acompanhar"
						})
					]
				})
			})
		]
	});
}
function FixLine({ fix, now, hideAge = false }) {
	if (!fix) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Posição ainda não recebida"
	});
	const speed = formatSpeed(fix.speed);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm tabular-nums text-muted",
		children: [
			formatCoord(fix.lat),
			", ",
			formatCoord(fix.lng),
			" · ",
			formatAccuracy(fix.accuracy),
			speed ? ` · ${speed}` : "",
			hideAge ? "" : ` · ${formatAge(fix.at, now)}`
		]
	});
}
function StatusPill({ tone, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "inline-flex shrink-0 items-center gap-2 rounded-full bg-bg px-3 py-2 text-sm text-fg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: tone === "live" ? "status-dot is-live" : "status-dot",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
	});
}
function TopBar({ title, hint, onBack }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "flex items-center gap-2 border-b border-line px-3 pt-safe pb-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "tap grid size-11 place-items-center rounded-full text-fg",
			onClick: onBack,
			"aria-label": "Voltar",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {
				className: "size-5",
				"aria-hidden": "true"
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "truncate text-base font-medium",
				children: title
			}), hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "truncate text-sm tabular-nums text-muted",
				children: hint
			}) : null]
		})]
	});
}
function useNow(active) {
	const [now, setNow] = (0, import_react.useState)(() => Date.now());
	(0, import_react.useEffect)(() => {
		if (!active) return;
		const id = window.setInterval(() => setNow(Date.now()), 1e3);
		return () => window.clearInterval(id);
	}, [active]);
	return now;
}
async function writeClipboard(text) {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}
var SplitComponent = ApoloApp;
//#endregion
export { SplitComponent as component };
