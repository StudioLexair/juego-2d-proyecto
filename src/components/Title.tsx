import { useEffect, useState } from "react";
import { GAME_NAME, GAME_SUB, RANKS } from "../game/core";
import * as audio from "../game/audio";
import { GAME_VERSION, hasUnseenNews } from "../game/version";
import { Icon } from "./Icons";
import { GIcon } from "./GameIcons";
import { NewsModal, SettingsModal } from "./Modals";
import { IMG, Motes } from "./ui";

export interface SaveSummary {
  name: string;
  day: number;
  rankIdx: number;
}

export function TitleScreen({
  hasSave,
  saveInfo,
  onNew,
  onContinue,
  onClearSave,
}: {
  hasSave: boolean;
  saveInfo: SaveSummary | null;
  onNew: () => void;
  onContinue: () => void;
  onClearSave: () => void;
}) {
  const [openNews, setOpenNews] = useState(false);
  const [openCfg, setOpenCfg] = useState(false);
  const [unseen, setUnseen] = useState(() => hasUnseenNews());
  const [motionOn, setMotionOn] = useState(audio.settings.motion);
  const [camOffset, setCamOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    return audio.subscribeSettings(() => setMotionOn(audio.settings.motion));
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!motionOn) return;
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    setCamOffset({ x: -nx * 10, y: -ny * 7 });
  };

  return (
    <div
      className="fixed inset-0 overflow-hidden select-none"
      onPointerMove={handlePointerMove}
      style={{ background: "#060919" }}
    >
      {/* Escenario con efecto de entrada de cámara + ligero paralaje */}
      <div
        className="absolute inset-0 transition-transform duration-500 ease-out"
        style={{
          transform: motionOn ? `translate3d(${camOffset.x}px, ${camOffset.y}px, 0)` : undefined,
        }}
      >
        <img
          src={IMG.title}
          alt=""
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover ${
            motionOn ? "title-camera-enter" : ""
          }`}
        />
      </div>

      {/* Atmósfera y viñeta real para destacar el nuevo título central */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at 50% 34%, rgba(10,16,42,.22) 0%, rgba(6,10,26,.68) 62%, rgba(4,6,18,.9) 100%)",
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-44 pointer-events-none"
        style={{ background: "linear-gradient(to top, rgba(4,6,18,.92), transparent)" }}
      />

      {motionOn && <Motes n={26} />}

      {/* Contenido central coreografiado: 1º Cámara → 2º Emblema y Título → 3º Botones */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-5 py-6 text-center">
        {/* Nuevo Emblema Astral de las Trece Estrellas (sin armas) */}
        <div className="title-emblem-enter relative mb-3 sm:mb-4">
          <div
            className="absolute -inset-4 rounded-full pointer-events-none opacity-75 blur-xl"
            style={{ background: "radial-gradient(circle, rgba(243,201,105,.55), rgba(62,166,255,.2) 55%, transparent 75%)" }}
          />
          <svg
            viewBox="0 0 140 140"
            className={`absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)] pointer-events-none ${
              motionOn ? "crest-ring-spin" : ""
            }`}
          >
            <circle cx="70" cy="70" r="65" fill="none" stroke="rgba(243,201,105,.45)" strokeWidth="1" strokeDasharray="5 5" />
            <circle cx="70" cy="70" r="60" fill="none" stroke="rgba(255,244,194,.22)" strokeWidth="0.8" />
          </svg>
          <img
            src={IMG.logo}
            alt="Emblema de Aurelion"
            draggable={false}
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-yellow-200/75 shadow-2xl"
            style={{ boxShadow: "0 0 38px rgba(243,201,105,.5), 0 10px 26px rgba(0,0,0,.65)" }}
          />
        </div>

        {/* Título rediseñado con relieve dorado y destello */}
        <div className="title-heading-enter max-w-2xl">
          <div className="flex items-center justify-center gap-2.5 text-[10px] sm:text-xs uppercase tracking-[0.34em] text-amber-200/85 font-bold mb-1">
            <span className="w-8 sm:w-12 h-px bg-gradient-to-r from-transparent to-amber-300/70" />
            <span>✦ XIII Estrellas ✦</span>
            <span className="w-8 sm:w-12 h-px bg-gradient-to-l from-transparent to-amber-300/70" />
          </div>

          <h1 className="font-title aurelion-hero-title text-5xl sm:text-7xl md:text-8xl font-extrabold leading-none select-none">
            {GAME_NAME}
          </h1>

          {/* Ornamento divisor bajo el título */}
          <div className="flex items-center justify-center gap-3 my-2 sm:my-2.5">
            <span className="w-14 sm:w-24 h-[1.5px] bg-gradient-to-r from-transparent via-amber-300/80 to-amber-200" />
            <span className="text-amber-200 text-xs leading-none">◆</span>
            <span className="w-14 sm:w-24 h-[1.5px] bg-gradient-to-l from-transparent via-amber-300/80 to-amber-200" />
          </div>

          <div
            className="font-title text-sm sm:text-xl text-amber-50/95 tracking-[0.22em] uppercase font-semibold"
            style={{ textShadow: "0 2px 10px rgba(0,0,0,.95)" }}
          >
            {GAME_SUB}
          </div>

          <p
            className="mt-2.5 text-xs sm:text-sm text-blue-100/85 max-w-md mx-auto leading-relaxed"
            style={{ textShadow: "0 2px 8px rgba(0,0,0,.95)" }}
          >
            Eres el decimotercer héroe de un mundo vivo que avanza con o sin ti.
          </p>
        </div>

        {/* Botonera escalonada — entra DESPUÉS del título y la cámara */}
        <div className="mt-6 sm:mt-7 w-full max-w-xs sm:max-w-sm flex flex-col gap-2.5">
          <button
            className="menu-btn-enter menu-delay-1 btn btn-gold !py-3.5 !text-base sm:!text-lg tracking-wide shadow-xl"
            onClick={() => {
              audio.unlock();
              audio.sfx("click");
              onNew();
            }}
          >
            <GIcon name="star" size={20} className="mr-1" />
            Nueva partida
          </button>

          <button
            className="menu-btn-enter menu-delay-2 btn !py-3 flex flex-col !gap-0.5"
            disabled={!hasSave}
            onClick={() => {
              audio.unlock();
              audio.sfx("click");
              onContinue();
            }}
          >
            <span className="flex items-center gap-1.5 text-sm sm:text-base font-extrabold">
              <GIcon name="scroll" size={19} />
              Continuar
            </span>
            {hasSave && saveInfo && (
              <span className="text-[11px] font-semibold text-amber-200/85">
                {saveInfo.name} · Rango {RANKS[saveInfo.rankIdx]?.id ?? "G"} · Día {saveInfo.day}
              </span>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              className="menu-btn-enter menu-delay-3 btn !py-2.5 relative"
              onClick={() => {
                audio.unlock();
                audio.sfx("click");
                setOpenNews(true);
                setUnseen(false);
              }}
            >
              <Icon name="bell" size={16} className="text-amber-200" />
              <span>Novedades</span>
              {unseen && (
                <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[9px] font-black tracking-wider shadow">
                  NUEVO
                </span>
              )}
            </button>

            <button
              className="menu-btn-enter menu-delay-4 btn !py-2.5"
              onClick={() => {
                audio.unlock();
                audio.sfx("click");
                setOpenCfg(true);
              }}
            >
              <Icon name="gear" size={16} className="text-sky-200" />
              <span>Configuración</span>
            </button>
          </div>
        </div>
      </div>

      {/* Pie de pantalla con insignia de versión */}
      <div className="menu-btn-enter menu-delay-4 absolute bottom-3 inset-x-4 z-10 flex items-center justify-between text-[11px] text-blue-100/65">
        <button
          onClick={() => {
            audio.unlock();
            audio.sfx("click");
            setOpenNews(true);
            setUnseen(false);
          }}
          className="chip !bg-black/45 !border-yellow-300/30 hover:!border-yellow-300/70 text-amber-100/90 cursor-pointer transition"
        >
          Versión {GAME_VERSION}
        </button>
        <span className="hidden sm:inline">AURELION · Crónicas de las Trece Estrellas</span>
      </div>

      {openNews && <NewsModal onClose={() => setOpenNews(false)} />}
      {openCfg && (
        <SettingsModal
          onClose={() => setOpenCfg(false)}
          hasSave={hasSave}
          onClearSave={onClearSave}
        />
      )}
    </div>
  );
}
