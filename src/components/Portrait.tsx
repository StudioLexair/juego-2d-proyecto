// Retratos ilustrados con marco de rango. Si un héroe todavía no tiene arte,
// cae al sprite chibi vectorial 64x64 (sin romper la maquetación).
import { RANKS } from "../game/core";
import { HERO_BY_ID } from "../game/data";
import PORTRAITS from "../assets/portraits";
import { Chibi } from "./Sprites";
import type { CSSProperties } from "react";

export function HeroPortrait({
  id, size = 132, rank, status, className = "", rounded = 14, showFrame = true,
}: {
  id: string; size?: number; rank?: number; status?: string; className?: string; rounded?: number; showFrame?: boolean;
}) {
  const def = HERO_BY_ID[id];
  const src = PORTRAITS[id];
  const r = rank !== undefined ? RANKS[rank] : null;
  const dead = status === "muerto";
  const inner = size - (showFrame ? 6 : 0);
  const style: CSSProperties = {
    width: size, height: size, borderRadius: rounded,
    ...(showFrame
      ? { padding: 3, background: r ? `linear-gradient(160deg, ${r.glow}, ${r.color} 55%, #2a1c10)` : "linear-gradient(160deg,#ffe9a8,#b8862b 60%,#2a1c10)" }
      : {}),
  };
  return (
    <div className={`relative shrink-0 ${className}`} style={style}>
      <div className="w-full h-full overflow-hidden relative" style={{ borderRadius: Math.max(4, rounded - 3), background: "#0d1226" }}>
        {src ? (
          <img
            src={src} alt={def?.name ?? id} width={inner} height={inner}
            className="w-full h-full object-cover object-top transition-transform duration-300"
            style={{ filter: dead ? "grayscale(1) brightness(.5)" : undefined }}
            loading="lazy" draggable={false}
          />
        ) : (
          <div className="w-full h-full grid place-items-center" style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(243,201,105,.22), transparent 70%)" }}>
            {def ? <Chibi look={def.look} size={inner} className={dead ? "dead" : "sprite-idle"} /> : null}
          </div>
        )}
        {dead && <div className="absolute inset-0 grid place-items-center text-[10px] font-black tracking-widest text-red-200/90" style={{ background: "rgba(20,0,0,.35)" }}>CAÍDO</div>}
      </div>
    </div>
  );
}

// Retrato grande para fichas y batalla
export function PortraitBust({ id, size = 210, rank, status }: { id: string; size?: number; rank?: number; status?: string }) {
  const def = HERO_BY_ID[id];
  const src = PORTRAITS[id];
  const r = rank !== undefined ? RANKS[rank] : null;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }}>
      {r && <div className="absolute -inset-2 rounded-[22px] opacity-40 blur-lg" style={{ background: r.color }} />}
      <div className="relative w-full h-full overflow-hidden rounded-[18px] border-2" style={{ borderColor: r?.color ?? "#f3c969", background: "#0d1226" }}>
        {src ? (
          <img src={src} alt={def?.name ?? id} className="w-full h-full object-cover object-top" draggable={false}
            style={{ filter: status === "muerto" ? "grayscale(1) brightness(.55)" : undefined }} />
        ) : (
          <div className="w-full h-full grid place-items-center" style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(243,201,105,.25), transparent 70%)" }}>
            {def ? <Chibi look={def.look} size={size * 0.8} className={status === "muerto" ? "dead" : "sprite-idle"} /> : null}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/3" style={{ background: "linear-gradient(to top, rgba(5,8,22,.92), transparent)" }} />
      </div>
    </div>
  );
}
