import { createContext, useContext, useId, type ReactNode } from "react";
import { RANKS, type Biome } from "../game/core";
import type { Fighter } from "../game/combat";
import type { Game } from "../game/state";
import { GIcon } from "./GameIcons";
import loadingImg from "../assets/loading_trece.webp";
import loadingMobileImg from "../assets/loading_trece_movil.webp";
import summonHallImg from "../assets/salon_convocatoria.webp";
import earthBusImg from "../assets/prologo_guagua.webp";
import earthCrashImg from "../assets/prologo_desfiladero.webp";
import titleImg from "../assets/title.jpg";
import guildImg from "../assets/guild.jpg";
import dungeonImg from "../assets/dungeon.jpg";
import forestImg from "../assets/forest.jpg";
import townImg from "../assets/town.jpg";
import ruinsImg from "../assets/ruins.jpg";
import abyssImg from "../assets/abyss.jpg";
import logoImg from "../assets/logo.webp";
import boardImg from "../assets/board.webp";
import marketImg from "../assets/market.webp";
import smithyImg from "../assets/smithy.webp";
import victoryImg from "../assets/victory.webp";
import defeatImg from "../assets/defeat.webp";
import worldmapImg from "../assets/worldmap.webp";
import portalImg from "../assets/portal.webp";

export const IMG = {
  loading: loadingImg, loadingMobile: loadingMobileImg, summonHall: summonHallImg, earthBus: earthBusImg, earthCrash: earthCrashImg,
  title: titleImg, guild: guildImg, dungeon: dungeonImg, forest: forestImg, town: townImg,
  ruins: ruinsImg, abyss: abyssImg, logo: logoImg,
  board: boardImg, market: marketImg, smithy: smithyImg, victory: victoryImg, defeat: defeatImg,
  worldmap: worldmapImg, portal: portalImg,
};
export const BIOME_BG: Record<Biome, string> = { forest: forestImg, dungeon: dungeonImg, ruins: ruinsImg, abyss: abyssImg, town: townImg };

export interface BattleCfg { title: string; biome: Biome; waves: Fighter[][]; mode: "auto" | "dungeon"; noFlee?: boolean; duel?: boolean; noMoney?: boolean }
export interface BattleResult { won: boolean; fled: boolean; waves: number; exp: number; copper: number; items: string[]; levels: string[] }
export interface Ctx {
  g: Game; set: (fn: (g: Game) => void) => void; toast: (t: string) => void; tab: string; setTab: (t: string) => void;
  fight: (cfg: BattleCfg, done: (r: BattleResult) => void) => void; modal: (n: ReactNode | null) => void; quit: () => void;
}
export const GameCtx = createContext<Ctx>(null as never);
export const useG = () => useContext(GameCtx);

export function RankBadge({ idx, size = 44 }: { idx: number; size?: number }) {
  const r = RANKS[idx]; const id = useId().replace(/:/g, ""); const t = r.id;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ filter: `drop-shadow(0 0 ${idx > 7 ? 8 : 3}px ${r.glow})`, flexShrink: 0 }}>
      <defs><linearGradient id={`rb${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={r.glow} /><stop offset=".5" stopColor={r.color} /><stop offset="1" stopColor="#1a1030" /></linearGradient></defs>
      <path d="M24 2 L42 10 L42 28 Q42 40 24 46 Q6 40 6 28 L6 10Z" fill={`url(#rb${id})`} stroke="#1a1030" strokeWidth="2" />
      <path d="M24 6 L38 12 L38 28 Q38 37 24 42 Q10 37 10 28 L10 12Z" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1" />
      <text x="24" y="31" textAnchor="middle" fontSize={t.length > 2 ? 13 : t.length > 1 ? 16 : 22} fontWeight="900" fill="#fff" stroke="#1a1030" strokeWidth="2.5" paintOrder="stroke" fontFamily="Cinzel, serif">{t}</text>
    </svg>
  );
}
export function Bar({ v, max, color = "#4ade80", h = 8 }: { v: number; max: number; color?: string; h?: number }) {
  const pct = `${Math.max(0, Math.min(100, (v / Math.max(1, max)) * 100))}%`;
  return <div className="bar" style={{ height: h }}><i className="ghost" style={{ width: pct }} /><i style={{ width: pct, background: `linear-gradient(180deg, ${color}, ${color}aa)` }} /></div>;
}
export function Modal({ children, onClose, wide = false }: { children: ReactNode; onClose?: () => void; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3" style={{ background: "rgba(3,6,16,.72)", backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div className={`panel screen-in max-h-[92vh] overflow-y-auto p-4 w-full ${wide ? "max-w-4xl" : "max-w-lg"}`} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}
export function Section({ title, icon, iconNode, children, right, bg, bgFade = 0.88 }: {
  title: string; icon?: string; iconNode?: ReactNode; children: ReactNode; right?: ReactNode; bg?: string; bgFade?: number;
}) {
  const bgStyle = bg ? {
    backgroundImage: `linear-gradient(180deg, rgba(14,20,44,${bgFade}) 0%, rgba(10,15,33,${bgFade}) 55%, rgba(10,15,33,${Math.min(1, bgFade + 0.08)}) 100%), url(${bg})`,
    backgroundSize: "cover", backgroundPosition: "center",
  } : undefined;
  return (
    <div className="panel p-3 sm:p-4" style={bgStyle}>
      <div className="flex items-center justify-between mb-2"><h3 className="font-title text-lg gold-text font-extrabold flex items-center gap-2">{(iconNode || icon) && <span className="text-yellow-200/90 flex items-center">{iconNode ?? <GIcon name={icon!} size={24} />}</span>}{title}</h3>{right}</div>
      {children}
    </div>
  );
}
export const Motes = ({ n = 18 }: { n?: number }) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {Array.from({ length: n }).map((_, i) => <span key={i} className="mote" style={{ left: `${(i * 53) % 100}%`, animationDuration: `${8 + (i * 7) % 10}s`, animationDelay: `${(i * 1.3) % 9}s`, transform: `scale(${0.6 + (i % 4) * 0.4})` }} />)}
  </div>
);
