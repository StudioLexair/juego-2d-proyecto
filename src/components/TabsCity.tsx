import { useState } from "react";
import { CLASSES, EQUIP, ITEMS, MAT_VALUE, RANKS, SKILLS, expNeed, fmtMoney, rankNeedLevel, rankNeedRep, skillsFor, type Equip, type Slot } from "../game/core";
import { GUILD_BY_ID, KNOW, REGION_BY_ID } from "../game/data";
import { divineWeaponBonus, EARTH_HERO_BY_ID } from "../game/heroes13";
import { advance, canRankUp, clamp, discoverSecrets, hasGuild, healAll, memberStats, playerLevel, priceMod, pushEv, refreshBoard, spawnRumor, verifyRumor, type Quest } from "../game/state";
import { buildWaves, defeatPenalty, enemyLevel, examinerFighter } from "../game/actions";
import { makeEnemies } from "../game/combat";
import * as audio from "../game/audio";
import { Chibi } from "./Sprites";
import { Icon } from "./Icons";
import { GIcon, IconTile, fxTone } from "./GameIcons";
import { guildIcon, guildTone, itemIcon, itemTone, skillIcon } from "./iconMap";
import { Bar, IMG, Modal, RankBadge, Section, useG } from "./ui";

export function CityTab() {
  const { g, set, toast, fight } = useG(); const [sub, setSub] = useState<"quests" | "shop" | "inn" | "rank">("quests");
  const r = REGION_BY_ID[g.loc]; const k = g.world.kingdoms[g.loc]; const bg = g.loc === "valtheris" || sub === "quests" ? IMG.guild : IMG.town;
  refreshBoard(g, g.loc); // lectura segura (genera si no existe)
  const board = g.boards[g.loc]?.quests ?? [];
  const mod = priceMod(g, g.loc);

  const doQuest = (q: Quest) => {
    audio.sfx("click");
    fight({ title: q.title, biome: r.biome === "town" ? "forest" : r.biome, mode: "auto", waves: buildWaves(r.biome === "town" ? "forest" : r.biome, q.tier, q.battles) }, (res) => {
      if (res.won) {
        set((gg) => {
          const rwd = Math.round(q.copper * (1 + (gg.fame[q.region] ?? 0) * 0.002)); gg.money += rwd; gg.rep += q.rep; gg.joined[q.guild] = (gg.joined[q.guild] ?? 0) + q.rep; gg.fame[q.region] = (gg.fame[q.region] ?? 0) + (q.effect === "steal" ? -5 : 4); gg.stats.quests++;
          if (q.effect === "knowledge") { const rs = gg.world.regions[q.region]; rs.knowledge = clamp(rs.knowledge + 1 + (hasGuild(gg, "exploradores") ? 1 : 0), 0, 4); discoverSecrets(gg, q.region); }
          if (q.effect === "rumor") spawnRumor(gg);
          gg.boards[g.loc].quests = gg.boards[g.loc].quests.filter((x) => x.id !== q.id);
          pushEv(gg, `Completas «${q.title}» para el ${GUILD_BY_ID[q.guild].name}. Recompensa: ${fmtMoney(rwd)}.`, "player", q.region);
          advance(gg, 1);
        });
        audio.sfx("coin"); toast(`Misión completada: +${fmtMoney(q.copper)}, +${q.rep} reputación`);
      } else if (!res.fled) set((gg) => defeatPenalty(gg));
    });
  };
  const rest = () => {
    const cost = Math.round(20 * (1 + r.tier * 0.9) * mod * (hasGuild(g, "sanadores") ? 0.5 : 1));
    if (g.money < cost) return toast("No tienes dinero suficiente."); audio.sfx("heal");
    set((gg) => { gg.money -= cost; healAll(gg); const n = advance(gg, 1); if (n) toast(`Durmiendo… el mundo siguió su curso (${n} novedades)`); }); toast(`Descansas en la posada (-${fmtMoney(cost)}).`);
  };
  const exam = () => {
    const lvl = rankNeedLevel(g.rankIdx);
    fight({ title: `Examen de ascenso al rango ${RANKS[g.rankIdx + 1].id}`, biome: "town", mode: "auto", noFlee: true, noMoney: true, waves: [[examinerFighter(lvl)]] }, (res) => {
      if (res.won) { set((gg) => { gg.rankIdx++; gg.rep = 0; pushEv(gg, `¡${gg.name} asciende al rango ${RANKS[gg.rankIdx].id} — ${RANKS[gg.rankIdx].name}!`, "player", gg.loc, true); }); audio.sfx("levelup"); toast(`¡Ascendiste al rango ${RANKS[g.rankIdx + 1].id}!`); }
      else set((gg) => { healAll(gg); }); 
    });
  };
  const need = rankNeedRep(g.rankIdx), needL = rankNeedLevel(g.rankIdx);

  return (
    <div className="space-y-3">
      <div className="relative rounded-2xl overflow-hidden h-36 sm:h-44 border border-yellow-500/30">
        <img src={bg} className="absolute inset-0 w-full h-full object-cover kb" alt="" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(5,8,20,.85), rgba(5,8,20,.2))" }} />
        <div className="absolute inset-0 p-4 flex flex-col justify-end">
          <div className="font-title text-2xl sm:text-3xl font-extrabold gold-text">{r.capital !== "—" ? r.capital : r.name}</div>
          <div className="text-sm opacity-90">{r.name} · {r.realm} · Conocimiento: <b>{KNOW[g.world.regions[g.loc].knowledge]}</b></div>
          <div className="text-xs opacity-75 flex gap-3 mt-1 flex-wrap"><span>Estabilidad {Math.round(k.stability)}%</span><span>Impuestos {k.tax}%</span><span>Precios ×{mod.toFixed(2)}</span>{k.atWar && <span className="text-red-300"><GIcon name="war" size={14} className="inline -mt-0.5 mr-1" />En guerra con {REGION_BY_ID[k.atWar].realm}</span>}</div>
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">{([["quests", "Tablón de misiones", "scroll"], ["shop", "Tienda", "coins"], ["inn", "Posada y taberna", "mug"], ["rank", "Ascenso de rango", "medal"]] as const).map(([id, l, ic]) => <button key={id} className={`tab ${sub === id ? "on" : ""}`} onClick={() => { audio.sfx("click"); setSub(id); }}><GIcon name={ic} size={22} />{l}</button>)}</div>

      {sub === "quests" && (
        <Section title="Contratos disponibles" iconNode={<Icon name="flag" size={20} />} bg={IMG.board} bgFade={0.86} right={<button className="btn btn-sm" onClick={() => { set((gg) => refreshBoard(gg, gg.loc, true)); }}><Icon name="refresh" size={14} className="" /> Actualizar</button>}>
          <div className="grid gap-2 md:grid-cols-2">
            {board.map((q) => { const lv = enemyLevel(q.tier); const hard = playerLevel(g) < lv - 3; const gd = GUILD_BY_ID[q.guild]; return (
              <div key={q.id} className="panel-soft p-3 flex flex-col gap-1">
                <div className="flex items-start gap-2"><IconTile name={guildIcon(gd.id)} size={38} tone={guildTone(gd.id)} /><div className="flex-1"><div className="font-extrabold leading-tight">{q.title}</div><div className="text-[11px] opacity-70">{gd.name} · expira día {q.expires}</div></div><span className="chip" style={{ color: hard ? "#ff8a8a" : "#9affb0" }}>Nv {lv}+</span></div>
                <div className="text-xs opacity-80">{q.desc}</div>
                <div className="flex gap-2 text-[11px] flex-wrap"><span className="chip"><GIcon name="sword" size={14} className="" /> {q.battles} combate{q.battles > 1 ? "s" : ""}</span><span className="chip text-yellow-200"><GIcon name="coin" size={14} className="" /> {fmtMoney(q.copper)}</span><span className="chip"><GIcon name="star" size={14} className="" /> {q.rep} rep</span>{q.effect === "knowledge" && <span className="chip"><GIcon name="compass" size={14} className="" /> +mapa</span>}{q.effect === "steal" && <span className="chip text-red-300"><GIcon name="key" size={14} className="" /> ilegal</span>}</div>
                <button className={`btn btn-sm self-end ${hard ? "btn-red" : "btn-gold"}`} onClick={() => doQuest(q)}>{hard ? <><Icon name="warning" size={14} /> Arriesgar</> : "Aceptar y cumplir"}</button>
              </div>); })}
            {!board.length && <div className="opacity-70 text-sm">No hay contratos por ahora.</div>}
          </div>
          <div className="text-[11px] opacity-60 mt-2">Solo aparecen contratos de los gremios a los que perteneces y que operan en esta región.</div>
        </Section>
      )}
      {sub === "shop" && <Shop mod={mod} />}
      {sub === "inn" && (
        <div className="grid gap-3 md:grid-cols-2">
          <Section title="Posada" icon="building"><p className="text-sm opacity-80 mb-2">Recupera PS y PM del equipo. Pasa un día (el mundo sigue su curso).</p><button className="btn btn-green" onClick={rest}>Descansar · {fmtMoney(Math.round(20 * (1 + r.tier * 0.9) * mod * (hasGuild(g, "sanadores") ? 0.5 : 1)))}</button></Section>
          <Tavern />
        </div>
      )}
      {sub === "rank" && (
        <Section title="Escalafón del Gremio de Aventureros" icon="medal">
          <div className="flex items-center gap-3 mb-3"><RankBadge idx={g.rankIdx} size={64} /><div className="flex-1"><div className="font-title text-xl">Rango {RANKS[g.rankIdx].id} — {RANKS[g.rankIdx].name}</div><div className="text-xs opacity-75">{RANKS[g.rankIdx].desc}</div>
            {g.rankIdx < 11 ? (<div className="mt-2 text-xs space-y-1"><div>Reputación {g.rep}/{need}</div><Bar v={g.rep} max={need} color="#f3c969" /><div>Nivel {playerLevel(g)}/{needL}</div><Bar v={playerLevel(g)} max={needL} color="#60a5fa" /></div>) : <div className="text-pink-300 font-bold mt-2">Has alcanzado la categoría excepcional.</div>}</div></div>
          {g.rankIdx < 11 && <button className="btn btn-gold" disabled={!canRankUp(g)} onClick={exam}><GIcon name="sword" size={16} className="" /> Rendir examen de ascenso a {RANKS[g.rankIdx + 1].id}</button>}
          <div className="grid gap-1 mt-4 sm:grid-cols-2">{RANKS.map((rk, i) => <div key={rk.id} className={`panel-soft p-2 flex items-center gap-2 ${i === g.rankIdx ? "ring-2 ring-yellow-300" : ""} ${i > g.rankIdx ? "opacity-60" : ""}`}><RankBadge idx={i} size={36} /><div><div className="text-sm font-bold leading-tight">{rk.name}</div><div className="text-[10px] opacity-70 leading-tight">{rk.desc}</div></div></div>)}</div>
        </Section>
      )}
    </div>
  );
}

