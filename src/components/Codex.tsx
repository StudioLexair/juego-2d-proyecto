import { useMemo, useState } from "react";
import { MONSTERS, RANKS, SKILLS, fmtMoney, type Biome, type MonsterTpl } from "../game/core";
import { REGIONS } from "../game/data";
import { bossTemplate } from "../game/monsterContent";
import { playerLevel, type Game } from "../game/state";
import * as audio from "../game/audio";
import { Monster } from "./Sprites";
import { Icon } from "./Icons";
import { GIcon, IconTile, fxTone, type GName, type Tone } from "./GameIcons";
import { skillIcon } from "./iconMap";
import { Bar, Modal, Section, useG } from "./ui";

const BIOMES: [Biome, string, GName][] = [["forest", "Bosque", "leaf"], ["dungeon", "Cuevas", "cave"], ["ruins", "Ruinas", "pillars"], ["abyss", "Abismo", "blacksun"], ["town", "Poblado", "building"]];
const BIOME_NAME = Object.fromEntries(BIOMES.map(([b, n]) => [b, n])) as Record<string, string>;

// ---------- Logros ----------
interface Ach { id: string; name: string; desc: string; icon: GName; tone: Tone; goal: number; cur: (g: Game) => number; reward: number }
const bestiaryCount = (g: Game) => Object.keys(g.bestiary ?? {}).filter((k) => !k.startsWith("boss-")).length;
export const ACHIEVEMENTS: Ach[] = [
  { id: "k1", name: "Primera sangre", desc: "Derrota a tu primer enemigo.", icon: "sword", tone: "steel", goal: 1, cur: (g) => g.stats.kills, reward: 100 },
  { id: "k100", name: "Cazador de monstruos", desc: "Derrota a 100 enemigos.", icon: "fang", tone: "blood", goal: 100, cur: (g) => g.stats.kills, reward: 3000 },
  { id: "k1000", name: "Azote del bestiario", desc: "Derrota a 1000 enemigos.", icon: "skullw", tone: "dark", goal: 1000, cur: (g) => g.stats.kills, reward: 60000 },
  { id: "q5", name: "Mano del gremio", desc: "Completa 5 contratos.", icon: "scroll", tone: "gold", goal: 5, cur: (g) => g.stats.quests, reward: 800 },
  { id: "q50", name: "Veterano de contratos", desc: "Completa 50 contratos.", icon: "scroll", tone: "gold", goal: 50, cur: (g) => g.stats.quests, reward: 25000 },
  { id: "d1", name: "Conquistador de mazmorras", desc: "Derrota a un jefe de mazmorra.", icon: "bosshead", tone: "blood", goal: 1, cur: (g) => g.stats.dungeons, reward: 1500 },
  { id: "d10", name: "Señor de las profundidades", desc: "Derrota a 10 jefes de mazmorra.", icon: "crown", tone: "gold", goal: 10, cur: (g) => g.stats.dungeons, reward: 50000 },
  { id: "c1", name: "Cartógrafo subterráneo", desc: "Completa una mazmorra explorando su mapa.", icon: "compass", tone: "wind", goal: 1, cur: (g) => g.stats.crawls ?? 0, reward: 2500 },
  { id: "c5", name: "Explorador incansable", desc: "Completa 5 mazmorras explorando.", icon: "map", tone: "wind", goal: 5, cur: (g) => g.stats.crawls ?? 0, reward: 40000 },
  { id: "ch10", name: "Ojo para el botín", desc: "Abre 10 cofres.", icon: "chest", tone: "gold", goal: 10, cur: (g) => g.stats.chests ?? 0, reward: 2000 },
  { id: "ch50", name: "Saqueador legendario", desc: "Abre 50 cofres.", icon: "chest", tone: "gold", goal: 50, cur: (g) => g.stats.chests ?? 0, reward: 30000 },
  { id: "st300", name: "Pies incansables", desc: "Da 300 pasos en mazmorras.", icon: "dash", tone: "wind", goal: 300, cur: (g) => g.stats.steps ?? 0, reward: 4000 },
  { id: "du1", name: "Respeto entre héroes", desc: "Gana un duelo amistoso.", icon: "war", tone: "steel", goal: 1, cur: (g) => g.stats.duels, reward: 2000 },
  { id: "du5", name: "Rival de leyendas", desc: "Gana 5 duelos amistosos.", icon: "war", tone: "holy", goal: 5, cur: (g) => g.stats.duels, reward: 60000 },
  { id: "r4", name: "Especialista", desc: "Alcanza el rango C.", icon: "medal", tone: "arcane", goal: 4, cur: (g) => g.rankIdx, reward: 5000 },
  { id: "r8", name: "Leyenda excepcional", desc: "Alcanza el rango S.", icon: "medal", tone: "gold", goal: 8, cur: (g) => g.rankIdx, reward: 150000 },
  { id: "l10", name: "Aprendiz curtido", desc: "Alcanza el nivel 10.", icon: "star", tone: "holy", goal: 10, cur: (g) => playerLevel(g), reward: 1200 },
  { id: "l30", name: "Maestro de armas", desc: "Alcanza el nivel 30.", icon: "star", tone: "holy", goal: 30, cur: (g) => playerLevel(g), reward: 50000 },
  { id: "b15", name: "Naturalista", desc: "Registra 15 criaturas en el bestiario.", icon: "eye", tone: "nature", goal: 15, cur: bestiaryCount, reward: 3000 },
  { id: "b40", name: "Enciclopedista", desc: "Registra 40 criaturas en el bestiario.", icon: "eye", tone: "nature", goal: 40, cur: bestiaryCount, reward: 40000 },
  { id: "g4", name: "Hombre de muchos gremios", desc: "Únete a 4 gremios.", icon: "building", tone: "steel", goal: 4, cur: (g) => Object.keys(g.joined).length, reward: 6000 },
];
export const claimable = (g: Game) => ACHIEVEMENTS.filter((a) => a.cur(g) >= a.goal && !(g.claimed ?? []).includes(a.id)).length;

