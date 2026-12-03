import { useEffect, useMemo, useState } from "react";
import * as audio from "../game/audio";
import { EARTH_HEROES, PROLOGUE_SCRIPT } from "../game/heroes13";
import { masterLook } from "../game/masters";
import { GIcon } from "./GameIcons";
import { Icon } from "./Icons";
import { Chibi } from "./Sprites";
import { IMG, Motes } from "./ui";

const SPEAKER_HERO_MAP: Record<string, string> = Object.fromEntries(
  EARTH_HEROES.map((h) => [h.name, h.id])
);

export default function PrologueScreen({
  onFinish,
  onBack,
}: {
  onFinish: () => void;
  onBack: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [flashColor, setFlashColor] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);

  const beat = PROLOGUE_SCRIPT[idx];
  const fullText = beat.text;
  const doneTyping = charCount >= fullText.length;

  // Efectos dramáticos por escena y línea
  useEffect(() => {
    setCharCount(0);
    if (beat.sfx) audio.sfx(beat.sfx);
    if (beat.flash) {
      setFlashColor(beat.flash);
      const t = window.setTimeout(() => setFlashColor(null), 520);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [idx, beat]);

  useEffect(() => {
    if (!beat.shake || !audio.settings.motion) {
      setShaking(false);
      return;
    }
    setShaking(true);
    const t = window.setTimeout(() => setShaking(false), 520);
    return () => clearTimeout(t);
  }, [idx, beat]);

  // Música ambiental según acto del prólogo
  useEffect(() => {
    if (beat.scene === "earth_bus") audio.play("map");
    else if (beat.scene === "ravine_crash") audio.play("dungeon");
    else if (beat.scene === "astral_god") audio.play("title");
    else audio.play("town");
  }, [beat.scene]);

  // Máquina de escribir fluida
  useEffect(() => {
    if (doneTyping) return;
    const t = window.setTimeout(() => {
      setCharCount((c) => Math.min(fullText.length, c + 2));
    }, 22);
    return () => clearTimeout(t);
  }, [charCount, doneTyping, fullText]);

  // Avance automático opcional
  useEffect(() => {
    if (!autoPlay || !doneTyping) return;
    const t = window.setTimeout(() => {
      if (idx < PROLOGUE_SCRIPT.length - 1) setIdx((i) => i + 1);
      else onFinish();
    }, 2600);
    return () => clearTimeout(t);
  }, [autoPlay, doneTyping, idx, onFinish]);

  const advanceBeat = () => {
    audio.unlock();
    if (!doneTyping) {
      setCharCount(fullText.length);
      return;
    }
    audio.sfx("click");
    if (idx < PROLOGUE_SCRIPT.length - 1) {
      setIdx((i) => i + 1);
    } else {
      onFinish();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter" || e.key === "ArrowRight") {
        e.preventDefault();
        advanceBeat();
      } else if (e.key === "ArrowLeft" && idx > 0) {
        e.preventDefault();
        setIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const sceneBg = useMemo(() => {
    switch (beat.scene) {
      case "earth_bus":
        return {
          img: IMG.forest,
          overlay:
            "linear-gradient(180deg, rgba(35,18,12,.58) 0%, rgba(58,32,14,.32) 45%, rgba(8,10,22,.94) 100%)",
          filter: "saturate(1.15) sepia(0.18)",
        };
      case "ravine_crash":
        return {
          img: IMG.abyss,
          overlay:
            "linear-gradient(180deg, rgba(22,6,12,.78) 0%, rgba(12,8,18,.68) 50%, rgba(3,4,10,.97) 100%)",
          filter: "contrast(1.18) brightness(0.75)",
        };
      case "astral_god":
        return {
          img: IMG.portal,
          overlay:
            "radial-gradient(ellipse at 50% 35%, rgba(90,140,255,.18) 0%, rgba(10,16,42,.72) 60%, rgba(5,8,20,.95) 100%)",
          filter: "saturate(1.2)",
        };
      case "central_summon":
      default:
        return {
          img: IMG.guild,
          overlay:
            "linear-gradient(180deg, rgba(16,20,46,.45) 0%, rgba(14,18,40,.55) 50%, rgba(6,9,24,.95) 100%)",
          filter: "saturate(1.1)",
        };
    }
  }, [beat.scene]);

  const speakerAvatar = useMemo(() => {
    if (beat.isNarrator) {
      return (
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-400/15 border border-amber-300/45 flex items-center justify-center shrink-0">
          <GIcon name="scroll" size={30} />
        </div>
      );
    }
    if (beat.speaker.startsWith("Aurelion")) {
      return (
        <img
          src={IMG.logo}
          alt="Aurelion"
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-yellow-200 shadow-lg shrink-0"
          style={{ boxShadow: "0 0 24px rgba(243,201,105,.65)" }}
        />
      );
    }
    const hid = SPEAKER_HERO_MAP[beat.speaker];
    if (hid) {
      const h = EARTH_HEROES.find((x) => x.id === hid)!;
      return (
        <div
          className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-yellow-300/45 shrink-0 flex items-center justify-center"
          style={{ background: "radial-gradient(circle at 50% 35%, rgba(243,201,105,.28), #0c1228)" }}
        >
          <Chibi look={h.look} size={66} className="mt-2" />
        </div>
      );
    }
    const rulerLook =
      beat.speaker.includes("Odalys")
        ? masterLook("aventureros", "Odalys Verhart")
        : beat.speaker.includes("Ysolde")
        ? masterLook("magos", "Ysolde Varn")
        : {
            skin: "#f2cfa8",
            hair: "#e2b84a",
            hairStyle: 4,
            eyes: "#3a7ae0",
            c1: "#8a2438",
            c2: "#ffe28a",
            outfit: "noble" as const,
            weapon: "sword" as const,
            acc: "crown" as const,
          };
    return (
      <div
        className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden border border-sky-300/45 shrink-0 flex items-center justify-center"
        style={{ background: "radial-gradient(circle at 50% 35%, rgba(120,180,255,.25), #0c1228)" }}
      >
        <Chibi look={rulerLook} size={66} className="mt-2" />
      </div>
    );
  }, [beat]);

  return (
    <div
      className={`fixed inset-0 overflow-hidden select-none flex flex-col justify-between ${
        shaking ? "shake-b" : ""
      }`}
      style={{ background: "#050712" }}
      onClick={advanceBeat}
    >
      {/* Escenario visual del acto */}
      <img
        key={beat.scene}
        src={sceneBg.img}
        alt=""
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover screen-in kb"
        style={{ filter: sceneBg.filter }}
      />
      <div className="absolute inset-0 pointer-events-none" style={{ background: sceneBg.overlay }} />

      {(beat.scene === "astral_god" || beat.scene === "central_summon") && <Motes n={28} />}

      {flashColor && (
        <div
          className="absolute inset-0 z-30 pointer-events-none screen-flash"
          style={{ background: flashColor }}
        />
      )}

      {/* Barra superior del prólogo */}
      <div
        className="relative z-20 p-3 sm:p-5 flex items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button
            className="btn btn-sm"
            onClick={() => {
              audio.sfx("back");
              onBack();
            }}
          >
            <Icon name="back" size={14} /> Menú
          </button>
          <span className="chip !bg-black/55 !border-yellow-300/40 text-amber-100 !px-3 !py-1 text-xs">
            {beat.act}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            className={`btn btn-sm ${autoPlay ? "btn-gold" : ""}`}
            onClick={() => {
              audio.unlock();
              audio.sfx("click");
              setAutoPlay((a) => !a);
            }}
          >
            {autoPlay ? "Auto: Sí" : "Auto"}
          </button>
          <button
            className="btn btn-sm"
            onClick={() => {
              audio.unlock();
              audio.sfx("click");
              onFinish();
            }}
          >
            Saltar historia <Icon name="next" size={14} />
          </button>
        </div>
      </div>

      {/* Ilustración central sutil cuando habla el Dios de Aurelion o en la Convocatoria */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-6 pointer-events-none">
        {beat.scene === "astral_god" && (
          <div className="text-center screen-in">
            <img
              src={IMG.loading}
              alt="Los trece amigos ante el horizonte astral"
              className="w-72 sm:w-96 max-w-[82vw] rounded-2xl border border-yellow-300/45 shadow-2xl mx-auto opacity-90"
              style={{ boxShadow: "0 0 42px rgba(243,201,105,.32)" }}
            />
          </div>
        )}
      </div>

      {/* Caja de diálogo / narración estilo novela visual RPG */}
      <div className="relative z-20 p-3 sm:p-6 max-w-4xl w-full mx-auto">
        <div
          className={`panel p-4 sm:p-5 border-2 transition-colors ${
            beat.isNarrator
              ? "border-amber-300/40 bg-slate-950/90"
              : beat.speaker.startsWith("Aurelion")
              ? "border-yellow-300/75 bg-indigo-950/90"
              : "border-sky-300/45 bg-slate-900/90"
          }`}
        >
          <div className="flex items-start gap-3 sm:gap-4">
            {speakerAvatar}

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`font-title font-extrabold text-sm sm:text-base ${
                      beat.isNarrator || beat.speaker.startsWith("Aurelion")
                        ? "gold-text"
                        : "text-sky-200"
                    }`}
                  >
                    {beat.speaker}
                  </span>
                  {beat.role && (
                    <span className="text-[11px] text-blue-100/65">· {beat.role}</span>
                  )}
                </div>
                <span className="text-[11px] opacity-55 tabular-nums">
                  {idx + 1} / {PROLOGUE_SCRIPT.length}
                </span>
              </div>

              <p
                className={`text-sm sm:text-base leading-relaxed min-h-[3.6rem] ${
                  beat.isNarrator ? "italic text-amber-50/95" : "text-white"
                }`}
              >
                {fullText.slice(0, charCount)}
                {!doneTyping && <span className="inline-block w-1.5 h-4 ml-0.5 bg-amber-300 animate-pulse align-middle" />}
              </p>
            </div>
          </div>

          <div
            className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-xs"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="btn btn-sm"
              disabled={idx === 0}
              onClick={() => {
                audio.sfx("click");
                setIdx((i) => Math.max(0, i - 1));
              }}
            >
              <Icon name="back" size={13} /> Anterior
            </button>

            <span className="text-[11px] text-amber-200/80 hidden sm:inline">
              Toca la pantalla o pulsa Espacio para continuar
            </span>

            <button className="btn btn-gold btn-sm" onClick={advanceBeat}>
              {!doneTyping
                ? "Mostrar texto"
                : idx === PROLOGUE_SCRIPT.length - 1
                ? "Elegir entre los 13 héroes"
                : "Continuar"}{" "}
              <Icon name="next" size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
