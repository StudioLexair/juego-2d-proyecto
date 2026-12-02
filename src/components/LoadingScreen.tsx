import { useEffect, useState } from "react";
import { GAME_NAME, GAME_SUB } from "../game/core";
import { GAME_VERSION } from "../game/version";
import { IMG, Motes } from "./ui";

// Miniatura difuminada instantánea (0 ms) para evitar parpadeo negro antes de decodificar la ilustración HD
const TINY_HORIZON =
  "data:image/webp;base64,UklGRqIBAABXRUJQVlA4IJYBAABwCACdASooABcAPqlMnkwmJCKiJWswwBUJaACdMscIt0AvkqYyUCe+vg2HwCKj0qb8qVuH6bPVIvc61Ou8s9rjxMgAeqPeClY3gXuAAP51ue5RbbrG9YgTEvFLgBgmQHrAgyKCFwNiV2yr6jWf0VeyiVbKrhXEE2xhExAaG6gruNQFPyj+ItDX6vtFpZF6+KCrXTRFgCtcqZ64JNKmfC+WkDJ04dko8FojwO7dg59UlbxxQPcQJrqeoK3RFUnhFZYnCL/xG1DXoFiC80g7Qz4vmrWyA8hIKxe9izNP5DfeqGmdZe9ZzLGtvZ1LXlHRR91cuAKhtZiZQHV18bXaG3QmRLfyCM858FdBzmCYsdXqZ7pXoM4uGJBPtqYzZeQRzbkEf64tVj3RFphXaagJlUfY/dSy9jmQ8+nfOGPhvXO4bvD5z1gti748IE0dVGeooPXsV5gG7fOx8sbkNiWAjN1fhJZ2ViR7WlQSoZ+5HW5OXnnCic6LawXqOyOQ/rAb+NtgbvDRvaogEtw+vxChfE0Pr8vlIEAA";

const STAGES: [number, string][] = [
  [0, "Contemplando el horizonte de Aurelion…"],
  [25, "Despertando las veinticuatro regiones…"],
  [52, "Preparando gremios, mapas y mazmorras…"],
  [78, "Alineando las Trece Estrellas…"],
  [98, "Todo listo para partir"],
];

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().catch(() => {}).finally(resolve);
      } else {
        resolve();
      }
    };
    img.onerror = () => resolve();
    img.src = src;
  });
}

