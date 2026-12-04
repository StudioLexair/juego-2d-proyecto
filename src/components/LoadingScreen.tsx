import { useEffect, useRef, useState } from "react";
import { GAME_NAME, GAME_SUB } from "../game/core";
import { GAME_VERSION } from "../game/version";
import { prepareGameAssets } from "../game/preload";
import { IMG, Motes } from "./ui";

// Miniatura difuminada instantánea (0 ms) para evitar parpadeo negro antes de decodificar la ilustración HD
const TINY_HORIZON =
  "data:image/webp;base64,UklGRqIBAABXRUJQVlA4IJYBAABwCACdASooABcAPqlMnkwmJCKiJWswwBUJaACdMscIt0AvkqYyUCe+vg2HwCKj0qb8qVuH6bPVIvc61Ou8s9rjxMgAeqPeClY3gXuAAP51ue5RbbrG9YgTEvFLgBgmQHrAgyKCFwNiV2yr6jWf0VeyiVbKrhXEE2xhExAaG6gruNQFPyj+ItDX6vtFpZF6+KCrXTRFgCtcqZ64JNKmfC+WkDJ04dko8FojwO7dg59UlbxxQPcQJrqeoK3RFUnhFZYnCL/xG1DXoFiC80g7Qz4vmrWyA8hIKxe9izNP5DfeqGmdZe9ZzLGtvZ1LXlHRR91cuAKhtZiZQHV18bXaG3QmRLfyCM858FdBzmCYsdXqZ7pXoM4uGJBPtqYzZeQRzbkEf64tVj3RFphXaagJlUfY/dSy9jmQ8+nfOGPhvXO4bvD5z1gti748IE0dVGeooPXsV5gG7fOx8sbkNiWAjN1fhJZ2ViR7WlQSoZ+5HW5OXnnCic6LawXqOyOQ/rAb+NtgbvDRvaogEtw+vxChfE0Pr8vlIEAA";

export default function LoadingScreen({ onComplete }: { onComplete: () => void }) {
  const [pct, setPct] = useState(0);
  const [stageLabel, setStageLabel] = useState("Preparando el viaje…");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [heroBgReady, setHeroBgReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;

  useEffect(() => {
    const controller = new AbortController();
    let finishTimer = 0;
    let leaveTimer = 0;
    setPct(0);
    setError("");
    setLeaving(false);
    prepareGameAssets(({ done, total, message }) => {
      if (controller.signal.aborted) return;
      setPct(Math.floor((done / Math.max(1, total)) * 100));
      setStageLabel(message);
    }, controller.signal).then(() => {
      if (controller.signal.aborted) return;
      finishTimer = window.setTimeout(() => {
        setLeaving(true);
        leaveTimer = window.setTimeout(() => doneRef.current(), 560);
      }, 400);
    }).catch((reason: unknown) => {
      if (controller.signal.aborted) return;
      setError(reason instanceof Error ? reason.message : "No se pudieron preparar los recursos.");
      setStageLabel("No se ha completado la descarga.");
    });
    return () => {
      controller.abort();
      window.clearTimeout(finishTimer);
      window.clearTimeout(leaveTimer);
    };
  }, [attempt]);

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

      {/* Los trece amigos aparecen juntos con sus ilustraciones propias. */}
      <picture><source media="(max-width: 600px)" srcSet={IMG.loadingMobile} /><img
        src={IMG.loading}
        alt="Los trece héroes reunidos frente al horizonte de Aurelion"
        fetchPriority="high"
        draggable={false}
        onLoad={() => setHeroBgReady(true)}
        className={`absolute inset-0 w-full h-full object-cover object-center loading-horizon-pan transition-opacity duration-700 ${
          heroBgReady ? "opacity-100" : "opacity-0"
        }`}
      /></picture>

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
        <span className="chip !bg-black/45 !border-yellow-300/35 text-amber-100/90 !px-3 !py-1 whitespace-nowrap">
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

          <div className="loading-bar-shell" role="progressbar" aria-label="Carga de recursos" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
            <div
              className="loading-bar-fill shine-bar"
              style={{ width: `${pct}%` }}
            />
            <div
              className="loading-bar-spark"
              style={{ left: `${Math.max(2, Math.min(99, pct))}%` }}
            />
          </div>

          {error && (
            <div className="mt-4 panel p-3 text-center text-sm text-amber-50" role="alert">
              <p>{error}</p>
              <button className="btn btn-gold mt-2" onClick={() => setAttempt((n) => n + 1)}>Reintentar descarga</button>
            </div>
          )}
          <div className="mt-2.5 text-center text-[11px] text-blue-100/70 tracking-wide" style={{ textShadow: "0 1px 4px #000" }}>
            Trece destinos bajo un mismo cielo · El mundo guarda tu progreso automáticamente
          </div>
        </div>
      </div>
    </div>
  );
}
