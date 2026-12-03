import { CLASSES, EQUIP, MONSTERS, expNeed, rankNeedLevel, rankNeedRep, RANKS, rewardBase, statsFor, weaponIdFor, type ClassId, type Look, type Member, type Stats } from "./core";
import { GUILDS, GUILD_BY_ID, HEROES, HERO_BY_ID, REGIONS, REGION_BY_ID, distance, travelDays, type Goal } from "./data";
import { divineWeaponBonus, EARTH_HERO_BY_ID } from "./heroes13";

export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const ri = (a: number, b: number) => Math.floor(rnd(a, b + 1));
export const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export interface Ev { day: number; text: string; kind: "war" | "econ" | "dungeon" | "hero" | "guild" | "discovery" | "politic" | "player"; region?: string; big?: boolean }
export interface RState { knowledge: number; visited: boolean }
export interface KState { ruler: string; treasury: number; income: number; expenses: number; trade: number; tax: number; army: number; infra: number; stability: number; prosperity: number; atWar: string | null; warDays: number; relations: Record<string, number> }
export interface DState { threat: number; discovered: boolean; cleared: number; maxFloor: number; lastBoss: number }
export interface GState { treasury: number; members: number; stability: number; branches: string[]; tension: number }
export interface PlanStep { type: "travel" | "train" | "dungeon" | "trade" | "rest" | "explore" | "invest" | "protect"; region: string; label: string }
export interface HState { id: string; level: number; exp: number; hp: number; gold: number; debt: number; business: number; loc: string; status: "activo" | "viajando" | "herido" | "muerto"; plan: PlanStep[]; mem: string[]; rel: number; rankRep: number; rank: number; busy: number; kills: number; goalText: string; goal: Goal; lastAct: string }
export interface Rumor { id: string; region: string; text: string; source: string; truth: boolean; day: number; dungeon?: string; verified?: boolean }
export interface Hook { region: string; text: string; day: number }
export interface World { regions: Record<string, RState>; kingdoms: Record<string, KState>; dungeons: Record<string, DState>; guilds: Record<string, GState>; heroes: HState[]; rumors: Rumor[]; market: Record<string, number>; hooks: Hook[] }
export interface Quest { id: string; guild: string; title: string; desc: string; kind: string; region: string; tier: number; battles: number; copper: number; rep: number; exp: number; expires: number; effect?: "knowledge" | "rumor" | "steal" }
export interface Patterns { heavy: number; magic: number; ranged: number; light: number; defend: number; item: number; total: number }
export interface Game {
  v: 2; heroId: string; name: string; day: number; money: number; rankIdx: number; rep: number; party: Member[]; inv: Record<string, number>; mats: Record<string, number>; bag: string[];
  loc: string; patterns: Patterns; fame: Record<string, number>; joined: Record<string, number>; active: Quest[]; boards: Record<string, { day: number; quests: Quest[] }>;
  world: World; log: Ev[]; unread: number; stats: { kills: number; dungeons: number; quests: number; duels: number; days: number; chests?: number; crawls?: number; steps?: number; crits?: number };
  bestiary?: Record<string, number>; claimed?: string[]; crawl?: import("./crawl").Crawl | null;
}

export const dunId = (rid: string, i: number) => `${rid}_${i}`;
export const dunDef = (id: string) => { const [rid, i] = [id.slice(0, id.lastIndexOf("_")), +id.slice(id.lastIndexOf("_") + 1)]; return { region: REGION_BY_ID[rid], def: REGION_BY_ID[rid].dungeons[i], rid, i }; };

const RULERS = ["Aldric", "Brenna", "Cassian", "Dorian", "Elowen", "Fenric", "Galen", "Hestia", "Ivar", "Jocasta", "Korin", "Liora", "Maximilian", "Nyx", "Osric", "Perrin"];
const ORD = ["I", "II", "III", "IV", "V"];
const newRuler = (kind: string) => `${kind === "imperio" ? "Emperador" : kind === "orden" ? "Alto Consejero" : kind === "sin gobierno" ? "Caudillo" : kind === "ciudades libres" ? "Consejero" : "Rey"} ${pick(RULERS)} ${pick(ORD)}`;

