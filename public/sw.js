// En modo desarrollo Vite sobrescribe este archivo en el build final con la lista completa de assets.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
