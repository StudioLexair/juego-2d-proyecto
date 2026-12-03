import { useState } from "react";
import { CLASSES, EQUIP, RANKS, fmtMoney, type Biome } from "../game/core";
import { DKIND, KNOW, KNOW_COLOR, REGIONS, REGION_BY_ID, distance, type RegionDef } from "../game/data";
import { advance, clamp, discoverSecrets, dunId, hasGuild, priceMod, pushEv, rankTier } from "../game/state";
import { buildWaves, defeatPenalty, enemyLevel, tripDays } from "../game/actions";
import * as audio from "../game/audio";
import { Bar, IMG, Section, useG } from "./ui";
import { Icon } from "./Icons";
import { GIcon, IconTile } from "./GameIcons";
import { dungeonIcon, dungeonTone } from "./iconMap";
import DungeonCrawl from "./DungeonCrawl";
import { newCrawl } from "../game/crawl";

const biomeOf = (r: RegionDef): Biome => (r.biome === "town" ? "forest" : r.biome);

export function MapTab() {
  const { g, set, toast, fight } = useG(); const [selId, setSel] = useState(g.loc); const sel = REGION_BY_ID[selId]; const ks = g.world.regions[selId]; const k = ks.knowledge; const kg = g.world.kingdoms[selId];
  const here = REGION_BY_ID[g.loc]; const days = tripDays(g, g.loc, selId); const mod = priceMod(g, selId);
  const caravan = Math.round(40 * days * (1 + sel.tier) * mod * 1.2);
  const wars = REGIONS.filter((r) => { const kk = g.world.kingdoms[r.id]; return kk.atWar && r.id < kk.atWar && g.world.regions[r.id].knowledge >= 2 && g.world.regions[kk.atWar].knowledge >= 2; });
  const heroesHere = (rid: string) => g.world.heroes.filter((h) => h.loc === rid && h.status !== "muerto");
  const summary = (n: number) => n ? `Mientras tanto… ${n} novedades en el mundo.` : "";

  const arrive = (dest: RegionDef, d: number) => set((gg) => {
    gg.loc = dest.id; const rs = gg.world.regions[dest.id];
    if (!rs.visited) { rs.visited = true; rs.knowledge = Math.max(rs.knowledge, 2); pushEv(gg, `Llegas por primera vez a ${dest.name}.`, "player", dest.id); }
    const n = advance(gg, d); toast(`Llegas a ${dest.name} tras ${d} día(s). ${summary(n)}`);
  });
  const travel = (mode: "foot" | "caravan") => {
    if (selId === g.loc) return; if (g.crawl) return toast("Estás explorando una mazmorra. Sal de ella antes de viajar."); audio.sfx("click");
    if (mode === "caravan") { if (k < 2) return toast("Ninguna caravana va a un lugar que no conoce."); if (g.money < caravan) return toast("No tienes dinero para el pasaje."); set((gg) => { gg.money -= caravan; }); arrive(sel, days); return; }
    const p = k === 1 ? 0.9 : 0.55;
    if (Math.random() < p) fight({ title: `Emboscada camino a ${sel.name}`, biome: biomeOf(sel), mode: "auto", waves: buildWaves(biomeOf(sel), sel.tier, 1) }, (res) => { if (res.won) arrive(sel, days); else if (!res.fled) set((gg) => defeatPenalty(gg)); });
    else arrive(sel, days);
  };
  const explore = () => {
    audio.sfx("click"); const r = REGION_BY_ID[g.loc];
    fight({ title: `Exploración de ${r.name}`, biome: biomeOf(r), mode: "auto", waves: buildWaves(biomeOf(r), r.tier, 2) }, (res) => {
      if (res.won) { set((gg) => { const rs = gg.world.regions[gg.loc]; const add = 1 + (hasGuild(gg, "exploradores") ? 1 : 0); rs.knowledge = clamp(rs.knowledge + add, 0, 4); discoverSecrets(gg, gg.loc); gg.rep += 3 + r.tier; pushEv(gg, `Exploras los alrededores de ${r.name}. Conocimiento: ${KNOW[rs.knowledge]}.`, "player", gg.loc); advance(gg, 2); }); toast("¡Exploración completada!"); }
      else if (!res.fled) set((gg) => defeatPenalty(gg));
    });
  };
  const dangerNote = (r: RegionDef) => { const rt = rankTier(g); return r.tier > rt + 2 ? "Extremadamente peligroso para tu rango" : r.tier > rt ? "Peligroso para tu rango" : "Adecuado para tu rango"; };

  return (
    <div className="grid gap-3 xl:grid-cols-[1fr_380px]">
      <div className="panel p-2">
        <div className="relative w-full rounded-xl overflow-hidden" style={{ aspectRatio: "16/11" }}>
          <img src={IMG.worldmap} className="absolute inset-0 w-full h-full object-cover" alt="Mapa del mundo de Aurelion" />
          <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at center, transparent 50%, rgba(10,6,0,.5))" }} />
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {wars.map((r) => { const o = REGION_BY_ID[g.world.kingdoms[r.id].atWar!]; return <line key={r.id} x1={r.x} y1={r.y} x2={o.x} y2={o.y} stroke="#ff4040" strokeWidth="0.5" strokeDasharray="1.5 1" opacity=".9" />; })}
            {g.loc !== selId && <line x1={here.x} y1={here.y} x2={sel.x} y2={sel.y} stroke="#ffe27a" strokeWidth="0.45" strokeDasharray="1 1" />}
          </svg>
          {REGIONS.map((r) => { const kk = g.world.regions[r.id].knowledge; if (kk === 0) return null; const on = r.id === selId; const hs = kk >= 3 ? heroesHere(r.id) : []; return (
            <button key={r.id} onClick={() => { audio.sfx("click"); setSel(r.id); }} className="absolute -translate-x-1/2 -translate-y-1/2 group" style={{ left: `${r.x}%`, top: `${r.y}%`, zIndex: on ? 20 : 10 }}>
              <span className="relative block w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 border-white/90 text-[11px] font-black flex items-center justify-center shadow-lg" style={{ background: KNOW_COLOR[kk], boxShadow: `0 0 ${on ? 18 : 8}px ${KNOW_COLOR[kk]}`, color: "#1a1030", transform: on ? "scale(1.3)" : undefined }}>{kk === 1 ? "?" : kk}{on && <i className="ping" style={{ border: `2px solid ${KNOW_COLOR[kk]}` }} />}</span>
              {kk >= 2 && <span className="absolute left-1/2 -translate-x-1/2 top-full mt-0.5 whitespace-nowrap text-[9px] sm:text-[10px] font-black px-1 rounded bg-black/65">{r.name}</span>}
              {hs.length > 0 && <span className="absolute -top-3 -right-3 flex">{hs.slice(0, 3).map((h) => <span key={h.id} className="w-4 h-4 rounded-full text-[8px] font-black flex items-center justify-center border border-white" style={{ background: "#ff5ad0", color: "#fff", marginLeft: -3 }}>{RANKS[h.rank].id[0]}</span>)}</span>}
            </button>); })}
          {(() => { const r = here; return <div className="absolute -translate-x-1/2 z-30 text-2xl pointer-events-none" style={{ left: `${r.x}%`, top: `${r.y}%`, transform: "translate(-50%, -190%)", animation: "arrowBob 1s infinite", filter: "drop-shadow(0 3px 3px rgba(0,0,0,.7))" }}><svg width="30" height="38" viewBox="0 0 30 38"><path d="M15 36 C15 36 3 22 3 13 A12 12 0 0 1 27 13 C27 22 15 36 15 36Z" fill="#e0455a" stroke="#1b1230" strokeWidth="2" /><circle cx="15" cy="13" r="5" fill="#fff3b0" stroke="#1b1230" strokeWidth="1.5" /></svg></div>; })()}
        </div>
        <div className="flex flex-wrap gap-2 mt-2 text-[11px] items-center"><span className="opacity-70">Conocimiento:</span>{KNOW.map((n, i) => <span key={n} className="chip"><i className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: KNOW_COLOR[i] }} /> {i} {n}</span>)}<span className="chip text-red-300">┅ Guerra</span><span className="chip text-pink-300">● Héroe</span></div>
      </div>

      <div className="space-y-3">
        <Section title={k >= 2 ? sel.name : "Tierras desconocidas"} icon="map" right={<span className="chip" style={{ color: KNOW_COLOR[k] }}>{KNOW[k]}</span>}>
          {k === 1 && <p className="text-sm opacity-85">Solo existen relatos de este lugar. No se sabe qué hay realmente allí. Puedes arriesgarte a ir a pie, pero ninguna caravana irá. Investiga rumores en la taberna para confirmar su existencia.</p>}
          {k >= 2 && (<div className="text-sm space-y-2">
            <div className="opacity-90">{sel.desc}</div>
            <div className="grid grid-cols-2 gap-1 text-xs"><div className="panel-soft p-2"><GIcon name="castle" size={16} className="inline -mt-0.5 mr-1" />{sel.realm}<div className="opacity-60">{sel.kind}</div></div><div className="panel-soft p-2"><GIcon name="sun" size={16} className="inline -mt-0.5 mr-1" />{sel.climate}<div className="opacity-60">{dangerNote(sel)}</div></div></div>
            {k >= 3 ? (<div className="text-xs"><b>Asentamientos:</b> {sel.settlements.join(", ") || "ninguno conocido"}<br /><b>Mazmorras conocidas:</b> {sel.dungeons.filter((_, i) => g.world.dungeons[dunId(selId, i)].discovered).map((d) => d.name).join(", ") || "—"}</div>) : <div className="text-xs opacity-60">Explora más para conocer caminos y asentamientos.</div>}
            {k >= 4 ? (<div className="text-xs panel-soft p-2"><b>Recursos:</b> {sel.resources.join(", ")}<br /><b>Gobernante:</b> {kg.ruler}<br /><b>Rango recomendado:</b> {RANKS[sel.tier].id} · Nivel ≈ {enemyLevel(sel.tier)}<br /><b>Estabilidad:</b> {Math.round(kg.stability)}% · <b>Precios:</b> ×{mod.toFixed(2)}</div>) : k >= 3 ? <div className="text-xs opacity-60">Falta documentar: recursos, criaturas y peligros.</div> : null}
          </div>)}
          {selId !== g.loc ? (
            <div className="mt-3 space-y-2"><div className="text-xs opacity-80">Distancia: {days} día(s) · {Math.round(distance(g.loc, selId))} leguas</div>
              <div className="flex gap-2 flex-wrap"><button className="btn btn-gold" onClick={() => travel("foot")}><Icon name="run" size={16} className="" /> Ir a pie {k === 1 ? "(ruta desconocida)" : "(emboscadas)"}</button><button className="btn" disabled={k < 2} onClick={() => travel("caravan")}><GIcon name="crate" size={18} className="" /> Caravana · {fmtMoney(caravan)}</button></div></div>
          ) : (
            <div className="mt-3 space-y-2"><div className="text-xs text-green-300 font-bold"><Icon name="location" size={14} className="inline -mt-0.5 mr-1" />Estás aquí.</div><button className="btn btn-gold" disabled={ks.knowledge >= 4} onClick={explore}><GIcon name="compass" size={18} className="" /> Explorar los alrededores (2 días)</button>{ks.knowledge >= 4 && <div className="text-[11px] opacity-60">Región documentada por completo.</div>}</div>
          )}
        </Section>
        <Section title="Sucesos recientes" icon="scroll"><div className="space-y-1 max-h-48 scroll-y">{g.log.filter((e) => !e.region || g.world.regions[e.region].knowledge >= 1).slice(0, 6).map((e, i) => <div key={i} className="text-xs panel-soft p-1.5"><span className="opacity-60">Día {e.day}</span> {e.text}</div>)}</div></Section>
      </div>
    </div>
  );
}

