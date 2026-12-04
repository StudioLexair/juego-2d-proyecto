// Set de iconos ilustrados propios de AURELION (sustituye por completo a los emoji).
// Rejilla 32x32, contorno oscuro común, relleno en 2-3 tonos. Todo vectorial y original.
import type { CSSProperties, ReactElement } from "react";
import { SKILL_ICON_SPRITES } from "../assets/sprites";

const O = "#1b1230";
const W = "#fff";
const STEEL = "#e3ebf7", STEEL_D = "#8b9ab5", GOLD = "#f5c542", GOLD_D = "#b8862b", WOOD = "#8a5a3a", WOOD_D = "#5e3a24";

const pt = (cx: number, cy: number, r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
const star = (cx: number, cy: number, ro: number, ri: number, n = 5, rot = -Math.PI / 2) => {
  let d = ""; for (let i = 0; i < n * 2; i++) { d += (i ? "L" : "M") + pt(cx, cy, i % 2 ? ri : ro, rot + (i * Math.PI) / n); } return d + "Z";
};
const rays = (cx: number, cy: number, r1: number, r2: number, n: number) => {
  let d = ""; for (let i = 0; i < n; i++) { const a = (i * 2 * Math.PI) / n - Math.PI / 2; const w = Math.PI / n / 2.4; d += `M${pt(cx, cy, r1, a - w)}L${pt(cx, cy, r2, a)}L${pt(cx, cy, r1, a + w)}Z`; } return d;
};
const pent = (cx: number, cy: number, r: number) => { const o = [0, 2, 4, 1, 3, 0]; return o.map((k, i) => (i ? "L" : "M") + pt(cx, cy, r, -Math.PI / 2 + (k * 2 * Math.PI) / 5)).join(""); };
const snow = (c: string) => (
  <g>
    {[0, 1, 2].map((i) => <g key={i} transform={`rotate(${i * 60} 16 16)`}><path d="M16 3 V29" stroke={O} strokeWidth="4" /><path d="M16 3 V29 M12.5 7 L16 10.5 L19.5 7 M12.5 25 L16 21.5 L19.5 25" stroke={c} strokeWidth="1.8" fill="none" /></g>)}
    <circle cx="16" cy="16" r="2.6" fill="#fff" />
  </g>
);

const potion = (liquid: string, round = false, extra?: ReactElement) => (
  <g>
    {round
      ? <path d="M13 3 H19 V9 C26 11 28 16 27 21 C26 27 21 29 16 29 C11 29 6 27 5 21 C4 16 6 11 13 9Z" fill="#e6f6ff" />
      : <path d="M13 3 H19 V9 L24 22 Q26 29 19 29 H13 Q6 29 8 22 L13 9Z" fill="#e6f6ff" />}
    {round
      ? <path d="M7 18 C9 16 12 19 16 17 C20 15 23 18 26 17 C27 24 22 28 16 28 C10 28 6 25 7 18Z" fill={liquid} stroke="none" />
      : <path d="M10 19 C12 17 14 20 16 18 C18 16 20 19 22 18 L24 23 Q25 28 19 28 H13 Q7 28 8.5 23Z" fill={liquid} stroke="none" />}
    <rect x="12" y="1.5" width="8" height="4" rx="1.4" fill={WOOD} />
    <path d="M11 13 L10 18" stroke={W} strokeWidth="1.6" opacity=".75" fill="none" />
    {extra}
  </g>
);
const skull = (c: string, d = "#2a1a3a") => (
  <g>
    <path d="M16 3 C8.5 3 5 8 5 14 C5 18 7 20 9 21.5 V26 Q9 28 11 28 H21 Q23 28 23 26 V21.5 C25 20 27 18 27 14 C27 8 23.5 3 16 3Z" fill={c} />
    <ellipse cx="11.3" cy="15" rx="3" ry="3.4" fill={d} stroke="none" /><ellipse cx="20.7" cy="15" rx="3" ry="3.4" fill={d} stroke="none" />
    <path d="M16 19 L14.4 22.2 H17.6Z" fill={d} stroke="none" /><path d="M13 25 V28 M16 25 V28 M19 25 V28" stroke={O} strokeWidth="1" fill="none" />
  </g>
);
const arrowV = (x: number, y: number, c = STEEL) => (
  <g transform={`translate(${x} ${y})`}><path d="M0 -9 V7" stroke={WOOD} strokeWidth="1.8" /><path d="M-3.4 3 L0 9.5 L3.4 3Z" fill={c} /><path d="M-2.2 -9 L0 -6 L2.2 -9Z" fill="#ff7a8a" /></g>
);
const heart = (c: string, hi = "#ffffff55") => (
  <g><path d="M16 28.5 C5 20.5 2.5 13.5 6.8 9 C10 5.8 14 7 16 11 C18 7 22 5.8 25.2 9 C29.5 13.5 27 20.5 16 28.5Z" fill={c} /><path d="M8 11 Q9 9 11.5 9.2" stroke={hi} strokeWidth="2" fill="none" /></g>
);

const base = {
  sword: () => (<g>
    <path d="M9 18 L24 3 L29 3 L29 8 L14 23Z" fill={STEEL} /><path d="M12 18.5 L25 5.5" stroke={W} strokeWidth="1.5" opacity=".8" fill="none" />
    <path d="M7 18.5 L9.8 15.7 L16.3 22.2 L13.5 25Z" fill={GOLD} /><path d="M11.5 23.5 L13.5 25.5 L7.5 30 L5 27.5Z" fill={WOOD} /><circle cx="5.5" cy="28.5" r="2" fill={GOLD} />
  </g>),
  staff: () => (<g>
    <path d="M7 29 L20 13" stroke={O} strokeWidth="5" /><path d="M7 29 L20 13" stroke={WOOD} strokeWidth="2.6" />
    <path d="M17 10 Q15 4 20 3 M24 14 Q30 12 28 7" stroke={GOLD} strokeWidth="2" fill="none" />
    <circle cx="22" cy="9" r="6" fill="#7fd8ff" /><circle cx="20" cy="7" r="2" fill={W} stroke="none" opacity=".9" />
  </g>),
  bow: () => (<g>
    <path d="M9 3 Q31 16 9 29" stroke={O} strokeWidth="5" fill="none" /><path d="M9 3 Q31 16 9 29" stroke={WOOD} strokeWidth="2.6" fill="none" />
    <path d="M9 3 V29" stroke={W} strokeWidth="1" fill="none" /><path d="M5 16 H24" stroke={WOOD_D} strokeWidth="1.6" /><path d="M22 12.5 L28 16 L22 19.5Z" fill={STEEL} />
    <path d="M5 13 L8.5 16 L5 19" fill="#ff7a8a" />
  </g>),
  dagger: () => (<g>
    <path d="M15 18 L25 4 L28 7 L18 21Z" fill={STEEL} /><path d="M18.5 16 L25 7" stroke={W} strokeWidth="1.3" opacity=".8" fill="none" />
    <path d="M12.5 19.5 L16 16 L20.5 20.5 L17 24Z" fill={GOLD} /><path d="M16 23 L18 25 L11 30 L9 28Z" fill={WOOD} />
  </g>),
  shield: () => (<g>
    <path d="M16 2.5 L27.5 7 V16 C27.5 23 22.5 27 16 30 C9.5 27 4.5 23 4.5 16 V7Z" fill="#4f7fe0" />
    <path d="M16 2.5 V30 C9.5 27 4.5 23 4.5 16 V7Z" fill="#7da4ff" stroke="none" />
    <path d="M16 2.5 L27.5 7 V16 C27.5 23 22.5 27 16 30 C9.5 27 4.5 23 4.5 16 V7Z" fill="none" />
    <path d="M16 8 V24 M9.5 14 H22.5" stroke={GOLD} strokeWidth="3" /><path d="M16 8 V24 M9.5 14 H22.5" stroke="#fff3b0" strokeWidth="1" />
  </g>),
  armor: () => (<g>
    <path d="M8 4 L13 2.5 Q16 6 19 2.5 L24 4 L29 11 L24.5 14 V28.5 H7.5 V14 L3 11Z" fill={STEEL} />
    <path d="M8 4 L13 2.5 Q16 6 19 2.5 L24 4 L29 11 L24.5 14 V28.5 H7.5 V14 L3 11Z" fill="none" />
    <path d="M7.5 21 H24.5 V25 H7.5Z" fill={WOOD} /><rect x="14" y="20.5" width="4" height="5" rx="1" fill={GOLD} />
    <path d="M16 6 V19" stroke={STEEL_D} strokeWidth="1.5" fill="none" /><path d="M10 9 Q11 13 10 16" stroke={W} strokeWidth="1.4" opacity=".8" fill="none" />
  </g>),
  charm: () => (<g>
    <path d="M7 3 Q16 25 25 3" stroke={O} strokeWidth="4" fill="none" /><path d="M7 3 Q16 25 25 3" stroke={GOLD} strokeWidth="1.8" fill="none" />
    <path d="M16 16.5 L22 22.5 L16 29.5 L10 22.5Z" fill="#ff5a9a" /><path d="M16 16.5 L22 22.5 H10Z" fill="#ff9cc4" stroke="none" /><path d="M13 21 L15 19" stroke={W} strokeWidth="1.3" fill="none" />
  </g>),
  coin: () => (<g><circle cx="16" cy="16" r="12" fill={GOLD} /><circle cx="16" cy="16" r="8.4" fill="#ffe27a" /><path d="M16 10.5 V21.5 M13 13.5 Q16 11 19 13.5 M13 18.5 Q16 21 19 18.5" stroke={GOLD_D} strokeWidth="1.7" fill="none" /><path d="M7 10 Q8 7 11 6" stroke={W} strokeWidth="1.5" fill="none" opacity=".8" /></g>),
  coins: () => (<g>
    <path d="M5 22 V26 Q5 29 16 29 Q27 29 27 26 V22Z" fill={GOLD_D} /><ellipse cx="16" cy="22" rx="11" ry="4" fill={GOLD} />
    <path d="M8 14 V18 Q8 21 17 21 Q26 21 26 18 V14Z" fill={GOLD_D} /><ellipse cx="17" cy="14" rx="9" ry="3.4" fill="#ffe27a" />
    <path d="M10 6 V9 Q10 11.5 17 11.5 Q24 11.5 24 9 V6Z" fill={GOLD_D} /><ellipse cx="17" cy="6" rx="7" ry="3" fill={GOLD} />
  </g>),
  star: () => (<g><path d={star(16, 16.5, 14, 6)} fill={GOLD} /><path d={star(16, 16.5, 8.5, 3.6)} fill="#fff3b0" stroke="none" /></g>),
  crown: () => (<g>
    <path d="M3 9 L10 16 L16 5 L22 16 L29 9 L26 26 H6Z" fill={GOLD} /><path d="M6 21 H26 V26 H6Z" fill={GOLD_D} />
    <circle cx="3.5" cy="9" r="2" fill="#ff5a7a" /><circle cx="16" cy="5" r="2.2" fill="#7fd8ff" /><circle cx="28.5" cy="9" r="2" fill="#ff5a7a" />
    <circle cx="11" cy="23.5" r="1.4" fill="#7fd8ff" stroke="none" /><circle cx="16" cy="23.5" r="1.4" fill="#ff5a7a" stroke="none" /><circle cx="21" cy="23.5" r="1.4" fill="#7fd8ff" stroke="none" />
  </g>),

  // ---------- habilidades ----------
  slash: () => (<g><path d="M4 27 Q8 9 28 4 Q17 11 13 29Z" fill="#eaf4ff" /><path d="M9 22 Q13 13 23 8" stroke="#7fd8ff" strokeWidth="2" fill="none" /></g>),
  slash2: () => (<g><path d="M2 24 Q5 9 21 5 Q12 11 9 26Z" fill="#eaf4ff" /><path d="M12 29 Q16 14 30 11 Q22 17 21 30Z" fill="#cfe6ff" /><path d="M15 25 Q19 18 27 14" stroke="#7fd8ff" strokeWidth="1.6" fill="none" /></g>),
  smash: () => (<g><path d="M16 2 L19.5 11 L29 8 L22.5 16 L30 23 L20 21.5 L17.5 30 L13.5 21 L3.5 25 L9.5 16.5 L2 10 L12 11.5Z" fill="#ff9d3a" /><path d="M16 8 L18 14 L24 14 L19 18 L21 24 L16 20.5 L11 24 L13 18 L8 14 L14 14Z" fill="#ffe27a" stroke="none" /></g>),
  horn: () => (<g><path d="M4 21 Q3 10 15 9 L24 11 L28 5 L29 20 L24 18 L17 23 Q9 28 4 21Z" fill="#f0d08a" /><path d="M24 11 L24 18" stroke={O} fill="none" /><path d="M7 17 Q10 12 15 12" stroke={W} strokeWidth="1.6" fill="none" opacity=".8" /><path d="M28 5 L31 3 M29 12 L31.5 12 M28 19 L31 21" stroke={GOLD} strokeWidth="1.5" /></g>),
  crescent: () => (<g><path d="M21 3 A13 13 0 1 0 29 22 A10.5 10.5 0 1 1 21 3Z" fill="#cfe6ff" /><path d="M10 10 Q8 16 11 21" stroke={W} strokeWidth="1.6" fill="none" opacity=".9" /><path d="M24 4 L29 2 M27 10 L31 9" stroke="#7fd8ff" strokeWidth="1.5" /></g>),
  celestial: () => (<g>
    <path d="M16 1.5 L19.5 8 V21 H12.5 V8Z" fill={STEEL} /><path d="M16 4 V20" stroke={W} strokeWidth="1.5" opacity=".8" fill="none" />
    <path d="M8 21 H24 V24.5 H8Z" fill={GOLD} /><path d="M14 24.5 H18 V29.5 H14Z" fill={WOOD} />
    <path d={star(6, 8, 3.4, 1.2, 4)} fill="#fff3b0" stroke="none" /><path d={star(26, 11, 3, 1, 4)} fill="#fff3b0" stroke="none" />
  </g>),
  fireball: () => (<g>
    <path d="M16 29.5 C8 29.5 4.5 22 8 15.5 C9 18.5 11 18.5 11.5 16.5 C11 10.5 15 7.5 17 2.5 C19.5 8 25.5 11.5 25.5 20 C25.5 26 21.5 29.5 16 29.5Z" fill="#ff7a2a" />
    <path d="M16 28 C12 28 10.5 24 12.5 21 C13.5 23 15.5 23 15.8 21 C16.5 19 19 18 19 15.5 C21.5 18.5 22.5 22 21.5 25 C20.5 27 18.5 28 16 28Z" fill="#ffd23a" stroke="none" />
  </g>),
  flame: () => (<g>
    <path d="M16 29.5 C8.5 29.5 5 24 7.5 17 C9 20 11 20 11.5 18 C11 12 15 8 14 2.5 C21 6 26 12 25.5 20 C25.5 26 21.5 29.5 16 29.5Z" fill="#ff6a2a" />
    <path d="M16 28 C12 28 10.5 24.5 12.5 21.5 C14 23 15.5 22.5 16 20 C19 21 21 24 19.5 26.5 C18.5 27.5 17.5 28 16 28Z" fill="#ffd23a" stroke="none" />
  </g>),
  bolt: () => (<g><path d="M19 1.5 L6 18.5 H13.5 L10.5 30.5 L26 12 H17.5 L22 1.5Z" fill="#ffe45a" /><path d="M18 5 L11 16 H16" stroke={W} strokeWidth="1.6" opacity=".85" fill="none" /></g>),
  hexshield: () => (<g><path d="M16 2.5 L28 9 V21 L16 29.5 L4 21 V9Z" fill="#4a95f5" /><path d="M16 7.5 L24 12 V19 L16 24.5 L8 19 V12Z" fill="#a8d8ff" /><path d="M16 7.5 L24 12 L16 16.5 L8 12Z" fill={W} opacity=".6" stroke="none" /></g>),
  tornado: () => (<g>
    <path d="M3 6 Q16 1 29 6 Q16 11 3 6Z" fill="#dce4f2" /><path d="M6 12.5 Q16 9 26 12.5 Q16 16.5 6 12.5Z" fill="#c2cde0" /><path d="M9 19 Q16 16.5 23 19 Q16 22.5 9 19Z" fill="#a9b6cf" /><path d="M13 24.5 Q16 23 19 24.5 L16.5 30Z" fill="#8f9fbd" />
  </g>),
  nova: () => (<g><path d={star(16, 16, 15, 7, 8)} fill="#ff8a4a" /><circle cx="16" cy="16" r="7" fill="#fff3b0" /><circle cx="16" cy="16" r="3.4" fill={W} stroke="none" /></g>),
  target: () => (<g><circle cx="15" cy="17" r="12" fill={W} /><circle cx="15" cy="17" r="9" fill="#e0455a" /><circle cx="15" cy="17" r="6" fill={W} /><circle cx="15" cy="17" r="3" fill="#e0455a" /><path d="M15 17 L28 4" stroke={WOOD} strokeWidth="1.8" fill="none" /><path d="M24 3 L29 3 L29 8 L26.5 5.5Z" fill="#ff7a8a" /></g>),
  arrows: () => (<g>{arrowV(8, 12)}{arrowV(16, 17)}{arrowV(24, 12)}<path d="M4 26 Q16 22 28 26" stroke="#9aff9a" strokeWidth="1.5" fill="none" opacity=".8" /></g>),
  venomarrow: () => (<g><g transform="rotate(35 14 14) translate(-2 -2)">{arrowV(16, 16, "#7fe06a")}</g><path d="M23 18 C23 18 18 24 18 27 A5 5 0 0 0 28 27 C28 24 23 18 23 18Z" fill="#6fe06a" /></g>),
  deadshot: () => (<g><circle cx="16" cy="16" r="12" fill="none" stroke={O} strokeWidth="4" /><circle cx="16" cy="16" r="12" fill="none" stroke="#ff5a6a" strokeWidth="1.8" /><path d="M16 1 V8 M16 24 V31 M1 16 H8 M24 16 H31" stroke="#ff5a6a" strokeWidth="2" /><g transform="translate(7.5 7.5) scale(.52)">{skull(W)}</g></g>),
  dash: () => (<g><path d="M4 7 L17 16 L4 25 L8 16Z" fill="#7fe0ff" /><path d="M15 7 L28 16 L15 25 L19 16Z" fill="#cff6ff" /><path d="M2 12 H7 M2 20 H7" stroke="#9fdcff" strokeWidth="1.6" /></g>),
  venomdagger: () => (<g><g transform="translate(-2 -1)">{base.dagger()}</g><path d="M6 8 C6 8 3 12 3 14 A3 3 0 0 0 9 14 C9 12 6 8 6 8Z" fill="#6fe06a" /><circle cx="27" cy="24" r="2.4" fill="#6fe06a" /></g>),
  smoke: () => (<g><circle cx="10.5" cy="20" r="7" fill="#aeb7c9" /><circle cx="21.5" cy="19" r="8" fill="#c4ccdb" /><circle cx="16" cy="12" r="6.5" fill="#d8deea" /><circle cx="26" cy="24.5" r="4" fill="#9aa4b8" /><path d="M12 9 Q14 7 17 7.5" stroke={W} strokeWidth="1.5" fill="none" opacity=".9" /></g>),
  backstab: () => (<g><path d="M16 29.5 L12.5 22 V7 H19.5 V22Z" fill={STEEL} /><path d="M16 26 V9" stroke={W} strokeWidth="1.4" opacity=".7" fill="none" /><path d="M8 7 H24 V4 H8Z" fill={GOLD} /><path d="M14 4 V1.5 H18 V4" fill={WOOD} /><path d="M6 19 C6 19 3 23 3 25 A3 3 0 0 0 9 25 C9 23 6 19 6 19Z" fill="#e0455a" /><path d="M26 14 C26 14 24 17 24 18.5 A2 2 0 0 0 28 18.5 C28 17 26 14 26 14Z" fill="#e0455a" /></g>),
  spin: () => (<g><path d="M26 10 A11.5 11.5 0 0 0 5 14" stroke={O} strokeWidth="5.5" fill="none" /><path d="M6 22 A11.5 11.5 0 0 0 27 18" stroke={O} strokeWidth="5.5" fill="none" /><path d="M26 10 A11.5 11.5 0 0 0 5 14" stroke="#dff0ff" strokeWidth="3" fill="none" /><path d="M6 22 A11.5 11.5 0 0 0 27 18" stroke="#9fd0ff" strokeWidth="3" fill="none" /><path d="M21 4 L28 9 L21 13Z" fill="#dff0ff" /><path d="M11 28 L4 23 L11 19Z" fill="#9fd0ff" /></g>),
  heal: () => (<g>{heart("#ff5a7a")}<path d="M14 12 h4 v3.5 h3.5 v4 h-3.5 v3.5 h-4 v-3.5 h-3.5 v-4 h3.5Z" fill={W} stroke="none" /></g>),
  healall: () => (<g><g transform="translate(5 6) scale(.68)">{heart("#4fe08a")}</g><g transform="translate(-1 -1) scale(.42)">{heart("#ff7a9a")}</g><g transform="translate(19.5 -.5) scale(.42)">{heart("#ff7a9a")}</g><path d="M14 14 h4 v3 h3 v3.6 h-3 v3 h-4 v-3 h-3 v-3.6 h3Z" fill={W} stroke="none" /></g>),
  sacredshield: () => (<g><path d="M16 2.5 L27.5 7 V16 C27.5 23 22.5 27 16 30 C10.5 27 4.5 23 4.5 16 V7Z" fill={GOLD} /><path d="M16 7 L23.5 10 V16 C23.5 20.5 20.5 23.5 16 26 C11.5 23.5 8.5 20.5 8.5 16 V10Z" fill="#fff3b0" stroke="none" /><path d="M16 9.5 V23 M11 14.5 H21" stroke={GOLD_D} strokeWidth="2.6" fill="none" /></g>),
  sun: () => (<g><path d={rays(16, 16, 9, 15.5, 10)} fill="#ffb02a" /><circle cx="16" cy="16" r="8.5" fill="#ffe45a" /><circle cx="13.4" cy="13.4" r="3" fill={W} opacity=".7" stroke="none" /></g>),
  wings: () => (<g><path d="M15 24 C8 24 2 18 2.5 6 C8 8 12 12 15 18Z" fill={W} /><path d="M17 24 C24 24 30 18 29.5 6 C24 8 20 12 17 18Z" fill={W} /><path d="M6 11 C9 12 12 15 14 19 M26 11 C23 12 20 15 18 19" stroke="#b8c8e8" strokeWidth="1.2" fill="none" /><ellipse cx="16" cy="26.5" rx="6" ry="2.2" fill="none" stroke={GOLD} strokeWidth="2" /></g>),
  bash: () => (<g><path d="M12 5 L22 8 V16 C22 21.5 18 24.5 12 27 C6 24.5 2 21.5 2 16 V8Z" fill="#4f7fe0" /><path d="M12 9 V23 M6 14 H18" stroke={GOLD} strokeWidth="2.4" fill="none" /><path d={star(26, 11, 5.5, 2.2, 7)} fill="#ffb347" /></g>),
  angry: () => (<g><circle cx="16" cy="16" r="13" fill="#ff7a5a" /><path d="M7 10.5 L14 13.5 M25 10.5 L18 13.5" stroke={O} strokeWidth="2.6" fill="none" /><circle cx="11" cy="16.5" r="1.9" fill={O} stroke="none" /><circle cx="21" cy="16.5" r="1.9" fill={O} stroke="none" /><path d="M10.5 24 Q16 19 21.5 24" stroke={O} strokeWidth="2.2" fill="none" /><path d="M8 7 Q10 5 13 4.5" stroke={W} strokeWidth="1.5" fill="none" opacity=".7" /></g>),
  wall: () => (<g><path d="M3 29 V8 H9 V12.5 H12 V8 H20 V12.5 H23 V8 H29 V29Z" fill="#aab0c4" /><path d="M3 12.5 H29 M3 20 H29" stroke={STEEL_D} strokeWidth="1" fill="none" /><path d="M12.5 29 V22 A3.5 3.5 0 0 1 19.5 22 V29Z" fill="#3a2a4a" /><path d="M5 10 L5 27" stroke={W} strokeWidth="1.3" opacity=".6" fill="none" /></g>),
  fang: () => (<g><path d="M6 5 Q16 1 26 5 Q23 18 16 30 Q9 18 6 5Z" fill="#f6f0dc" /><path d="M10 6.5 Q11 14 14 21" stroke={W} strokeWidth="1.8" fill="none" /><path d="M16 30 Q19 20 24 8" stroke="#d6c9a0" strokeWidth="1.4" fill="none" /></g>),
  claw: () => (<g>{[0, 9, 18].map((x) => <path key={x} d={`M${4 + x} 3 Q${13 + x} 14 ${9 + x} 29.5 Q${3 + x} 16 ${4 + x} 3Z`} fill="#e6ecf6" />)}<path d="M6 8 Q10 14 10 20" stroke="#ff5a6a" strokeWidth="1.2" fill="none" opacity=".8" /></g>),
  hammer: () => (<g transform="rotate(28 16 16)"><rect x="13.8" y="9" width="4.4" height="21" rx="1.5" fill={WOOD} /><rect x="5" y="3" width="22" height="9.5" rx="2.4" fill="#aab4c8" /><rect x="5" y="3" width="6" height="9.5" rx="2.4" fill="#d7deea" stroke="none" /><path d="M7 5.5 H25" stroke={W} strokeWidth="1.2" opacity=".7" fill="none" /></g>),
  drop: () => (<g><path d="M16 2.5 C16 2.5 6 14 6 20 A10 10 0 0 0 26 20 C26 14 16 2.5 16 2.5Z" fill="#6fe06a" /><ellipse cx="12" cy="20" rx="2.2" ry="4" fill={W} opacity=".7" stroke="none" transform="rotate(15 12 20)" /><circle cx="22" cy="23" r="1.6" fill="#c8ff9a" stroke="none" /></g>),
  wolf: () => (<g><path d="M4 4 L12 10 H20 L28 4 L29 18 Q29 27 16 30 Q3 27 3 18Z" fill="#8f9ab0" /><path d="M10 22 Q16 31 22 22 Q16 25 10 22Z" fill="#cfd6e4" stroke="none" /><ellipse cx="16" cy="25" rx="3" ry="2.2" fill={O} /><ellipse cx="10.5" cy="17" rx="2.2" ry="1.8" fill="#ffd23a" /><ellipse cx="21.5" cy="17" rx="2.2" ry="1.8" fill="#ffd23a" /><path d="M6 6 L10 10 M26 6 L22 10" stroke="#ffb0c0" strokeWidth="1.6" fill="none" /></g>),
  flamebreath: () => (<g><path d="M2 16 Q12 5 30 7 Q22 13 29 16 Q22 19 29.5 25 Q12 27 2 16Z" fill="#ff7a2a" /><path d="M4 16 Q12 10 24 11 Q19 14 24 16 Q19 18 24 21 Q12 22 4 16Z" fill="#ffd23a" stroke="none" /></g>),
  drain: () => (<g><path d="M16 2.5 C16 2.5 6.5 13.5 6.5 19.5 A9.5 9.5 0 0 0 25.5 19.5 C25.5 13.5 16 2.5 16 2.5Z" fill="#e0314f" /><path d="M16 12 A5 5 0 1 1 11.5 17 M16 12 L13 11 M16 12 L14.5 15" stroke="#3a0a1a" strokeWidth="1.8" fill="none" /><path d="M10 15 Q11 12 13 10" stroke={W} strokeWidth="1.5" fill="none" opacity=".6" /></g>),
  roar: () => (<g><path d="M3 12 Q16 1 29 12 Q29 27 16 29 Q3 27 3 12Z" fill="#8a1f3a" /><path d="M6 12 L9.5 18 L13 12 L16 18 L19 12 L22.5 18 L26 12" fill={W} /><path d="M10 25 Q16 19 22 25 Q16 29 10 25Z" fill="#ff7a9a" stroke="none" /><path d="M1 6 L5 8 M31 6 L27 8 M0 16 L3 16 M32 16 H29" stroke="#ffd23a" strokeWidth="1.6" /></g>),
  curse: () => (<g>{skull("#c9a0ff", "#2a0a4a")}<path d="M4 4 Q8 2 10 5 M28 4 Q24 2 22 5" stroke="#a45bff" strokeWidth="1.8" fill="none" /></g>),
  wind: () => (<g>{["M3 10 H20 A4 4 0 1 0 16 6", "M3 17 H25 A4 4 0 1 1 21 21", "M3 24 H15 A3 3 0 1 1 12 27"].map((d, i) => <g key={i}><path d={d} stroke={O} strokeWidth="4.4" fill="none" /><path d={d} stroke="#dff3ff" strokeWidth="2" fill="none" /></g>)}</g>),
  ward: () => (<g><circle cx="16" cy="16" r="13" fill="#2a1a5a" /><circle cx="16" cy="16" r="13" fill="none" stroke="#b06aff" strokeWidth="1.8" /><path d={pent(16, 16.5, 10.5)} fill="none" stroke="#e0b8ff" strokeWidth="1.6" /><circle cx="16" cy="16.5" r="2.6" fill="#ffe27a" stroke="none" /></g>),
  trident: () => (<g><path d="M16 12 V30" stroke={O} strokeWidth="4.6" /><path d="M16 12 V30" stroke="#9fb4d8" strokeWidth="2.4" /><path d="M7 4 L7 13 Q7 18 16 18 Q25 18 25 13 L25 4" stroke={O} strokeWidth="4.6" fill="none" /><path d="M7 4 L7 13 Q7 18 16 18 Q25 18 25 13 L25 4" stroke="#cfe0ff" strokeWidth="2.4" fill="none" />{[7, 16, 25].map((x) => <path key={x} d={`M${x - 2.8} 6 L${x} 0.8 L${x + 2.8} 6Z`} fill="#eaf4ff" />)}</g>),
  blacksun: () => (<g><path d={rays(16, 16, 9, 15.5, 12)} fill="#a45bff" /><circle cx="16" cy="16" r="9" fill="#1a0a2e" /><circle cx="16" cy="16" r="9" fill="none" stroke="#c89bff" strokeWidth="1.4" /><circle cx="13" cy="13" r="2.4" fill="#7a3fd0" stroke="none" opacity=".8" /></g>),
  ice: () => snow("#bfefff"),
  meteor: () => (<g><path d="M28 3 L12 8 L24 20Z" fill="#ff9d3a" /><path d="M29 2 L16 9 L21 14Z" fill="#ffe27a" stroke="none" /><circle cx="12" cy="20" r="9" fill="#7a5a4a" /><path d="M8 17 L11 20 L9 24 M14 15 L15 19" stroke="#ff7a2a" strokeWidth="1.6" fill="none" /><circle cx="9" cy="16" r="2" fill="#a0806a" stroke="none" /></g>),
  quake: () => (<g><path d="M2 20 H30 V29 H2Z" fill="#8a6a4a" /><path d="M2 20 H30" stroke="#b09070" strokeWidth="2" /><path d="M14 20 L17 23.5 L13.5 26 L18 29" stroke={O} strokeWidth="2" fill="none" /><path d="M7 15 L11 9 L14 14Z" fill="#a09080" /><path d="M19 12 L24 6 L27 13Z" fill="#a09080" /><path d="M16 9 L18 6 L20 9Z" fill="#c0b0a0" /></g>),
  eye: () => (<g><path d="M1.5 16 Q16 3 30.5 16 Q16 29 1.5 16Z" fill={W} /><circle cx="16" cy="16" r="6.6" fill="#3a7ae0" /><circle cx="16" cy="16" r="3.2" fill={O} stroke="none" /><circle cx="13.6" cy="13.4" r="1.8" fill={W} stroke="none" /></g>),
  halo: () => (<g><ellipse cx="16" cy="10" rx="11" ry="4.4" fill="none" stroke={O} strokeWidth="5" /><ellipse cx="16" cy="10" rx="11" ry="4.4" fill="none" stroke="#ffd23a" strokeWidth="2.6" /><path d={star(16, 22, 6.5, 2.4, 4)} fill="#fff3b0" /></g>),

  // ---------- objetos ----------
  potion_r: () => potion("#ff4a6a"),
  potion_b: () => potion("#4a8aff"),
  potion_g: () => potion("#ff4a6a", true, <path d="M16 29 Z" />),
  elixir: () => potion("#ff5ab0", true, <path d="M16 25 C11 21 11 17.5 13.5 17 C15 16.7 16 18 16 18 C16 18 17 16.7 18.5 17 C21 17.5 21 21 16 25Z" fill={W} stroke="none" opacity=".9" />),
  ether_l: () => potion("#37d6e8", true, <circle cx="21" cy="21" r="1.6" fill={W} stroke="none" />),
  feather: () => (<g><path d="M27 3 C15 3 6 11 5 26 C12 24 19 22 22 17 C25 13 27 9 27 3Z" fill="#ff8a2a" /><path d="M27 3 C21 6 17 12 15 18 C20 15 25 11 27 3Z" fill="#ffd23a" stroke="none" /><path d="M5 29 L21 11" stroke={O} strokeWidth="1.8" fill="none" /></g>),
  leaf: () => (<g><path d="M4 28 C3 14 13 3 29 3 C29 19 19 29 4 28Z" fill="#4fd06a" /><path d="M4 28 C10 18 17 11 25 7" stroke="#b6ffc2" strokeWidth="1.8" fill="none" /><path d="M13 20 L10 16 M18 15 L16 11 M20 20 L24 20" stroke="#b6ffc2" strokeWidth="1.2" fill="none" /></g>),
  bomb: () => (<g><circle cx="14" cy="19" r="11" fill="#3a3a52" /><path d="M7 15 Q8 11 12 10" stroke={W} strokeWidth="2" fill="none" opacity=".5" /><rect x="11" y="5" width="6" height="4" rx="1" fill={STEEL_D} /><path d="M17 6 Q22 3 24 6" stroke={WOOD} strokeWidth="2" fill="none" /><path d={star(26, 6, 4.4, 1.6, 6)} fill="#ffd23a" /></g>),
  torch: () => (<g><path d="M13 14 H19 L18 30 H14Z" fill={WOOD} /><path d="M12 12 H20 V16 H12Z" fill="#6a4a30" /><path d="M16 2 C21 7 24 10 22 14 C21 16 11 16 10 14 C8 10 13 8 16 2Z" fill="#ff7a2a" /><path d="M16 8 C18.5 10.5 19.5 12 18.5 14 H13.5 C12.5 12 15 11 16 8Z" fill="#ffd23a" stroke="none" /></g>),
  ration: () => (<g><path d="M3 20 Q3 8 16 8 Q29 8 29 20 Q29 26 16 26 Q3 26 3 20Z" fill="#e0a45a" /><path d="M9 11 L12 20 M16 9.5 L18 20 M23 11 L24 20" stroke="#a8702a" strokeWidth="2" fill="none" /><path d="M7 14 Q9 11 13 10" stroke="#ffe0a0" strokeWidth="1.6" fill="none" /></g>),

  // ---------- estados ----------
  poison: () => skull("#9aff6a", "#1a3a1a"),
  stun: () => (<g><ellipse cx="16" cy="16" rx="12" ry="6" fill="none" stroke={O} strokeWidth="4.4" /><ellipse cx="16" cy="16" rx="12" ry="6" fill="none" stroke="#ffe27a" strokeWidth="1.8" /><path d={star(6, 17, 4.5, 1.8, 5)} fill="#ffd23a" /><path d={star(26, 15, 4.5, 1.8, 5)} fill="#ffd23a" /><path d={star(16, 7.5, 5, 2, 5)} fill="#fff3b0" /><path d={star(16, 25, 4, 1.6, 5)} fill="#ffd23a" /></g>),
  atkup: () => (<g><path d="M16 2.5 L28 15 H20.5 V29.5 H11.5 V15 H4Z" fill="#ff7a3a" /><path d="M16 6 L24 14 H19 V27 H14" stroke="#ffd0a0" strokeWidth="1.4" fill="none" opacity=".8" /></g>),
  hourglass: () => (<g><path d="M6 2.5 H26 V5 Q26 12 19 16 Q26 20 26 27 V29.5 H6 V27 Q6 20 13 16 Q6 12 6 5Z" fill="#dff3ff" /><path d="M9 5 H23 Q22 10 16 14 Q10 10 9 5Z" fill="#ffd27a" stroke="none" /><path d="M13 24 Q16 20 19 24 L20 27 H12Z" fill="#ffd27a" stroke="none" /><rect x="4.5" y="1" width="23" height="3" rx="1.2" fill={GOLD_D} /><rect x="4.5" y="28" width="23" height="3" rx="1.2" fill={GOLD_D} /></g>),

  // ---------- gremios ----------
  key: () => (<g><circle cx="10.5" cy="10.5" r="7.5" fill={GOLD} /><circle cx="10.5" cy="10.5" r="3" fill="#2a1a3a" /><path d="M15.5 15.5 L28 28" stroke={O} strokeWidth="5.4" /><path d="M15.5 15.5 L28 28" stroke={GOLD} strokeWidth="3" /><path d="M22 22 L26 18 M25.5 25.5 L29 22" stroke={O} strokeWidth="4.4" /><path d="M22 22 L26 18 M25.5 25.5 L29 22" stroke={GOLD} strokeWidth="2.2" /></g>),
  hat: () => (<g><path d="M16 1.5 Q17 12 24 21 H8 Q15 12 16 1.5Z" fill="#6a4fd0" /><ellipse cx="16" cy="22" rx="14" ry="4.6" fill="#5a3fb8" /><path d="M9.5 19 Q16 22.5 22.5 19 L23 21.5 Q16 25 9 21.5Z" fill={GOLD} stroke="none" /><path d={star(15, 12, 2.8, 1.1, 5)} fill="#fff3b0" stroke="none" /></g>),
  compass: () => (<g><circle cx="16" cy="16" r="14" fill={GOLD} /><circle cx="16" cy="16" r="10.5" fill="#f6ead0" /><path d="M16 5 L20 16 L16 27 L12 16Z" fill="#e0455a" transform="rotate(40 16 16)" /><path d="M16 27 L12 16 H20Z" fill={W} transform="rotate(40 16 16)" stroke="none" /><circle cx="16" cy="16" r="2" fill={O} stroke="none" /></g>),
  flask: () => potion("#6fe06a", true, <g><circle cx="12" cy="23" r="1.8" fill="#c8ff9a" stroke="none" /><circle cx="20" cy="21" r="1.2" fill="#c8ff9a" stroke="none" /></g>),
  anchor: () => (<g><circle cx="16" cy="6" r="3.4" fill="none" stroke={O} strokeWidth="4.6" /><circle cx="16" cy="6" r="3.4" fill="none" stroke="#9fb4d8" strokeWidth="2.2" /><path d="M16 10 V28 M10 14 H22 M4 19 Q6 28 16 28 Q26 28 28 19" stroke={O} strokeWidth="4.8" fill="none" /><path d="M16 10 V28 M10 14 H22 M4 19 Q6 28 16 28 Q26 28 28 19" stroke="#9fb4d8" strokeWidth="2.4" fill="none" /></g>),
  heartc: () => (<g>{heart("#ff6a8a")}</g>),

  // ---------- mazmorras ----------
  cave: () => (<g><path d="M2.5 29 V16 Q2.5 3 16 3 Q29.5 3 29.5 16 V29Z" fill="#6b6478" /><path d="M8.5 29 V17.5 Q8.5 10 16 10 Q23.5 10 23.5 17.5 V29Z" fill="#150f28" /><path d="M5 10 Q9 5 14 4.5" stroke={W} strokeWidth="1.6" fill="none" opacity=".4" /><path d="M13 29 V24 M19 29 V22" stroke="#6b6478" strokeWidth="2" fill="none" /></g>),
  pillars: () => (<g><path d="M2 8 L16 2.5 L30 8Z" fill="#e6dcc0" /><rect x="3" y="8" width="26" height="3.4" fill="#d3c7a3" /><rect x="6" y="11.4" width="5.4" height="14.6" fill="#f2ead2" /><rect x="20.6" y="11.4" width="5.4" height="14.6" fill="#f2ead2" /><rect x="2" y="26" width="28" height="3.6" rx="1" fill="#d3c7a3" /></g>),
  crystal: () => (<g><path d="M16 2 L22 10 L20 28 H12 L10 10Z" fill="#b06aff" /><path d="M16 2 L22 10 H16Z" fill="#d9b0ff" stroke="none" /><path d="M7 14 L11 20 L10 29 H4 L3 19Z" fill="#6ad0ff" /><path d="M25 12 L29 18 L28.5 29 H22 L21.5 19Z" fill="#7affc8" /></g>),
  chains: () => (<g><rect x="3" y="5" width="12" height="20" rx="6" transform="rotate(35 9 15)" fill="none" stroke={O} strokeWidth="6" /><rect x="3" y="5" width="12" height="20" rx="6" transform="rotate(35 9 15)" fill="none" stroke="#aab0c4" strokeWidth="3" /><rect x="17" y="7" width="12" height="20" rx="6" transform="rotate(35 23 17)" fill="none" stroke={O} strokeWidth="6" /><rect x="17" y="7" width="12" height="20" rx="6" transform="rotate(35 23 17)" fill="none" stroke="#d0d6e6" strokeWidth="3" /></g>),
  monsterhead: () => (<g><path d="M5 12 Q2 5 6 2 Q10 5 12 9Z M27 12 Q30 5 26 2 Q22 5 20 9Z" fill="#f0e4c8" /><path d="M4 18 Q4 7 16 7 Q28 7 28 18 Q28 28 16 29 Q4 28 4 18Z" fill="#c8456a" /><path d="M8 14 L14 17 M24 14 L18 17" stroke={O} strokeWidth="2.2" fill="none" /><ellipse cx="11" cy="18.5" rx="2.4" ry="2" fill="#ffe45a" stroke="none" /><ellipse cx="21" cy="18.5" rx="2.4" ry="2" fill="#ffe45a" stroke="none" /><path d="M10 24 L12.5 26.5 L16 24 L19.5 26.5 L22 24" stroke={W} strokeWidth="1.8" fill="none" /></g>),
  padlock: () => (<g><path d="M9 14 V9.5 A7 7 0 0 1 23 9.5 V14" stroke={O} strokeWidth="5.6" fill="none" /><path d="M9 14 V9.5 A7 7 0 0 1 23 9.5 V14" stroke={STEEL} strokeWidth="2.8" fill="none" /><rect x="5" y="13" width="22" height="16" rx="3.4" fill={GOLD} /><circle cx="16" cy="20" r="2.6" fill="#2a1a3a" stroke="none" /><path d="M16 21 V25" stroke="#2a1a3a" strokeWidth="2.2" fill="none" /></g>),
  infinity: () => (<g><path d="M16 16 C12 8 3 8 3 16 C3 24 12 24 16 16 C20 8 29 8 29 16 C29 24 20 24 16 16Z" stroke={O} strokeWidth="6" fill="none" /><path d="M16 16 C12 8 3 8 3 16 C3 24 12 24 16 16 C20 8 29 8 29 16 C29 24 20 24 16 16Z" stroke="#c89bff" strokeWidth="3" fill="none" /></g>),

  // ---------- crónica y mundo ----------
  peace: () => (<g><path d="M3 18 C8 8 20 6 26 11 L30 8 L28 15 C26 25 14 28 3 18Z" fill={W} /><path d="M8 17 C12 13 18 13 22 15" stroke="#b8c8e8" strokeWidth="1.5" fill="none" /><circle cx="24" cy="11" r="1.1" fill={O} stroke="none" /><path d="M5 27 Q12 24 16 28" stroke="#4fd06a" strokeWidth="2" fill="none" /></g>),
  crate: () => (<g><path d="M3 9 L16 3 L29 9 V23 L16 29 L3 23Z" fill="#c68a4a" /><path d="M3 9 L16 15 L29 9 M16 15 V29" stroke={O} strokeWidth="1.4" fill="none" /><path d="M3 9 L16 15 V29 L3 23Z" fill="#a8703a" stroke="none" /><path d="M10 6 L23 12" stroke="#e8b878" strokeWidth="2" fill="none" /></g>),
  building: () => (<g><path d="M4 29 V13 H11 V8 H21 V13 H28 V29Z" fill="#d8cfb8" /><path d="M11 8 L16 3 L21 8Z" fill="#c8456a" /><rect x="13" y="20" width="6" height="9" rx="3" fill="#5a3a24" /><rect x="6.5" y="17" width="3" height="4" fill="#7fd8ff" /><rect x="22.5" y="17" width="3" height="4" fill="#7fd8ff" /><rect x="14.4" y="11" width="3.2" height="4" fill="#7fd8ff" /></g>),
  map: () => (<g><path d="M2 7 L11 4 L21 7 L30 4 V25 L21 28 L11 25 L2 28Z" fill="#f0dcaa" /><path d="M11 4 V25 M21 7 V28" stroke="#c4a460" strokeWidth="1.2" fill="none" /><path d="M5 20 Q10 12 15 17 T26 10" stroke="#e0455a" strokeWidth="1.6" strokeDasharray="2 2" fill="none" /><path d="M22 18 L27 23 M27 18 L22 23" stroke="#e0455a" strokeWidth="2" fill="none" /></g>),
  coinup: () => (<g><g transform="translate(-3 4) scale(.8)">{base.coin()}</g><path d="M24 2 L30 10 H26 V17 H22 V10 H18Z" fill="#4fe08a" /></g>),
  coindown: () => (<g><g transform="translate(-3 -2) scale(.8)">{base.coin()}</g><path d="M24 30 L30 22 H26 V15 H22 V22 H18Z" fill="#ff5a6a" /></g>),
  party: () => (<g><path d="M3 29 L11 8 L22 19Z" fill="#ff7ab0" /><path d="M3 29 L7 18 L14 25Z" fill="#ffd23a" stroke="none" /><path d="M16 5 L18 9 M24 12 L28 11 M21 4 V1 M27 18 L30 20" stroke="#7fd8ff" strokeWidth="2" /><circle cx="26" cy="5" r="1.8" fill="#9aff9a" stroke="none" /><circle cx="15" cy="2.5" r="1.6" fill="#ffd23a" stroke="none" /></g>),
  wheat: () => (<g><path d="M16 29 V8" stroke={O} strokeWidth="3.6" fill="none" /><path d="M16 29 V8" stroke="#d6a640" strokeWidth="1.6" fill="none" />{[5, 10, 15].map((y) => <g key={y}><path d={`M16 ${y + 4} Q9 ${y + 3} 8.5 ${y - 3} Q15 ${y - 2} 16 ${y + 4}Z`} fill="#f2c85a" /><path d={`M16 ${y + 4} Q23 ${y + 3} 23.5 ${y - 3} Q17 ${y - 2} 16 ${y + 4}Z`} fill="#f2c85a" /></g>)}<path d="M16 2 Q13 5 16 8.5 Q19 5 16 2Z" fill="#f2c85a" /></g>),
  castle: () => (<g><path d="M3 29 V10 H8 V13 H10 V10 H12 V16 H20 V10 H22 V13 H24 V10 H29 V29Z" fill="#b8bfd4" /><path d="M3 10 L5.5 5 L8 10Z M24 10 L26.5 5 L29 10Z" fill="#c8456a" /><path d="M12.5 29 V22 A3.5 3.5 0 0 1 19.5 22 V29Z" fill="#3a2a4a" /><rect x="5" y="15" width="2" height="4" fill="#2a1a3a" stroke="none" /><rect x="25" y="15" width="2" height="4" fill="#2a1a3a" stroke="none" /></g>),
  question: () => (<g><circle cx="16" cy="16" r="13.5" fill="#6a4fd0" /><path d="M10.5 12.5 Q10.5 6.5 16 6.5 Q21.5 6.5 21.5 12 Q21.5 15 18 17 Q16.2 18 16.2 20.5" stroke={O} strokeWidth="5" fill="none" /><path d="M10.5 12.5 Q10.5 6.5 16 6.5 Q21.5 6.5 21.5 12 Q21.5 15 18 17 Q16.2 18 16.2 20.5" stroke="#fff3b0" strokeWidth="2.6" fill="none" /><circle cx="16.2" cy="25" r="2.2" fill="#fff3b0" /></g>),
  briefcase: () => (<g><path d="M11 9 V6 Q11 4 13 4 H19 Q21 4 21 6 V9" stroke={O} strokeWidth="4.6" fill="none" /><path d="M11 9 V6 Q11 4 13 4 H19 Q21 4 21 6 V9" stroke="#8a5a3a" strokeWidth="2" fill="none" /><rect x="3" y="9" width="26" height="19" rx="3" fill="#a8703a" /><path d="M3 17 H29" stroke={O} strokeWidth="1.4" fill="none" /><rect x="13.5" y="14.5" width="5" height="5.4" rx="1" fill={GOLD} /></g>),
  trophy: () => (<g><path d="M8 3 H24 V12 Q24 20 16 21 Q8 20 8 12Z" fill={GOLD} /><path d="M8 6 Q2 6 3.5 11 Q5 15 9 15 M24 6 Q30 6 28.5 11 Q27 15 23 15" stroke={O} strokeWidth="4.2" fill="none" /><path d="M8 6 Q2 6 3.5 11 Q5 15 9 15 M24 6 Q30 6 28.5 11 Q27 15 23 15" stroke={GOLD} strokeWidth="1.8" fill="none" /><rect x="14" y="21" width="4" height="4.4" fill={GOLD_D} /><rect x="9" y="25" width="14" height="4.6" rx="1.4" fill={GOLD} /><path d="M11 6 V12" stroke={W} strokeWidth="1.8" opacity=".7" fill="none" /></g>),
  skullw: () => skull("#f4eede"),
  bandage: () => (<g><rect x="2" y="10" width="28" height="12" rx="6" transform="rotate(-35 16 16)" fill="#f2c9a0" /><rect x="11" y="9" width="10" height="14" transform="rotate(-35 16 16)" fill="#ffe8cc" stroke="none" /><circle cx="14.5" cy="14.5" r=".9" fill="#c89868" stroke="none" /><circle cx="17.5" cy="17.5" r=".9" fill="#c89868" stroke="none" /><circle cx="17.5" cy="14.5" r=".9" fill="#c89868" stroke="none" /><circle cx="14.5" cy="17.5" r=".9" fill="#c89868" stroke="none" /></g>),
  scroll: () => (<g><path d="M7 5 H25 V25 Q25 29 21 29 H7 Q3 29 3 25 V23 H7Z" fill="#f2e2b2" /><path d="M7 5 Q3 5 3 9 V23 H7" fill="#e0c88a" /><path d="M11 11 H21 M11 15 H21 M11 19 H18" stroke="#a8803a" strokeWidth="1.5" fill="none" /><circle cx="22" cy="24" r="3.4" fill="#e0455a" /></g>),
  medal: () => (<g><path d="M9 2 L16 14 L23 2 L19 2 L16 7 L13 2Z" fill="#4a7ae0" /><circle cx="16" cy="21" r="8.6" fill={GOLD} /><circle cx="16" cy="21" r="5.8" fill="#ffe27a" /><path d={star(16, 21, 4, 1.7, 5)} fill={GOLD_D} stroke="none" /></g>),
  bag: () => (<g><path d="M10 8 Q16 2 22 8" stroke={O} strokeWidth="4.6" fill="none" /><path d="M10 8 Q16 2 22 8" stroke="#7a4a2a" strokeWidth="2" fill="none" /><path d="M6 10 Q16 6 26 10 Q30 20 27 27 Q16 31 5 27 Q2 20 6 10Z" fill="#b8793a" /><path d="M6 14 Q16 18 26 14" stroke="#7a4a2a" strokeWidth="1.8" fill="none" /><rect x="13.5" y="15" width="5" height="5.4" rx="1" fill={GOLD} /></g>),
  brain: () => (<g><path d="M16 5 C12 1.5 5 4 6 10 C2 12 3 18 7 19 C6 24 12 27 16 24 C20 27 26 24 25 19 C29 18 30 12 26 10 C27 4 20 1.5 16 5Z" fill="#ff9ac0" /><path d="M16 5 V24 M10 10 Q13 11 12 15 M22 10 Q19 11 20 15 M9 19 Q12 18 13 20 M23 19 Q20 18 19 20" stroke="#c0507a" strokeWidth="1.3" fill="none" /></g>),
  chest: () => (<g><path d="M3 14 Q3 5 16 5 Q29 5 29 14Z" fill="#b8793a" /><rect x="3" y="14" width="26" height="14" rx="1.6" fill="#8e5a2a" /><path d="M3 14 H29 M10 5.4 V28 M22 5.4 V28" stroke={GOLD} strokeWidth="2.4" fill="none" /><rect x="13" y="12" width="6" height="7" rx="1.4" fill={GOLD} /><circle cx="16" cy="15.5" r="1.2" fill="#2a1a3a" stroke="none" /></g>),
  trap: () => (<g><path d="M2 24 H30 V29 H2Z" fill="#6b6478" />{[4, 11, 18, 25].map((x) => <path key={x} d={`M${x} 24 L${x + 3} 8 L${x + 6} 24Z`} fill="#dfe6f2" />)}<path d="M7 22 L7.8 14 M14 22 L14.8 14 M21 22 L21.8 14" stroke={W} strokeWidth="1.2" fill="none" opacity=".8" /><path d="M10 12 L12 8 M19 12 L21 8" stroke="#ff5a6a" strokeWidth="1.6" fill="none" /></g>),
  stairs: () => (<g><path d="M3 29 V22 H10 V15 H17 V8 H29 V29Z" fill="#9a90b0" /><path d="M3 22 H10 M10 15 H17 M17 8 H29" stroke={W} strokeWidth="2" opacity=".5" fill="none" /><path d="M20 20 V26 M17.5 23.5 L20 26.5 L22.5 23.5" stroke="#ffe27a" strokeWidth="2" fill="none" /></g>),
  fountain: () => (<g><path d="M3 22 Q3 29 16 29 Q29 29 29 22Z" fill="#9a90b0" /><ellipse cx="16" cy="22" rx="13" ry="4" fill="#5ad0ff" /><path d="M16 22 V12 Q16 6 11 8 M16 12 Q16 6 21 8" stroke="#bff3ff" strokeWidth="2.4" fill="none" /><circle cx="9" cy="10" r="1.5" fill="#bff3ff" stroke="none" /><circle cx="23" cy="10" r="1.5" fill="#bff3ff" stroke="none" /></g>),
  altar: () => (<g><path d="M5 29 V24 H27 V29Z" fill="#8a80a0" /><path d="M8 24 V16 H24 V24Z" fill="#a89ec0" /><path d="M6 16 H26 V12 H6Z" fill="#c0b6d8" /><path d={star(16, 5, 4.2, 1.6, 4)} fill="#ffe27a" /></g>),
  door: () => (<g><path d="M5 29 V13 A11 11 0 0 1 27 13 V29Z" fill="#7a4a2a" /><path d="M16 2 V29 M5 17 H27" stroke={WOOD_D} strokeWidth="1.4" fill="none" /><circle cx="21" cy="19" r="1.8" fill={GOLD} /><path d="M9 12 Q10 8 14 6" stroke="#c89868" strokeWidth="1.5" fill="none" /></g>),
  bosshead: () => (<g><path d="M6 11 L8 3 L12 9 L16 1.5 L20 9 L24 3 L26 11Z" fill={GOLD} /><path d="M4 21 Q4 10 16 10 Q28 10 28 21 Q28 29 16 30 Q4 29 4 21Z" fill="#e8e0d0" /><ellipse cx="11" cy="20" rx="3.2" ry="3.6" fill="#2a1a3a" stroke="none" /><ellipse cx="21" cy="20" rx="3.2" ry="3.6" fill="#2a1a3a" stroke="none" /><circle cx="11" cy="20.5" r="1.2" fill="#ff5a5a" stroke="none" /><circle cx="21" cy="20.5" r="1.2" fill="#ff5a5a" stroke="none" /><path d="M10 26 H22 M13 25 V29 M16 25 V29 M19 25 V29" stroke={O} strokeWidth="1.1" fill="none" /></g>),
  pawn: () => (<g><circle cx="16" cy="16" r="12.5" fill="none" stroke="#7fd8ff" strokeWidth="2" opacity=".7" /><path d="M16 3 L25 16 L16 29 L7 16Z" fill="#4f9fff" /><path d="M16 3 L25 16 H16Z" fill="#a8d8ff" stroke="none" /><circle cx="16" cy="16" r="3" fill={W} stroke="none" /></g>),
  gem: () => (<g><path d="M8 5 H24 L30 13 L16 29 L2 13Z" fill="#4ad0e8" /><path d="M2 13 H30 M8 5 L12 13 L16 29 L20 13 L24 5 M12 13 L16 5 L20 13" stroke={O} strokeWidth="1.1" fill="none" /><path d="M8 5 L16 5 L12 13 L2 13Z" fill="#a8f0ff" stroke="none" opacity=".8" /></g>),
  mug: () => (<g><path d="M5 8 H21 V23 Q21 29 15 29 H11 Q5 29 5 23Z" fill="#e0a45a" /><path d="M21 12 H24 Q29 12 29 17 Q29 22 24 22 H21" stroke={O} strokeWidth="4.6" fill="none" /><path d="M21 12 H24 Q29 12 29 17 Q29 22 24 22 H21" stroke="#c88a3a" strokeWidth="2" fill="none" /><path d="M4 8 Q4 3 9 4 Q11 1 15 3 Q19 1 21 4 Q23 8 21 9 H5Z" fill={W} /><path d="M9 14 V24 M13 14 V24 M17 14 V24" stroke="#a8702a" strokeWidth="1.4" fill="none" /></g>),
  hero: () => (<g><path d={star(16, 16.5, 14, 6)} fill={GOLD} /><circle cx="16" cy="16.5" r="4" fill="#fff3b0" stroke="none" /></g>),
} satisfies Record<string, () => ReactElement>;

export type GName = keyof typeof base | "war";
const G: Record<GName, () => ReactElement> = {
  ...base,
  war: () => (<g>{base.sword()}<g transform="translate(32 0) scale(-1 1)">{base.sword()}</g></g>),
};

export function GIcon({ name, size = 24, className = "", style, title }: { name: GName | (string & {}); size?: number; className?: string; style?: CSSProperties; title?: string }) {
  const spr = SKILL_ICON_SPRITES[name];
  if (spr) {
    return (
      <img
        src={spr}
        alt={title ?? ""}
        width={size}
        height={size}
        draggable={false}
        className={className}
        style={{
          width: size,
          height: size,
          borderRadius: Math.max(4, Math.round(size * 0.22)),
          objectFit: "cover",
          flexShrink: 0,
          boxShadow: "inset 0 0 0 1px rgba(255,226,122,.65), 0 1px 3px rgba(0,0,0,.55)",
          ...style,
        }}
      />
    );
  }
  const draw = G[name as GName] ?? G.question;
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={className} style={{ flexShrink: 0, filter: "drop-shadow(0 1px 1.2px rgba(0,0,0,.55))", ...style }} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <g stroke={O} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">{draw()}</g>
    </svg>
  );
}
export const isGName = (n: string): n is GName => n in G;