// ============ NUEVA PARTIDA ============
export function mkMember(id: string, name: string, cls: ClassId, level: number, look: Look, isPlayer = false, roleTitle?: string, divineWeaponId?: string): Member {
  const wt = CLASSES[cls].weapon; const s = statsFor(cls, level);
  return {
    id, name, cls, level, exp: 0, hp: s.hp, mp: s.mp, look, isPlayer, roleTitle, divineWeaponId,
    equip: divineWeaponId ? { armor: "a_0", charm: "c_0" } : { weapon: weaponIdFor(wt, 0), armor: "a_0" },
  };
}
export function newGame(heroId: string): Game {
  const chosen = EARTH_HERO_BY_ID[heroId] ?? EARTH_HERO_BY_ID.ren;
  const regions: Record<string, RState> = {}; const kingdoms: Record<string, KState> = {}; const dungeons: Record<string, DState> = {}; const market: Record<string, number> = {};
  for (const r of REGIONS) {
    regions[r.id] = { knowledge: r.id === chosen.homeRegion ? Math.max(r.k0, 3) : r.k0, visited: r.id === "valtheris" };
    market[r.id] = rnd(0.9, 1.2);
    const rel: Record<string, number> = {}; REGIONS.forEach((o) => { if (o.id !== r.id && distance(o.id, r.id) < 40) rel[o.id] = ri(-10, 40); });
    kingdoms[r.id] = { ruler: r.id === "valtheris" ? "Rey Aldric IV" : newRuler(r.kind), treasury: Math.round(rnd(0.8, 1.3) * (400 + r.tier * 300)), income: 0, expenses: 0, trade: 0, tax: ri(10, 25), army: ri(30, 70), infra: ri(30, 70), stability: ri(55, 90), prosperity: rnd(0.8, 1.3), atWar: null, warDays: 0, relations: rel };
    r.dungeons.forEach((d, i) => { dungeons[dunId(r.id, i)] = { threat: ri(5, 45), discovered: !d.secret, cleared: 0, maxFloor: 0, lastBoss: -99 }; });
  }
  const guilds: Record<string, GState> = {}; GUILDS.forEach((g) => (guilds[g.id] = { treasury: ri(8000, 40000) * 100, members: ri(40, 400), stability: ri(55, 90), branches: [...g.branches], tension: ri(5, 30) }));

  // Los otros 12 amigos parten desde la Convocatoria Central hacia sus reinos patrocinadores con sus propios escuadrones
  const heroes: HState[] = HEROES.filter((h) => h.id !== chosen.id).map((h) => ({
    id: h.id,
    level: ri(1, 2),
    exp: 0,
    hp: 100,
    gold: Math.round(rewardBase(0) * ri(8, 16)),
    debt: 0,
    business: 0,
    loc: h.start,
    status: "activo",
    plan: [],
    mem: [`Día 1: convocado junto a ti en Aurelia; recibió «${h.divineWeapon.name}» y partió con ${h.companions.length} compañeros de ${h.sponsorRealm}.`],
    rel: 55,
    rankRep: 0,
    rank: 0,
    busy: 0,
    kills: 0,
    goalText: h.goalText,
    goal: h.goal,
    lastAct: `Junto a su escuadrón (${h.companions.length} compañeros)`,
  }));

  const joinedGuilds: Record<string, number> = { aventureros: 0 };
  joinedGuilds[chosen.sponsorGuild] = 0;

  const party: Member[] = [
    mkMember(chosen.id, chosen.name, chosen.cls, 1, chosen.look, true, chosen.title, chosen.divineWeapon.id),
    ...chosen.companions.map((c) => mkMember(c.id, c.name, c.cls, 1, c.look, false, c.roleTitle)),
  ];

  const g: Game = {
    v: 2, heroId: chosen.id, name: chosen.name, day: 1, money: 750, rankIdx: 0, rep: 0, loc: "valtheris",
    inv: { pot_s: 5, eth_s: 2, torch: 2, ration: 2 }, mats: {}, bag: [], fame: { valtheris: 5 }, joined: joinedGuilds, active: [], boards: {},
    patterns: { heavy: 0, magic: 0, ranged: 0, light: 0, defend: 0, item: 0, total: 0 },
    party,
    world: { regions, kingdoms, dungeons, guilds, heroes, rumors: [], market, hooks: [] }, log: [], unread: 0, stats: { kills: 0, dungeons: 0, quests: 0, duels: 0, days: 0 },
  };
  g.party.forEach((m) => { const s = memberStats(g, m); m.hp = s.hp; m.mp = s.mp; });
  pushEv(
    g,
    `En la Gran Convocatoria del Reino Central, ${chosen.sponsorRuler} te asigna ${chosen.companions.length} compañeros juramentados. Portas «${chosen.divineWeapon.name}» mientras tus doce amigos parten por caminos propios para poder fortalecer sus Armas Divinas.`,
    "player",
    "valtheris",
    true
  );
  for (let i = 0; i < 3; i++) dayTick(g);
  g.unread = 0;
  return g;
}

// ============ UTILIDADES ============
export const pushEv = (g: Game, text: string, kind: Ev["kind"], region?: string, big = false) => { if (region && kind !== "player" && kind !== "discovery" && g.world.regions[region].knowledge < 2) return; g.log.unshift({ day: g.day, text, kind, region, big }); if (g.log.length > 160) g.log.length = 160; g.unread++; };
export const hasGuild = (g: Game, id: string) => g.joined[id] !== undefined;
export const rankTier = (g: Game) => g.rankIdx;

