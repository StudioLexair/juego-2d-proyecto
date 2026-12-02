import type React from "react";
import { useId } from "react";
import type { Look } from "../game/core";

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
const BANGS_WILD = "M14.5 28 C11 12 24 5 32 6 C41 5 53 12 49.5 28 C48 22 46 18 43 17 L41 24 L37 14 L33 24 L29 13 L26 23 L22 15 L20 24 C17 21 15.5 24 14.5 28Z";

function Weapon({ w, c1, c2 }: { w: Look["weapon"]; c1: string; c2: string }) {
  switch (w) {
    case "sword": return (<g><polygon points="44,49 50,26 53,28 47,51" fill="#e8eef8" stroke={OUT} strokeWidth="1" /><polygon points="46,48 50.5,29 51.5,30 48,50" fill="#fff" opacity=".7" /><rect x="41" y="48" width="9" height="2.6" rx="1" transform="rotate(-18 45 49)" fill="#e0b53a" stroke={OUT} strokeWidth=".8" /><rect x="44" y="50" width="3" height="6" rx="1.2" transform="rotate(-14 45 52)" fill={c2} stroke={OUT} strokeWidth=".8" /></g>);
    case "greatsword": return (<g><polygon points="43,50 48,14 53,15 49,52" fill="#d6e6ff" stroke={OUT} strokeWidth="1.1" /><polygon points="45.5,48 49,18 50.5,18.5 48,50" fill="#fff" opacity=".7" /><rect x="39" y="48" width="12" height="3" rx="1.2" transform="rotate(-10 45 49)" fill="#e0b53a" stroke={OUT} strokeWidth=".8" /><rect x="44" y="51" width="3.4" height="8" rx="1.4" transform="rotate(-8 45 54)" fill={c2} stroke={OUT} strokeWidth=".8" /></g>);
    case "dagger": return (<g><polygon points="44,50 48,38 50.5,40 46.5,52" fill="#e8eef8" stroke={OUT} strokeWidth="1" /><rect x="43" y="49" width="7" height="2.2" rx="1" transform="rotate(-20 46 50)" fill="#7a5a3a" stroke={OUT} strokeWidth=".7" /></g>);
    case "staff": return (<g><rect x="45.2" y="22" width="2.6" height="38" rx="1.3" fill="#8a5a3a" stroke={OUT} strokeWidth=".9" /><circle cx="46.5" cy="19" r="5" fill={c2} stroke={OUT} strokeWidth="1" /><circle cx="46.5" cy="19" r="8" fill={c2} opacity=".25" /><circle cx="45" cy="17.5" r="1.6" fill="#fff" opacity=".9" /></g>);
    case "bow": return (<g><path d="M43 21 Q60 41 43 61" fill="none" stroke="#8a5a3a" strokeWidth="2.6" strokeLinecap="round" /><path d="M43 21 Q60 41 43 61" fill="none" stroke={OUT} strokeWidth=".7" /><line x1="43" y1="21" x2="43" y2="61" stroke="#f0f0f0" strokeWidth=".7" /></g>);
    case "spear": return (<g><rect x="46" y="12" width="2.2" height="48" rx="1" fill="#8a5a3a" stroke={OUT} strokeWidth=".8" /><polygon points="47,2 52,14 42,14" fill="#e8eef8" stroke={OUT} strokeWidth="1" /><polygon points="42,14 52,14 47,17" fill={c2} stroke={OUT} strokeWidth=".7" /></g>);
    case "book": return (<g><rect x="39" y="41" width="12" height="15" rx="1.5" transform="rotate(12 45 48)" fill={c2} stroke={OUT} strokeWidth="1" /><rect x="41.5" y="43.5" width="7" height="2" transform="rotate(12 45 48)" fill="#ffe27a" /><circle cx="45" cy="50" r="2" fill="#ffe27a" /></g>);
    case "shield": return (<g><path d="M8 40 L22 40 L22 52 Q15 60 8 52Z" transform="translate(-3 0)" fill={c2} stroke={OUT} strokeWidth="1.1" /><path d="M10 42 L19 42 L19 51 Q14.5 56 10 51Z" transform="translate(-3 0)" fill={c1} /><circle cx="12.5" cy="47" r="2" fill="#ffe27a" /><rect x="43" y="46" width="2.4" height="14" rx="1" fill="#8a5a3a" stroke={OUT} strokeWidth=".7" transform="rotate(8 44 50)" /></g>);
    default: return null;
  }
}

