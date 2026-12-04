import type React from "react";
import { useEffect, useId, useState } from "react";
import type { Look } from "../game/core";
import { getCharacterSpriteSet, MONSTER_SPRITES, type HeroSpriteSet } from "../assets/sprites";

// Mantener todas las posturas montadas evita cambios de imagen durante un ataque o caída.
function SpriteLayers({ sprites, pose, onUnavailable }: { sprites: HeroSpriteSet; pose: "idle" | "attack" | "ko"; onUnavailable: () => void }) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const sources = [...new Set([sprites.idle, sprites.attack, sprites.ko].filter((url): url is string => !!url))];
  const wanted = pose === "attack" ? sprites.attack : pose === "ko" ? sprites.ko : sprites.idle;
  const chosen = wanted && !failed.has(wanted) ? wanted : !failed.has(sprites.idle) ? sprites.idle : sources.find((url) => !failed.has(url));
  useEffect(() => { if (!chosen) onUnavailable(); }, [chosen, onUnavailable]);
  return <>{sources.map((src) => (
    <img key={src} src={src} alt="" draggable={false} loading="eager" decoding="async"
      data-sprite-active={src === chosen ? pose : undefined}
      onError={() => setFailed((old) => new Set(old).add(src))}
      className="absolute inset-0 z-10 w-full h-full object-contain pointer-events-none"
      style={{ opacity: src === chosen && !failed.has(src) ? 1 : 0 }} />
  ))}</>;
}