export default function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [pct, setPct] = useState(0);
  const [heroBgReady, setHeroBgReady] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const MIN_DURATION = 4600; // Mínimo 4.6 segundos; si los assets tardan más, espera a que terminen
    const startTime = performance.now();

    // Prioridad máxima para el arte de la pantalla de carga y el nuevo emblema
    preloadImage(IMG.loading).then(() => {
      if (!cancelled) setHeroBgReady(true);
    });

    const allUrls = Array.from(new Set(Object.values(IMG)));
    const totalTasks = allUrls.length + 1; // +1 por tipografías del documento
    let completedTasks = 0;

    const bump = () => {
      completedTasks = Math.min(totalTasks, completedTasks + 1);
    };

    allUrls.forEach((url) => {
      preloadImage(url).finally(bump);
    });

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((r) => setTimeout(r, 2500)),
      ]).finally(bump);
    } else {
      bump();
    }

    let raf = 0;
    let finished = false;

    const tick = (now: number) => {
      if (cancelled || finished) return;
      const elapsed = now - startTime;
      // Curva orgánica sobre el tiempo mínimo (4.6 s)
      const tRaw = Math.min(1, elapsed / MIN_DURATION);
      const tEased = 1 - Math.pow(1 - tRaw, 1.45);
      const assetRatio = completedTasks / totalTasks;

      // Si ya cargó todo de caché, avanza suave durante 4.6 s; si aún descarga, respeta la carga real
      const combined = completedTasks >= totalTasks
        ? tEased
        : Math.min(Math.max(assetRatio, tEased * 0.88), 0.96);

      const nextPct = Math.min(100, Math.round(combined * 100));
      setPct((prev) => (nextPct > prev ? nextPct : prev));

      if (completedTasks >= totalTasks && tRaw >= 1) {
        finished = true;
        setPct(100);
        setTimeout(() => {
          if (cancelled) return;
          setLeaving(true);
          setTimeout(() => {
            if (!cancelled) onComplete();
          }, 560);
        }, 260);
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, [onComplete]);

  let stageLabel = STAGES[0][1];
  for (const [threshold, text] of STAGES) {
    if (pct >= threshold) stageLabel = text;
  }

  return (
    <div
      className={`fixed inset-0 z-[300] overflow-hidden select-none transition-opacity duration-500 ${
        leaving ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ background: "#070b18" }}
    >
      {/* Capa base instantánea para que jamás se vea pantalla vacía */}
      <div
        className="absolute inset-0 bg-cover bg-center scale-105"
        style={{
          backgroundImage: `url(${TINY_HORIZON})`,
          filter: "blur(18px) saturate(1.15)",
        }}
      />

      {/* Ilustración principal: 13 héroes descansando sin armas mirando al horizonte */}
      <img
        src={IMG.loading}
        alt="Los trece héroes descansando frente al horizonte"
        fetchPriority="high"
        draggable={false}
        onLoad={() => setHeroBgReady(true)}
        className={`absolute inset-0 w-full h-full object-cover object-center loading-horizon-pan transition-opacity duration-700 ${
          heroBgReady ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Viñeta cinematográfica suave que deja completamente limpia la silueta de los 13 héroes */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,10,26,.48) 0%, rgba(6,10,26,0) 26%, rgba(6,10,26,.06) 62%, rgba(5,8,20,.88) 100%)",
        }}
      />

      <Motes n={20} />

      {/* Encabezado sutil superior */}
      <div className="relative z-10 pt-5 sm:pt-7 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={IMG.logo}
            alt="Emblema de Aurelion"
            draggable={false}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl border border-yellow-300/45 shadow-lg"
            style={{ boxShadow: "0 0 22px rgba(243,201,105,.38)" }}
          />
          <div>
            <div className="font-title text-lg sm:text-xl font-extrabold gold-text tracking-wider leading-none">
              {GAME_NAME}
            </div>
            <div className="text-[11px] sm:text-xs text-amber-100/80 tracking-widest uppercase mt-0.5">
              {GAME_SUB}
            </div>
          </div>
        </div>
        <span className="chip !bg-black/45 !border-yellow-300/35 text-amber-100/90 !px-3 !py-1">
          Versión {GAME_VERSION}
        </span>
      </div>

      {/* Barra de carga inferior ornamentada */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-5 sm:px-10 pb-6 sm:pb-8 pt-10">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-end justify-between gap-3 mb-2">
            <span
              className="text-xs sm:text-sm font-bold text-amber-50/95 tracking-wide"
              style={{ textShadow: "0 2px 8px rgba(0,0,0,.95)" }}
            >
              {stageLabel}
            </span>
            <span
              className="font-title text-sm sm:text-base font-extrabold gold-text tabular-nums"
              style={{ filter: "drop-shadow(0 2px 6px #000)" }}
            >
              {pct}%
            </span>
          </div>

          <div className="loading-bar-shell">
            <div
              className="loading-bar-fill shine-bar"
              style={{ width: `${pct}%` }}
            />
            <div
              className="loading-bar-spark"
              style={{ left: `${Math.max(2, Math.min(99, pct))}%` }}
            />
          </div>

          <div className="mt-2.5 text-center text-[11px] text-blue-100/70 tracking-wide" style={{ textShadow: "0 1px 4px #000" }}>
            Trece destinos bajo un mismo cielo · El mundo guarda tu progreso automáticamente
          </div>
        </div>
      </div>
    </div>
  );
}