export function DungeonTab() {
  const { g, set, toast, fight } = useG(); const r = REGION_BY_ID[g.loc]; const [showAll, setShowAll] = useState(false);
  const k = g.world.regions[g.loc].knowledge;
  const biomeFor = (kind: string): Biome => kind === "mag" || kind === "ant" ? "ruins" : kind === "sub" || kind === "nat" ? "dungeon" : kind === "sel" || kind === "inf" ? "abyss" : biomeOf(r);
  const locked = (i: number) => { const d = r.dungeons[i]; return d.kind === "sel" && (g.rankIdx < Math.max(2, r.tier - 2) || k < 3) ? `Sellada: requiere rango ${RANKS[Math.max(2, r.tier - 2)].id} y región cartografiada.` : null; };
  const enter = (i: number) => {
    const id = dunId(g.loc, i); const def = r.dungeons[i]; const st = g.world.dungeons[id]; const biome = biomeFor(def.kind); const tier = r.tier + (st.threat > 70 ? 1 : 0);
    audio.sfx("click");
    fight({ title: def.name, biome, mode: "dungeon", waves: buildWaves(biome, tier, def.floors, def.boss) }, (res) => {
      if (res.won) {
        set((gg) => {
          const d = gg.world.dungeons[id]; d.cleared++; d.lastBoss = gg.day; d.threat = 0; d.maxFloor = Math.max(d.maxFloor, def.floors); gg.stats.dungeons++;
          const rep = 8 + r.tier * 8 + def.floors * 2; gg.rep += rep; gg.joined.aventureros = (gg.joined.aventureros ?? 0) + rep; gg.fame[r.id] = (gg.fame[r.id] ?? 0) + 8; gg.world.kingdoms[r.id].stability = clamp(gg.world.kingdoms[r.id].stability + 4, 0, 100);
          const t = clamp(r.tier + (Math.random() < 0.3 ? 1 : 0), 0, 11);
          const compPool = gg.party.filter((x) => !x.divineWeaponId);
          const mem = compPool[Math.floor(Math.random() * compPool.length)] ?? gg.party[0];
          const pool = [`w_${CLASSES[mem.cls].weapon}_${t}`, `a_${t}`, `c_${t}`]; const drop = pool[Math.floor(Math.random() * pool.length)]; gg.bag.push(drop);
          pushEv(gg, `Derrotas a ${def.boss} en «${def.name}» y obtienes ${EQUIP[drop].name}.`, "player", r.id, true); advance(gg, def.floors); toast(`¡${def.boss} derrotado! Botín: ${EQUIP[drop].name} · +${rep} reputación`);
        });
      } else if (res.fled) { set((gg) => { const d = gg.world.dungeons[id]; d.threat = clamp(d.threat - 6 * res.waves, 0, 100); d.maxFloor = Math.max(d.maxFloor, res.waves); advance(gg, Math.max(1, res.waves)); }); }
      else set((gg) => defeatPenalty(gg));
    });
  };
  const explore = (i: number) => {
    const def = r.dungeons[i]; const st = g.world.dungeons[dunId(g.loc, i)]; const biome = biomeFor(def.kind); const tier = r.tier + (st.threat > 70 ? 1 : 0);
    audio.sfx("stairs"); set((gg) => { gg.crawl = newCrawl(gg.loc, i, biome, tier); });
  };
  const all = REGIONS.flatMap((rg) => rg.dungeons.map((d, i) => ({ rg, d, i, st: g.world.dungeons[dunId(rg.id, i)] }))).filter((x) => x.st.discovered && g.world.regions[x.rg.id].knowledge >= 2).sort((a, b) => b.st.threat - a.st.threat);
  if (g.crawl) return <DungeonCrawl />;
  return (
    <div className="space-y-3">
      <Section title={`Mazmorras de ${r.name}`} icon="cave" right={<span className="chip">Rango zona {RANKS[r.tier].id} · Nv ≈ {enemyLevel(r.tier)}</span>}>
        <div className="grid gap-3 md:grid-cols-2">
          {r.dungeons.map((d, i) => { const st = g.world.dungeons[dunId(g.loc, i)]; if (!st.discovered) return (<div key={i} className="panel-soft p-3 opacity-60 text-sm flex items-center gap-2"><GIcon name="question" size={36} /><div><b>Mazmorra desconocida</b><div className="text-xs">Quizá existan más lugares ocultos. Busca rumores o documenta la región.</div></div></div>); const lk = locked(i); const kd = DKIND[d.kind]; return (
            <div key={i} className="panel-soft p-3 flex flex-col gap-2" style={{ borderColor: st.threat > 75 ? "#ff5a5a" : undefined }}>
              <div className="flex items-start gap-2"><IconTile name={dungeonIcon(d.kind)} size={44} tone={dungeonTone(d.kind)} /><div className="flex-1"><div className="font-title font-extrabold leading-tight">{d.name}</div><div className="text-[11px] opacity-70">{kd.name} · {kd.desc}</div></div></div>
              <div className="flex gap-2 text-[11px] flex-wrap"><span className="chip"><GIcon name="building" size={14} className="" /> {d.floors} pisos</span><span className="chip"><GIcon name="bosshead" size={14} className="" /> {d.boss}</span><span className="chip"><Icon name="check" size={12} /> {st.cleared} veces</span>{st.maxFloor > 0 && <span className="chip">Mejor: piso {st.maxFloor}</span>}</div>
              <div><div className="flex justify-between text-[11px]"><span>Amenaza</span><span className={st.threat > 75 ? "text-red-300 font-bold" : ""}>{Math.round(st.threat)}%{st.threat > 75 ? " ¡Se expande!" : ""}</span></div><Bar v={st.threat} max={100} color={st.threat > 75 ? "#ef4444" : st.threat > 45 ? "#f59e0b" : "#4ade80"} /></div>
              <div className="text-[10px] opacity-60">Si nadie la controla, los monstruos se expanden y afectan a la región.</div>
              {lk ? <div className="text-xs text-red-300 font-bold"><Icon name="lock" size={13} className="inline -mt-0.5 mr-1" />{lk}</div> : <div className="flex gap-2 self-end flex-wrap justify-end"><button className="btn btn-sm" onClick={() => enter(i)}><GIcon name="stairs" size={16} /> Descenso rápido</button><button className="btn btn-gold btn-sm" onClick={() => explore(i)}><GIcon name="compass" size={16} /> Explorar</button></div>}
            </div>); })}
        </div>
        <div className="text-[11px] opacity-60 mt-2"><b>Explorar</b> abre el mapa de la mazmorra (niebla, trampas, cofres y jefe). <b>Descenso rápido</b> resuelve los pisos como combates seguidos. Cada piso consume un día. La salud y el maná persisten entre pisos. Usa objetos o sal antes de caer.</div>
      </Section>
      <button className="btn btn-sm" onClick={() => setShowAll(!showAll)}>{showAll ? "Ocultar" : "Ver"} registro mundial de mazmorras ({all.length})</button>
      {showAll && <Section title="Mazmorras conocidas en el mundo" icon="scroll"><div className="grid gap-1 md:grid-cols-2">{all.map((x) => <div key={x.rg.id + x.i} className="panel-soft p-2 text-xs flex items-center gap-2"><IconTile name={dungeonIcon(x.d.kind)} size={30} tone={dungeonTone(x.d.kind)} /><div className="flex-1"><div className="font-bold">{x.d.name}</div><div className="opacity-60">{x.rg.name} · {RANKS[x.rg.tier].id}</div></div><div className="w-20"><Bar v={x.st.threat} max={100} color={x.st.threat > 75 ? "#ef4444" : "#f59e0b"} h={6} /></div></div>)}</div></Section>}
    </div>
  );
}