// Sprites chibi anime vectoriales. Cuadrícula base 64x64, renderizado suave (no pixel art).
function shade(hex: string, amt: number) {
  const h = hex.replace("#", ""); const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
  const r = f((n >> 16) & 255), g = f((n >> 8) & 255), b = f(n & 255); return `#${[r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
const OUT = "#2b1b33";

const BACK: Record<number, (c: string) => React.ReactElement | null> = {
  0: () => null,
  1: (c) => <path d="M15 24 C12 40 13 53 18 55 L46 55 C51 53 52 40 49 24Z" fill={c} stroke={OUT} strokeWidth="1.1" />,
  2: (c) => (<g fill={c} stroke={OUT} strokeWidth="1.1"><ellipse cx="11" cy="37" rx="5.5" ry="13" transform="rotate(8 11 37)" /><ellipse cx="53" cy="37" rx="5.5" ry="13" transform="rotate(-8 53 37)" /></g>),
  3: (c) => <path d="M44 16 C62 18 60 46 50 52 C53 40 50 30 44 24Z" fill={c} stroke={OUT} strokeWidth="1.1" />,
  4: (c) => <path d="M14 24 C12 38 14 44 20 44 L44 44 C50 44 52 38 50 24Z" fill={c} stroke={OUT} strokeWidth="1.1" />,
  5: (c) => <path d="M13 22 C6 40 9 56 15 59 L22 52 L28 59 L35 52 L41 59 L49 52 L54 42 C55 30 52 24 51 22Z" fill={c} stroke={OUT} strokeWidth="1.1" />,
};
const BANGS_SPIKY = "M15.5 27 C14 11 26 8 32 8 C40 8 50 11 48.5 27 C47 21 45 18 42 17 L39 23 L35 15.5 L31 23 L27 16 L24 22 L21 17 C18 19 16.5 22 15.5 27Z";
const BANGS_SMOOTH = "M15.5 27 C14 9 50 9 48.5 27 C45 20 39 17.5 33 14.5 C28 18 21 20.5 15.5 27Z";
const BANGS_SIDE = "M15.5 27 C13 10 50 8 48.5 27 C46 22 42 19 36 17 C31 21 22 22 15.5 27Z";
const BANGS_CURL = "M15 29 C12 11 23 6 33 7 C45 7 52 15 49 29 C46 23 43 21 40 20 C39 26 35 29 31 29 C28 25 27 21 24 18 C22 23 19 26 15 29Z";
const BANGS_LONG = "M15 27 C13 11 23 7 33 8 C45 8 51 17 49 28 C46 22 42 19 38 17 C33 22 25 24 15 27Z";
const BANGS_WILD = "M14.5 28 C11 12 24 5 32 6 C41 5 53 12 49.5 28 C48 22 46 18 43 17 L41 24 L37 14 L33 24 L29 13 L26 23 L22 15 L20 24 C17 21 15.5 24 14.5 28Z";

function Weapon({ w, c1, c2 }: { w: Look["weapon"]; c1: string; c2: string }) {
  switch (w) {
    case "sword": return (<g className="chibi-weapon"><polygon points="44,49 50,26 53,28 47,51" fill="#e8eef8" stroke={OUT} strokeWidth="1" /><polygon points="46,48 50.5,29 51.5,30 48,50" fill="#fff" opacity=".7" /><rect x="41" y="48" width="9" height="2.6" rx="1" transform="rotate(-18 45 49)" fill="#e0b53a" stroke={OUT} strokeWidth=".8" /><rect x="44" y="50" width="3" height="6" rx="1.2" transform="rotate(-14 45 52)" fill={c2} stroke={OUT} strokeWidth=".8" /></g>);
    case "greatsword": return (<g className="chibi-weapon"><polygon points="43,50 48,14 53,15 49,52" fill="#d6e6ff" stroke={OUT} strokeWidth="1.1" /><polygon points="45.5,48 49,18 50.5,18.5 48,50" fill="#fff" opacity=".7" /><rect x="39" y="48" width="12" height="3" rx="1.2" transform="rotate(-10 45 49)" fill="#e0b53a" stroke={OUT} strokeWidth=".8" /><rect x="44" y="51" width="3.4" height="8" rx="1.4" transform="rotate(-8 45 54)" fill={c2} stroke={OUT} strokeWidth=".8" /></g>);
    case "dagger": return (<g className="chibi-weapon"><polygon points="44,50 48,38 50.5,40 46.5,52" fill="#e8eef8" stroke={OUT} strokeWidth="1" /><rect x="43" y="49" width="7" height="2.2" rx="1" transform="rotate(-20 46 50)" fill="#7a5a3a" stroke={OUT} strokeWidth=".7" /></g>);
    case "staff": return (<g className="chibi-weapon"><rect x="45.2" y="22" width="2.6" height="38" rx="1.3" fill="#8a5a3a" stroke={OUT} strokeWidth=".9" /><circle cx="46.5" cy="19" r="5" fill={c2} stroke={OUT} strokeWidth="1" /><circle cx="46.5" cy="19" r="8" fill={c2} opacity=".25" /><circle cx="45" cy="17.5" r="1.6" fill="#fff" opacity=".9" /></g>);
    case "bow": return (<g className="chibi-weapon"><path d="M43 21 Q60 41 43 61" fill="none" stroke="#8a5a3a" strokeWidth="2.6" strokeLinecap="round" /><path d="M43 21 Q60 41 43 61" fill="none" stroke={OUT} strokeWidth=".7" /><line x1="43" y1="21" x2="43" y2="61" stroke="#f0f0f0" strokeWidth=".7" /></g>);
    case "spear": return (<g className="chibi-weapon"><rect x="46" y="12" width="2.2" height="48" rx="1" fill="#8a5a3a" stroke={OUT} strokeWidth=".8" /><polygon points="47,2 52,14 42,14" fill="#e8eef8" stroke={OUT} strokeWidth="1" /><polygon points="42,14 52,14 47,17" fill={c2} stroke={OUT} strokeWidth=".7" /></g>);
    case "book": return (<g className="chibi-weapon"><rect x="39" y="41" width="12" height="15" rx="1.5" transform="rotate(12 45 48)" fill={c2} stroke={OUT} strokeWidth="1" /><rect x="41.5" y="43.5" width="7" height="2" transform="rotate(12 45 48)" fill="#ffe27a" /><circle cx="45" cy="50" r="2" fill="#ffe27a" /></g>);
    case "shield": return (<g className="chibi-weapon"><path d="M7 39 Q15 35 23 39 L22 51 Q17 58 14 59 Q10 57 7 51Z" fill="#d0b66d" stroke={OUT} strokeWidth="1.2"/><path d="M10 41 Q15 39 20 41 L19 50 Q16 54 14 55 Q12 54 10 50Z" fill={c1} stroke="#fff0b5" strokeWidth=".7"/><path d="M14.5 41 v13 M10 46 h9" stroke="#f5d777" strokeWidth="1.2"/><path d="M46 51 L50 34 L53 35 L49 52Z" fill="#e8eef8" stroke={OUT} strokeWidth=".9"/><path d="M45 50 h7" stroke="#e0b53a" strokeWidth="2"/><rect x="47" y="51" width="3" height="7" rx="1" fill="#7a5038" stroke={OUT} strokeWidth=".7"/></g>);
    default: return null;
  }
}

export function Chibi({
  look,
  size = 128,
  flip = false,
  className = "",
  style,
  pose = "idle",
}: {
  look: Look;
  size?: number;
  flip?: boolean;
  className?: string;
  style?: React.CSSProperties;
  pose?: "idle" | "attack" | "ko";
}) {
  const uid = useId().replace(/[:]/g, ""); const { skin, hair, hairStyle, eyes, c1, c2, outfit, weapon, acc, aura, spriteId } = look;
  const [spriteUnavailable, setSpriteUnavailable] = useState(false);
  const heroSpr = getCharacterSpriteSet(spriteId);
  if (heroSpr && !spriteUnavailable) {
    return (
      <div
        className={`relative inline-flex items-end justify-center select-none ${className}`}
        style={{
          width: size,
          height: size,
          transform: flip ? "scaleX(-1)" : undefined,
          ...style,
        }}
      >
        <div
          className="absolute bottom-[3%] left-1/2 -translate-x-1/2 rounded-full pointer-events-none"
          style={{
            width: pose === "ko" ? "76%" : "54%",
            height: "10%",
            background: "radial-gradient(ellipse at center, rgba(0,0,0,.48) 0%, rgba(0,0,0,0) 72%)",
          }}
        />
        <SpriteLayers sprites={heroSpr} pose={pose} onUnavailable={() => setSpriteUnavailable(true)} />
      </div>
    );
  }
  const hairD = shade(hair, -0.28), hairL = shade(hair, 0.28), skinD = shade(skin, -0.12);
  const bangs = hairStyle === 0 ? BANGS_SPIKY : hairStyle === 5 ? BANGS_WILD : hairStyle === 4 ? BANGS_CURL : hairStyle === 1 || hairStyle === 3 ? BANGS_SIDE : hairStyle === 2 ? BANGS_LONG : BANGS_SMOOTH;
  const body = () => {
    switch (outfit) {
      case "robe": case "cleric": return (<g><path d="M22 43 L42 43 L47 58 L17 58Z" fill={`url(#o${uid})`} stroke={OUT} strokeWidth="1.1" /><path d="M22 43 L42 43 L43 47 L21 47Z" fill={shade(c1, 0.25)} /><rect x="22" y="49" width="20" height="3" fill={c2} stroke={OUT} strokeWidth=".7" />{outfit === "cleric" && <path d="M32 52 v6 M29 55 h6" stroke={c2} strokeWidth="1.8" />}<path d="M17 58 L47 58" stroke={c2} strokeWidth="2" /></g>);
      case "armor": return (<g><rect x="23" y="42" width="18" height="13" rx="4" fill={`url(#o${uid})`} stroke={OUT} strokeWidth="1.1" /><rect x="26" y="44" width="12" height="7" rx="2.5" fill={c2} stroke={OUT} strokeWidth=".8" /><rect x="23" y="52" width="18" height="3" fill="#5a4030" stroke={OUT} strokeWidth=".7" /><circle cx="22.5" cy="44" r="3.6" fill={c2} stroke={OUT} strokeWidth="1" /><circle cx="41.5" cy="44" r="3.6" fill={c2} stroke={OUT} strokeWidth="1" /></g>);
      case "noble": return (<g><path d="M23 42 L41 42 L44 56 L38 54 L32 58 L26 54 L20 56Z" fill={`url(#o${uid})`} stroke={OUT} strokeWidth="1.1" /><path d="M32 42 L29 52 M32 42 L35 52" stroke="#ffe27a" strokeWidth="1.6" /><path d="M29 43 L32 49 L35 43Z" fill={c2} stroke={OUT} strokeWidth=".7" /><circle cx="32" cy="52" r="1.3" fill="#ffe27a" /></g>);
      case "coat": return (<g><path d="M23 42 L41 42 L45 57 L33 55 L31 55 L19 57Z" fill={`url(#o${uid})`} stroke={OUT} strokeWidth="1.1" /><path d="M29 42 L32 56 L35 42Z" fill={c2} /><rect x="23" y="50" width="18" height="2.4" fill="#3a2a2a" /></g>);
      default: return (<g><rect x="23.5" y="42" width="17" height="13" rx="4" fill={`url(#o${uid})`} stroke={OUT} strokeWidth="1.1" /><rect x="23.5" y="50.5" width="17" height="3" fill="#6a4a2a" stroke={OUT} strokeWidth=".7" /><rect x="30.5" y="50" width="3" height="4" rx=".6" fill="#ffe27a" stroke={OUT} strokeWidth=".5" /><path d="M24 43 Q32 49 40 43 L40 46 Q32 51 24 46Z" fill={c2} stroke={OUT} strokeWidth=".7" /></g>);
    }
  };
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} style={{ ...style, transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}>
      <defs>
        <radialGradient id={`s${uid}`} cx="40%" cy="28%"><stop offset="0" stopColor={shade(skin, 0.28)} /><stop offset=".68" stopColor={skin} /><stop offset="1" stopColor={skinD} /></radialGradient>
        <linearGradient id={`o${uid}`} x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stopColor={shade(c1, .26)} /><stop offset=".52" stopColor={c1} /><stop offset="1" stopColor={shade(c1, -.24)} /></linearGradient>
        <linearGradient id={`h${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={hairL} /><stop offset=".5" stopColor={hair} /><stop offset="1" stopColor={hairD} /></linearGradient>
        <radialGradient id={`e${uid}`} cx="50%" cy="35%" r="70%"><stop offset="0" stopColor={shade(eyes, 0.55)} /><stop offset=".55" stopColor={eyes} /><stop offset="1" stopColor={shade(eyes, -0.45)} /></radialGradient>
        {aura && <radialGradient id={`a${uid}`}><stop offset="0" stopColor={aura} stopOpacity=".6" /><stop offset="1" stopColor={aura} stopOpacity="0" /></radialGradient>}
      </defs>
      <ellipse cx="32" cy="60.5" rx="15" ry="2.8" fill="#000" opacity=".28" />
      {aura && <circle cx="32" cy="34" r="34" fill={`url(#a${uid})`} className="aura-pulse" />}
      {acc === "cape" && <path d="M24 42 L40 42 L48 60 L16 60Z" fill={c2} stroke={OUT} strokeWidth="1.1" opacity=".95" />}
      {BACK[hairStyle]?.(`url(#h${uid})`)}
      {/* piernas */}
      {outfit !== "robe" && outfit !== "cleric" && (<g><rect x="25.5" y="53" width="5.2" height="7" rx="2" fill={shade(c1, -0.35)} stroke={OUT} strokeWidth=".9" /><rect x="33.3" y="53" width="5.2" height="7" rx="2" fill={shade(c1, -0.35)} stroke={OUT} strokeWidth=".9" /><ellipse cx="28" cy="60" rx="4" ry="2" fill="#4a3426" stroke={OUT} strokeWidth=".9" /><ellipse cx="36" cy="60" rx="4" ry="2" fill="#4a3426" stroke={OUT} strokeWidth=".9" /></g>)}
      {(outfit === "robe" || outfit === "cleric") && (<g><ellipse cx="27" cy="59.5" rx="3.6" ry="1.8" fill="#4a3426" stroke={OUT} strokeWidth=".8" /><ellipse cx="37" cy="59.5" rx="3.6" ry="1.8" fill="#4a3426" stroke={OUT} strokeWidth=".8" /></g>)}
      {body()}
      {/* costuras, reflejos de tela y broches para que la ropa tenga volumen */}
      <path d="M25 44 Q32 46 39 44" fill="none" stroke={shade(c1,.42)} strokeWidth=".7" opacity=".7" strokeLinecap="round"/>
      {outfit !== "robe" && <path d="M26 48 L38 48" stroke={shade(c1,-.3)} strokeWidth=".65" opacity=".6"/>}
      {/* brazos */}
      <g className="chibi-arm chibi-arm-left"><ellipse cx="21.5" cy="48" rx="3.1" ry="5.6" transform="rotate(8 21.5 48)" fill={`url(#o${uid})`} stroke={OUT} strokeWidth="1"/><path d="M19.8 46.2 Q21.4 45.2 23 46.1" fill="none" stroke={shade(c1,.38)} strokeWidth=".75" strokeLinecap="round"/></g>
      <g className="chibi-arm chibi-arm-right"><ellipse cx="42.5" cy="48" rx="3.1" ry="5.6" transform="rotate(-8 42.5 48)" fill={`url(#o${uid})`} stroke={OUT} strokeWidth="1"/><path d="M41 46 Q42.5 45.2 44 46.2" fill="none" stroke={shade(c1,.38)} strokeWidth=".75" strokeLinecap="round"/></g>
      <g className="chibi-hand chibi-hand-left"><path d="M18.6 51.5 Q19 49.6 21 49.8 Q22.8 49.8 23.3 51.6 L23.1 54 Q22 56.1 20.2 55.1 Q18.3 54.5 18.6 51.5Z" fill={`url(#s${uid})`} stroke={OUT} strokeWidth=".8"/><path d="M19.3 52.1 l.1 1.6 M20.8 51.7 l.1 2 M22.1 51.8 l.1 1.7" stroke={skinD} strokeWidth=".55" strokeLinecap="round"/></g>
      <g className="chibi-hand chibi-hand-right"><path d="M41 50.5 Q41.4 48.7 43.4 48.8 Q45.5 48.9 46.1 50.6 L45.8 53.4 Q44.4 55.4 42.6 54.7 Q40.6 54 41 50.5Z" fill={`url(#s${uid})`} stroke={OUT} strokeWidth=".8"/><path d="M41.8 51.2 l.1 1.7 M43.3 50.8 l.1 2 M44.7 51 l.1 1.8" stroke={skinD} strokeWidth=".55" strokeLinecap="round"/></g>
      <Weapon w={weapon} c1={c1} c2={c2} />
      {/* Mano de agarre dibujada encima del arma: empuñaduras alineadas con la muñeca. */}
      {weapon !== "bow" && weapon !== "book" && <g className="chibi-grip"><path d={weapon === "staff" ? "M43 48 Q45 46 48 48 L48 52 Q46 54 43 52Z" : "M42 48 Q44 47 46 49 L46 53 Q44 55 42 53Z"} fill={`url(#s${uid})`} stroke={OUT} strokeWidth=".8"/><path d="M43 49.5 Q44.3 50.3 45.5 49.5 M43 51.5 Q44.3 52.3 45.5 51.5" fill="none" stroke={skinD} strokeWidth=".55" strokeLinecap="round"/></g>}
      {weapon === "bow" && <g className="chibi-grip"><ellipse cx="43.8" cy="42" rx="2.7" ry="3.5" fill={`url(#s${uid})`} stroke={OUT} strokeWidth=".8" /></g>}
      {weapon === "book" && <g className="chibi-grip"><ellipse cx="43.5" cy="48" rx="2.8" ry="3.3" fill={`url(#s${uid})`} stroke={OUT} strokeWidth=".8" /></g>}
      {/* cabeza anime: grupo independiente para microinclinación y parpadeo */}
      <g className="chibi-head">
      {acc === "elf" && (<g fill={`url(#s${uid})`} stroke={OUT} strokeWidth="1"><path d="M17 27 L5 22 L16 34Z" /><path d="M47 27 L59 22 L48 34Z" /></g>)}
      {acc === "horns" && (<g fill="#f4ecd8" stroke={OUT} strokeWidth="1"><path d="M19 17 Q12 8 16 3 Q20 9 24 14Z" /><path d="M45 17 Q52 8 48 3 Q44 9 40 14Z" /></g>)}
      <ellipse cx="32" cy="27.5" rx="16.5" ry="15" fill={`url(#s${uid})`} stroke={OUT} strokeWidth="1.2" />
      <ellipse cx="32" cy="38" rx="9" ry="3" fill={skinD} opacity=".18" />
      {/* ojos */}
      {[25, 39].map((x, i) => (
        <g key={x} className="chibi-eye" style={{ animationDelay: `${i * 0.07}s` }}>
          <ellipse className="chibi-eye-white" cx={x} cy="30" rx="4.5" ry="5.8" fill="#fff" stroke={OUT} strokeWidth=".8" />
          <ellipse className="chibi-eye-iris" cx={x} cy="30.4" rx="3.8" ry="5" fill={`url(#e${uid})`} />
          <ellipse cx={x + (i ? .45 : -.45)} cy="31.2" rx="1.8" ry="2.9" fill="#171426" />
          <circle cx={x - 1.35} cy="28.1" r="1.65" fill="#fff" /><circle cx={x + 1.45} cy="32.8" r=".85" fill="#fff" opacity=".95" />
          <path d={`M${x-4.7} 27.2 Q${x} 24 ${x+4.4} 26.4`} fill="none" stroke={hairD} strokeWidth=".65" opacity=".75" />
          <path d={i === 0 ? `M${x - 4.8} 27 Q${x} 23.3 ${x + 4.3} 25.6` : `M${x - 4.3} 25.6 Q${x} 23.3 ${x + 4.8} 27`} fill="none" stroke={OUT} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx="19.8" cy="35" rx="3" ry="1.6" fill="#ff7a9a" opacity=".5" /><ellipse cx="44.2" cy="35" rx="3" ry="1.6" fill="#ff7a9a" opacity=".5" />
      <path d="M29.6 36.4 Q32 38.6 34.4 36.4" fill="none" stroke={OUT} strokeWidth="1.1" strokeLinecap="round" />
      {/* flequillo */}
      <path d={bangs} fill={`url(#h${uid})`} stroke={OUT} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M22 15 Q27 11 33 12" fill="none" stroke="#fff" strokeWidth="1.8" opacity=".62" strokeLinecap="round" />
      <path d="M18 24 Q17 30 18 33 M46 24 Q47 29 46 33" fill="none" stroke={hairD} strokeWidth=".8" opacity=".65" strokeLinecap="round" />
      {/* accesorios */}
      {acc === "hat" && (<g><ellipse cx="32" cy="14.5" rx="21" ry="4.5" fill={shade(c1, -0.15)} stroke={OUT} strokeWidth="1.1" /><path d="M19 14 Q26 -4 40 0 Q36 6 46 14Z" fill={`url(#o${uid})`} stroke={OUT} strokeWidth="1.1" /><path d="M21 13 Q32 17 44 13" fill="none" stroke={c2} strokeWidth="2.2" /><circle cx="33" cy="14.7" r="1.5" fill="#ffe27a" /></g>)}
      {acc === "crown" && <path d="M22 13 L24 4 L28 10 L32 2 L36 10 L40 4 L42 13Z" fill="#ffd23a" stroke={OUT} strokeWidth="1.1" strokeLinejoin="round" />}
      {acc === "halo" && <ellipse cx="32" cy="5" rx="11" ry="3" fill="none" stroke="#ffe27a" strokeWidth="2" className="aura-pulse" />}
      {acc === "ribbon" && (<g fill={c2} stroke={OUT} strokeWidth=".9"><path d="M42 13 L50 8 L50 18Z" /><path d="M42 13 L34 8 L34 18Z" transform="translate(11 0)" /><circle cx="46" cy="13" r="2" /></g>)}
      {acc === "headband" && (<g><path d="M16 22 Q32 15 48 22 L48 25 Q32 18 16 25Z" fill={c2} stroke={OUT} strokeWidth="1" /><path d="M48 23 L57 28 L51 29Z" fill={c2} stroke={OUT} strokeWidth=".8" /></g>)}
      {/* reflejos de pelo en mechones: volumen y acabado de ilustración */}
      <path d="M20 18 Q25 11 31 11" fill="none" stroke={hairL} strokeWidth="1.4" strokeLinecap="round" opacity=".75" />
      <path d="M42 21 Q46 23 47 27" fill="none" stroke={hairD} strokeWidth="1" strokeLinecap="round" opacity=".6" />
      </g>
    </svg>
  );
}

// ================= CRIATURAS =================
export function Monster({
  art,
  color = "#888",
  size = 128,
  flip = false,
  className = "",
  pose = "idle",
}: {
  art: string;
  color?: string;
  size?: number;
  flip?: boolean;
  className?: string;
  pose?: "idle" | "ko";
}) {
  const uid = useId().replace(/[:]/g, ""); const L = shade(color, 0.3), D = shade(color, -0.3);
  const eye = (x: number, y: number, r = 3) => (<g className="monster-eye"><circle cx={x} cy={y} r={r+0.45} fill="#fff" stroke={OUT} strokeWidth=".8"/><circle cx={x} cy={y+.15} r={r*.72} fill={shade(color,.48)}/><circle cx={x-.25} cy={y+.35} r={r*.48} fill="#171426"/><circle cx={x-r*.32} cy={y-r*.32} r={r*.25} fill="#fff"/><circle cx={x+r*.24} cy={y+r*.22} r={r*.12} fill="#fff" opacity=".9"/></g>);
  const [base, ...mods] = art.split("+");
  const [spriteUnavailable, setSpriteUnavailable] = useState(false);
  const monSpr = MONSTER_SPRITES[base];
  if (monSpr && !spriteUnavailable) {
    const elemFilter = mods.includes("ice")
      ? "hue-rotate(155deg) brightness(1.14)"
      : mods.includes("fire")
      ? "hue-rotate(-32deg) saturate(1.38) brightness(1.06)"
      : mods.includes("storm")
      ? "hue-rotate(42deg) brightness(1.12)"
      : mods.includes("void")
      ? "hue-rotate(52deg) saturate(1.32)"
      : mods.includes("gold")
      ? "sepia(0.45) saturate(1.65) brightness(1.12)"
      : mods.includes("leaf")
      ? "hue-rotate(96deg) saturate(1.2)"
      : undefined;
    return (
      <div
        className={`relative inline-flex items-end justify-center select-none ${className}`}
        style={{
          width: size * 1.14,
          height: size,
          transform: flip ? "scaleX(-1)" : undefined,
        }}
      >
        <div
          className="absolute bottom-[3%] left-1/2 -translate-x-1/2 rounded-full pointer-events-none"
          style={{
            width: "78%",
            height: "11%",
            background: "radial-gradient(ellipse at center, rgba(0,0,0,.52) 0%, rgba(0,0,0,0) 74%)",
          }}
        />
        <div className="absolute inset-0" style={{ filter: elemFilter }}>
          <SpriteLayers sprites={monSpr} pose={pose} onUnavailable={() => setSpriteUnavailable(true)} />
        </div>
      </div>
    );
  }
  let inner: React.ReactElement;
  switch (base) {
    case "slime": inner = (<g><path d="M8 54 C4 36 18 18 32 18 C46 18 60 36 56 54 Q32 60 8 54Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><ellipse cx="22" cy="28" rx="6" ry="3.2" fill="#fff" opacity=".5" transform="rotate(-25 22 28)" />{eye(24, 42, 4)}{eye(40, 42, 4)}<path d="M28 49 Q32 52 36 49" fill="none" stroke={OUT} strokeWidth="1.3" strokeLinecap="round" /></g>); break;
    case "wolf": inner = (<g>
      <path d="M40 38 Q56 18 61 29 Q57 34 55 41 Q49 38 45 47Z" fill={D} stroke={OUT} strokeWidth="1.1"/>
      <ellipse cx="37" cy="46" rx="14" ry="9" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2"/>
      <ellipse cx="38" cy="47" rx="7" ry="5.5" fill={L} opacity=".7"/>
      <path d="M27 48 Q25 55 29 58 M38 51 Q37 56 40 59 M46 49 Q48 54 46 57" fill="none" stroke={D} strokeWidth="3.2" strokeLinecap="round"/>
      <path d="M14 28 Q10 19 13 10 Q21 14 25 20 Q30 13 37 9 Q39 19 35 23" fill={D} stroke={OUT} strokeWidth="1.1"/>
      <path d="M16 22 Q15 17 16 15 M31 20 Q34 15 35 14" fill="none" stroke={L} strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="25" cy="32" r="14" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2"/>
      <ellipse cx="16" cy="39" rx="7" ry="5" fill={L} stroke={OUT} strokeWidth="1"/>
      <ellipse cx="25" cy="43" rx="3.2" ry="2.2" fill={D}/>
      {eye(22,31,3.8)}{eye(31,31,3.8)}
      <path d="M18 26 Q22 23 25 25 M29 25 Q33 23 35 26" fill="none" stroke={D} strokeWidth="1.7" strokeLinecap="round"/>
      <path d="M20 40 Q25 44 30 40" fill="none" stroke={OUT} strokeWidth="1" strokeLinecap="round"/>
      <path d="M19 39 l1 2 M31 39 l-1 2" stroke="#fff" strokeWidth=".9" strokeLinecap="round"/>
      <path d="M21 47 l-2 3 M26 47 v3 M31 47 l2 3" stroke="#fff" strokeWidth="1" strokeLinecap="round"/>
      <path d="M15 35 Q12 36 11 39 M35 35 Q38 36 39 39" fill="none" stroke={L} strokeWidth="2" strokeLinecap="round"/>
      <ellipse cx="19" cy="35" rx="2.2" ry="1.1" fill="#ff8295" opacity=".45"/><ellipse cx="32" cy="35" rx="2.2" ry="1.1" fill="#ff8295" opacity=".45"/>
    </g>); break;
    case "goblin": inner = (<g><path d="M17 28 L3 24 L16 36Z M47 28 L61 24 L48 36Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.1" /><rect x="25" y="44" width="14" height="12" rx="4" fill="#8a5a3a" stroke={OUT} strokeWidth="1.1" /><rect x="26" y="54" width="5" height="6" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><rect x="34" y="54" width="5" height="6" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><ellipse cx="32" cy="29" rx="16" ry="15" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" />{eye(25, 29, 4)}{eye(39, 29, 4)}<path d="M24 24 L29 26 M40 24 L35 26" stroke={OUT} strokeWidth="1.6" strokeLinecap="round" /><path d="M26 37 Q32 42 38 37" fill="#2a1020" stroke={OUT} strokeWidth="1" /><path d="M28 37.5 l1.2 2.2 l1.2 -2.2 M34 37.5 l1.2 2.2 l1.2 -2.2" fill="#fff" stroke={OUT} strokeWidth=".5" /><polygon points="47,48 50,30 53,31 51,50" fill="#c9d6e4" stroke={OUT} strokeWidth="1" /><circle cx="46" cy="52" r="2.6" fill={color} stroke={OUT} strokeWidth=".9" /></g>); break;
    case "bat": inner = (<g><path d="M30 30 Q12 10 2 22 Q8 28 6 38 Q14 32 20 42 Q24 34 30 38Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M34 30 Q52 10 62 22 Q56 28 58 38 Q50 32 44 42 Q40 34 34 38Z" fill={D} stroke={OUT} strokeWidth="1.1" /><ellipse cx="32" cy="38" rx="11" ry="12" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M24 29 L22 17 L30 26Z M40 29 L42 17 L34 26Z" fill={color} stroke={OUT} strokeWidth="1" />{eye(27.5, 36, 3.2)}{eye(36.5, 36, 3.2)}<path d="M29 44 l1.4 3 l1.6 -3 M33 44 l1.4 3 l1.6 -3" fill="#fff" stroke={OUT} strokeWidth=".6" /></g>); break;
    case "skeleton": inner = (<g><rect x="24" y="43" width="16" height="13" rx="3" fill="#efe9d4" stroke={OUT} strokeWidth="1.1" /><path d="M26 47 h12 M26 50.5 h12 M26 54 h12" stroke={OUT} strokeWidth="1.1" /><rect x="26" y="55" width="4" height="6" rx="1.5" fill="#efe9d4" stroke={OUT} strokeWidth=".9" /><rect x="34" y="55" width="4" height="6" rx="1.5" fill="#efe9d4" stroke={OUT} strokeWidth=".9" /><ellipse cx="32" cy="27" rx="16" ry="15" fill="#f6f1de" stroke={OUT} strokeWidth="1.2" /><rect x="25" y="36" width="14" height="8" rx="2.5" fill="#f6f1de" stroke={OUT} strokeWidth="1" /><path d="M29 37 v6 M32 37 v6 M35 37 v6" stroke={OUT} strokeWidth=".9" /><ellipse cx="25" cy="28" rx="4.6" ry="5.2" fill="#1a1022" /><ellipse cx="39" cy="28" rx="4.6" ry="5.2" fill="#1a1022" /><circle cx="25" cy="28.5" r="1.6" fill="#ff5a5a" /><circle cx="39" cy="28.5" r="1.6" fill="#ff5a5a" /><path d="M31 33 l1 2.2 l1 -2.2Z" fill={OUT} /><polygon points="45,50 50,26 53,28 48,52" fill="#b9c4d4" stroke={OUT} strokeWidth="1" /><rect x="42" y="49" width="9" height="2.6" rx="1" fill="#6a4a2a" stroke={OUT} strokeWidth=".8" /></g>); break;
    case "golem": inner = (<g><rect x="6" y="34" width="12" height="20" rx="5" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><rect x="46" y="34" width="12" height="20" rx="5" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><rect x="14" y="26" width="36" height="30" rx="9" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><rect x="20" y="12" width="24" height="20" rx="7" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M20 38 L28 44 L24 52 M44 36 L38 42 L42 50" stroke={D} strokeWidth="1.6" fill="none" /><rect x="24" y="19" width="6" height="5" rx="1.5" fill="#ffd23a" /><rect x="34" y="19" width="6" height="5" rx="1.5" fill="#ffd23a" /><path d="M28 41 h8 v4 h-8z" fill="#6fe0ff" opacity=".8" stroke={OUT} strokeWidth=".7" /><rect x="18" y="54" width="10" height="7" rx="3" fill={D} stroke={OUT} strokeWidth="1" /><rect x="36" y="54" width="10" height="7" rx="3" fill={D} stroke={OUT} strokeWidth="1" /></g>); break;
    case "spider": inner = (<g stroke={OUT} strokeWidth="1.1" fill="none">{[0, 1, 2, 3].map((i) => (<g key={i}><path d={`M26 ${38 + i * 3} Q${10 - i * 2} ${28 + i * 8} ${6 + i * 2} ${54 + i * 1}`} stroke={D} strokeWidth="2.4" /><path d={`M38 ${38 + i * 3} Q${54 + i * 2} ${28 + i * 8} ${58 - i * 2} ${54 + i * 1}`} stroke={D} strokeWidth="2.4" /></g>))}<ellipse cx="32" cy="42" rx="14" ry="13" fill={`url(#g${uid})`} /><circle cx="32" cy="26" r="11" fill={`url(#g${uid})`} /><path d="M26 40 q6 -4 12 0 M26 46 q6 -4 12 0" stroke={L} opacity=".6" /><g stroke="none">{eye(27, 24, 3.2)}{eye(37, 24, 3.2)}<circle cx="32" cy="20" r="1.6" fill="#ff5a5a" /></g><path d="M28 31 l1 4 M36 31 l-1 4" stroke="#fff" strokeWidth="1.4" /></g>); break;
    case "wisp": inner = (<g><circle cx="32" cy="36" r="26" fill={color} opacity=".18" className="aura-pulse" /><path d="M32 4 C40 18 54 26 52 42 C50 56 14 56 12 42 C10 28 26 22 32 4Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M32 18 C36 28 44 32 42 42 C40 50 24 50 22 42 C21 34 30 30 32 18Z" fill="#fff" opacity=".45" />{eye(26, 42, 3.5)}{eye(38, 42, 3.5)}<ellipse cx="32" cy="49" rx="2.5" ry="1.8" fill="#2a1020" /></g>); break;
    case "drake": inner = (<g><path d="M30 34 Q8 10 2 28 Q10 30 8 42 Q18 36 24 46Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M36 34 Q58 8 63 26 Q54 30 56 42 Q46 36 40 46Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M44 50 Q60 54 62 44 Q56 46 50 44Z" fill={D} stroke={OUT} strokeWidth="1" /><ellipse cx="34" cy="44" rx="14" ry="12" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><ellipse cx="34" cy="48" rx="8" ry="7" fill={L} opacity=".6" /><rect x="26" y="52" width="5" height="8" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><rect x="37" y="52" width="5" height="8" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><ellipse cx="26" cy="28" rx="12" ry="10" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M24 20 L18 6 L30 18Z M34 22 L40 8 L38 24Z" fill={L} stroke={OUT} strokeWidth="1" /><ellipse cx="15" cy="32" rx="6" ry="4" fill={L} stroke={OUT} strokeWidth="1" />{eye(25, 26, 3.2)}<path d="M10 35 l1.5 3 l1.5 -3" fill="#fff" stroke={OUT} strokeWidth=".6" /><path d="M8 31 l-3 -1" stroke="#ff9a3a" strokeWidth="2" /></g>); break;
    case "demon": inner = (<g><path d="M24 40 Q4 28 4 10 Q16 16 28 32Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M40 40 Q60 28 60 10 Q48 16 36 32Z" fill={D} stroke={OUT} strokeWidth="1.1" /><rect x="23" y="42" width="18" height="14" rx="5" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><rect x="26" y="55" width="5" height="6" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><rect x="34" y="55" width="5" height="6" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><path d="M42 54 Q60 56 62 46" fill="none" stroke={D} strokeWidth="2.4" /><ellipse cx="32" cy="28" rx="15" ry="14" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M20 18 Q10 8 14 0 Q22 6 26 14Z M44 18 Q54 8 50 0 Q42 6 38 14Z" fill="#2a1030" stroke={OUT} strokeWidth="1" /><path d="M20 26 L29 29 M44 26 L35 29" stroke={OUT} strokeWidth="2" strokeLinecap="round" /><ellipse cx="25" cy="30" rx="3.6" ry="3" fill="#ffe45a" stroke={OUT} strokeWidth=".8" /><ellipse cx="39" cy="30" rx="3.6" ry="3" fill="#ffe45a" stroke={OUT} strokeWidth=".8" /><rect x="24" y="29" width="2" height="4" fill="#1a1022" /><rect x="38" y="29" width="2" height="4" fill="#1a1022" /><path d="M26 37 Q32 42 38 37 L36 38 L34 36 L32 39 L30 36 L28 38Z" fill="#fff" stroke={OUT} strokeWidth=".8" /></g>); break;
    case "crab": inner = (<g><path d="M10 46 L3 52 M15 50 L9 58 M54 46 L61 52 M49 50 L55 58" stroke={D} strokeWidth="3.2" strokeLinecap="round" fill="none" /><path d="M11 35 Q-2 28 5 13 Q14 16 17 29Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M53 35 Q66 28 59 13 Q50 16 47 29Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M6 14 L9 22 M58 14 L55 22" stroke={OUT} strokeWidth="1" /><ellipse cx="32" cy="44" rx="20" ry="13" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><ellipse cx="32" cy="49" rx="11" ry="6" fill={L} opacity=".6" /><path d="M24 33 V26 M40 33 V26" stroke={D} strokeWidth="2.6" /><path d="M24 33 V26 M40 33 V26" stroke={OUT} strokeWidth=".6" />{eye(24, 24, 3.6)}{eye(40, 24, 3.6)}<path d="M27 50 Q32 54 37 50" fill="none" stroke={OUT} strokeWidth="1.2" strokeLinecap="round" /></g>); break;
    case "bird": inner = (<g><path d="M20 38 Q2 28 4 10 Q16 14 25 29Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M44 38 Q62 28 60 10 Q48 14 39 29Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M8 14 Q12 22 20 28 M56 14 Q52 22 44 28" fill="none" stroke={L} strokeWidth="1.2" /><ellipse cx="32" cy="42" rx="14" ry="15" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><ellipse cx="32" cy="47" rx="8" ry="9" fill={L} opacity=".7" /><path d="M27 55 V61 M37 55 V61 M24 61 H30 M34 61 H40" stroke="#ffb02a" strokeWidth="2.4" strokeLinecap="round" /><circle cx="32" cy="25" r="12" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M26 14 L29 3 L33 12 L38 4 L38 15Z" fill={D} stroke={OUT} strokeWidth="1" />{eye(27, 24, 3.4)}{eye(37, 24, 3.4)}<path d="M28.5 29 L32 37 L35.5 29Z" fill="#ffb02a" stroke={OUT} strokeWidth="1" /></g>); break;
    case "beetle": inner = (<g><path d="M14 38 L4 34 M13 46 L3 50 M15 54 L7 60 M50 38 L60 34 M51 46 L61 50 M49 54 L57 60" stroke={D} strokeWidth="2.8" strokeLinecap="round" /><ellipse cx="32" cy="41" rx="19" ry="18" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M32 24 V59" stroke={OUT} strokeWidth="1.2" /><path d="M20 30 Q16 42 22 54 M44 30 Q48 42 42 54" fill="none" stroke={L} strokeWidth="1.4" opacity=".7" /><circle cx="24" cy="40" r="2.2" fill={D} /><circle cx="40" cy="40" r="2.2" fill={D} /><circle cx="26" cy="49" r="1.8" fill={D} /><circle cx="38" cy="49" r="1.8" fill={D} /><ellipse cx="32" cy="22" rx="11" ry="9" fill={D} stroke={OUT} strokeWidth="1.2" /><path d="M32 16 Q31 5 39 3 Q36 9 37 16Z" fill={L} stroke={OUT} strokeWidth="1" />{eye(27, 22, 2.9)}{eye(37, 22, 2.9)}<path d="M26 29 Q22 34 27 33 M38 29 Q42 34 37 33" fill="none" stroke={OUT} strokeWidth="1.6" strokeLinecap="round" /></g>); break;
    case "fish": inner = (<g><path d="M50 34 L63 20 L63 48Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M24 20 Q34 6 46 22Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M30 48 Q36 58 44 50Z" fill={D} stroke={OUT} strokeWidth="1" /><ellipse cx="30" cy="35" rx="25" ry="17" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><ellipse cx="29" cy="42" rx="17" ry="8" fill={L} opacity=".6" /><path d="M34 26 Q38 31 34 36 M41 27 Q45 32 41 37" fill="none" stroke={D} strokeWidth="1.1" opacity=".7" />{eye(17, 31, 4.2)}<path d="M6 38 Q14 44 23 40" fill="#2a1020" stroke={OUT} strokeWidth="1" /><path d="M9 39 l1.4 3 l1.4 -3 M14 41 l1.4 3 l1.4 -3 M19 41 l1.4 2.6 l1.4 -2.6" fill="#fff" stroke={OUT} strokeWidth=".5" /><path d="M22 19 Q17 5 8 8" fill="none" stroke={D} strokeWidth="2" strokeLinecap="round" /><circle cx="8" cy="8" r="3.3" fill="#fff3a0" stroke={OUT} strokeWidth="1" /></g>); break;
    case "serpent": inner = (<g><path d="M10 57 Q3 41 22 43 Q43 45 41 33 Q39 24 29 26" fill="none" stroke={OUT} strokeWidth="13.5" strokeLinecap="round" /><path d="M10 57 Q3 41 22 43 Q43 45 41 33 Q39 24 29 26" fill="none" stroke={`url(#g${uid})`} strokeWidth="10.5" strokeLinecap="round" /><path d="M10 57 Q3 41 22 43 Q43 45 41 33 Q39 24 29 26" fill="none" stroke={L} strokeWidth="3.5" strokeLinecap="round" strokeDasharray="1 5" opacity=".8" /><ellipse cx="28" cy="20" rx="12" ry="10" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M21 12 Q28 7 35 12" fill="none" stroke={D} strokeWidth="2" />{eye(23, 19, 3.3)}{eye(33, 19, 3.3)}<path d="M26 30 L24 37 M26 30 L28 37" stroke="#ff4a6a" strokeWidth="1.6" strokeLinecap="round" /><path d="M24 26 Q28 29 32 26" fill="none" stroke={OUT} strokeWidth="1.1" /></g>); break;
    case "treant": inner = (<g><path d="M20 38 Q6 36 4 22 M44 38 Q58 36 60 22" fill="none" stroke={OUT} strokeWidth="7.5" strokeLinecap="round" /><path d="M20 38 Q6 36 4 22 M44 38 Q58 36 60 22" fill="none" stroke={D} strokeWidth="5" strokeLinecap="round" /><path d="M21 61 L19 38 Q15 31 21 27 H43 Q49 31 45 38 L43 61Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M26 30 V58 M34 33 V60 M39 31 V55" stroke={D} strokeWidth="1.1" opacity=".7" /><circle cx="32" cy="15" r="12" fill={shade("#5fbf5a", 0)} stroke={OUT} strokeWidth="1.2" /><circle cx="19" cy="21" r="9" fill="#4fae4a" stroke={OUT} strokeWidth="1.2" /><circle cx="45" cy="21" r="9" fill="#4fae4a" stroke={OUT} strokeWidth="1.2" /><circle cx="28" cy="11" r="4" fill="#8fe07a" opacity=".8" />{eye(27, 39, 3.2)}{eye(37, 39, 3.2)}<path d="M27 47 Q32 51 37 47" fill="none" stroke={OUT} strokeWidth="1.3" strokeLinecap="round" /><path d="M26 60 L24 63 M38 60 L40 63" stroke={D} strokeWidth="3" strokeLinecap="round" /></g>); break;
    case "mimic": inner = (<g><rect x="6" y="38" width="52" height="21" rx="3" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><rect x="6" y="44" width="52" height="4" fill="#ffd23a" stroke={OUT} strokeWidth=".8" /><path d="M6 33 H58 V40 H6Z" fill="#3a0a1a" stroke={OUT} strokeWidth="1" /><path d="M9 40 l3 -6 l3 6 M17 40 l3 -6 l3 6 M25 40 l3 -6 l3 6 M33 40 l3 -6 l3 6 M41 40 l3 -6 l3 6 M49 40 l3 -6 l3 6" fill="#fff" stroke={OUT} strokeWidth=".6" /><path d="M23 40 Q32 56 41 40Z" fill="#ff5a7a" stroke={OUT} strokeWidth="1" /><path d="M6 31 Q6 8 32 8 Q58 8 58 31Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M6 31 H58" stroke="#ffd23a" strokeWidth="3" /><rect x="28" y="22" width="8" height="10" rx="1.5" fill="#ffd23a" stroke={OUT} strokeWidth="1" />{eye(18, 20, 3.6)}{eye(46, 20, 3.6)}<path d="M12 14 Q16 10 22 11" fill="none" stroke={L} strokeWidth="1.4" opacity=".8" /></g>); break;
    case "wraith": inner = (<g><path d="M32 3 Q53 7 53 32 Q53 44 57 59 L49 52 L43 61 L37 52 L31 61 L25 52 L18 61 L12 52 Q14 40 11 30 Q11 7 32 3Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M20 12 Q24 7 30 7" fill="none" stroke="#fff" strokeWidth="1.8" opacity=".5" strokeLinecap="round" /><ellipse cx="32" cy="29" rx="13" ry="12" fill="#150a20" /><ellipse cx="26.5" cy="29" rx="3" ry="4" fill={shade(color, 0.6)} className="monster-eye" /><ellipse cx="37.5" cy="29" rx="3" ry="4" fill={shade(color, 0.6)} className="monster-eye" /><ellipse cx="26.5" cy="29" rx="1.2" ry="2" fill="#fff" /><ellipse cx="37.5" cy="29" rx="1.2" ry="2" fill="#fff" /><path d="M14 44 Q6 47 4 56" fill="none" stroke={D} strokeWidth="3" strokeLinecap="round" /><path d="M50 44 Q58 47 60 56" fill="none" stroke={D} strokeWidth="3" strokeLinecap="round" /></g>); break;
    case "boar": inner = (<g><path d="M20 30 L24 22 L28 30 L33 21 L37 30 L42 23 L46 32" fill={D} stroke={OUT} strokeWidth="1" /><rect x="22" y="48" width="6" height="11" rx="2.5" fill={D} stroke={OUT} strokeWidth="1" /><rect x="42" y="48" width="6" height="11" rx="2.5" fill={D} stroke={OUT} strokeWidth="1" /><ellipse cx="38" cy="42" rx="22" ry="14" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><ellipse cx="38" cy="46" rx="14" ry="7" fill={L} opacity=".5" /><rect x="14" y="49" width="6" height="10" rx="2.5" fill={D} stroke={OUT} strokeWidth="1" /><rect x="32" y="50" width="6" height="9" rx="2.5" fill={D} stroke={OUT} strokeWidth="1" /><path d="M58 40 Q64 36 62 30" fill="none" stroke={D} strokeWidth="3" strokeLinecap="round" /><circle cx="19" cy="37" r="13" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M14 26 L10 14 L22 24Z M26 26 L32 15 L30 28Z" fill={D} stroke={OUT} strokeWidth="1" /><ellipse cx="9" cy="42" rx="7" ry="5.5" fill={L} stroke={OUT} strokeWidth="1.1" /><circle cx="6.5" cy="41.5" r="1.1" fill={OUT} /><circle cx="11.5" cy="41.5" r="1.1" fill={OUT} /><path d="M4 46 Q0 50 3 54 Q8 51 8 46Z M14 46 Q18 50 16 54 Q11 51 12 46Z" fill="#fff8e0" stroke={OUT} strokeWidth="1" />{eye(17, 33, 3.4)}<path d="M12 28 L20 31" stroke={OUT} strokeWidth="1.6" strokeLinecap="round" /></g>); break;
    case "hydra": inner = (<g><path d="M26 50 Q16 36 15 20 M32 48 Q32 30 32 14 M38 50 Q48 36 49 20" fill="none" stroke={OUT} strokeWidth="9.5" strokeLinecap="round" /><path d="M26 50 Q16 36 15 20 M32 48 Q32 30 32 14 M38 50 Q48 36 49 20" fill="none" stroke={`url(#g${uid})`} strokeWidth="6.5" strokeLinecap="round" /><ellipse cx="32" cy="52" rx="20" ry="10" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><ellipse cx="32" cy="55" rx="12" ry="5" fill={L} opacity=".6" />{[[15, 17], [32, 10], [49, 17]].map(([x, y], i) => (<g key={i}><ellipse cx={x} cy={y} rx="8.5" ry="6.5" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d={`M${x - 8} ${y - 3} L${x - 11} ${y - 8} L${x - 4} ${y - 5}Z M${x + 8} ${y - 3} L${x + 11} ${y - 8} L${x + 4} ${y - 5}Z`} fill={D} stroke={OUT} strokeWidth=".8" /><circle cx={x - 3} cy={y - 1} r="1.8" fill="#ffe45a" stroke={OUT} strokeWidth=".6" /><circle cx={x + 3} cy={y - 1} r="1.8" fill="#ffe45a" stroke={OUT} strokeWidth=".6" /><path d={`M${x - 3} ${y + 3.5} l1 2 l1 -2 M${x + 1} ${y + 3.5} l1 2 l1 -2`} fill="#fff" stroke={OUT} strokeWidth=".4" /></g>))}</g>); break;
    case "scorpion": inner = (<g><path d="M18 44 L6 48 M19 49 L9 56 M46 44 L58 48 M45 49 L55 56" stroke={D} strokeWidth="2.6" strokeLinecap="round" /><path d="M19 36 Q4 32 6 18 Q15 20 17 30Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.1" /><path d="M45 36 Q60 32 58 18 Q49 20 47 30Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.1" /><path d="M32 52 Q54 56 56 38 Q57 22 44 16" fill="none" stroke={OUT} strokeWidth="9" strokeLinecap="round" /><path d="M32 52 Q54 56 56 38 Q57 22 44 16" fill="none" stroke={`url(#g${uid})`} strokeWidth="6" strokeLinecap="round" /><path d="M43 17 L51 9 L49 22Z" fill="#ff4a6a" stroke={OUT} strokeWidth="1" /><ellipse cx="32" cy="44" rx="15" ry="11" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M20 44 H44 M22 50 H42" stroke={D} strokeWidth="1.1" opacity=".7" /><ellipse cx="32" cy="34" rx="10" ry="8" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" />{eye(27, 33, 2.8)}{eye(37, 33, 2.8)}</g>); break;
    case "fox": inner = (<g><path d="M44 50 Q66 48 60 24 Q53 34 42 40Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M60 24 Q62 33 55 37 Q57 30 60 24Z" fill="#fff" stroke={OUT} strokeWidth=".8" /><ellipse cx="36" cy="47" rx="14" ry="9" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M28 52 V59 M38 53 V60 M46 50 V58" stroke={D} strokeWidth="3.4" strokeLinecap="round" /><path d="M11 28 L8 5 L24 17Z M34 17 L43 4 L40 28Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M12 24 L11 12 L19 18Z M37 19 L41 11 L39 25Z" fill="#ff9ab8" /><ellipse cx="24" cy="31" rx="15" ry="13" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><ellipse cx="16" cy="37" rx="8" ry="5.5" fill="#fff8f0" stroke={OUT} strokeWidth="1" /><ellipse cx="9.5" cy="35.5" rx="2.2" ry="1.6" fill={OUT} />{eye(21, 28, 3.5)}{eye(31, 28, 3.5)}<path d="M15 41 Q18 43 21 41" fill="none" stroke={OUT} strokeWidth="1" strokeLinecap="round" /></g>); break;
    default: inner = <circle cx="32" cy="36" r="20" fill={color} stroke={OUT} />;
  }
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={`monster-illustration ${className}`} style={{ transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}>
      <defs>
        <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={L} /><stop offset=".48" stopColor={color} /><stop offset="1" stopColor={D} /></linearGradient>
        <radialGradient id={`mgloss${uid}`} cx="33%" cy="20%"><stop offset="0" stopColor="#fff" stopOpacity=".62"/><stop offset=".35" stopColor="#fff" stopOpacity=".18"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></radialGradient>
        <radialGradient id={`mhalo${uid}`}><stop offset="0" stopColor={color} stopOpacity=".34"/><stop offset="1" stopColor={color} stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="32" cy="60.5" rx="18" ry="3" fill="#000" opacity=".3" />
      <ellipse className="monster-aura" cx="32" cy="36" rx="28" ry="26" fill={`url(#mhalo${uid})`}/>
      <g className="monster-body">{inner}
        {/* Acabado ilustrado: luces especulares, mechones, placas y marcas según la silueta. */}
        {base === "slime" && <g><ellipse cx="24" cy="27" rx="10" ry="5" fill={`url(#mgloss${uid})`} transform="rotate(-25 24 27)"/><circle cx="46" cy="34" r="1.7" fill="#fff" opacity=".8"/><circle cx="18" cy="38" r="1" fill="#fff" opacity=".55"/></g>}
        {(base === "wolf" || base === "drake" || base === "fox") && <g fill="none" stroke="#fff" strokeWidth=".8" strokeLinecap="round" opacity=".58"><path d="M18 24 Q22 19 26 20"/><path d="M29 19 Q34 15 39 19"/><path d="M18 48 Q21 51 24 50"/></g>}
        {base === "goblin" && <g fill="none" stroke="#eaffcb" strokeWidth=".8" strokeLinecap="round" opacity=".7"><path d="M12 29 L6 27"/><path d="M52 29 L58 27"/><path d="M21 21 Q25 17 28 18"/></g>}
        {base === "bat" && <g fill="none" stroke="#d7cbff" strokeWidth=".8" opacity=".65"><path d="M8 25 Q14 29 19 35"/><path d="M56 25 Q50 29 45 35"/></g>}
        {base === "skeleton" && <g fill="none" stroke="#fff" strokeWidth=".8" opacity=".58"><path d="M26 45 h12 M26 49 h12 M27 53 h10"/><circle cx="32" cy="42" r="1.4" fill="#ffd87a" stroke="none"/></g>}
        {base === "golem" && <g fill="none" stroke="#f7d66b" strokeWidth="1" opacity=".75"><path d="M22 34 l4 3 -3 4 M42 34 l-4 3 3 4"/><path d="M28 49 l4 2 4-2"/></g>}
        {base === "spider" && <g fill="#ffe3ff" opacity=".65"><circle cx="22" cy="43" r="1.1"/><circle cx="42" cy="43" r="1.1"/><circle cx="32" cy="50" r=".9"/></g>}
        {base === "wisp" && <g fill="#fff"><circle cx="15" cy="26" r="1.2" opacity=".9"/><circle cx="49" cy="31" r="1" opacity=".75"/><path d="M45 20 l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z" opacity=".8"/></g>}
        {base === "demon" && <g fill="none" stroke="#ffd2a7" strokeWidth=".8" opacity=".7"><path d="M20 16 Q22 12 25 15"/><path d="M39 15 Q43 12 45 16"/><path d="M27 46 Q32 49 37 46"/></g>}
        {mods.includes("ice") && <g stroke={OUT} strokeWidth=".9" strokeLinejoin="round"><path d="M18 14 L22 1 L27 13Z" fill="#cdf6ff" /><path d="M29 10 L33 -3 L38 10Z" fill="#e8fbff" /><path d="M40 14 L45 2 L48 15Z" fill="#cdf6ff" /><ellipse cx="32" cy="36" rx="27" ry="25" fill="#bff3ff" opacity=".1" stroke="none" /><circle cx="13" cy="44" r="1.3" fill="#fff" stroke="none" /><circle cx="52" cy="30" r="1.1" fill="#fff" stroke="none" /></g>}
        {mods.includes("fire") && <g stroke={OUT} strokeWidth=".9" strokeLinejoin="round"><path d="M20 14 C16 8 22 6 20 0 C27 4 28 10 26 14Z" fill="#ff6a2a" /><path d="M30 11 C26 4 33 3 32 -4 C39 1 40 7 38 11Z" fill="#ff8a2a" /><path d="M40 14 C38 8 44 6 43 1 C49 5 50 10 47 14Z" fill="#ff6a2a" /><path d="M22 12 C21 9 23 8 23 6 C26 8 25 10 25 12Z" fill="#ffd23a" stroke="none" /><path d="M33 9 C32 5 34 4 34 1 C37 4 36 7 36 9Z" fill="#ffd23a" stroke="none" /></g>}
        {mods.includes("storm") && <g stroke={OUT} strokeWidth=".8" strokeLinejoin="round"><path d="M50 8 L44 20 H49 L45 31 L55 16 H50 L53 8Z" fill="#ffe45a" /><path d="M10 30 L6 38 H10 L7 46 L15 35 H11 L13 30Z" fill="#fff3a0" /><circle cx="16" cy="12" r="1.3" fill="#fff" stroke="none" /></g>}
        {mods.includes("leaf") && <g stroke={OUT} strokeWidth=".9" strokeLinejoin="round"><path d="M22 14 Q14 6 20 -1 Q30 4 25 15Z" fill="#5fcf6a" /><path d="M36 13 Q42 4 50 8 Q48 17 38 16Z" fill="#4fbf5a" /><path d="M22 14 Q22 5 20 -1 M38 15 Q43 10 50 8" fill="none" stroke="#b6ffc2" strokeWidth=".7" /><circle cx="31" cy="11" r="2.6" fill="#ff8ac0" /><circle cx="31" cy="11" r="1" fill="#fff3b0" stroke="none" /></g>}
        {mods.includes("aqua") && <g><path d="M3 56 Q10 52 17 56 T31 56 T45 56 T59 56" fill="none" stroke="#8fe0ff" strokeWidth="2.2" strokeLinecap="round" opacity=".85" /><path d="M50 14 C50 14 45 20 45 23 A5 5 0 0 0 55 23 C55 20 50 14 50 14Z" fill="#8fe0ff" stroke={OUT} strokeWidth=".9" /><circle cx="12" cy="18" r="2.2" fill="#bff3ff" stroke={OUT} strokeWidth=".6" /></g>}
        {mods.includes("void") && <g><ellipse cx="32" cy="34" rx="30" ry="9" fill="none" stroke="#b06aff" strokeWidth="1.6" strokeDasharray="3 3" opacity=".85" transform="rotate(-18 32 34)" /><path d="M10 12 l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1Z" fill="#e0b8ff" /><path d="M52 40 l.8 2.4 2.4.8 -2.4.8 -.8 2.4 -.8 -2.4 -2.4 -.8 2.4 -.8Z" fill="#e0b8ff" /><circle cx="54" cy="12" r="1.4" fill="#c89bff" /></g>}
        {mods.includes("gold") && <g stroke={OUT} strokeWidth=".9" strokeLinejoin="round"><path d="M22 10 L24 1 L28 7 L32 -1 L36 7 L40 1 L42 10Z" fill="#ffd23a" /><circle cx="32" cy="6" r="1.4" fill="#ff5a7a" stroke="none" /><path d="M24 7 H40" stroke="#b8862b" strokeWidth=".8" /></g>}
        {mods.includes("horn") && <g stroke={OUT} strokeWidth="1" strokeLinejoin="round"><path d="M17 15 Q8 8 12 -1 Q18 5 23 12Z" fill="#f3e8cc" /><path d="M47 15 Q56 8 52 -1 Q46 5 41 12Z" fill="#f3e8cc" /><path d="M12 -1 Q15 4 19 8 M52 -1 Q49 4 45 8" fill="none" stroke="#d6c9a0" strokeWidth=".8" /></g>}
        <ellipse cx="28" cy="26" rx="14" ry="8" fill={`url(#mgloss${uid})`} opacity=".45" pointerEvents="none"/>
      </g>
    </svg>
  );
}