function Achievements() {
  const { g, set, toast } = useG(); const done = ACHIEVEMENTS.filter((a) => (g.claimed ?? []).includes(a.id)).length;
  return (
    <Section title="Logros" icon="trophy" right={<span className="chip">{done}/{ACHIEVEMENTS.length}</span>}>
      <div className="grid gap-2 md:grid-cols-2">
        {ACHIEVEMENTS.map((a) => { const cur = Math.min(a.goal, a.cur(g)); const ok = cur >= a.goal; const got = (g.claimed ?? []).includes(a.id);
          return (
            <div key={a.id} className={`panel-soft p-2.5 flex items-center gap-3 ${got ? "opacity-70" : ""} ${ok && !got ? "ring-2 ring-yellow-300/80" : ""}`}>
              <IconTile name={a.icon} size={48} tone={a.tone} dim={!ok} />
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm leading-tight">{a.name}</div>
                <div className="text-[11px] opacity-70 leading-tight mb-1">{a.desc}</div>
                <div className="flex items-center gap-2"><div className="flex-1"><Bar v={cur} max={a.goal} color={ok ? "#f3c969" : "#60a5fa"} h={6} /></div><span className="text-[10px] opacity-70 w-14 text-right">{cur}/{a.goal}</span></div>
              </div>
              {got ? <Icon name="check" size={20} className="text-green-300 shrink-0" /> : (
                <button className={`btn btn-sm shrink-0 ${ok ? "btn-gold" : ""}`} disabled={!ok} onClick={() => { audio.sfx("coin"); set((gg) => { gg.claimed = [...(gg.claimed ?? []), a.id]; gg.money += a.reward; }); toast(`Logro «${a.name}»: +${fmtMoney(a.reward)}`); }}>
                  <GIcon name="coins" size={16} />{fmtMoney(a.reward)}
                </button>)}
            </div>); })}
      </div>
    </Section>
  );
}