// Baldosa con marco biselado y tono por elemento (para habilidades, objetos, cuadrículas)
export type Tone = "fire" | "ice" | "bolt" | "holy" | "dark" | "nature" | "steel" | "gold" | "blood" | "arcane" | "wind";
const TONES: Record<Tone, [string, string, string]> = {
  fire: ["#7a2a14", "#c0501f", "#ffb36a"], ice: ["#12405a", "#2a82a8", "#9fe6ff"], bolt: ["#5a4a0a", "#b8981a", "#ffe86a"],
  holy: ["#6a5420", "#c8a43a", "#fff0b0"], dark: ["#220f3a", "#5a2a8a", "#c89bff"], nature: ["#123a1c", "#2a8a46", "#a8ffb8"],
  steel: ["#252c44", "#4a5878", "#b8c4e0"], gold: ["#5a3a0a", "#b8862b", "#ffe27a"], blood: ["#4a0a1a", "#a02040", "#ff8aa0"],
  arcane: ["#1a1a5a", "#4a4ac0", "#a8b0ff"], wind: ["#1a3a4a", "#3a8aa0", "#c8f0ff"],
};
export function IconTile({ name, size = 40, tone = "steel", className = "", dim = false }: { name: GName | (string & {}); size?: number; tone?: Tone; className?: string; dim?: boolean }) {
  const [a, b, c] = TONES[tone];
  const spr = SKILL_ICON_SPRITES[name];
  if (spr) {
    return (
      <span
        className={`inline-flex items-center justify-center shrink-0 overflow-hidden relative ${className}`}
        style={{
          width: size,
          height: size,
          borderRadius: Math.max(6, size * 0.24),
          opacity: dim ? 0.45 : 1,
          boxShadow: `0 0 0 1.5px ${c}aa, inset 0 0 0 1px rgba(255,255,255,.32), 0 2px 6px rgba(0,0,0,.55)`,
        }}
      >
        <img src={spr} alt="" draggable={false} className="w-full h-full object-cover select-none pointer-events-none" />
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center justify-center shrink-0 ${className}`} style={{
      width: size, height: size, borderRadius: Math.max(6, size * 0.24), opacity: dim ? 0.45 : 1,
      background: `radial-gradient(circle at 30% 22%, ${b}, ${a} 78%)`,
      boxShadow: `inset 0 0 0 1.5px ${c}88, inset 0 -${Math.round(size * 0.1)}px ${Math.round(size * 0.18)}px rgba(0,0,0,.35), 0 2px 5px rgba(0,0,0,.45)`,
    }}>
      <GIcon name={name} size={Math.round(size * 0.74)} />
    </span>
  );
}
export const fxTone = (fx?: string): Tone => ({ fire: "fire", bolt: "bolt", ice: "ice", holy: "holy", dark: "dark", poison: "nature", heal: "nature", arrow: "nature", slash: "steel", smash: "gold", buff: "arcane" } as Record<string, Tone>)[fx ?? ""] ?? "steel";
