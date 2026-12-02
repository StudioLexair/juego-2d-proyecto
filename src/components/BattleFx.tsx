// Efectos visuales de combate: ráfagas por elemento, proyectiles, ambiente y confeti. Todo SVG/CSS propio.
import type { CSSProperties } from "react";
import { GIcon, type GName } from "./GameIcons";
import type { Biome } from "../game/core";

export const FX_COLOR: Record<string, string> = {
  slash: "#ffffff", smash: "#ffb347", fire: "#ff7a3a", bolt: "#ffe45a", arrow: "#c8ff9a", heal: "#6fff9a",
  holy: "#fff2a0", dark: "#b06aff", poison: "#9aff6a", buff: "#7ad0ff", ice: "#9fe6ff",
};
export const PROJECTILE_FX = new Set(["fire", "bolt", "arrow", "ice", "dark", "poison", "holy"]);
export const FLASH_COLOR: Record<string, string> = { fire: "rgba(255,122,58,.55)", holy: "rgba(255,242,160,.6)", dark: "rgba(122,63,208,.55)", bolt: "rgba(220,235,255,.7)", ice: "rgba(159,230,255,.5)", smash: "rgba(255,179,71,.5)", crit: "rgba(255,255,255,.7)" };

const GLYPH: Record<string, [GName, number][]> = {
  slash: [["slash", 98]], smash: [["smash", 108]], fire: [["flame", 96], ["fireball", 62]], bolt: [["bolt", 108]], arrow: [["star", 52]],
  heal: [["heal", 66]], holy: [["sun", 118]], dark: [["blacksun", 100]], poison: [["drop", 58]], buff: [["atkup", 58]], ice: [["ice", 100]],
};
const SPARKS: Record<string, number> = { slash: 6, smash: 10, fire: 12, bolt: 9, arrow: 7, heal: 12, holy: 12, dark: 10, poison: 8, buff: 8, ice: 11 };
const RINGED = new Set(["smash", "buff", "heal", "holy", "dark", "ice"]);

export function FxBurst({ kind }: { kind: string }) {
  const color = FX_COLOR[kind] ?? "#fff"; const glyphs = GLYPH[kind] ?? GLYPH.slash; const n = SPARKS[kind] ?? 6;
  return (
    <div className="fx-burst" style={{ color }}>
      <div className="fx-glow" />
      {RINGED.has(kind) && <div className="fx-ring" />}
      {glyphs.map(([g, s], i) => <GIcon key={i} name={g} size={s} className={`fx-glyph fx-g-${kind}`} style={{ animationDelay: `${i * 0.07}s` }} />)}
      {kind === "slash" && <GIcon name="slash" size={98} className="fx-glyph fx-g-slash2" />}
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 2) * 0.35; const d = 36 + (i % 3) * 15;
        const dx = Math.cos(a) * d; const dy = kind === "heal" ? -(24 + (i % 4) * 16) : Math.sin(a) * d;
        return <i key={i} className="fx-spark" style={{ "--dx": `${dx}px`, "--dy": `${dy}px`, animationDelay: `${(i % 4) * 0.045}s` } as CSSProperties} />;
      })}
    </div>
  );
}

const PROJ_GLYPH: Record<string, GName> = { fire: "fireball", bolt: "bolt", ice: "ice", dark: "blacksun", poison: "drop", holy: "star" };
export interface Proj { key: number; fx: string; x0: number; y0: number; x1: number; y1: number; dur: number }
export function Projectile({ p }: { p: Proj }) {
  const ang = (Math.atan2(p.y1 - p.y0, p.x1 - p.x0) * 180) / Math.PI; const color = FX_COLOR[p.fx] ?? "#fff";
  return (
    <div className="proj" style={{ "--x0": `${p.x0}px`, "--y0": `${p.y0}px`, "--x1": `${p.x1}px`, "--y1": `${p.y1}px`, "--d": `${p.dur}ms`, color } as CSSProperties}>
      <div className="proj-trail" style={{ transform: `rotate(${ang}deg)` }} />
      {p.fx === "arrow" ? (
        <svg width="58" height="18" viewBox="0 0 58 18" style={{ transform: `translate(-50%,-50%) rotate(${ang}deg)`, position: "absolute", left: 0, top: 0, filter: "drop-shadow(0 0 5px #c8ff9a)" }}>
          <path d="M3 9 H47" stroke="#8a5a3a" strokeWidth="3.2" strokeLinecap="round" /><path d="M44 2.5 L57 9 L44 15.5Z" fill="#e3ebf7" stroke="#1b1230" strokeWidth="1.4" strokeLinejoin="round" /><path d="M2 3 L10 9 L2 15Z" fill="#ff7a8a" stroke="#1b1230" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      ) : <GIcon name={PROJ_GLYPH[p.fx] ?? "star"} size={46} className={`proj-orb proj-${p.fx}`} style={{ position: "absolute", left: -23, top: -23, filter: `drop-shadow(0 0 10px ${color})` }} />}
    </div>
  );
}

const AMB: Record<Biome, { c: string; cls: string; n: number }> = {
  forest: { c: "#d8ff7a", cls: "amb-firefly", n: 20 }, dungeon: { c: "#ffd9a0", cls: "amb-dust", n: 24 }, ruins: { c: "#ffe9b0", cls: "amb-dust", n: 24 },
  abyss: { c: "#ff6a3a", cls: "amb-ember", n: 26 }, town: { c: "#fff7c2", cls: "amb-firefly", n: 16 },
};
export function Ambient({ biome }: { biome: Biome }) {
  const a = AMB[biome];
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: a.n }).map((_, i) => (
        <span key={i} className={`amb ${a.cls}`} style={{ left: `${(i * 37 + 11) % 100}%`, top: `${(i * 53 + 7) % 100}%`, width: 3 + (i % 4), height: 3 + (i % 4), background: a.c, boxShadow: `0 0 8px ${a.c}`, animationDuration: `${6 + (i * 5) % 9}s`, animationDelay: `${-((i * 1.7) % 9)}s` }} />
      ))}
    </div>
  );
}

const CONF = ["#ffd23a", "#ff7ab0", "#7fd8ff", "#9aff9a", "#fff3b0", "#b06aff"];
export function Confetti({ n = 36 }: { n?: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-50">
      {Array.from({ length: n }).map((_, i) => (
        <i key={i} className="confetti" style={{ left: `${(i * 29 + 5) % 100}%`, background: CONF[i % CONF.length], animationDelay: `${(i % 9) * 0.14}s`, animationDuration: `${2.4 + (i % 5) * 0.4}s`, width: 6 + (i % 3) * 2, height: 10 + (i % 4) * 2, ["--sway" as string]: `${(i % 2 ? 1 : -1) * (20 + (i % 5) * 12)}px` } as CSSProperties} />
      ))}
    </div>
  );
}