// ---------- Bestiario ----------
function MonsterCard({ tpl, kills, onOpen }: { tpl: MonsterTpl; kills: number; onOpen: () => void }) {
  const known = kills > 0;
  return (
    <button className="panel p-2 text-center hover:brightness-125 transition relative overflow-hidden" onClick={() => { audio.sfx("click"); onOpen(); }}>
      <div className="mx-auto flex items-center justify-center" style={{ width: 96, height: 90, background: "radial-gradient(ellipse at 50% 70%, rgba(243,201,105,.18), transparent 70%)" }}>
        <div style={{ filter: known ? undefined : "brightness(0) opacity(.55)" }}><Monster art={tpl.art} color={tpl.color} size={84} className="sprite-idle" /></div>
      </div>
      <div className="font-title font-extrabold text-sm leading-tight truncate">{known ? tpl.name : "???"}</div>
      <div className="text-[10px] opacity-60">{known ? `Derrotados: ${kills}` : "Sin registrar"}</div>
    </button>
  );
}
function Stat({ label, v, color }: { label: string; v: number; color: string }) {
  return <div className="flex items-center gap-2 text-[11px]"><span className="w-10 opacity-70">{label}</span><div className="flex-1"><Bar v={v} max={2.2} color={color} h={6} /></div><span className="w-8 text-right font-bold">×{v.toFixed(1)}</span></div>;
}
function MonsterDetail({ tpl, kills, boss, onClose }: { tpl: MonsterTpl; kills: number; boss?: boolean; onClose: () => void }) {
  const known = kills > 0;
  return (
    <Modal onClose={onClose}>
      <div className="text-center" style={{ background: "radial-gradient(ellipse at 50% 70%, rgba(243,201,105,.25), transparent 70%)" }}>
        <div className="mx-auto w-fit" style={{ filter: known ? undefined : "brightness(0) opacity(.55)" }}><Monster art={tpl.art} color={tpl.color} size={170} className="sprite-idle" /></div>
      </div>
      <div className="text-center font-title text-2xl gold-text font-extrabold">{known ? tpl.name : "Criatura desconocida"}</div>
      {boss && <div className="text-center text-xs text-red-300 font-bold mb-1">Jefe de mazmorra</div>}
      {!known ? <p className="text-sm text-center opacity-75 my-3">Derrota a esta criatura para registrar sus datos en el bestiario.</p> : (
        <div className="space-y-3 mt-2">
          <div className="flex flex-wrap gap-1.5 justify-center">{tpl.biomes.map((b) => <span key={b} className="chip">{BIOME_NAME[b]}</span>)}<span className="chip">Derrotados: {kills}</span></div>
          <div className="panel-soft p-2 space-y-1"><Stat label="PS" v={tpl.hp} color="#4ade80" /><Stat label="ATQ" v={tpl.atk} color="#f87171" /><Stat label="DEF" v={tpl.def} color="#60a5fa" /><Stat label="MAG" v={tpl.mag} color="#a78bfa" /><Stat label="VEL" v={tpl.spd} color="#fbbf24" /></div>
          <div><div className="font-title text-sm gold-text mb-1">Habilidades</div><div className="grid grid-cols-2 gap-1">{tpl.skills.map((id) => { const s = SKILLS[id]; return s ? <div key={id} className="panel-soft p-1.5 flex items-center gap-2 text-xs"><IconTile name={skillIcon(s)} size={28} tone={fxTone(s.fx)} /><span className="font-bold leading-tight">{s.name}</span></div> : null; })}</div></div>
          <div className="panel-soft p-2 text-xs flex items-center gap-2"><GIcon name="gem" size={22} /><div><b>Botín: {tpl.drop.name}</b><div className="opacity-70">Valor ≈ {fmtMoney(tpl.drop.value)} · Inteligencia {Math.round(tpl.intel * 100)}%</div></div></div>
        </div>)}
      <div className="text-center mt-3"><button className="btn" onClick={onClose}>Cerrar</button></div>
    </Modal>
  );
}

function Bestiary() {
  const { g } = useG(); const [f, setF] = useState<Biome | "all">("all"); const [open, setOpen] = useState<{ tpl: MonsterTpl; boss?: boolean } | null>(null);
  const kills = g.bestiary ?? {}; const known = MONSTERS.filter((m) => (kills[m.id] ?? 0) > 0).length;
  const list = MONSTERS.filter((m) => f === "all" || m.biomes.includes(f));
  const bosses = useMemo(() => { const seen = new Set<string>(); return REGIONS.flatMap((r) => r.dungeons.map((d) => d.boss)).filter((n) => !seen.has(n) && seen.add(n)).map((n) => bossTemplate(n)); }, []);
  const bossKnown = bosses.filter((b) => (kills[b.id] ?? 0) > 0).length;
  return (
    <div className="space-y-3">
      <Section title="Bestiario" icon="monsterhead" right={<span className="chip">{known}/{MONSTERS.length} criaturas</span>}>
        <div className="flex flex-wrap gap-1 mb-3"><button className={`tab ${f === "all" ? "on" : ""}`} onClick={() => setF("all")}>Todas</button>{BIOMES.map(([b, n, ic]) => <button key={b} className={`tab ${f === b ? "on" : ""}`} onClick={() => setF(b)}><GIcon name={ic} size={18} />{n}</button>)}</div>
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{list.map((m) => <MonsterCard key={m.id} tpl={m} kills={kills[m.id] ?? 0} onOpen={() => setOpen({ tpl: m })} />)}</div>
      </Section>
      <Section title="Jefes de mazmorra" icon="bosshead" right={<span className="chip">{bossKnown}/{bosses.length}</span>}>
        <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">{bosses.map((m) => <MonsterCard key={m.id} tpl={m} kills={kills[m.id] ?? 0} onOpen={() => setOpen({ tpl: m, boss: true })} />)}</div>
      </Section>
      {open && <MonsterDetail tpl={open.tpl} boss={open.boss} kills={kills[open.tpl.id] ?? 0} onClose={() => setOpen(null)} />}
    </div>
  );
}

export function CodexTab() {
  const { g } = useG(); const [sub, setSub] = useState<"bestiary" | "ach">("bestiary"); const n = claimable(g);
  void RANKS;
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <button className={`tab ${sub === "bestiary" ? "on" : ""}`} onClick={() => { audio.sfx("click"); setSub("bestiary"); }}><GIcon name="monsterhead" size={22} />Bestiario</button>
        <button className={`tab ${sub === "ach" ? "on" : ""}`} onClick={() => { audio.sfx("click"); setSub("ach"); }}><GIcon name="trophy" size={22} />Logros{n > 0 && <span className="rounded-full bg-red-500 text-white text-[10px] px-1.5 font-black">{n}</span>}</button>
      </div>
      {sub === "bestiary" ? <Bestiary /> : <Achievements />}
    </div>
  );
}