export function memberStats(g: Game, m: Member): Stats {
  const b = statsFor(m.cls, m.level); const s = { ...b };
  if (m.divineWeaponId) {
    const hd = EARTH_HERO_BY_ID[g.heroId] ?? EARTH_HERO_BY_ID[m.id];
    if (hd) {
      const dw = divineWeaponBonus(hd.divineWeapon, m.level);
      s.atk += dw.atk; s.mag += dw.mag; s.def += dw.def; s.spd += dw.spd; s.hp += dw.hp;
    }
  }
  (["weapon", "armor", "charm"] as const).forEach((sl) => {
    if (sl === "weapon" && m.divineWeaponId) return;
    const e = m.equip[sl] && EQUIP[m.equip[sl]!];
    if (e) { s.atk += e.atk; s.def += e.def; s.mag += e.mag; s.spd += e.spd; s.hp += e.hp; }
  });
  if (hasGuild(g, "magos")) s.mp = Math.round(s.mp * 1.15);
  if (hasGuild(g, "mercenarios")) s.atk = Math.round(s.atk * 1.08);
  if (hasGuild(g, "artesanos")) { s.def = Math.round(s.def * 1.1); s.hp = Math.round(s.hp * 1.1); }
  return s;
}
export function priceMod(g: Game, rid: string, buying = true): number {
  const k = g.world.kingdoms[rid]; let m = 1;
  if (k.atWar) m += 0.25;
  m += (55 - k.stability) / 220; m *= g.world.market[rid] ?? 1; m -= (g.fame[rid] ?? 0) * 0.0008;
  if (buying) { if (hasGuild(g, "comerciantes")) m *= 0.9; if (hasGuild(g, "ladrones")) m *= 0.95; } else if (hasGuild(g, "comerciantes")) m *= 1.1;
  return clamp(m, 0.6, 2.2);
}
export function lootMult(g: Game) { return hasGuild(g, "cazadores") ? 1.15 : 1; }
export function addExp(g: Game, amount: number): string[] {
  const msgs: string[] = [];
  // El Arma Divina consume gran esencia para evolucionar pero recompensa a todo el escuadrón asignado
  g.party.forEach((m) => {
    const needFn = (lv: number) => Math.round(expNeed(lv) * (m.divineWeaponId ? 1.25 : 1));
    m.exp += amount;
    while (m.exp >= needFn(m.level) && m.level < 99) {
      const prevStage = m.divineWeaponId ? Math.min(12, 1 + Math.floor(m.level / 4)) : 0;
      m.exp -= needFn(m.level); m.level++; const s = memberStats(g, m);
      m.hp = Math.min(s.hp, m.hp + Math.round(s.hp * 0.35));
      msgs.push(`${m.name} sube al nivel ${m.level}`);
      if (m.divineWeaponId) {
        const nextStage = Math.min(12, 1 + Math.floor(m.level / 4));
        if (nextStage > prevStage) {
          const hd = EARTH_HERO_BY_ID[g.heroId];
          if (hd) msgs.push(`✦ ¡${hd.divineWeapon.name} evoluciona a Despertar ${nextStage}!`);
        }
      }
    }
  });
  return msgs;
}
export function healAll(g: Game) { g.party.forEach((m) => { const s = memberStats(g, m); m.hp = s.hp; m.mp = s.mp; }); }
export const playerLevel = (g: Game) => g.party[0].level;
export const canRankUp = (g: Game) => g.rankIdx < 11 && g.rep >= rankNeedRep(g.rankIdx) && playerLevel(g) >= rankNeedLevel(g.rankIdx);

