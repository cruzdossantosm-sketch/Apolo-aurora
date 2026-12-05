import { useState } from "react";
import { Siren } from "lucide-react";
import { formatAccuracy, formatAge, formatCoord, osmUrl, type Fix } from "@/lib/apolo";
import { deviceId, readFollowers } from "@/lib/device";
import {
  positionFailure,
  readPosition,
  sendPanic,
  useFollowers,
  type PanicAlert as PanicAlertData,
} from "@/lib/panic-client";
import { TrackMap } from "@/components/track-map";
import { usePlace } from "@/lib/use-place";
import { Button } from "@/components/ui/button";

function followerHint(count: number): string {
  if (count <= 0) return "Nenhum aparelho acompanhou este ainda.";
  if (count === 1) return "Avisa o último aparelho que acompanhou este.";
  return `Avisa os últimos ${count} aparelhos que acompanharam este.`;
}

export function PanicButton({ freshFix }: { freshFix?: Fix | null }) {
  const followers = useFollowers();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function send() {
    if (busy) return;
    const targets = readFollowers().map((row) => row.id);
    if (targets.length === 0) {
      setNote("Ninguém acompanhou este aparelho ainda. O pânico avisa quem já entrou no seu código.");
      return;
    }
    setBusy(true);
    setNote("Lendo o GPS…");
    try {
      const fresh = freshFix && Date.now() - freshFix.at < 15_000 ? freshFix : await readPosition();
      const sent = await sendPanic(deviceId(), targets, fresh);
      const noun = sent === 1 ? "aparelho" : "aparelhos";
      setNote(`Posição enviada para ${sent} ${noun}. Eles veem o aviso com o Apolo aberto.`);
    } catch (error) {
      setNote(positionFailure(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button type="button" className="panic-btn tap" onClick={() => void send()} disabled={busy}>
        <Siren className="size-4" aria-hidden="true" />
        {busy ? "Enviando…" : "Pânico"}
      </button>
      <p className="text-sm text-muted" role="status">
        {note ?? `${followerHint(followers.length)} Eles precisam estar com o Apolo aberto para receber.`}
      </p>
    </div>
  );
}

function PanicPlace({ fix }: { fix: { lat: number; lng: number } }) {
  const place = usePlace(fix);
  if (!place) return null;
  return <p className="map-place">{place}</p>;
}

export function PanicAlert({
  alert,
  extra,
  now,
  onClose,
}: {
  alert: PanicAlertData;
  extra: number;
  now: number;
  onClose: () => void;
}) {
  const pin = {
    id: "panic",
    lat: alert.lat,
    lng: alert.lng,
    accuracy: alert.accuracy,
  };

  return (
    <section
      className="fixed inset-0 z-50 flex flex-col bg-bg"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="panic-title"
    >
      <div className="px-5 pt-safe">
        <p className="text-sm font-medium text-alert">Pedido de ajuda</p>
        <h1 id="panic-title" className="mt-1 font-display text-5xl leading-none text-fg">
          Pânico
        </h1>
        <p className="mt-3 text-muted">
          Um aparelho que você acompanhou enviou a posição {formatAge(alert.at, now)}.
          {extra > 0 ? ` Há mais ${extra} aviso${extra === 1 ? "" : "s"}.` : ""}
        </p>
      </div>
      <div className="relative mt-4 min-h-48 flex-1">
        <TrackMap pins={[pin]} followId="panic" />
        <PanicPlace fix={pin} />
      </div>
      <footer className="border-t border-line bg-surface px-4 pt-4 pb-safe">
        <div className="mx-auto flex w-full max-w-lg flex-col gap-3">
          <p className="text-sm tabular-nums text-muted">
            {formatCoord(alert.lat)}, {formatCoord(alert.lng)}
            {" · "}
            {formatAccuracy(alert.accuracy)}
          </p>
          <a
            className="tap inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-surface-2 px-5 text-sm font-medium text-fg"
            href={osmUrl(alert.lat, alert.lng)}
            target="_blank"
            rel="noreferrer"
          >
            Abrir no OpenStreetMap
          </a>
          <Button block onClick={onClose}>
            Entendi
          </Button>
        </div>
      </footer>
    </section>
  );
}