export function Chibi({ look, size = 128, flip = false, className = "", style }: { look: Look; size?: number; flip?: boolean; className?: string; style?: React.CSSProperties }) {
  const uid = useId().replace(/[:]/g, ""); const { skin, hair, hairStyle, eyes, c1, c2, outfit, weapon, acc, aura } = look;
  const hairD = shade(hair, -0.28), hairL = shade(hair, 0.28), skinD = shade(skin, -0.12);
  const bangs = hairStyle === 0 ? BANGS_SPIKY : hairStyle === 5 ? BANGS_WILD : hairStyle === 3 || hairStyle === 1 ? BANGS_SIDE : BANGS_SMOOTH;
  const body = () => {
    switch (outfit) {
      case "robe": case "cleric": return (<g><path d="M22 43 L42 43 L47 58 L17 58Z" fill={c1} stroke={OUT} strokeWidth="1.1" /><path d="M22 43 L42 43 L43 47 L21 47Z" fill={shade(c1, 0.25)} /><rect x="22" y="49" width="20" height="3" fill={c2} stroke={OUT} strokeWidth=".7" />{outfit === "cleric" && <path d="M32 52 v6 M29 55 h6" stroke={c2} strokeWidth="1.8" />}<path d="M17 58 L47 58" stroke={c2} strokeWidth="2" /></g>);
      case "armor": return (<g><rect x="23" y="42" width="18" height="13" rx="4" fill={shade(c1, 0.1)} stroke={OUT} strokeWidth="1.1" /><rect x="26" y="44" width="12" height="7" rx="2.5" fill={c2} stroke={OUT} strokeWidth=".8" /><rect x="23" y="52" width="18" height="3" fill="#5a4030" stroke={OUT} strokeWidth=".7" /><circle cx="22.5" cy="44" r="3.6" fill={c2} stroke={OUT} strokeWidth="1" /><circle cx="41.5" cy="44" r="3.6" fill={c2} stroke={OUT} strokeWidth="1" /></g>);
      case "noble": return (<g><path d="M23 42 L41 42 L44 56 L38 54 L32 58 L26 54 L20 56Z" fill={c1} stroke={OUT} strokeWidth="1.1" /><path d="M32 42 L29 52 M32 42 L35 52" stroke="#ffe27a" strokeWidth="1.6" /><path d="M29 43 L32 49 L35 43Z" fill={c2} stroke={OUT} strokeWidth=".7" /><circle cx="32" cy="52" r="1.3" fill="#ffe27a" /></g>);
      case "coat": return (<g><path d="M23 42 L41 42 L45 57 L33 55 L31 55 L19 57Z" fill={c1} stroke={OUT} strokeWidth="1.1" /><path d="M29 42 L32 56 L35 42Z" fill={c2} /><rect x="23" y="50" width="18" height="2.4" fill="#3a2a2a" /></g>);
      default: return (<g><rect x="23.5" y="42" width="17" height="13" rx="4" fill={c1} stroke={OUT} strokeWidth="1.1" /><rect x="23.5" y="50.5" width="17" height="3" fill="#6a4a2a" stroke={OUT} strokeWidth=".7" /><rect x="30.5" y="50" width="3" height="4" rx=".6" fill="#ffe27a" stroke={OUT} strokeWidth=".5" /><path d="M24 43 Q32 49 40 43 L40 46 Q32 51 24 46Z" fill={c2} stroke={OUT} strokeWidth=".7" /></g>);
    }
  };
  const showShieldLeft = weapon === "shield";
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} style={{ ...style, transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}>
      <defs>
        <radialGradient id={`s${uid}`} cx="40%" cy="30%"><stop offset="0" stopColor={shade(skin, 0.18)} /><stop offset="1" stopColor={skin} /></radialGradient>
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
      {/* brazos */}
      <ellipse cx="21.5" cy="48" rx="2.8" ry="5" transform="rotate(8 21.5 48)" fill={c1} stroke={OUT} strokeWidth="1" />
      <ellipse cx="42.5" cy="48" rx="2.8" ry="5" transform="rotate(-8 42.5 48)" fill={c1} stroke={OUT} strokeWidth="1" />
      <circle cx="21" cy="52.5" r="2.6" fill={skin} stroke={OUT} strokeWidth=".9" /><circle cx="43.5" cy="52" r="2.6" fill={skin} stroke={OUT} strokeWidth=".9" />
      {!showShieldLeft || true ? <Weapon w={weapon} c1={c1} c2={c2} /> : null}
      {/* cabeza */}
      {acc === "elf" && (<g fill={`url(#s${uid})`} stroke={OUT} strokeWidth="1"><path d="M17 27 L5 22 L16 34Z" /><path d="M47 27 L59 22 L48 34Z" /></g>)}
      {acc === "horns" && (<g fill="#f4ecd8" stroke={OUT} strokeWidth="1"><path d="M19 17 Q12 8 16 3 Q20 9 24 14Z" /><path d="M45 17 Q52 8 48 3 Q44 9 40 14Z" /></g>)}
      <ellipse cx="32" cy="27.5" rx="16.5" ry="15" fill={`url(#s${uid})`} stroke={OUT} strokeWidth="1.2" />
      <ellipse cx="32" cy="38" rx="9" ry="3" fill={skinD} opacity=".18" />
      {/* ojos */}
      {[25, 39].map((x, i) => (
        <g key={x}>
          <ellipse cx={x} cy="30" rx="4.3" ry="5.4" fill="#fff" stroke={OUT} strokeWidth=".8" />
          <ellipse cx={x} cy="30.4" rx="3.6" ry="4.8" fill={`url(#e${uid})`} />
          <ellipse cx={x} cy="31" rx="1.7" ry="2.7" fill="#1a1022" />
          <circle cx={x - 1.3} cy="28.2" r="1.5" fill="#fff" /><circle cx={x + 1.4} cy="32.6" r=".8" fill="#fff" opacity=".9" />
          <path d={i === 0 ? `M${x - 4.8} 27 Q${x} 23.3 ${x + 4.3} 25.6` : `M${x - 4.3} 25.6 Q${x} 23.3 ${x + 4.8} 27`} fill="none" stroke={OUT} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      ))}
      <ellipse cx="19.8" cy="35" rx="3" ry="1.6" fill="#ff7a9a" opacity=".5" /><ellipse cx="44.2" cy="35" rx="3" ry="1.6" fill="#ff7a9a" opacity=".5" />
      <path d="M29.6 36.4 Q32 38.6 34.4 36.4" fill="none" stroke={OUT} strokeWidth="1.1" strokeLinecap="round" />
      {/* flequillo */}
      <path d={bangs} fill={`url(#h${uid})`} stroke={OUT} strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M22 15 Q27 11 33 12" fill="none" stroke="#fff" strokeWidth="1.6" opacity=".45" strokeLinecap="round" />
      {/* accesorios */}
      {acc === "hat" && (<g><ellipse cx="32" cy="14.5" rx="21" ry="4.5" fill={shade(c1, -0.15)} stroke={OUT} strokeWidth="1.1" /><path d="M19 14 Q26 -4 40 0 Q36 6 46 14Z" fill={c1} stroke={OUT} strokeWidth="1.1" /><path d="M21 13 Q32 17 44 13" fill="none" stroke={c2} strokeWidth="2.2" /><circle cx="33" cy="14.7" r="1.5" fill="#ffe27a" /></g>)}
      {acc === "crown" && <path d="M22 13 L24 4 L28 10 L32 2 L36 10 L40 4 L42 13Z" fill="#ffd23a" stroke={OUT} strokeWidth="1.1" strokeLinejoin="round" />}
      {acc === "halo" && <ellipse cx="32" cy="5" rx="11" ry="3" fill="none" stroke="#ffe27a" strokeWidth="2" className="aura-pulse" />}
      {acc === "ribbon" && (<g fill={c2} stroke={OUT} strokeWidth=".9"><path d="M42 13 L50 8 L50 18Z" /><path d="M42 13 L34 8 L34 18Z" transform="translate(11 0)" /><circle cx="46" cy="13" r="2" /></g>)}
      {acc === "headband" && (<g><path d="M16 22 Q32 15 48 22 L48 25 Q32 18 16 25Z" fill={c2} stroke={OUT} strokeWidth="1" /><path d="M48 23 L57 28 L51 29Z" fill={c2} stroke={OUT} strokeWidth=".8" /></g>)}
    </svg>
  );
}

