import { useEffect, useState } from "react";
import { RANKS, fmtMoney } from "../game/core";
import { GUILDS, GUILD_BY_ID, HERO_BY_ID, REGIONS, REGION_BY_ID } from "../game/data";
import { clamp, healAll, playerLevel, priceMod, pushEv, type Ev, type HState } from "../game/state";
import { heroFighter } from "../game/combat";
import * as audio from "../game/audio";
import { Chibi } from "./Sprites";
import { HeroPortrait, PortraitBust } from "./Portrait";
import { Icon, type IconName } from "./Icons";
import { GIcon, IconTile } from "./GameIcons";
import { guildIcon, guildTone } from "./iconMap";
import { masterLook, memberLook } from "../game/masters";
import { Bar, Modal, RankBadge, Section, useG } from "./ui";

export function HeroesTab() {
  const { g, set, toast, fight } = useG(); const [open, setOpen] = useState<string | null>(null);
  const placeOf = (h: HState) => (g.world.regions[h.loc].knowledge >= 2 ? REGION_BY_ID[h.loc].name : "Paradero desconocido");
  const duel = (h: HState) => {
    const def = HERO_BY_ID[h.id]; const lvl = clamp(h.level, 1, playerLevel(g) + 4 + g.rankIdx);
    setOpen(null); audio.sfx("click");
    fight({ title: `Duelo amistoso: ${def.name}`, biome: "town", mode: "auto", noFlee: true, noMoney: true, duel: true, waves: [[heroFighter(def, h, lvl)]] }, (res) => {
      if (res.won) { set((gg) => { const hh = gg.world.heroes.find((x) => x.id === h.id)!; hh.rel = clamp(hh.rel + 15, -100, 100); hh.mem.unshift(`Día ${gg.day}: perdió un duelo contra ${gg.name}.`); const rp = 10 + def.rank * 6; gg.rep += rp; gg.stats.duels++; pushEv(gg, `${gg.name} vence en duelo amistoso a ${def.name} (${RANKS[def.rank].id}). La noticia corre por el gremio.`, "hero", gg.loc, true); }); toast(`¡Victoria! ${def.name} te respeta más.`); }
      else set((gg) => { healAll(gg); const hh = gg.world.heroes.find((x) => x.id === h.id)!; hh.mem.unshift(`Día ${gg.day}: derrotó a ${gg.name} en un duelo.`); toast(`${def.name} te ayuda a levantarte. «Aún te falta, pero aprendes rápido».`); });
    });
  };
  const detail = (h: HState) => { const def = HERO_BY_ID[h.id]; const p = def.personality; return (
    <Modal onClose={() => setOpen(null)} wide>
      <div className="flex gap-4 flex-col sm:flex-row">
        <div className="sm:w-56 shrink-0 text-center"><PortraitBust id={h.id} size={216} rank={h.rank} status={h.status} /><div className="font-title text-xl gold-text">{def.name}</div><div className="text-xs opacity-80">{def.title}</div><div className="flex justify-center mt-2"><RankBadge idx={h.rank} size={56} /></div><div className="text-xs mt-1">Rango {RANKS[h.rank].id} · Nv {h.level}</div></div>
        <div className="flex-1 space-y-2 text-sm min-w-0">
          <div className="opacity-85 italic">{def.bio}</div>
          <div className="grid grid-cols-2 gap-1 text-xs"><div className="panel-soft p-2"><Icon name="location" size={14} className="inline -mt-0.5 mr-1" />{placeOf(h)}<div className="opacity-60">{h.status} · {h.lastAct}</div></div><div className="panel-soft p-2"><GIcon name="coin" size={16} className="inline -mt-0.5 mr-1" />{fmtMoney(h.gold)}{h.debt > 0 && <span className="text-red-300"> · deuda {fmtMoney(h.debt)}</span>}<div className="opacity-60">Negocios nv {h.business}</div></div></div>
          <div className="panel-soft p-2 text-xs"><b><GIcon name="target" size={16} className="inline -mt-0.5 mr-1" />Objetivo principal:</b> {h.goalText}<div className="mt-1"><b>Plan actual:</b> {h.plan.length ? h.plan.map((s) => s.label).join(" → ") : "Replanificando…"}</div></div>
          <div className="grid grid-cols-5 gap-1 text-[10px]">{([["Ambición", p.ambition], ["Cautela", p.caution], ["Codicia", p.greed], ["Honor", p.honor], ["Curiosidad", p.curiosity]] as const).map(([n, v]) => <div key={n}><div className="opacity-70">{n}</div><Bar v={v} max={1} color="#f3c969" h={6} /></div>)}</div>
          <div className="text-xs"><b>Relación contigo:</b> {h.rel > 20 ? "Respeto" : h.rel < -20 ? "Hostil" : "Neutral"} ({h.rel})</div>
          <div className="panel-soft p-2 text-xs max-h-28 scroll-y"><b><GIcon name="brain" size={16} className="inline -mt-0.5 mr-1" />Memoria:</b>{h.mem.length ? h.mem.map((x, i) => <div key={i} className="opacity-80">· {x}</div>) : <div className="opacity-60">Sin acontecimientos relevantes.</div>}</div>
          <div className="flex gap-2 justify-end"><button className="btn" onClick={() => setOpen(null)}>Cerrar</button>{h.status !== "muerto" && h.loc === g.loc && <button className="btn btn-gold" onClick={() => duel(h)}><GIcon name="war" size={18} className="mr-1" /> Duelo amistoso</button>}{h.status !== "muerto" && h.loc !== g.loc && <span className="chip">Solo puedes retarle si estáis en la misma región</span>}</div>
        </div>
      </div>
    </Modal>); };
  const cur = g.world.heroes.find((h) => h.id === open);
  return (
    <div className="space-y-3">
      <Section title="Los Trece Héroes" icon="hero"><p className="text-sm opacity-80">Doce héroes, uno por rango, viven sus propios destinos aunque tú no estés mirando. Tú eres el decimotercero.</p></Section>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <div className="panel p-3 text-center ring-2 ring-yellow-300/70"><Chibi look={g.party[0].look} size={130} className="sprite-idle mx-auto" /><div className="font-title gold-text font-extrabold">{g.name}</div><div className="text-xs opacity-80">Tú · Nv {playerLevel(g)}</div><div className="flex justify-center mt-1"><RankBadge idx={g.rankIdx} size={40} /></div></div>
        {[...g.world.heroes].sort((a, b) => b.rank - a.rank).map((h) => { const def = HERO_BY_ID[h.id]; return (
          <button key={h.id} className="panel p-3 text-center hover:brightness-125 transition" onClick={() => { audio.sfx("click"); setOpen(h.id); }}>
            <div className="relative mx-auto w-fit"><HeroPortrait id={h.id} size={132} rank={h.rank} status={h.status} /><div className="absolute -top-2 -right-2"><RankBadge idx={h.rank} size={40} /></div></div>
            <div className="font-title font-extrabold leading-tight">{def.name}</div><div className="text-[11px] opacity-70">{def.title}</div>
            <div className="text-[11px] mt-1 flex justify-center gap-1 flex-wrap"><span className="chip">Nv {h.level}</span><span className="chip" style={{ color: h.status === "muerto" ? "#ff8a8a" : h.status === "herido" ? "#ffd27a" : "#9affb0" }}>{h.status}</span></div>
            <div className="text-[11px] opacity-70 mt-1"><Icon name="location" size={12} className="inline -mt-0.5 mr-1" />{placeOf(h)}</div></button>); })}
      </div>
      {cur && detail(cur)}
    </div>
  );
}