function Tavern() {
  const { g, set, toast } = useG(); const r = REGION_BY_ID[g.loc]; const [msg, setMsg] = useState("");
  const costV = (reg: string) => Math.round(300 * (1 + REGION_BY_ID[reg].tier) * (hasGuild(g, "informantes") ? 0.5 : 1));
  const buyMap = () => {
    const c = Math.round(1500 * (1 + r.tier) * (hasGuild(g, "exploradores") ? 0.6 : 1)); if (g.money < c) return toast("No te alcanza el dinero."); if (g.world.regions[g.loc].knowledge >= 4) return toast("Ya está documentada.");
    audio.sfx("coin"); set((gg) => { gg.money -= c; const rs = gg.world.regions[gg.loc]; rs.knowledge = clamp(rs.knowledge + 1, 0, 4); discoverSecrets(gg, gg.loc); }); toast("Compras información de un cartógrafo: conocimiento +1.");
  };
  return (
    <Section title="Taberna de rumores" icon="mug" right={<button className="btn btn-sm" onClick={buyMap}><GIcon name="map" size={16} className="" /> Comprar mapa · {fmtMoney(Math.round(1500 * (1 + r.tier) * (hasGuild(g, "exploradores") ? 0.6 : 1)))}</button>}>
      {msg && <div className="text-sm font-bold text-yellow-200 mb-2">{msg}</div>}
      <div className="space-y-2 max-h-80 scroll-y">
        {g.world.rumors.slice(0, 10).map((rm) => (
          <div key={rm.id} className="panel-soft p-2 text-xs"><div className="opacity-90">{rm.text}</div><div className="flex items-center justify-between mt-1"><span className="opacity-60">Día {rm.day} · {rm.source}</span>
            {rm.verified ? <span className={`chip ${rm.truth ? "text-green-300" : "text-red-300"}`}><Icon name={rm.truth ? "check" : "cross"} size={13} /> {rm.truth ? "Verificado" : "Falso"}</span> : <button className="btn btn-sm" onClick={() => { if (g.money < costV(rm.region)) return toast("Sin dinero."); audio.sfx("coin"); set((gg) => { gg.money -= costV(rm.region); const m = verifyRumor(gg, rm.id); advance(gg, 1); setMsg(m); }); }}><Icon name="search" size={14} className="" /> Investigar · {fmtMoney(costV(rm.region))}</button>}</div></div>
        ))}
        {!g.world.rumors.length && <div className="text-sm opacity-70">Aún no corren rumores. Deja pasar los días.</div>}
      </div>
    </Section>
  );
}

