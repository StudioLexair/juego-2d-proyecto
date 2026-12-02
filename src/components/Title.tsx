import { useEffect, useState } from "react";
import { CLASSES, GAME_NAME, GAME_SUB, RANKS, type ClassId, type Look } from "../game/core";
import * as audio from "../game/audio";
import { GAME_VERSION, hasUnseenNews } from "../game/version";
import { Chibi } from "./Sprites";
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

const HAIR = ["#ff7fb0", "#38c8f0", "#8fe07a", "#f0c040", "#6a4fd0", "#22273a", "#7a4a2a", "#f6f2ff", "#b8402a"];
const EYES = ["#ff5a9a", "#3a7ae0", "#2fa84f", "#ffd23a", "#b04fff", "#e03a3a", "#5ac8ff"];
const COLS = ["#d0556f", "#4f6fe0", "#4fbf6f", "#e0b53a", "#8a5be0", "#2a3f6a", "#e07a3a"];

export function CreateScreen({ onStart, onBack }: { onStart: (name: string, cls: ClassId, look: Look) => void; onBack: () => void }) {
  const [name, setName] = useState("Kaito"); const [cls, setCls] = useState<ClassId>("blade");
  const [hair, setHair] = useState(HAIR[1]); const [hs, setHs] = useState(0); const [eyes, setEyes] = useState(EYES[1]); const [c1, setC1] = useState(COLS[1]); const [skin, setSkin] = useState("#ffe0c8");
  const look: Look = { skin, hair, hairStyle: hs, eyes, c1, c2: "#ffe9a8", outfit: cls === "mage" ? "robe" : cls === "archer" ? "leather" : cls === "rogue" ? "coat" : "armor", weapon: cls === "mage" ? "staff" : cls === "archer" ? "bow" : cls === "rogue" ? "dagger" : "sword", acc: cls === "mage" ? "hat" : cls === "rogue" ? "headband" : cls === "archer" ? "ribbon" : "none" };
  const Sw = ({ cols, v, set: s }: { cols: string[]; v: string; set: (c: string) => void }) => <div className="flex gap-1.5 flex-wrap">{cols.map((c) => <button key={c} onClick={() => { audio.sfx("click"); s(c); }} className="w-7 h-7 rounded-full border-2" style={{ background: c, borderColor: v === c ? "#fff" : "rgba(255,255,255,.25)", transform: v === c ? "scale(1.2)" : undefined }} />)}</div>;
  return (
    <div className="fixed inset-0 overflow-y-auto screen-in" style={{ background: `linear-gradient(rgba(5,8,25,.8), rgba(5,8,25,.92)), url(${IMG.guild}) center/cover` }}>
      <div className="max-w-5xl mx-auto p-4 grid gap-4 md:grid-cols-[320px_1fr]">
        <div className="panel p-4 text-center md:sticky md:top-4 self-start"><div className="font-title text-xl gold-text mb-1">Tu héroe</div><div style={{ background: "radial-gradient(ellipse at center, rgba(243,201,105,.3), transparent 65%)" }}><Chibi look={look} size={260} className="sprite-idle mx-auto" /></div><div className="font-title text-2xl mt-1">{name || "Sin nombre"}</div><div className="text-xs opacity-75"><GIcon name={CLASSES[cls].icon} size={18} className="inline -mt-0.5 mr-1" />{CLASSES[cls].name} · Rango G</div></div>
        <div className="panel p-4 space-y-4">
          <div><div className="font-title gold-text mb-1">Nombre</div><input value={name} maxLength={14} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg px-3 py-2 bg-black/40 border border-yellow-400/40 outline-none font-bold" /></div>
          <div><div className="font-title gold-text mb-1">Clase</div><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{(["blade", "mage", "archer", "rogue"] as ClassId[]).map((c) => <button key={c} onClick={() => { audio.sfx("click"); setCls(c); }} className={`panel-soft p-2 text-left ${cls === c ? "ring-2 ring-yellow-300 bg-yellow-300/10" : ""}`}><GIcon name={CLASSES[c].icon} size={34} /><div className="font-bold text-sm">{CLASSES[c].name}</div><div className="text-[10px] opacity-70 leading-tight">{CLASSES[c].desc}</div></button>)}</div></div>
          <div className="grid sm:grid-cols-2 gap-3"><div><div className="font-title gold-text mb-1">Cabello</div><Sw cols={HAIR} v={hair} set={setHair} /><div className="flex gap-1.5 mt-2">{[0, 1, 2, 3, 4, 5].map((s) => <button key={s} className={`btn btn-sm ${hs === s ? "btn-gold" : ""}`} onClick={() => { audio.sfx("click"); setHs(s); }}>{s + 1}</button>)}</div></div>
            <div><div className="font-title gold-text mb-1">Ojos</div><Sw cols={EYES} v={eyes} set={setEyes} /><div className="font-title gold-text mb-1 mt-2">Atuendo</div><Sw cols={COLS} v={c1} set={setC1} /><div className="font-title gold-text mb-1 mt-2">Piel</div><Sw cols={["#ffe8d8", "#ffe0c8", "#f4d2b0", "#e6b890", "#c58c5e"]} v={skin} set={setSkin} /></div></div>
          <div className="text-xs opacity-75 panel-soft p-2">Te acompañarán <b>Lyra</b> (sanadora) y <b>Bram</b> (guardián). Todos crecen contigo.</div>
          <div className="flex justify-between"><button className="btn" onClick={() => { audio.sfx("back"); onBack(); }}><Icon name="back" size={15} /> Volver</button><button className="btn btn-gold !px-6" disabled={!name.trim()} onClick={() => { audio.sfx("levelup"); onStart(name.trim(), cls, look); }}>Comenzar la aventura <Icon name="next" size={15} /></button></div>
        </div>
      </div>
    </div>
  );
}