export function KingdomsTab() {
  const { g } = useG(); const [sel, setSel] = useState("valtheris"); const r = REGION_BY_ID[sel]; const k = g.world.kingdoms[sel]; const kn = g.world.regions[sel].knowledge; const gold = (v: number) => fmtMoney(Math.abs(v) * 10000);
  const wars = REGIONS.filter((x) => g.world.kingdoms[x.id].atWar).length / 2;
  return (
    <div className="grid gap-3 lg:grid-cols-[300px_1fr]">
      <div className="panel p-2 max-h-[75vh] scroll-y"><div className="text-xs opacity-70 p-1"><GIcon name="war" size={16} className="inline -mt-0.5 mr-1" />Guerras activas: <b>{Math.floor(wars)}</b></div>
        {REGIONS.map((x) => { const kk = g.world.regions[x.id].knowledge; const st = g.world.kingdoms[x.id]; return <button key={x.id} disabled={kk < 2} className={`w-full text-left tab ${sel === x.id ? "on" : ""} ${kk < 2 ? "opacity-40" : ""}`} onClick={() => setSel(x.id)}><span className="flex-1 truncate">{kk >= 2 ? x.realm : "???"}</span>{kk >= 3 && <span className="text-[10px]">{st.atWar ? <GIcon name="war" size={13} className="inline" /> : null} {Math.round(st.stability)}%</span>}</button>; })}</div>
      <div className="space-y-3">
        <Section title={r.realm} icon="crown" right={<span className="chip">{r.kind}</span>}>
          <div className="text-sm opacity-85 mb-2">{r.name}{r.subs.length ? ` · ${r.subs.join(", ")}` : ""} — Gobernante: <b>{k.ruler}</b></div>
          {kn < 3 ? <div className="panel-soft p-3 text-sm opacity-70">Información insuficiente sobre la economía y el ejército de este reino. Explora y cartografía la región para conocer más.</div> : (
            <div className="grid gap-2 sm:grid-cols-2">
              <Stat label="Estabilidad" v={k.stability} color={k.stability < 35 ? "#ef4444" : "#4ade80"} /><Stat label="Ejército" v={k.army} color="#f87171" /><Stat label="Infraestructura" v={k.infra} color="#60a5fa" /><Stat label="Impuestos" v={k.tax} max={45} color="#fbbf24" suffix="%" />
              {kn >= 4 ? (<><div className="panel-soft p-2 text-xs"><GIcon name="coins" size={18} className="inline -mt-0.5 mr-1" />Tesoro<div className={`text-lg font-black ${k.treasury < 0 ? "text-red-300" : "text-yellow-200"}`}>{k.treasury < 0 ? "-" : ""}{gold(k.treasury)}</div></div>
                <div className="panel-soft p-2 text-xs"><GIcon name="coinup" size={16} className="inline -mt-0.5 mr-1" />Ingresos/día <b className="text-green-300">{gold(k.income)}</b><br /><GIcon name="crate" size={16} className="inline -mt-0.5 mr-1" />Comercio <b className="text-green-300">{gold(k.trade)}</b><br /><GIcon name="coindown" size={16} className="inline -mt-0.5 mr-1" />Gastos <b className="text-red-300">{gold(k.expenses)}</b></div></>)
                : <div className="panel-soft p-2 text-xs opacity-70 sm:col-span-2">Documenta la región (nivel 4) para ver tesoro, ingresos, gastos y comercio.</div>}
            </div>)}
          <div className="grid sm:grid-cols-2 gap-2 mt-2">
            <div className="panel-soft p-2 text-xs"><b>Mercado local:</b> precios ×{priceMod(g, sel).toFixed(2)} (demanda {g.world.market[sel].toFixed(2)})<br />{k.atWar ? <span className="text-red-300"><GIcon name="war" size={14} className="inline -mt-0.5 mr-1" />En guerra con {REGION_BY_ID[k.atWar].realm} desde hace {k.warDays} días.</span> : "Paz."}</div>
            <div className="panel-soft p-2 text-xs"><b>Relaciones:</b>{kn >= 4 ? Object.entries(k.relations).filter(([id]) => REGION_BY_ID[id] && g.world.regions[id].knowledge >= 2).slice(0, 4).map(([id, v]) => <div key={id}>{REGION_BY_ID[id].realm}: <span className={v < 0 ? "text-red-300" : "text-green-300"}>{v}</span></div>) : <div className="opacity-60">Desconocidas.</div>}</div>
          </div>
          <div className="text-[11px] opacity-60 mt-2">Los NPC también compran, venden, pagan alojamiento, invierten y se endeudan. Los precios dependen de la guerra, la estabilidad y la demanda.</div>
        </Section>
      </div>
    </div>
  );
}
const Stat = ({ label, v, max = 100, color, suffix = "" }: { label: string; v: number; max?: number; color: string; suffix?: string }) => <div className="panel-soft p-2 text-xs"><div className="flex justify-between"><span>{label}</span><b>{Math.round(v)}{suffix}</b></div><Bar v={v} max={max} color={color} /></div>;

