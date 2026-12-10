/// <reference types="google.maps" />

/**
 * Carrega a Maps JavaScript API do Google sob demanda.
 *
 * A chave vem de VITE_GOOGLE_MAPS_API_KEY (definida na Vercel antes do build).
 * Ela fica visível no navegador, então restrinja-a no Google Cloud por
 * referenciador HTTP e apenas à "Maps JavaScript API".
 * Sem chave, ou se o Google recusar a chave, o app usa o mapa de reserva.
 */
const KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() || undefined;

/** Map ID opcional (estilos na nuvem). DEMO_MAP_ID basta para os marcadores avançados. */
export const GOOGLE_MAP_ID =
  (import.meta.env.VITE_GOOGLE_MAPS_MAP_ID as string | undefined)?.trim() || "DEMO_MAP_ID";

let broken = false;
const brokenListeners = new Set<() => void>();

export function googleMapsEnabled(): boolean {
  return Boolean(KEY) && !broken;
}

export function onGoogleMapsBroken(fn: () => void): () => void {
  brokenListeners.add(fn);
  return () => brokenListeners.delete(fn);
}

function markBroken(): void {
  if (broken) return;
  broken = true;
  for (const fn of brokenListeners) fn();
}

export type GoogleLibs = {
  maps: google.maps.MapsLibrary;
  marker: google.maps.MarkerLibrary;
  core: google.maps.CoreLibrary;
};

let loading: Promise<GoogleLibs> | null = null;

export function loadGoogleMaps(): Promise<GoogleLibs> {
  if (!KEY) return Promise.reject(new Error("sem chave do Google Maps"));
  loading ??= new Promise<void>((resolve, reject) => {
    const w = window as unknown as Record<string, unknown>;
    // O Google chama gm_authFailure quando a chave é recusada (inválida, sem
    // faturamento, referenciador não autorizado, API não ativada).
    w.gm_authFailure = () => markBroken();
    w.__apoloGoogleMapsReady = () => resolve();
    const script = document.createElement("script");
    const params = new URLSearchParams({
      key: KEY,
      v: "weekly",
      loading: "async",
      language: "pt-BR",
      callback: "__apoloGoogleMapsReady",
    });
    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    script.async = true;
    script.onerror = () => reject(new Error("falha ao carregar o Google Maps"));
    window.setTimeout(() => reject(new Error("tempo esgotado no Google Maps")), 20_000);
    document.head.appendChild(script);
  })
    .then(async () => {
      const [maps, marker, core] = await Promise.all([
        google.maps.importLibrary("maps") as Promise<google.maps.MapsLibrary>,
        google.maps.importLibrary("marker") as Promise<google.maps.MarkerLibrary>,
        google.maps.importLibrary("core") as Promise<google.maps.CoreLibrary>,
      ]);
      return { maps, marker, core };
    })
    .catch((error) => {
      loading = null;
      markBroken();
      throw error;
    });
  return loading;
}