// ============ RUMORES ============
function dirOf(rid: string) { const r = REGION_BY_ID[rid]; const v = r.y < 33 ? "norte" : r.y > 66 ? "sur" : "centro"; const h = r.x < 33 ? "oeste" : r.x > 66 ? "este" : ""; return [v === "centro" && h ? "" : v, h].filter(Boolean).join("-") || "centro"; }
const SOURCES = ["un explorador", "un comerciante", "un aventurero", "un documento antiguo", "un testimonio de taberna", "un marinero ebrio", "un monje errante"];
function makeRumor(g: Game, rid: string, dungeonId?: string): Rumor {
  const r = REGION_BY_ID[rid]; const truth = Math.random() < 0.65; const src = pick(SOURCES); const k = g.world.regions[rid].knowledge;
  let text: string;
  if (dungeonId) { const dd = dunDef(dungeonId); text = `${cap(src)} asegura que bajo ${r.name} se esconde una entrada a «${dd.def.name}».`; }
  else if (k === 0) text = pick([`${cap(src)} jura haber visto tierras extrañas en el ${dirOf(rid)} del continente: «${hint(r.kind, r.biome)}».`, `Corren leyendas de ${hint(r.kind, r.biome)} en el ${dirOf(rid)}. Nadie ha vuelto para confirmarlo.`]);
  else text = pick([`${cap(src)} dice que los monstruos de ${r.name} están creciendo en número.`, `${cap(src)} afirma que hay un tesoro oculto en ${r.name}.`, `Se rumorea que ${g.world.kingdoms[rid].ruler} planea subir los impuestos en ${r.name}.`]);
  return { id: Math.random().toString(36).slice(2, 8), region: rid, text, source: src, truth, day: g.day, dungeon: dungeonId };
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
function hint(kind: string, biome: string) { return kind === "oculto" ? pick(["una isla que no aparece en los mapas", "bosques donde nadie regresa", "una civilización tras las montañas", "una ciudad enterrada", "ruinas solo mencionadas en leyendas"]) : biome === "abyss" ? "un cielo de eclipse y tierras corruptas" : "una región sin cartografiar"; }
export function spawnRumor(g: Game, force?: string): Rumor | null {
  const hidden = REGIONS.filter((r) => g.world.regions[r.id].knowledge === 0);
  const secretD = Object.entries(g.world.dungeons).filter(([, d]) => !d.discovered && g.world.regions[dunDef(Object.keys(g.world.dungeons).find((k) => g.world.dungeons[k] === d)!).rid].knowledge >= 1).map(([id]) => id);
  let rm: Rumor;
  if (force) rm = makeRumor(g, force);
  else if (hidden.length && Math.random() < 0.5) rm = makeRumor(g, pick(hidden).id);
  else if (secretD.length && Math.random() < 0.5) { const id = pick(secretD); rm = makeRumor(g, dunDef(id).rid, id); }
  else rm = makeRumor(g, pick(REGIONS.filter((r) => g.world.regions[r.id].knowledge >= 1)).id);
  if (rm.truth && g.world.regions[rm.region].knowledge === 0) g.world.regions[rm.region].knowledge = 1;
  g.world.rumors.unshift(rm); if (g.world.rumors.length > 24) g.world.rumors.length = 24; return rm;
}
export function verifyRumor(g: Game, id: string): string {
  const rm = g.world.rumors.find((r) => r.id === id)!; rm.verified = true; const rs = g.world.regions[rm.region];
  if (!rm.truth) return "La investigación demuestra que el rumor era FALSO.";
  if (rm.dungeon) { g.world.dungeons[rm.dungeon].discovered = true; return `¡Confirmado! Descubres la mazmorra «${dunDef(rm.dungeon).def.name}».`; }
  if (rs.knowledge < 2) { rs.knowledge = 2; return `¡Confirmado! ${REGION_BY_ID[rm.region].name} ahora figura como territorio explorado.`; }
  return "El rumor era cierto: algo se mueve en esa región.";
}
export const discoverSecrets = (g: Game, rid: string) => REGION_BY_ID[rid].dungeons.forEach((d, i) => { if (d.secret && d.kind !== "sel" && g.world.regions[rid].knowledge >= 4) g.world.dungeons[dunId(rid, i)].discovered = true; });

// ============ SIMULACIÓN DEL MUNDO ============
export function advance(g: Game, days: number): number {
  const before = g.unread; for (let i = 0; i < days; i++) dayTick(g); g.stats.days += days; return g.unread - before;
}
const gName = (id: string) => GUILD_BY_ID[id].name;
function dayTick(g: Game) {
  g.day++; const w = g.world;
  // Reinos
  for (const r of REGIONS) {
    const k = w.kingdoms[r.id];
    k.income = Math.round((60 + r.tier * 45) * k.prosperity * (k.tax / 18) * (k.stability / 70));
    k.trade = Math.round(k.income * 0.35 * (w.market[r.id] ?? 1) * (k.infra / 60));
    k.expenses = Math.round((55 + r.tier * 38) * (k.army / 50) * (k.atWar ? 1.6 : 1));
    k.treasury += k.income + k.trade - k.expenses;
    if (k.treasury < 0) { k.stability = clamp(k.stability - 0.4, 0, 100); if (k.tax < 35 && Math.random() < 0.1) { k.tax += 2; } k.army = clamp(k.army - 0.3, 5, 100); }
    else k.stability = clamp(k.stability + (k.atWar ? -0.25 : 0.12) - (k.tax > 25 ? 0.15 : 0), 0, 100);
    if (k.atWar) k.warDays++;
    k.prosperity = clamp(k.prosperity + rnd(-0.01, 0.011) - (k.atWar ? 0.005 : 0), 0.4, 2);
    w.market[r.id] = clamp((w.market[r.id] ?? 1) + rnd(-0.03, 0.03) + (1 - (w.market[r.id] ?? 1)) * 0.05, 0.7, 1.7);
  }
  // Mazmorras evolucionan
  for (const [id, d] of Object.entries(w.dungeons)) {
    d.threat = clamp(d.threat + rnd(0.1, 0.8), 0, 100);
    if (d.threat >= 95) {
      const { region, def } = dunDef(id); const k = w.kingdoms[region.id]; d.threat = 45; k.stability = clamp(k.stability - 8, 0, 100); w.market[region.id] += 0.15;
      pushEv(g, `¡Los monstruos de «${def.name}» desbordan y atacan los alrededores de ${region.name}! El Gremio de Aventureros rompe su neutralidad para proteger a la población.`, "dungeon", region.id, true);
      w.hooks.push({ region: region.id, text: `Contener la oleada de «${def.name}»`, day: g.day });
    } else if (d.threat > 75 && Math.random() < 0.03) { const { region, def } = dunDef(id); if (d.discovered) pushEv(g, `Los monstruos de «${def.name}» se expanden hacia los caminos de ${region.name}.`, "dungeon", region.id); }
  }
  // Eventos aleatorios
  if (Math.random() < 0.55) randomEvent(g);
  if (Math.random() < 0.3) spawnRumor(g);
  // Héroes
  for (const h of w.heroes) heroTick(g, h);
  // Gremios
  for (const gl of GUILDS) { const s = w.guilds[gl.id]; s.treasury += ri(-300, 900) * 100 / 100 * 10; s.tension = clamp(s.tension + rnd(-0.4, 0.5), 0, 100); s.members += Math.random() < 0.1 ? ri(-2, 4) : 0; if (s.members < 8) s.members = 8; }
  w.hooks = w.hooks.filter((h) => g.day - h.day < 25);
}

function randomEvent(g: Game) {
  const w = g.world; const roll = Math.random(); const rg = pick(REGIONS); const k = w.kingdoms[rg.id];
  const known = (id: string) => w.regions[id].knowledge >= 1;
  if (roll < 0.12) { // guerra
    const near = REGIONS.filter((o) => o.id !== rg.id && distance(o.id, rg.id) < 38 && !w.kingdoms[o.id].atWar && !k.atWar && o.kind !== "oculto" && rg.kind !== "oculto" && o.kind !== "sin gobierno" && rg.kind !== "sin gobierno");
    if (near.length && (k.relations[near[0].id] ?? 0) < 25) { const o = pick(near); k.atWar = o.id; w.kingdoms[o.id].atWar = rg.id; k.warDays = 0; w.kingdoms[o.id].warDays = 0; k.stability -= 6; w.kingdoms[o.id].stability -= 6; k.relations[o.id] = -60; w.kingdoms[o.id].relations[rg.id] = -60;
      pushEv(g, `${rg.realm} declara la guerra a ${o.realm}. El Gremio de Aventureros mantiene su neutralidad y sigue aceptando contratos civiles.`, "war", rg.id, true); }
  } else if (roll < 0.2) { // paz
    const wars = REGIONS.filter((r) => w.kingdoms[r.id].atWar && w.kingdoms[r.id].warDays > 12);
    if (wars.length) { const a = pick(wars); const kb = w.kingdoms[w.kingdoms[a.id].atWar!]; const ka = w.kingdoms[a.id]; const b = w.kingdoms[a.id].atWar!; const tr = Math.min(300, Math.max(0, kb.treasury * 0.1)); ka.treasury += tr; kb.treasury -= tr; ka.atWar = null; kb.atWar = null; ka.relations[b] = 10; kb.relations[a.id] = 10; ka.stability += 4; kb.stability += 4;
      pushEv(g, `${a.realm} y ${REGION_BY_ID[b].realm} firman la paz tras ${ka.warDays} días de guerra.`, "war", a.id, true); }
  } else if (roll < 0.28) { // caravana
    if (rg.kind !== "oculto") { w.market[rg.id] += 0.2; k.stability -= 2; w.hooks.push({ region: rg.id, text: "Investigar la desaparición de una caravana comercial", day: g.day }); pushEv(g, `Una caravana comercial desaparece en las rutas de ${rg.name}. Los precios suben.`, "econ", rg.id); }
  } else if (roll < 0.34) { // sucursal
    const gl = pick(GUILDS); const free = REGIONS.filter((r) => !w.guilds[gl.id].branches.includes(r.id) && known(r.id) && r.kind !== "oculto");
    if (free.length) { const r = pick(free); w.guilds[gl.id].branches.push(r.id); w.guilds[gl.id].treasury -= 80000; pushEv(g, `El ${gName(gl.id)} abre una nueva sucursal en ${r.name}.`, "guild", r.id); }
  } else if (roll < 0.4) { // mazmorra descubierta
    const cand = Object.entries(w.dungeons).filter(([, d]) => !d.discovered); if (cand.length) { const [id, d] = pick(cand); const dd = dunDef(id); if (dd.def.kind !== "sel" || Math.random() < 0.3) { d.discovered = true; if (w.regions[dd.rid].knowledge === 0) w.regions[dd.rid].knowledge = 1; pushEv(g, `Un aventurero descubre una mazmorra desconocida: «${dd.def.name}» en ${dd.region.name}.`, "discovery", dd.rid, true); } }
  } else if (roll < 0.46) { // impuestos
    if (rg.kind !== "oculto" && rg.kind !== "sin gobierno") { const up = Math.random() < 0.65; k.tax = clamp(k.tax + (up ? ri(3, 6) : -ri(2, 4)), 5, 45); k.stability = clamp(k.stability + (up ? -6 : 5), 0, 100); pushEv(g, up ? `${k.ruler} de ${rg.realm} aumenta los impuestos al ${k.tax}%. Crece el descontento.` : `${k.ruler} de ${rg.realm} reduce los impuestos al ${k.tax}%.`, "politic", rg.id); }
  } else if (roll < 0.52) { // ladrones
    const r = pick(REGIONS.filter((x) => x.kind !== "oculto" && x.kind !== "sin gobierno")); const kk = w.kingdoms[r.id]; kk.stability -= 3; kk.relations["_thieves"] = -20;
    pushEv(g, `El Gremio de Ladrones roba un artefacto de la cámara real de ${r.realm}.`, "guild", r.id, true); w.hooks.push({ region: r.id, text: "Recuperar el artefacto robado", day: g.day });
  } else if (roll < 0.58) { // héroe misión peligrosa
    const h = pick(w.heroes.filter((x) => x.status !== "muerto")); if (h) { const d = Object.entries(w.dungeons).filter(([, dd]) => dd.discovered); if (d.length) { const [id] = pick(d); const dd = dunDef(id); h.plan.unshift({ type: "dungeon", region: dd.rid, label: `Misión peligrosa: ${dd.def.name}` }); h.plan.unshift({ type: "travel", region: dd.rid, label: `Viajar a ${dd.region.name}` }); pushEv(g, `${HERO_BY_ID[h.id].name} (${RANKS[h.rank].id}) acepta una misión peligrosa en «${dd.def.name}».`, "hero", dd.rid, true); } }
  } else if (roll < 0.64) { // mapa
    const cand = REGIONS.filter((r) => w.regions[r.id].knowledge === 1); if (cand.length) { const r = pick(cand); w.regions[r.id].knowledge = 2; pushEv(g, `Los Exploradores cartografían parcialmente ${r.name}.`, "discovery", r.id); }
  } else if (roll < 0.69) { // división de gremio
    const gl = pick(GUILDS); const s = w.guilds[gl.id]; if (s.tension > 40) { s.members = Math.round(s.members * 0.85); s.treasury = Math.round(s.treasury * 0.8); s.tension = 15; pushEv(g, `Conflicto interno: ${gName(gl.id)} se divide. ${gl.tension}`, "guild", gl.hq, true); }
  } else if (roll < 0.74) { // gobernante
    if (rg.kind !== "oculto") { const old = k.ruler; k.ruler = newRuler(rg.kind); k.stability = clamp(k.stability - 12, 0, 100); pushEv(g, `${old} cae en ${rg.realm}. ${k.ruler} toma el poder.`, "politic", rg.id, true); }
  } else if (roll < 0.8) { // economía
    if (rg.kind !== "oculto") { if (Math.random() < 0.5) { k.prosperity = clamp(k.prosperity + 0.2, 0.4, 2); k.treasury += 200; pushEv(g, `Cosecha excelente en ${rg.name}. La economía florece.`, "econ", rg.id); } else { k.treasury = Math.round(k.treasury * 0.6); k.stability -= 4; pushEv(g, `Crisis económica en ${rg.realm}: el tesoro se desploma.`, "econ", rg.id); } }
  } else if (roll < 0.85) { // invasión directa
    const d = Object.entries(w.dungeons).filter(([, dd]) => dd.threat > 72); if (d.length) { const [id, dd] = pick(d); const x = dunDef(id); dd.threat -= 20; w.kingdoms[x.rid].stability -= 5; pushEv(g, `Una ciudad de ${x.region.name} sufre una invasión de monstruos desde «${x.def.name}».`, "dungeon", x.rid, true); }
  } else if (roll < 0.9) { // pacto
    const a = rg; const near = REGIONS.filter((o) => o.id !== a.id && distance(o.id, a.id) < 35); if (near.length) { const o = pick(near); k.relations[o.id] = clamp((k.relations[o.id] ?? 0) + 15, -100, 100); pushEv(g, `${a.realm} y ${o.realm} refuerzan su alianza comercial.`, "politic", a.id); }
  } else if (roll < 0.94) { // tierra desconocida
    const cand = REGIONS.filter((r) => w.regions[r.id].knowledge === 0); if (cand.length) { const r = pick(cand); spawnRumor(g, r.id); pushEv(g, `Exploradores regresan con noticias inquietantes de tierras sin cartografiar.`, "discovery"); }
  }
}

// ============ HÉROES: INTELIGENCIA DE DESTINO ============
const tierLevel = (t: number) => 4 + t * 5;
function bestRegionFor(_g: Game, h: HState) {
  const target = (h.level - 4) / 5; return REGIONS.filter((r) => r.kind !== "oculto" || h.rank >= 4).sort((a, b) => Math.abs(a.tier - target) + distance(a.id, h.loc) / 50 - (Math.abs(b.tier - target) + distance(b.id, h.loc) / 50))[0];
}
function makePlan(g: Game, h: HState) {
  const def = HERO_BY_ID[h.id]; const r = bestRegionFor(g, h); const p: PlanStep[] = [];
  const go = (rid: string) => { if (h.loc !== rid) p.push({ type: "travel", region: rid, label: `Viajar a ${REGION_BY_ID[rid].name}` }); };
  switch (h.goal) {
    case "wealth": { const rich = REGIONS.filter((x) => x.kind !== "oculto").sort((a, b) => g.world.market[b.id] - g.world.market[a.id])[0]; go(rich.id); p.push({ type: "trade", region: rich.id, label: "Comerciar" }, { type: "trade", region: rich.id, label: "Comerciar" }, { type: "invest", region: rich.id, label: "Invertir en un negocio" }); break; }
    case "explore": case "knowledge": { const hid = REGIONS.filter((x) => g.world.regions[x.id].knowledge <= 1 && x.tier <= h.rank + 2); const t = hid.length && Math.random() < 0.5 ? pick(hid) : r; go(t.id); p.push({ type: "explore", region: t.id, label: `Investigar ${t.name}` }, { type: "train", region: t.id, label: "Estudiar" }); break; }
    case "protect": { const home = REGION_BY_ID[def.start]; go(home.id); p.push({ type: "protect", region: home.id, label: `Proteger ${home.name}` }, { type: "train", region: home.id, label: "Entrenar" }, { type: "dungeon", region: home.id, label: "Limpiar mazmorras cercanas" }); break; }
    case "hunt": { go(r.id); p.push({ type: "dungeon", region: r.id, label: "Cazar monstruos" }, { type: "dungeon", region: r.id, label: "Cazar monstruos" }, { type: "rest", region: r.id, label: "Descansar" }); break; }
    default: go(r.id); p.push({ type: "train", region: r.id, label: "Entrenar" }, { type: "dungeon", region: r.id, label: "Explorar mazmorra" }, { type: "dungeon", region: r.id, label: "Explorar mazmorra" }, { type: "rest", region: r.id, label: "Descansar" });
  }
  h.plan = p;
}
function heroTick(g: Game, h: HState) {
  if (h.status === "muerto") return;
  const def = HERO_BY_ID[h.id]; const pr = def.personality;
  h.gold -= Math.round(4 * (1 + h.rank) * 0.3); // gastos de vida
  if (h.business > 0) h.gold += Math.round(h.business * 6 * (1 + h.rank));
  if (h.gold < 0) { h.debt += -h.gold; h.gold = 0; }
  else if (h.debt > 0 && h.gold > h.debt) { h.gold -= h.debt; h.debt = 0; }
  if (h.busy > 0) { h.busy--; if (h.busy === 0 && h.status === "viajando") h.status = "activo"; return; }
  if (h.hp < 100 && h.status !== "herido") h.hp = Math.min(100, h.hp + 3);
  if (h.status === "herido") { h.hp += 12; if (h.hp >= 70) h.status = "activo"; return; }
  if (!h.plan.length) makePlan(g, h);
  const step = h.plan[0]; const reg = REGION_BY_ID[h.loc]; const kin = g.world.kingdoms[h.loc];
  // Evaluación de riesgo y puntuación de decisión
  const risk = clamp((reg.tier * 5 + 4 - h.level) / 12, 0, 1);
  const scoreRest = (1 - h.hp / 100) * 3 + (def.personality.caution > 0.7 && h.hp < 70 ? 1 : 0);
  const scoreStep = pr.ambition * 1.1 + (step.type === "dungeon" ? pr.greed * 0.3 - risk * pr.caution * 2.4 : 0.3);
  if (scoreRest > scoreStep && h.hp < 90) { h.hp = 100; h.busy = 1; h.lastAct = "Descansando"; h.gold -= Math.round(20 * (1 + reg.tier)); return; }
  if (kin.atWar && step.type !== "travel" && Math.random() < 0.1 * pr.caution) { const safe = REGIONS.filter((r) => !g.world.kingdoms[r.id].atWar && r.kind !== "oculto").sort((a, b) => distance(a.id, h.loc) - distance(b.id, h.loc))[0]; h.plan.unshift({ type: "travel", region: safe.id, label: `Huir de la guerra hacia ${safe.name}` }); h.mem.unshift(`Día ${g.day}: huyó de la guerra en ${reg.name}.`); return; }
  if (step.type === "dungeon" && scoreStep < 0.2) { h.plan[0] = { type: "train", region: h.loc, label: "Entrenar (demasiado arriesgado)" }; return; }
  h.plan.shift();
  switch (step.type) {
    case "travel": { const d = travelDays(h.loc, step.region); h.loc = step.region; h.busy = d; h.status = "viajando"; h.lastAct = step.label; if (g.world.regions[step.region].knowledge === 0) { } break; }
    case "train": h.exp += Math.round(h.level * (6 + Math.random() * 6)); h.busy = 2; h.lastAct = "Entrenando"; break;
    case "rest": h.hp = 100; h.busy = 1; h.lastAct = "Descansando"; break;
    case "trade": { const m = g.world.market[h.loc]; const gain = Math.round(rewardBase(h.rank) * (m - 0.9) * 2.5 * ri(2, 6)); h.gold += gain - Math.round(rewardBase(h.rank)); h.busy = 2; h.lastAct = "Comerciando"; if (gain > rewardBase(h.rank) * 3) h.mem.unshift(`Día ${g.day}: gran negocio en ${reg.name}.`); break; }
    case "invest": { const cost = rewardBase(h.rank) * 20; if (h.gold > cost) { h.gold -= cost; h.business++; pushEv(g, `${def.name} invierte en un negocio en ${reg.name}.`, "hero", h.loc); h.mem.unshift(`Día ${g.day}: fundó un negocio (nivel ${h.business}).`); } h.busy = 1; h.lastAct = "Gestionando negocios"; break; }
    case "protect": { Object.entries(g.world.dungeons).forEach(([id, d]) => { if (dunDef(id).rid === h.loc) d.threat = clamp(d.threat - 15, 0, 100); }); kin.stability = clamp(kin.stability + 2, 0, 100); h.busy = 2; h.lastAct = "Protegiendo la región"; h.exp += Math.round(h.level * 4); break; }
    case "explore": { const hid = REGIONS.filter((r) => g.world.regions[r.id].knowledge <= 1); if (hid.length && Math.random() < 0.6) { const t = pick(hid); const rm = makeRumor(g, t.id); rm.truth = true; rm.source = "un aventurero"; rm.text = `${def.name} regresa con noticias: ${rm.text}`; g.world.rumors.unshift(rm); if (g.world.regions[t.id].knowledge === 0) g.world.regions[t.id].knowledge = 1; else g.world.regions[t.id].knowledge = 2; pushEv(g, `${def.name} ofrece información nueva sobre ${g.world.regions[t.id].knowledge >= 2 ? t.name : "tierras desconocidas"}.`, "discovery", t.id); } h.busy = 3; h.lastAct = "Investigando"; h.exp += Math.round(h.level * 5); break; }
    case "dungeon": {
      const ds = Object.entries(g.world.dungeons).filter(([id, d]) => dunDef(id).rid === h.loc && d.discovered); h.busy = 3; h.lastAct = "En mazmorra";
      if (!ds.length) break; const [id, d] = pick(ds); const dd = dunDef(id);
      const diff = h.level - tierLevel(dd.region.tier); const win = clamp(0.62 + diff * 0.045 + def.intel * 0.12, 0.08, 0.98);
      if (Math.random() < win) { h.exp += Math.round(h.level * 12); h.gold += Math.round(rewardBase(dd.region.tier) * ri(2, 6)); h.kills += ri(3, 9); d.threat = clamp(d.threat - 22, 0, 100); h.rankRep += 4 + dd.region.tier * 2; if (Math.random() < 0.18) { d.cleared++; d.lastBoss = g.day; pushEv(g, `${def.name} derrota a ${dd.def.boss} en «${dd.def.name}».`, "hero", dd.rid, h.rank > 5); h.mem.unshift(`Día ${g.day}: derrotó a ${dd.def.boss}.`); } }
      else { h.hp -= ri(30, 60); h.mem.unshift(`Día ${g.day}: se retiró herido de «${dd.def.name}».`); if (h.hp <= 0) { if (dd.region.tier >= 7 && Math.random() < 0.08) { h.status = "muerto"; h.hp = 0; pushEv(g, `${def.name}, «${def.title}», cae protegiendo a su escuadrón en «${dd.def.name}».`, "hero", dd.rid, true); return; } h.status = "herido"; h.hp = 15; pushEv(g, `El escuadrón de ${def.name} logra evacuarlo tras caer herido en «${dd.def.name}».`, "hero", dd.rid); } }
      break;
    }
  }
  while (h.exp >= expNeed(h.level) * 2.2 && h.level < 99) { h.exp -= Math.round(expNeed(h.level) * 2.2); h.level++; }
  if (h.rank < 11 && h.rankRep >= rankNeedRep(h.rank) && h.level >= rankNeedLevel(h.rank)) { h.rank++; h.rankRep = 0; pushEv(g, `${def.name} asciende al rango ${RANKS[h.rank].id} del Gremio de Aventureros.`, "hero", h.loc, h.rank >= 6); h.mem.unshift(`Día ${g.day}: ascendió a ${RANKS[h.rank].id}.`); }
  if (h.mem.length > 12) h.mem.length = 12;
}

// ============ MISIONES ============
const TPL: Record<string, { title: string; desc: string; kind: string; effect?: Quest["effect"] }[]> = {
  aventureros: [
    { title: "Exterminar monstruos cerca de {s}", desc: "Los aldeanos de {s} piden ayuda contra las criaturas que atacan los campos.", kind: "hunt" },
    { title: "Escoltar una caravana desde {s}", desc: "Una caravana necesita protección en el camino salvaje.", kind: "escort" },
    { title: "Rescatar a un viajero perdido", desc: "Un viajero desapareció cerca de {s}. Búscalo antes del anochecer.", kind: "rescue" },
    { title: "Investigar ruinas junto a {s}", desc: "Se han visto luces extrañas en unas ruinas.", kind: "explore" },
  ],
  ladrones: [{ title: "Infiltrarse en la mansión de {s}", desc: "Recupera un objeto «prestado». Habrá guardias.", kind: "heist", effect: "steal" }, { title: "Contrabando en el muelle de {s}", desc: "Descarga mercancía sin que nadie vea.", kind: "heist", effect: "steal" }],
  comerciantes: [{ title: "Proteger el cargamento a {s}", desc: "Un contrato de transporte con paga generosa.", kind: "escort" }],
  magos: [{ title: "Sellar una anomalía mágica en {s}", desc: "Una grieta arcana libera criaturas.", kind: "hunt" }],
  artesanos: [{ title: "Reunir materiales para la forja de {s}", desc: "El maestro necesita materiales de monstruos.", kind: "hunt" }],
  sanadores: [{ title: "Expedición médica a {s}", desc: "Recoge hierbas y protege a los sanadores.", kind: "escort" }, { title: "Rescatar heridos cerca de {s}", desc: "Hay heridos atrapados.", kind: "rescue" }],
  exploradores: [{ title: "Cartografiar los alrededores de {s}", desc: "Actualiza el mapa de la región. Mejora el conocimiento de la región.", kind: "explore", effect: "knowledge" }],
  informantes: [{ title: "Localizar a un testigo en {s}", desc: "Consigue información. Puede revelar rumores nuevos.", kind: "explore", effect: "rumor" }],
  alquimistas: [{ title: "Recolectar reactivos en {s}", desc: "Reactivos raros para pociones.", kind: "hunt" }],
  mercenarios: [{ title: "Defender una aldea en {s}", desc: "Una banda armada amenaza una aldea.", kind: "hunt" }],
  cazadores: [{ title: "Cazar a la bestia mayor de {s}", desc: "Una bestia aterroriza la zona.", kind: "hunt" }],
  navegantes: [{ title: "Escoltar un barco desde {s}", desc: "Piratas rondan la costa.", kind: "escort" }],
};
export function refreshBoard(g: Game, rid: string, force = false) {
  const b = g.boards[rid]; if (b && !force && g.day - b.day < 5 && b.quests.length) { b.quests = b.quests.filter((q) => q.expires > g.day); if (b.quests.length) return; }
  const r = REGION_BY_ID[rid]; const out: Quest[] = [];
  const mine = Object.keys(g.joined).filter((id) => g.world.guilds[id].branches.includes(rid) || GUILD_BY_ID[id].hq === rid);
  const hooks = g.world.hooks.filter((h) => h.region === rid);
  const n = Math.min(6, 3 + mine.length);
  for (let i = 0; i < n; i++) {
    const gid = i === 0 ? "aventureros" : pick(mine.length ? mine : ["aventureros"]);
    const t = pick(TPL[gid] ?? TPL.aventureros); const hook = i === 1 && hooks.length ? hooks[0] : null;
    const tier = Math.min(clamp(Math.round(r.tier + rnd(-0.6, 0.8)), 0, 11), g.rankIdx === 0 ? 0 : g.rankIdx + 1); const battles = ri(1, 2 + (tier > 5 ? 1 : 0)); const set = r.settlements.length ? pick(r.settlements).replace(/ \(.*/, "") : r.name;
    const mult = gid === "ladrones" ? 1.6 : 1; const copper = Math.round(rewardBase(tier) * (1 + battles * 0.7) * rnd(0.9, 1.3) * mult);
    out.push({ id: Math.random().toString(36).slice(2, 8), guild: gid, title: hook ? hook.text : t.title.replace(/\{s\}/g, set), desc: hook ? `Un asunto surgido en ${r.name} requiere atención inmediata.` : t.desc.replace(/\{s\}/g, set), kind: hook ? "hunt" : t.kind, region: rid, tier, battles, copper, rep: Math.round(6 + tier * 4 + battles * 3), exp: Math.round((8 + tierLevel(tier) * 7) * battles * 0.9), expires: g.day + ri(6, 14), effect: hook ? undefined : t.effect });
  }
  g.boards[rid] = { day: g.day, quests: out };
}
export const monstersFor = (biome: string) => MONSTERS.filter((m) => m.biomes.includes(biome as never));