function Shop({ mod }: { mod: number }) {
  const { g, set, toast } = useG(); const r = REGION_BY_ID[g.loc]; const maxT = clamp(Math.max(r.tier, 0) + 1, 1, 11);
  const disc = hasGuild(g, "artesanos") ? 0.85 : 1; const potD = hasGuild(g, "alquimistas") ? 0.8 : 1;
  const wtypes = [...new Set(g.party.filter((m) => !m.divineWeaponId).map((m) => CLASSES[m.cls].weapon))];
  const buy = (price: number, apply: (gg: typeof g) => void, name: string) => { if (g.money < price) return toast("No tienes suficiente dinero."); audio.sfx("coin"); set((gg) => { gg.money -= price; apply(gg); }); toast(`Compras ${name}.`); };
  const equips: Equip[] = []; for (let t = Math.max(0, maxT - 2); t <= maxT; t++) { wtypes.forEach((w) => equips.push(EQUIP[`w_${w}_${t}`])); equips.push(EQUIP[`a_${t}`], EQUIP[`c_${t}`]); }
  const matVal = Object.entries(g.mats).reduce((s, [n, c]) => s + (MAT_VALUE[n] ?? 5) * c, 0); const sellVal = Math.round(matVal * priceMod(g, g.loc, false) * 0.6);
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Section title="Suministros" iconNode={<Icon name="potion" size={20} />} bg={IMG.market} bgFade={0.87} right={<span className="chip">Precios ×{mod.toFixed(2)}</span>}>
        <div className="grid grid-cols-2 gap-2">{Object.values(ITEMS).filter((i) => i.price <= 600 * Math.pow(2.2, r.tier) || i.price < 300).map((it) => { const p = Math.round(it.price * mod * (it.heal || it.mp ? potD : 1)); return (
          <button key={it.id} className="panel-soft p-2 text-left hover:bg-white/10" onClick={() => buy(p, (gg) => (gg.inv[it.id] = (gg.inv[it.id] ?? 0) + 1), it.name)}><div className="flex items-center gap-2"><IconTile name={itemIcon(it.id)} size={34} tone={itemTone(it.id)} /><div className="flex-1"><div className="text-sm font-bold leading-tight">{it.name} <span className="opacity-60">×{g.inv[it.id] ?? 0}</span></div><div className="text-[10px] opacity-70">{it.desc}</div></div></div><div className="text-yellow-200 text-xs font-bold mt-1">{fmtMoney(p)}</div></button>); })}</div>
        <div className="mt-3 flex items-center justify-between panel-soft p-2"><div className="text-xs">Materiales de monstruo: <b>{Object.values(g.mats).reduce((a, b) => a + b, 0)}</b> (≈ {fmtMoney(sellVal)})</div><button className="btn btn-sm btn-gold" disabled={!sellVal} onClick={() => { audio.sfx("coin"); set((gg) => { gg.money += sellVal; gg.mats = {}; }); toast(`Vendes materiales por ${fmtMoney(sellVal)}.`); }}>Vender todo</button></div>
      </Section>
      <Section title="Armería" iconNode={<Icon name="sword" size={20} />} bg={IMG.smithy} bgFade={0.88}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[28rem] scroll-y">{equips.map((e) => { const p = Math.round(e.price * mod * disc); return (
          <button key={e.id} className="panel-soft p-2 text-left hover:bg-white/10" onClick={() => buy(p, (gg) => gg.bag.push(e.id), e.name)}><div className="text-sm font-bold leading-tight flex items-center gap-1.5"><GIcon name={e.slot === "weapon" ? (e.wtype === "staff" ? "staff" : e.wtype === "bow" ? "bow" : e.wtype === "dagger" ? "dagger" : "sword") : e.slot === "armor" ? "armor" : "charm"} size={24} />{e.name}</div><div className="text-[10px] opacity-75">{eqStats(e)}</div><div className="text-yellow-200 text-xs font-bold">{fmtMoney(p)}</div></button>); })}</div>
        <div className="text-[10px] opacity-60 mt-2">Equipa lo comprado en la pestaña «Equipo».</div>
      </Section>
    </div>
  );
}
export const eqStats = (e: Equip) => [e.atk && `ATQ+${e.atk}`, e.mag && `MAG+${e.mag}`, e.def && `DEF+${e.def}`, e.spd && `VEL+${e.spd}`, e.hp && `PS+${e.hp}`].filter(Boolean).join(" ");

