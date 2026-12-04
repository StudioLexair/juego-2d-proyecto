import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_CACHE_VERSION = "1.15.0";

function collectFiles(dir: string, base = dir): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full, base));
    else {
      const rel = "/" + path.relative(base, full).replace(/\\/g, "/");
      if (rel !== "/sw.js" && rel !== "/_headers") out.push(rel);
    }
  }
  return out;
}

function aurelionOfflinePwa(): Plugin {
  return {
    name: "aurelion-offline-pwa",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(__dirname, "dist");
      if (!fs.existsSync(distDir)) return;
      const assets = Array.from(new Set(["/", ...collectFiles(distDir)]));
      const swCode = `/* AURELION Offline-First Service Worker v${APP_CACHE_VERSION} */
const CACHE_NAME = "aurelion-offline-v${APP_CACHE_VERSION}";
const FONT_CACHE = "aurelion-fonts-v1";
const PRECACHE = ${JSON.stringify(assets)};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith("aurelion-offline-") && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Cache-First para Google Fonts para conservar tipografía offline
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    event.respondWith(
      caches.open(FONT_CACHE).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        try {
          const res = await fetch(req);
          if (res.ok) cache.put(req, res.clone());
          return res;
        } catch {
          return new Response("", { status: 408 });
        }
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // Navegación principal: sirve al instante desde caché (Offline-First) y actualiza en segundo plano
  if (req.mode === "navigate" || url.pathname === "/" || url.pathname === "/index.html") {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = (await cache.match("/index.html")) || (await cache.match("/"));
        const netPromise = fetch(req)
          .then((res) => {
            if (res && res.ok) cache.put("/index.html", res.clone());
            return res;
          })
          .catch(() => null);
        if (cached) {
          event.waitUntil(netPromise);
          return cached;
        }
        const net = await netPromise;
        return net || new Response("Sin conexión", { status: 503 });
      })
    );
    return;
  }

  // Todos los recursos del juego (/assets/*, iconos, manifest): Cache-First estricto (0 descargas repetidas)
  event.respondWith(
    caches.match(req).then(async (cached) => {
      if (cached) return cached;
      try {
        const res = await fetch(req);
        if (res && res.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(req, res.clone());
        }
        return res;
      } catch {
        const fallback = await caches.match(url.pathname);
        return fallback || new Response("", { status: 408 });
      }
    })
  );
});
`;
      fs.writeFileSync(path.join(distDir, "sw.js"), swCode, "utf-8");
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), aurelionOfflinePwa()],
  server: {
    host: "0.0.0.0",
    allowedHosts: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
});
