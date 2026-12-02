// Gestión PWA Offline-First e instalación de aplicación
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let swReady = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((fn) => fn());
}

export function subscribePwa(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function canInstallPwa(): boolean {
  return deferredPrompt !== null;
}

export function isOfflineReady(): boolean {
  return swReady;
}

export async function triggerInstallPwa(): Promise<boolean> {
  if (!deferredPrompt) return false;
  const ev = deferredPrompt;
  deferredPrompt = null;
  notify();
  await ev.prompt();
  const choice = await ev.userChoice;
  notify();
  return choice.outcome === "accepted";
}

export async function initPwa(): Promise<void> {
  if (typeof window === "undefined") return;

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    notify();
  });

  if (!("serviceWorker" in navigator)) return;

  // En desarrollo no registramos SW de caché estricto para no interferir con HMR
  if (!import.meta.env.PROD) return;

  try {
    const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    if (reg.active) {
      swReady = true;
      notify();
    }
    navigator.serviceWorker.ready.then(() => {
      swReady = true;
      notify();
    });
    reg.addEventListener("updatefound", () => {
      const installing = reg.installing;
      if (!installing) return;
      installing.addEventListener("statechange", () => {
        if (installing.state === "installed") {
          swReady = true;
          if (navigator.serviceWorker.controller) {
            installing.postMessage("SKIP_WAITING");
          }
          notify();
        }
      });
    });
  } catch {
    /* navegador sin soporte SW en este contexto */
  }
}
