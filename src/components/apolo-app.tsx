import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, Copy, LocateFixed, MapPinned, Radar, Share2, Sun } from "lucide-react";
import {
  CODE_LENGTH,
  distanceMeters,
  formatAccuracy,
  formatAge,
  formatCode,
  formatCoord,
  formatDistance,
  formatSpeed,
  osmUrl,
  linkStatus,
  makeCode,
  normalizeCode,
  readSession,
  writeSession,
  type Fix,
  type Screen,
} from "@/lib/apolo";
import { useApoloLink } from "@/lib/use-apolo-link";
import { usePlace } from "@/lib/use-place";
import { Button } from "@/components/ui/button";
import { PanicAlert, PanicButton } from "@/components/panic";
import { usePanicInbox } from "@/lib/panic-client";

export function ApoloApp() {
  const [booted, setBooted] = useState(false);
  const [screen, setScreen] = useState<Screen>({ kind: "home" });

  useEffect(() => {
    const saved = readSession();
    if (saved) setScreen(saved);
    setBooted(true);
  }, []);

  useEffect(() => {
    if (!booted) return;
    writeSession(screen);
  }, [booted, screen]);

  if (!booted) return <Splash />;

  return (
    <>
      <Screens screen={screen} setScreen={setScreen} />
      <PanicInbox />
    </>
  );
}

function PanicInbox() {
  const inbox = usePanicInbox(true);
  const now = useNow(inbox.current != null);
  if (!inbox.current) return null;
  return <PanicAlert alert={inbox.current} extra={inbox.extra} now={now} onClose={inbox.dismiss} />;
}

function Screens({
  screen,
  setScreen,
}: {
  screen: Screen;
  setScreen: (screen: Screen) => void;
}) {
  if (screen.kind === "emit") {
    return <EmitScreen code={screen.code} onBack={() => setScreen({ kind: "home" })} />;
  }
  if (screen.kind === "follow") {
    return <FollowScreen code={screen.code} onBack={() => setScreen({ kind: "home" })} />;
  }
  if (screen.kind === "join") {
    return <JoinScreen onBack={() => setScreen({ kind: "home" })} onJoin={(code) => setScreen({ kind: "follow", code })} />;
  }
  return (
    <Home
      onEmit={() => setScreen({ kind: "emit", code: makeCode() })}
      onFollow={() => setScreen({ kind: "join" })}
    />
  );
}

function Splash() {
  return (
    <div className="fixed inset-0 grid place-items-center bg-bg">
      <p className="font-display text-4xl text-fg">Apolo</p>
    </div>
  );
}

function Home({ onEmit, onFollow }: { onEmit: () => void; onFollow: () => void }) {
  return (
    <main className="mx-auto flex min-h-svh max-w-md flex-col px-5 pt-safe">
      <header className="rise pt-8">
        <span className="grid size-14 place-items-center rounded-full bg-surface text-gold shadow-ring">
          <Sun className="size-7" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <p className="mt-8 text-sm font-medium tracking-wide text-muted">Localização compartilhada</p>
        <h1 className="mt-2 font-display text-6xl leading-none text-fg">Apolo</h1>
        <p className="mt-4 max-w-sm text-muted">
          Escolha o papel deste aparelho. Um envia a posição. O outro acompanha no mapa, enquanto os
          dois estiverem abertos.
        </p>
      </header>

      <div className="mt-8 flex flex-col gap-3">
        <RoleButton
          index="01"
          title="Ser acompanhado"
          body="Este aparelho lê o GPS e envia a posição."
          icon={<Radar className="size-6" strokeWidth={1.5} aria-hidden="true" />}
          onClick={onEmit}
          delay="rise rise-2"
        />
        <RoleButton
          index="02"
          title="Acompanhar"
          body="Digite o código e veja onde o outro aparelho está."
          icon={<LocateFixed className="size-6" strokeWidth={1.5} aria-hidden="true" />}
          onClick={onFollow}
          delay="rise rise-3"
        />
        <p className="rise rise-3 px-1 pt-1 text-sm text-muted">
          No mapa, a posição vai direto de um aparelho ao outro. O pânico guarda o ponto só até os
          últimos aparelhos que acompanharam você receberem.
        </p>
      </div>
      <div className="sticky bottom-0 mt-auto bg-bg pt-3 pb-safe">
        <PanicButton />
      </div>
    </main>
  );
}

