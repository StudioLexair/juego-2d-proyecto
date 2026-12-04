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

export function setOfflineReady(ready: boolean): void {
  swReady = ready;
  notify();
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

  // El estado sin conexión solo se marca listo cuando la carga completa lo verifica.
}