// ================= CRIATURAS =================
export function Monster({ art, color = "#888", size = 128, flip = false, className = "" }: { art: string; color?: string; size?: number; flip?: boolean; className?: string }) {
  const uid = useId().replace(/[:]/g, ""); const L = shade(color, 0.3), D = shade(color, -0.3);
  const eye = (x: number, y: number, r = 3) => (<g><circle cx={x} cy={y} r={r} fill="#fff" stroke={OUT} strokeWidth=".8" /><circle cx={x - 0.3} cy={y + 0.3} r={r * 0.55} fill="#1a1022" /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#fff" /></g>);
  let inner: React.ReactElement;
  switch (art) {
    case "slime": inner = (<g><path d="M8 54 C4 36 18 18 32 18 C46 18 60 36 56 54 Q32 60 8 54Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><ellipse cx="22" cy="28" rx="6" ry="3.2" fill="#fff" opacity=".5" transform="rotate(-25 22 28)" />{eye(24, 42, 4)}{eye(40, 42, 4)}<path d="M28 49 Q32 52 36 49" fill="none" stroke={OUT} strokeWidth="1.3" strokeLinecap="round" /></g>); break;
    case "wolf": inner = (<g><path d="M44 36 Q58 26 60 40 Q54 38 50 46Z" fill={D} stroke={OUT} strokeWidth="1.1" /><ellipse cx="38" cy="44" rx="18" ry="10" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><rect x="24" y="50" width="5" height="9" rx="2" fill={D} stroke={OUT} strokeWidth="1" /><rect x="46" y="50" width="5" height="9" rx="2" fill={D} stroke={OUT} strokeWidth="1" /><circle cx="22" cy="33" r="12" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M14 24 L12 10 L22 21Z M28 22 L34 9 L32 24Z" fill={color} stroke={OUT} strokeWidth="1.1" /><ellipse cx="12" cy="38" rx="6" ry="4.5" fill={L} stroke={OUT} strokeWidth="1" /><circle cx="7" cy="36" r="1.7" fill="#1a1022" />{eye(21, 31, 3.2)}<path d="M10 41 L12 45 L14 41" fill="#fff" stroke={OUT} strokeWidth=".8" /></g>); break;
    case "goblin": inner = (<g><path d="M17 28 L3 24 L16 36Z M47 28 L61 24 L48 36Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.1" /><rect x="25" y="44" width="14" height="12" rx="4" fill="#8a5a3a" stroke={OUT} strokeWidth="1.1" /><rect x="26" y="54" width="5" height="6" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><rect x="34" y="54" width="5" height="6" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><ellipse cx="32" cy="29" rx="16" ry="15" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" />{eye(25, 29, 4)}{eye(39, 29, 4)}<path d="M24 24 L29 26 M40 24 L35 26" stroke={OUT} strokeWidth="1.6" strokeLinecap="round" /><path d="M26 37 Q32 42 38 37" fill="#2a1020" stroke={OUT} strokeWidth="1" /><path d="M28 37.5 l1.2 2.2 l1.2 -2.2 M34 37.5 l1.2 2.2 l1.2 -2.2" fill="#fff" stroke={OUT} strokeWidth=".5" /><polygon points="47,48 50,30 53,31 51,50" fill="#c9d6e4" stroke={OUT} strokeWidth="1" /><circle cx="46" cy="52" r="2.6" fill={color} stroke={OUT} strokeWidth=".9" /></g>); break;
    case "bat": inner = (<g><path d="M30 30 Q12 10 2 22 Q8 28 6 38 Q14 32 20 42 Q24 34 30 38Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M34 30 Q52 10 62 22 Q56 28 58 38 Q50 32 44 42 Q40 34 34 38Z" fill={D} stroke={OUT} strokeWidth="1.1" /><ellipse cx="32" cy="38" rx="11" ry="12" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M24 29 L22 17 L30 26Z M40 29 L42 17 L34 26Z" fill={color} stroke={OUT} strokeWidth="1" />{eye(27.5, 36, 3.2)}{eye(36.5, 36, 3.2)}<path d="M29 44 l1.4 3 l1.6 -3 M33 44 l1.4 3 l1.6 -3" fill="#fff" stroke={OUT} strokeWidth=".6" /></g>); break;
    case "skeleton": inner = (<g><rect x="24" y="43" width="16" height="13" rx="3" fill="#efe9d4" stroke={OUT} strokeWidth="1.1" /><path d="M26 47 h12 M26 50.5 h12 M26 54 h12" stroke={OUT} strokeWidth="1.1" /><rect x="26" y="55" width="4" height="6" rx="1.5" fill="#efe9d4" stroke={OUT} strokeWidth=".9" /><rect x="34" y="55" width="4" height="6" rx="1.5" fill="#efe9d4" stroke={OUT} strokeWidth=".9" /><ellipse cx="32" cy="27" rx="16" ry="15" fill="#f6f1de" stroke={OUT} strokeWidth="1.2" /><rect x="25" y="36" width="14" height="8" rx="2.5" fill="#f6f1de" stroke={OUT} strokeWidth="1" /><path d="M29 37 v6 M32 37 v6 M35 37 v6" stroke={OUT} strokeWidth=".9" /><ellipse cx="25" cy="28" rx="4.6" ry="5.2" fill="#1a1022" /><ellipse cx="39" cy="28" rx="4.6" ry="5.2" fill="#1a1022" /><circle cx="25" cy="28.5" r="1.6" fill="#ff5a5a" /><circle cx="39" cy="28.5" r="1.6" fill="#ff5a5a" /><path d="M31 33 l1 2.2 l1 -2.2Z" fill={OUT} /><polygon points="45,50 50,26 53,28 48,52" fill="#b9c4d4" stroke={OUT} strokeWidth="1" /><rect x="42" y="49" width="9" height="2.6" rx="1" fill="#6a4a2a" stroke={OUT} strokeWidth=".8" /></g>); break;
    case "golem": inner = (<g><rect x="6" y="34" width="12" height="20" rx="5" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><rect x="46" y="34" width="12" height="20" rx="5" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><rect x="14" y="26" width="36" height="30" rx="9" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><rect x="20" y="12" width="24" height="20" rx="7" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.3" /><path d="M20 38 L28 44 L24 52 M44 36 L38 42 L42 50" stroke={D} strokeWidth="1.6" fill="none" /><rect x="24" y="19" width="6" height="5" rx="1.5" fill="#ffd23a" /><rect x="34" y="19" width="6" height="5" rx="1.5" fill="#ffd23a" /><path d="M28 41 h8 v4 h-8z" fill="#6fe0ff" opacity=".8" stroke={OUT} strokeWidth=".7" /><rect x="18" y="54" width="10" height="7" rx="3" fill={D} stroke={OUT} strokeWidth="1" /><rect x="36" y="54" width="10" height="7" rx="3" fill={D} stroke={OUT} strokeWidth="1" /></g>); break;
    case "spider": inner = (<g stroke={OUT} strokeWidth="1.1" fill="none">{[0, 1, 2, 3].map((i) => (<g key={i}><path d={`M26 ${38 + i * 3} Q${10 - i * 2} ${28 + i * 8} ${6 + i * 2} ${54 + i * 1}`} stroke={D} strokeWidth="2.4" /><path d={`M38 ${38 + i * 3} Q${54 + i * 2} ${28 + i * 8} ${58 - i * 2} ${54 + i * 1}`} stroke={D} strokeWidth="2.4" /></g>))}<ellipse cx="32" cy="42" rx="14" ry="13" fill={`url(#g${uid})`} /><circle cx="32" cy="26" r="11" fill={`url(#g${uid})`} /><path d="M26 40 q6 -4 12 0 M26 46 q6 -4 12 0" stroke={L} opacity=".6" /><g stroke="none">{eye(27, 24, 3.2)}{eye(37, 24, 3.2)}<circle cx="32" cy="20" r="1.6" fill="#ff5a5a" /></g><path d="M28 31 l1 4 M36 31 l-1 4" stroke="#fff" strokeWidth="1.4" /></g>); break;
    case "wisp": inner = (<g><circle cx="32" cy="36" r="26" fill={color} opacity=".18" className="aura-pulse" /><path d="M32 4 C40 18 54 26 52 42 C50 56 14 56 12 42 C10 28 26 22 32 4Z" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M32 18 C36 28 44 32 42 42 C40 50 24 50 22 42 C21 34 30 30 32 18Z" fill="#fff" opacity=".45" />{eye(26, 42, 3.5)}{eye(38, 42, 3.5)}<ellipse cx="32" cy="49" rx="2.5" ry="1.8" fill="#2a1020" /></g>); break;
    case "drake": inner = (<g><path d="M30 34 Q8 10 2 28 Q10 30 8 42 Q18 36 24 46Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M36 34 Q58 8 63 26 Q54 30 56 42 Q46 36 40 46Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M44 50 Q60 54 62 44 Q56 46 50 44Z" fill={D} stroke={OUT} strokeWidth="1" /><ellipse cx="34" cy="44" rx="14" ry="12" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><ellipse cx="34" cy="48" rx="8" ry="7" fill={L} opacity=".6" /><rect x="26" y="52" width="5" height="8" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><rect x="37" y="52" width="5" height="8" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><ellipse cx="26" cy="28" rx="12" ry="10" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M24 20 L18 6 L30 18Z M34 22 L40 8 L38 24Z" fill={L} stroke={OUT} strokeWidth="1" /><ellipse cx="15" cy="32" rx="6" ry="4" fill={L} stroke={OUT} strokeWidth="1" />{eye(25, 26, 3.2)}<path d="M10 35 l1.5 3 l1.5 -3" fill="#fff" stroke={OUT} strokeWidth=".6" /><path d="M8 31 l-3 -1" stroke="#ff9a3a" strokeWidth="2" /></g>); break;
    case "demon": inner = (<g><path d="M24 40 Q4 28 4 10 Q16 16 28 32Z" fill={D} stroke={OUT} strokeWidth="1.1" /><path d="M40 40 Q60 28 60 10 Q48 16 36 32Z" fill={D} stroke={OUT} strokeWidth="1.1" /><rect x="23" y="42" width="18" height="14" rx="5" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><rect x="26" y="55" width="5" height="6" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><rect x="34" y="55" width="5" height="6" rx="2" fill={D} stroke={OUT} strokeWidth=".9" /><path d="M42 54 Q60 56 62 46" fill="none" stroke={D} strokeWidth="2.4" /><ellipse cx="32" cy="28" rx="15" ry="14" fill={`url(#g${uid})`} stroke={OUT} strokeWidth="1.2" /><path d="M20 18 Q10 8 14 0 Q22 6 26 14Z M44 18 Q54 8 50 0 Q42 6 38 14Z" fill="#2a1030" stroke={OUT} strokeWidth="1" /><path d="M20 26 L29 29 M44 26 L35 29" stroke={OUT} strokeWidth="2" strokeLinecap="round" /><ellipse cx="25" cy="30" rx="3.6" ry="3" fill="#ffe45a" stroke={OUT} strokeWidth=".8" /><ellipse cx="39" cy="30" rx="3.6" ry="3" fill="#ffe45a" stroke={OUT} strokeWidth=".8" /><rect x="24" y="29" width="2" height="4" fill="#1a1022" /><rect x="38" y="29" width="2" height="4" fill="#1a1022" /><path d="M26 37 Q32 42 38 37 L36 38 L34 36 L32 39 L30 36 L28 38Z" fill="#fff" stroke={OUT} strokeWidth=".8" /></g>); break;
    default: inner = <circle cx="32" cy="36" r="20" fill={color} stroke={OUT} />;
  }
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} style={{ transform: flip ? "scaleX(-1)" : undefined, overflow: "visible" }}>
      <defs><linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={L} /><stop offset=".55" stopColor={color} /><stop offset="1" stopColor={D} /></linearGradient></defs>
      <ellipse cx="32" cy="60.5" rx="18" ry="3" fill="#000" opacity=".28" />
      {inner}
    </svg>
  );
}