export function PartyTab() {
  const { g, set, toast } = useG(); const [sel, setSel] = useState(0); const m = g.party[sel] ?? g.party[0]; const s = memberStats(g, m); const cd = CLASSES[m.cls];
  const heroDef = m.divineWeaponId ? (EARTH_HERO_BY_ID[g.heroId] ?? EARTH_HERO_BY_ID[m.id]) : undefined;
  const dw = heroDef?.divineWeapon;
  const dwBonus = dw ? divineWeaponBonus(dw, m.level) : null;
  const expReq = Math.round(expNeed(m.level) * (m.divineWeaponId ? 1.25 : 1));
  const learnedSkills = dw ? [...new Set([skillsFor(m.cls, m.level)[0], dw.skillId, ...skillsFor(m.cls, m.level).slice(1)])] : skillsFor(m.cls, m.level);

  const slots: [Slot, string][] = [["weapon", "Arma"], ["armor", "Armadura"], ["charm", "Amuleto"]];
  const equip = (slot: Slot, id: string | null) => set((gg) => { const mm = gg.party[sel] ?? gg.party[0]; const old = mm.equip[slot]; if (old) gg.bag.push(old); if (id) { gg.bag.splice(gg.bag.indexOf(id), 1); mm.equip[slot] = id; } else mm.equip[slot] = undefined; });
  const p = g.patterns; const tot = Math.max(1, p.heavy + p.magic + p.ranged + p.light + p.defend + p.item);
  const useItem = (id: string) => { const it = ITEMS[id]; if (it.field === "ration") { set((gg) => { gg.inv[id]--; gg.party.forEach((x) => { if (x.hp <= 0) return; const st = memberStats(gg, x); x.hp = Math.min(st.hp, x.hp + Math.round(st.hp * 0.3)); }); }); audio.sfx("heal"); return; } set((gg) => { const mm = gg.party[sel] ?? gg.party[0]; const st = memberStats(gg, mm); if (it.heal && mm.hp > 0) { mm.hp = Math.min(st.hp, mm.hp + it.heal); gg.inv[id]--; } else if (it.mp) { mm.mp = Math.min(st.mp, mm.mp + it.mp); gg.inv[id]--; } else if (it.revive && mm.hp <= 0) { mm.hp = Math.round(st.hp / 2); gg.inv[id]--; } }); audio.sfx("heal"); };
  return (
    <div className="grid gap-3 lg:grid-cols-[340px_1fr]">
      <div className="space-y-3">
        <div className="panel p-3">
          <div className="text-[11px] text-amber-200/85 font-bold mb-1.5 flex items-center justify-between">
            <span>Escuadrón completo ({g.party.length} en combate)</span>
            {heroDef && <span className="opacity-75">{heroDef.sponsorRealm}</span>}
          </div>
          <div className="flex flex-wrap gap-1 mb-2">
            {g.party.map((x, i) => (
              <button key={x.id} className={`tab !py-1 !px-2.5 text-xs ${i === sel ? "on" : ""}`} onClick={() => setSel(i)}>
                {x.divineWeaponId ? "★ " : ""}{x.name.split(" ")[0]}
              </button>
            ))}
          </div>
          <div className="flex justify-center -mb-2" style={{ background: `radial-gradient(ellipse at center, ${m.look.aura ?? "#f3c969"}40, transparent 65%)` }}><Chibi look={m.look} size={205} className="sprite-idle" /></div>
          <div className="text-center">
            <div className="font-title text-xl gold-text">{m.name}</div>
            {m.roleTitle && <div className="text-[11px] text-amber-200/90 font-bold">{m.roleTitle}</div>}
            <div className="text-xs opacity-80"><GIcon name={cd.icon} size={16} className="inline -mt-0.5 mr-1" />{cd.name} · Nv {m.level}</div>
          </div>
          <div className="mt-2 text-xs space-y-1"><div className="flex justify-between"><span>PS {m.hp}/{s.hp}</span><span className="text-blue-300">PM {m.mp}/{s.mp}</span></div><Bar v={m.hp} max={s.hp} /><Bar v={m.mp} max={s.mp} color="#60a5fa" h={6} /><div>EXP {m.divineWeaponId ? "(Arma Divina) " : ""}{m.exp}/{expReq}</div><Bar v={m.exp} max={expReq} color="#f3c969" h={5} /></div>
          <div className="grid grid-cols-5 gap-1 mt-2 text-center text-[11px]">{([["ATQ", s.atk], ["DEF", s.def], ["MAG", s.mag], ["VEL", s.spd], ["Nv", m.level]] as const).map(([k, v]) => <div key={k} className="panel-soft py-1"><div className="opacity-60">{k}</div><div className="font-black">{v}</div></div>)}</div>
        </div>
        <div className="panel p-3"><div className="font-title text-sm gold-text mb-1"><GIcon name="brain" size={18} className="" /> El mundo te estudia</div><div className="text-[11px] opacity-70 mb-2">Los enemigos inteligentes aprenden de tu estilo y lo contrarrestan.</div>{([["Ataques pesados", p.heavy, "#f87171"], ["Magia", p.magic, "#a78bfa"], ["A distancia", p.ranged, "#4ade80"], ["Ligeros", p.light, "#fbbf24"], ["Defensa", p.defend, "#60a5fa"], ["Objetos", p.item, "#f472b6"]] as const).map(([n, v, c]) => <div key={n} className="flex items-center gap-2 text-[11px] mb-1"><span className="w-24">{n}</span><div className="flex-1"><Bar v={v} max={tot} color={c} h={6} /></div><span className="w-8 text-right">{Math.round((v / tot) * 100)}%</span></div>)}</div>
      </div>
      <div className="space-y-3">
        {dw && dwBonus && (
          <Section title="Arma Bendita / Divina" icon={dw.icon} right={<span className="chip !bg-yellow-400/20 !border-yellow-300/60 text-yellow-200">Despertar {dwBonus.stage}/12</span>}>
            <div className="flex items-start gap-3">
              <IconTile name={dw.icon} size={46} tone="gold" />
              <div className="flex-1">
                <div className="font-title text-lg gold-text font-extrabold">{dw.name} <span className="text-xs text-amber-200/80 font-normal">· {dw.typeLabel}</span></div>
                <p className="text-xs opacity-85 mt-0.5">{dw.desc}</p>
                <div className="flex flex-wrap gap-1.5 mt-2 text-xs">
                  {dwBonus.atk > 0 && <span className="chip">ATQ +{dwBonus.atk}</span>}
                  {dwBonus.mag > 0 && <span className="chip">MAG +{dwBonus.mag}</span>}
                  {dwBonus.def > 0 && <span className="chip">DEF +{dwBonus.def}</span>}
                  {dwBonus.spd > 0 && <span className="chip">VEL +{dwBonus.spd}</span>}
                  {dwBonus.hp > 0 && <span className="chip">PS +{dwBonus.hp}</span>}
                </div>
              </div>
            </div>
          </Section>
        )}
        <Section title="Equipo" icon="armor">
          <div className="grid gap-2 sm:grid-cols-3">{slots.map(([sl, label]) => {
            if (sl === "weapon" && dw) {
              return (
                <div key={sl} className="panel-soft p-2.5 border border-yellow-300/40">
                  <div className="text-[11px] text-amber-200/85">Arma Divina ligada al alma</div>
                  <div className="text-sm font-bold text-amber-100 mt-0.5">{dw.name}</div>
                  <div className="text-[10px] opacity-75 mt-1">No se reemplaza: evoluciona automáticamente al subir de nivel.</div>
                </div>
              );
            }
            const cur = m.equip[sl] ? EQUIP[m.equip[sl]!] : null; const opts = g.bag.map((id) => EQUIP[id]).filter((e) => e && e.slot === sl && (sl !== "weapon" || e.wtype === cd.weapon)); return (
            <div key={sl} className="panel-soft p-2"><div className="text-[11px] opacity-60">{label}</div><div className="text-sm font-bold">{cur ? cur.name : "— vacío —"}</div>{cur && <div className="text-[10px] opacity-70">{eqStats(cur)}</div>}{cur && <button className="btn btn-sm mt-1" onClick={() => equip(sl, null)}>Quitar</button>}
              <div className="mt-2 space-y-1 max-h-28 scroll-y">{opts.map((e, i) => <button key={e.id + i} className="btn btn-sm w-full justify-between" onClick={() => equip(sl, e.id)}><span className="truncate">{e.name}</span><span className="text-[10px] opacity-80">{eqStats(e)}</span></button>)}</div></div>); })}</div>
        </Section>
        <div className="grid gap-3 md:grid-cols-2">
          <Section title="Habilidades" icon="star"><div className="space-y-1 max-h-72 scroll-y">{learnedSkills.map((id) => { const sk = SKILLS[id]; if (!sk) return null; const isDivine = dw?.skillId === id; return <div key={id} className={`panel-soft p-2 flex items-center gap-2 text-xs ${isDivine ? "border border-yellow-300/45" : ""}`}><IconTile name={skillIcon(sk)} size={32} tone={fxTone(sk.fx)} /><div className="flex-1"><div className="font-bold">{sk.name} {isDivine && <span className="text-[10px] text-amber-300">✦ Arma Divina</span>}</div><div className="opacity-70">{sk.desc}</div></div><span className="chip">{sk.mp} PM</span></div>; })}{cd.kit.filter(([l]) => l > m.level).map(([l, id]) => <div key={id} className="panel-soft p-2 text-xs opacity-50"><Icon name="lock" size={13} className="" /> {SKILLS[id].name} — Nivel {l}</div>)}</div></Section>
          <Section title="Mochila" icon="bag"><div className="space-y-1 max-h-72 scroll-y">{Object.entries(g.inv).filter(([, n]) => n > 0).map(([id, n]) => <div key={id} className="panel-soft p-2 flex items-center gap-2 text-xs"><IconTile name={itemIcon(id)} size={32} tone={itemTone(id)} /><div className="flex-1"><div className="font-bold">{ITEMS[id].name} ×{n}</div><div className="opacity-70">{ITEMS[id].desc}</div></div>{(ITEMS[id].heal || ITEMS[id].mp || ITEMS[id].revive) && <button className="btn btn-sm" onClick={() => useItem(id)}>Usar en {m.name.split(" ")[0]}</button>}{ITEMS[id].field === "ration" && <button className="btn btn-sm" onClick={() => useItem(id)}>Usar (escuadrón)</button>}</div>)}
            {Object.entries(g.mats).map(([n, c]) => <div key={n} className="panel-soft p-2 text-xs flex justify-between"><span><GIcon name="gem" size={16} className="inline -mt-0.5 mr-1" />{n}</span><span>×{c}</span></div>)}
            {g.bag.length > 0 && <div className="text-[11px] opacity-70 pt-1">Equipo sin usar: {g.bag.length} (equípalo a tus compañeros).</div>}
            <button className="btn btn-sm" onClick={() => { const bad = g.bag.length; if (!bad) return toast("No hay equipo que vender."); const v = Math.round(g.bag.reduce((a, id) => a + EQUIP[id].price * 0.35, 0)); set((gg) => { gg.money += v; gg.bag = []; }); toast(`Vendes el equipo sobrante por ${fmtMoney(v)}.`); audio.sfx("coin"); }}>Vender equipo sobrante</button></div></Section>
        </div>
      </div>
    </div>
  );
}
export { Modal, makeEnemies };
