import { GAME_VERSION } from "./version";
import { setOfflineReady } from "./pwa";

interface AssetManifest { version: string; assets: string[] }
export type LoadingProgress = { done: number; total: number; message: string };
const CACHE_NAME = `aurelion-offline-v${GAME_VERSION}.0`;

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), ms);
    promise.then((value) => { clearTimeout(timer); resolve(value); }, (error) => { clearTimeout(timer); reject(error); });
  });
}

async function readWorkerVersion(worker: ServiceWorker): Promise<string | null> {
  const channel = new MessageChannel();
  try {
    return await withTimeout(new Promise<string | null>((resolve) => {
      channel.port1.onmessage = (event: MessageEvent<{ version?: string }>) => resolve(event.data?.version ?? null);
      worker.postMessage("GET_VERSION", [channel.port2]);
    }), 1500, "No responde el servicio sin conexión.");
  } catch { return null; }
  finally { channel.port1.close(); channel.port2.close(); }
}

async function waitForWorker(signal: AbortSignal): Promise<boolean> {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return false;
  const reg = await withTimeout(navigator.serviceWorker.register("/sw.js", { scope: "/" }), 30000, "No se pudo preparar el modo sin conexión.");
  // No bloquear la carga esperando a la actualización: el nuevo trabajador puede estar instalándose.
  void reg.update().catch(() => {});
  const deadline = Date.now() + 120000;
  while (Date.now() < deadline && !signal.aborted) {
    if (reg.active && await readWorkerVersion(reg.active) === GAME_VERSION) return true;
    await new Promise<void>((resolve) => window.setTimeout(resolve, 500));
  }
  if (signal.aborted) throw new DOMException("Carga cancelada", "AbortError");
  throw new Error("No se pudo activar la versión descargada. Comprueba la conexión o el espacio disponible y vuelve a intentarlo.");
}

async function decodeImage(response: Response, signal: AbortSignal): Promise<void> {
  const blob = await response.blob();
  if (signal.aborted) throw new DOMException("Carga cancelada", "AbortError");
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await withTimeout(image.decode(), 30000, "Una imagen tardó demasiado en prepararse.");
    if (!image.naturalWidth || !image.naturalHeight) throw new Error("Una imagen no se pudo preparar.");
  } finally { URL.revokeObjectURL(url); }
}

/** Descarga y comprueba todos los recursos de la versión antes de mostrar el menú. */
export async function prepareGameAssets(onProgress: (progress: LoadingProgress) => void, signal: AbortSignal): Promise<void> {
  setOfflineReady(false);
  let urls: string[];
  if (import.meta.env.PROD) {
    const manifestUrl = `/asset-manifest-${GAME_VERSION}.json`;
    const response = await fetch(manifestUrl, { signal });
    if (!response.ok) throw new Error("No se pudo obtener la lista de recursos del juego.");
    const manifest = await response.json() as AssetManifest;
    if (manifest.version !== GAME_VERSION || !Array.isArray(manifest.assets) || !manifest.assets.length || !manifest.assets.every((u) => typeof u === "string" && u.startsWith("/") && !u.startsWith("//"))) {
      throw new Error("La lista de recursos no corresponde a esta versión. Recarga y vuelve a intentarlo.");
    }
    urls = [...new Set(manifest.assets)];
  } else {
    const images = import.meta.glob<string>([
      "../assets/**/*.{webp,png,jpg,jpeg,svg,woff2}",
      "!../assets/sprites/{golem,wisp,miretoad,warboar,mossling,faefox,thornhare,barkling,slime,bat,goblin,wolf,skeleton,spider}_ko.webp",
    ], { eager: true, query: "?url", import: "default" });
    urls = [...new Set(Object.values(images))];
  }
  const workerPromise = waitForWorker(signal);
  // Adjuntar un manejador inmediato para evitar rechazos no atendidos mientras se descargan los archivos.
  void workerPromise.catch(() => {});
  const cache = typeof caches !== "undefined" ? await caches.open(CACHE_NAME) : null;
  let done = 0;
  let next = 0;
  const total = urls.length + 1;
  onProgress({ done, total, message: "Preparando los recursos del juego…" });
  const run = async () => {
    while (next < urls.length) {
      if (signal.aborted) throw new DOMException("Carga cancelada", "AbortError");
      const url = urls[next++];
      try {
        let response = await cache?.match(url);
        const wasCached = !!response?.ok;
        if (!response || !response.ok) {
          response = await withTimeout(fetch(url, { signal }), 60000, "La descarga tardó demasiado.");
          if (!response.ok || response.type === "opaque") throw new Error(`Respuesta ${response.status}`);
        }
        if (/\.(webp|png|jpe?g|gif|svg)(?:\?|$)/i.test(url)) await decodeImage(response.clone(), signal);
        else await response.clone().arrayBuffer();
        if (cache && !wasCached) await cache.put(url, response);
      } catch (error) {
        if (signal.aborted) throw error;
        await cache?.delete(url);
        throw new Error(`No se pudo descargar o preparar un recurso (${url.split("/").pop()}). Comprueba la conexión o el espacio disponible.`);
      }
      done++;
      onProgress({ done, total, message: `Preparando ilustraciones y recursos: ${done} de ${urls.length}` });
    }
  };
  await Promise.all(Array.from({ length: Math.min(6, urls.length) }, () => run()));
  onProgress({ done, total, message: "Comprobando la disponibilidad sin conexión…" });
  const offline = await workerPromise;
  if (document.fonts) await withTimeout(document.fonts.ready, 10000, "No se pudieron preparar las letras del juego.");
  setOfflineReady(offline && !!cache);
  onProgress({ done: total, total, message: offline ? "Todo listo para partir" : "Recursos listos para partir" });
}