export function GuildsTab() {
  const { g, set, toast } = useG(); const [sel, setSel] = useState("aventureros"); const gd = GUILD_BY_ID[sel]; const st = g.world.guilds[sel]; const joined = g.joined[sel] !== undefined;
  const join = () => { if (g.rankIdx < gd.reqRank) return toast(`Requiere rango ${RANKS[gd.reqRank].id}.`); if (g.money < gd.joinCost) return toast("No tienes dinero para la cuota."); audio.sfx("levelup"); set((gg) => { gg.money -= gd.joinCost; gg.joined[sel] = 0; pushEv(gg, `Te unes al ${gd.name}.`, "guild", gd.hq, true); }); toast(`Ahora eres miembro del ${gd.name}.`); };
  return (
    <div className="grid gap-3 lg:grid-cols-[280px_1fr]">
      <div className="panel p-2 max-h-[75vh] scroll-y">{GUILDS.map((x) => <button key={x.id} className={`w-full text-left tab ${sel === x.id ? "on" : ""}`} onClick={() => setSel(x.id)}><IconTile name={guildIcon(x.id)} size={30} tone={guildTone(x.id)} /><span className="flex-1 truncate">{x.name.replace("Gremio de ", "")}</span>{g.joined[x.id] !== undefined && <span className="text-green-300"><Icon name="check" size={15} /></span>}</button>)}</div>
      <Section title={gd.name} iconNode={<IconTile name={guildIcon(gd.id)} size={34} tone={guildTone(gd.id)} />} right={joined ? <span className="chip text-green-300">Miembro · rep {g.joined[sel]}</span> : <button className="btn btn-gold btn-sm" onClick={join}>Unirse · {fmtMoney(gd.joinCost)} {gd.reqRank > 0 && `(rango ${RANKS[gd.reqRank].id}+)`}</button>}>
        <p className="text-sm opacity-90">{gd.desc}</p>
        <div className="grid sm:grid-cols-2 gap-2 mt-3 text-xs">
          <div className="panel-soft p-2"><div className="flex items-center gap-2 mb-1"><Chibi look={masterLook(gd.id, gd.master)} size={44} className="sprite-idle shrink-0" /><div className="text-[11px]"><b className="block leading-tight">{gd.master}</b><span className="opacity-60">Maestro del gremio</span></div></div><b>Sede principal:</b> {REGION_BY_ID[gd.hq].name}<br /><b>Miembros:</b> {st.members}<br /><b>Tesorería:</b> {fmtMoney(Math.max(0, st.treasury))}</div>
          <div className="panel-soft p-2"><b>Ventaja de miembro:</b><div className="text-yellow-200">{gd.perk}</div><b>Misiones:</b> {gd.tasks}</div>
          <div className="panel-soft p-2"><b>Sucursales ({st.branches.length}):</b><div className="opacity-80">{st.branches.map((b) => (g.world.regions[b].knowledge >= 2 ? REGION_BY_ID[b].name : "???")).join(", ")}</div></div>
          <div className="panel-soft p-2"><b>Reglas internas:</b><ul className="list-disc ml-4 opacity-85">{gd.rules.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
        <div className="mt-2"><div className="flex justify-between text-xs"><span>Tensión interna</span><span>{Math.round(st.tension)}%</span></div><Bar v={st.tension} max={100} color={st.tension > 50 ? "#ef4444" : "#fbbf24"} /><div className="text-[11px] opacity-70 mt-1"><GIcon name="bolt" size={14} className="inline -mt-0.5 mr-1" />{gd.tension}</div></div>
        <div className="mt-3"><div className="font-title text-sm gold-text mb-1">Miembros destacados</div><div className="grid sm:grid-cols-2 gap-1">{gd.members.map((m) => <div key={m.name} className="panel-soft p-2 text-xs flex items-center gap-2"><Chibi look={memberLook(gd.id + "|" + m.name)} size={38} className="shrink-0" /><div><b>{m.name}</b> — {m.role}<div className="opacity-60">{m.trait}</div></div></div>)}</div></div>
        {sel === "aventureros" && <div className="mt-3 panel-soft p-2 text-xs"><GIcon name="peace" size={18} className="inline -mt-0.5 mr-1" /><b>Neutralidad:</b> los gremios no están obligados a participar en las guerras entre países. El Gremio de Aventureros sigue aceptando contratos civiles cuando dos reinos combaten, salvo cuando una amenaza afecta directamente a sus miembros, sedes o a la supervivencia de la población.</div>}
      </Section>
    </div>
  );
}

const KIND_ICON: Record<Ev["kind"], IconName> = { war: "war", econ: "econ", dungeon: "monster", hero: "heroes", guild: "guilds", discovery: "discovery", politic: "kingdoms", player: "player" };
export function ChronicleTab() {
  const { g, set } = useG(); const [f, setF] = useState<string>("all");
  useEffect(() => { if (g.unread) set((gg) => { gg.unread = 0; }); /* eslint-disable-next-line */ }, []);
  const list = g.log.filter((e) => f === "all" || e.kind === f);
  return (
    <div className="space-y-3">
      <Section title="Crónica del Mundo" icon="scroll" right={<span className="chip">Día {g.day}</span>}>
        <p className="text-xs opacity-75 mb-2">El mundo funciona sin ti: guerras, caravanas, gremios, héroes y monstruos siguen su camino mientras exploras.</p>
        <div className="flex gap-1 flex-wrap mb-2">{["all", "war", "econ", "dungeon", "hero", "guild", "discovery", "politic", "player"].map((k) => <button key={k} className={`tab ${f === k ? "on" : ""}`} onClick={() => setF(k)} title={k}>{k === "all" ? "Todo" : <Icon name={KIND_ICON[k as Ev["kind"]]} size={17} />}</button>)}</div>
        <div className="space-y-1.5 max-h-[60vh] scroll-y">{list.map((e, i) => <div key={i} className={`panel-soft p-2 text-sm flex gap-2 ${e.big ? "ring-1 ring-yellow-400/50" : ""}`}><span className="text-yellow-200/90 mt-0.5"><Icon name={KIND_ICON[e.kind]} size={19} /></span><div className="flex-1">{e.text}<div className="text-[10px] opacity-50">Día {e.day}{e.region && g.world.regions[e.region].knowledge >= 2 ? ` · ${REGION_BY_ID[e.region].name}` : ""}</div></div></div>)}{!list.length && <div className="opacity-60 text-sm">Sin registros.</div>}</div>
      </Section>
    </div>
  );
}