function RoleButton({
  index,
  title,
  body,
  icon,
  onClick,
  delay,
}: {
  index: string;
  title: string;
  body: string;
  icon: ReactNode;
  onClick: () => void;
  delay: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap flex items-start gap-4 rounded-2xl border border-line bg-surface p-4 text-left ${delay}`}
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-bg text-gold">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="text-xs font-medium tracking-wide text-muted">{index}</span>
        <span className="mt-1 block font-medium text-fg">{title}</span>
        <span className="mt-1 block text-sm text-muted">{body}</span>
      </span>
      <ChevronRight className="mt-1 size-5 shrink-0 text-muted" aria-hidden="true" />
    </button>
  );
}

function JoinScreen({ onBack, onJoin }: { onBack: () => void; onJoin: (code: string) => void }) {
  const [raw, setRaw] = useState("");
  const code = normalizeCode(raw);
  const ready = code.length === CODE_LENGTH;

  return (
    <section className="fixed inset-0 flex flex-col bg-bg">
      <TopBar title="Acompanhar" onBack={onBack} />
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4 px-4 pt-6 pb-safe">
        <p className="text-muted">Digite o código de 6 caracteres que o outro aparelho mostra.</p>
        <input
          className="code-field w-full rounded-2xl border border-line bg-surface px-4 py-4 text-center font-display text-3xl tracking-[0.35em] text-fg outline-none focus:border-gold"
          value={raw}
          onChange={(e) => setRaw(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, CODE_LENGTH))}
          inputMode="text"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          maxLength={CODE_LENGTH}
          aria-label="Código"
          placeholder="······"
        />
        <Button block disabled={!ready} onClick={() => ready && onJoin(code)}>
          Ver no mapa
        </Button>
      </div>
    </section>
  );
}

function EmitScreen({ code, onBack }: { code: string; onBack: () => void }) {
  const link = useApoloLink("emitter", code);
  const now = useNow(true);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const status = linkStatus(link.registered, link.peers);

  async function copy() {
    const ok = await writeClipboard(code);
    if (!ok) {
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
        await navigator.share({ title: "Apolo", text });
        return;
      }
    } catch {
      return;
    }
    const ok = await writeClipboard(text);
    setNotice(ok ? "Texto copiado." : "Não foi possível compartilhar.");
  }

  return (
    <section className="fixed inset-0 flex flex-col bg-bg">
      <TopBar title="Sendo acompanhado" hint={formatCode(code)} onBack={onBack} />
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-4 overflow-y-auto px-4 pt-5 pb-safe">
          <StatusPill tone={status.tone} label={status.label} />
          <PanicButton freshFix={link.selfFix} />
          <div>
            <p className="text-sm text-muted">Código para o outro aparelho</p>
            <p className="code-mark mt-2 text-fg" aria-label={`Código ${code}`}>
              {formatCode(code)}
            </p>
          </div>
          {link.geoMessage ? (
            <p className="text-sm text-pretty text-fg">{link.geoMessage}</p>
          ) : (
            <FixLine fix={link.selfFix} now={now} />
          )}
          <PlaceLine fix={link.selfFix} />
          <OsmLink fix={link.selfFix} />
          {status.tone === "bad" ? (
            <p className="text-sm text-pretty text-muted">
              Algumas redes bloqueiam a ligação direta. Deixe os dois com o Apolo aberto e tente de
              novo.
            </p>
          ) : null}
          {notice ? <p className="text-sm text-muted">{notice}</p> : null}
          <p className="text-sm text-muted">
            Você está compartilhando este aparelho. Encerre quando quiser. A página precisa continuar
            aberta.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => void copy()}>
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "Copiado" : "Copiar"}
            </Button>
            <Button variant="quiet" onClick={() => void share()}>
              <Share2 className="size-4" aria-hidden="true" />
              Enviar
            </Button>
          </div>
          {link.geoStatus === "denied" || link.geoStatus === "error" || link.geoStatus === "unsupported" ? (
            <Button variant="quiet" block onClick={link.retryGps}>
              Tentar o GPS de novo
            </Button>
          ) : null}
          {status.tone === "bad" ? (
            <Button variant="quiet" block onClick={link.retryLink}>
              Tentar ligar de novo
            </Button>
          ) : null}
          <Button variant="ghost" block onClick={onBack}>
            Encerrar compartilhamento
          </Button>
      </div>
    </section>
  );
}

function FollowScreen({ code, onBack }: { code: string; onBack: () => void }) {
  const link = useApoloLink("watcher", code);
  const now = useNow(true);
  const [last, setLast] = useState<Fix | null>(null);
  const status = linkStatus(link.registered, link.peers);

  useEffect(() => {
    if (typeof Notification === "undefined") return;
    if (Notification.permission !== "default") return;
    void Notification.requestPermission().catch(() => {});
  }, []);

  const newest = useMemo(() => {
    let best: { id: string; fix: Fix } | null = null;
    for (const [id, fix] of Object.entries(link.remotes)) {
      if (!best || fix.at > best.fix.at) best = { id, fix };
    }
    return best;
  }, [link.remotes]);

  const live = newest?.fix ?? null;

  useEffect(() => {
    if (!live) return;
    setLast(live);
  }, [live]);

  const shown = live ?? (link.peers.length === 0 ? last : null);
  const stale = !live && shown != null;
  const apart =
    link.selfFix && shown ? formatDistance(distanceMeters(link.selfFix, shown)) : null;

  return (
    <section className="fixed inset-0 flex flex-col bg-bg">
      <TopBar title="Acompanhando" hint={formatCode(code)} onBack={onBack} />
      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-3 overflow-y-auto px-4 pt-5 pb-safe">
          <StatusPill tone={status.tone} label={status.label} />
          <OsmLink fix={shown} />
          <div>
            <p className="text-sm text-muted">{stale ? "Última posição" : "Aparelho acompanhado"}</p>
            <p className="mt-1 text-lg font-medium text-fg">
              {shown ? formatAge(shown.at, now) : "Sem sinal ainda"}
            </p>
          </div>
          {!shown ? (
            <p className="text-sm text-muted">
              Aguardando a posição do outro aparelho. Ele precisa estar com o Apolo aberto neste
              código.
            </p>
          ) : (
            <FixLine fix={shown} now={now} hideAge />
          )}
          <PlaceLine fix={shown} />
          {apart ? <p className="text-sm text-fg">A cerca de {apart} de você</p> : null}
          {status.tone === "bad" ? (
            <>
              <p className="text-sm text-pretty text-muted">
                Algumas redes bloqueiam a ligação direta entre os navegadores. Deixe os dois com o
                Apolo aberto e tente de novo.
              </p>
              <Button variant="quiet" block onClick={link.retryLink}>
                Tentar ligar de novo
              </Button>
            </>
          ) : null}
          <Button variant="ghost" block onClick={onBack}>
            Parar de acompanhar
          </Button>
      </div>
    </section>
  );
}

function PlaceLine({ fix }: { fix: { lat: number; lng: number } | null }) {
  const place = usePlace(fix);
  if (!place) return null;
  return <p className="text-sm text-fg">{place}</p>;
}

function OsmLink({ fix }: { fix: Fix | null }) {
  if (!fix) {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          className="tap inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-line bg-surface-2 px-5 text-sm font-medium text-muted"
          disabled
        >
          <MapPinned className="size-4" aria-hidden="true" />
          Abrir localização no mapa
        </button>
        <p className="text-sm text-muted">
          O botão libera quando este aparelho receber a posição do outro.
        </p>
      </div>
    );
  }
  return (
    <a
      className="tap inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gold px-5 text-sm font-medium text-gold-ink"
      href={osmUrl(fix.lat, fix.lng)}
      target="_blank"
      rel="noreferrer"
    >
      <MapPinned className="size-4" aria-hidden="true" />
      Abrir localização no mapa
    </a>
  );
}

function FixLine({ fix, now, hideAge = false }: { fix: Fix | null; now: number; hideAge?: boolean }) {
  if (!fix) return <p className="text-sm text-muted">Posição ainda não recebida</p>;
  const speed = formatSpeed(fix.speed);
  return (
    <p className="text-sm tabular-nums text-muted">
      {formatCoord(fix.lat)}, {formatCoord(fix.lng)}
      {" · "}
      {formatAccuracy(fix.accuracy)}
      {speed ? ` · ${speed}` : ""}
      {hideAge ? "" : ` · ${formatAge(fix.at, now)}`}
    </p>
  );
}

function StatusPill({ tone, label }: { tone: "wait" | "live" | "bad"; label: string }) {
  return (
    <p className="inline-flex shrink-0 items-center gap-2 rounded-full bg-bg px-3 py-2 text-sm text-fg">
      <span className={tone === "live" ? "status-dot is-live" : "status-dot"} aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}

function TopBar({ title, hint, onBack }: { title: string; hint?: string; onBack: () => void }) {
  return (
    <header className="flex items-center gap-2 border-b border-line px-3 pt-safe pb-3">
      <button type="button" className="tap grid size-11 place-items-center rounded-full text-fg" onClick={onBack} aria-label="Voltar">
        <ChevronLeft className="size-5" aria-hidden="true" />
      </button>
      <div className="min-w-0">
        <h1 className="truncate text-base font-medium">{title}</h1>
        {hint ? <p className="truncate text-sm tabular-nums text-muted">{hint}</p> : null}
      </div>
    </header>
  );
}

function useNow(active: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [active]);
  return now;
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
