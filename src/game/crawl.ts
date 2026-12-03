// Mazmorra explorable: laberinto por pisos con niebla de guerra, trampas, cofres, fuentes, altares, élites y jefe.
import { EQUIP, ITEMS, MONSTERS, rewardBase, type Biome } from "./core";
import { REGION_BY_ID } from "./data";
import { addExp, advance, clamp, memberStats, pick, pushEv, ri, rnd, type Game } from "./state";
import { monsterFighter, type Fighter } from "./combat";
import { bossTemplate } from "./monsterContent";
import { CLASSES } from "./core";
import { enemyLevel } from "./actions";

export type CellKind = "wall" | "floor" | "enemy" | "chest" | "trap" | "spring" | "altar" | "stairs" | "boss" | "exit";
export interface Cell { k: CellKind; seen: boolean; done?: boolean; m?: string; elite?: boolean }
export interface Crawl {
  id: string; rid: string; idx: number; name: string; boss: string; biome: Biome; tier: number;
  floor: number; floors: number; w: number; h: number; cells: Cell[]; pos: [number, number]; prev: [number, number];
  steps: number; torch: number; rewarded: boolean; log: string[]; found: { copper: number; chests: number; kills: number };
}
export const CW = 11, CH = 11;
const at = (cr: Pick<Crawl, "w">, x: number, y: number) => y * cr.w + x;
const DIRS: [number, number][] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const logc = (cr: Crawl, t: string) => { cr.log.unshift(t); if (cr.log.length > 24) cr.log.length = 24; };

function shuffle<T>(a: T[]): T[] { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** Genera el laberinto del piso actual (cr.floor) y coloca contenido. */
export function buildFloor(cr: Crawl) {
  const w = CW, h = CH; const cells: Cell[] = Array.from({ length: w * h }, () => ({ k: "wall" as CellKind, seen: false }));
  const idx = (x: number, y: number) => y * w + x;
  // DFS por celdas impares
  const stack: [number, number][] = [[1, 1]]; cells[idx(1, 1)].k = "floor";
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const nb = shuffle(DIRS.map(([dx, dy]) => [x + dx * 2, y + dy * 2, dx, dy] as const)).filter(([nx, ny]) => nx > 0 && ny > 0 && nx < w - 1 && ny < h - 1 && cells[idx(nx, ny)].k === "wall");
    if (!nb.length) { stack.pop(); continue; }
    const [nx, ny, dx, dy] = nb[0]; cells[idx(x + dx, y + dy)].k = "floor"; cells[idx(nx, ny)].k = "floor"; stack.push([nx, ny]);
  }
  // bucles: abre algunos muros interiores
  for (let i = 0; i < 14; i++) {
    const x = ri(2, w - 3), y = ri(2, h - 3); if (cells[idx(x, y)].k !== "wall") continue;
    const horiz = cells[idx(x - 1, y)].k === "floor" && cells[idx(x + 1, y)].k === "floor"; const vert = cells[idx(x, y - 1)].k === "floor" && cells[idx(x, y + 1)].k === "floor";
    if (horiz !== vert) cells[idx(x, y)].k = "floor";
  }
  // distancias desde el inicio
  const dist = new Array(w * h).fill(-1); dist[idx(1, 1)] = 0; const q: [number, number][] = [[1, 1]];
  while (q.length) { const [x, y] = q.shift()!; for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (cells[idx(nx, ny)]?.k === "floor" && dist[idx(nx, ny)] < 0) { dist[idx(nx, ny)] = dist[idx(x, y)] + 1; q.push([nx, ny]); } } }
  const floors = cells.map((c, i) => ({ c, i })).filter(({ c, i }) => c.k === "floor" && dist[i] >= 0 && i !== idx(1, 1));
  floors.sort((a, b) => dist[b.i] - dist[a.i]);
  const goal = floors[0]; const last = cr.floor >= cr.floors - 1;
  goal.c.k = last ? "boss" : "stairs";
  const deadEnd = (i: number) => { const x = i % w, y = Math.floor(i / w); return DIRS.filter(([dx, dy]) => cells[idx(x + dx, y + dy)]?.k !== "wall").length === 1; };
  const free = () => floors.filter(({ c }) => c.k === "floor");
  const place = (k: CellKind, n: number, pred: (i: number) => boolean, extra?: (c: Cell) => void) => {
    for (let t = 0; t < n; t++) { const pool = shuffle(free().filter(({ i }) => pred(i))); if (!pool.length) return; pool[0].c.k = k; extra?.(pool[0].c); }
  };
  const far = (i: number) => dist[i] >= 4;
  const pool = MONSTERS.filter((m) => m.biomes.includes(cr.biome)); const mp = pool.length ? pool : MONSTERS;
  place("chest", ri(2, 4), (i) => deadEnd(i) || Math.random() < 0.2);
  place("enemy", ri(5, 7), far, (c) => { c.m = pick(mp).id; });
  if (cr.floor >= 1) place("enemy", 1, far, (c) => { c.m = pick(mp).id; c.elite = true; });
  place("trap", ri(2, 4), (i) => dist[i] >= 3);
  place("spring", 1, (i) => dist[i] >= 3);
  if (Math.random() < 0.55) place("altar", 1, (i) => dist[i] >= 5);
  cells[idx(1, 1)].seen = true;
  cr.cells = cells; cr.w = w; cr.h = h; cr.pos = [1, 1]; cr.prev = [1, 1]; cr.torch = 0;
  reveal(cr);
}

export function newCrawl(rid: string, idx: number, biome: Biome, tier: number): Crawl {
  const def = REGION_BY_ID[rid].dungeons[idx];
  const cr: Crawl = { id: `${rid}_${idx}`, rid, idx, name: def.name, boss: def.boss, biome, tier, floor: 0, floors: def.floors, w: CW, h: CH, cells: [], pos: [1, 1], prev: [1, 1], steps: 0, torch: 0, rewarded: false, log: [], found: { copper: 0, chests: 0, kills: 0 } };
  buildFloor(cr); logc(cr, `Entras en «${def.name}». Piso 1.`); return cr;
}

/** Celdas iluminadas ahora mismo (distancia caminando ≤ radio). */
export function litSet(cr: Crawl): Set<number> {
  const R = 2 + cr.torch; const out = new Set<number>(); const [px, py] = cr.pos; const d = new Map<number, number>([[at(cr, px, py), 0]]); const q: [number, number][] = [[px, py]];
  while (q.length) {
    const [x, y] = q.shift()!; const dd = d.get(at(cr, x, y))!; out.add(at(cr, x, y));
    for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) { const nx = x + ox, ny = y + oy; if (nx >= 0 && ny >= 0 && nx < cr.w && ny < cr.h) out.add(at(cr, nx, ny)); }
    if (dd >= R) continue;
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; const i = at(cr, nx, ny); if (nx < 0 || ny < 0 || nx >= cr.w || ny >= cr.h || cr.cells[i].k === "wall" || d.has(i)) continue; d.set(i, dd + 1); q.push([nx, ny]); }
  }
  return out;
}
export function reveal(cr: Crawl) { litSet(cr).forEach((i) => { cr.cells[i].seen = true; }); }

/** Camino más corto sobre celdas ya vistas. */
export function pathTo(cr: Crawl, tx: number, ty: number): [number, number][] {
  const [sx, sy] = cr.pos; const prev = new Map<number, number>(); const q: [number, number][] = [[sx, sy]]; prev.set(at(cr, sx, sy), -1);
  while (q.length) {
    const [x, y] = q.shift()!; if (x === tx && y === ty) break;
    for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= cr.w || ny >= cr.h) continue; const i = at(cr, nx, ny); const c = cr.cells[i]; if (c.k === "wall" || !c.seen || prev.has(i)) continue; prev.set(i, at(cr, x, y)); q.push([nx, ny]); }
  }
  const t = at(cr, tx, ty); if (!prev.has(t)) return [];
  const path: [number, number][] = []; let cur = t; while (cur !== at(cr, sx, sy)) { path.unshift([cur % cr.w, Math.floor(cur / cr.w)]); cur = prev.get(cur)!; }
  return path;
}

export interface Outcome { moved: boolean; fight?: { boss: boolean; x: number; y: number }; msg?: string; sfx?: string }

/** Aplica el efecto de pisar una celda. Devuelve si debe iniciarse un combate. */
export function resolveCell(g: Game, cr: Crawl, x: number, y: number): Outcome {
  const c = cr.cells[at(cr, x, y)]; const out: Outcome = { moved: true };
  if (c.k === "enemy" && !c.done) { logc(cr, c.elite ? "¡Una criatura de élite te bloquea el paso!" : "¡Una criatura te ataca!"); out.fight = { boss: false, x, y }; out.sfx = "alert"; }
  else if (c.k === "boss" && !c.done) { logc(cr, `¡${cr.boss} te espera en su cámara!`); out.fight = { boss: true, x, y }; out.sfx = "alert"; }
  else if (c.k === "chest" && !c.done) {
    c.done = true; cr.found.chests++; g.stats.chests = (g.stats.chests ?? 0) + 1;
    const gold = Math.round(rewardBase(cr.tier) * rnd(0.5, 1.4) * (1 + cr.floor * 0.12)); g.money += gold; cr.found.copper += gold; let extra = "";
    const r = Math.random();
    if (r < 0.5) { const pool = ["pot_s", "eth_s", "anti", "torch", "ration"]; if (cr.tier >= 1) pool.push("pot_m", "eth_m", "bomb"); if (cr.tier >= 4) pool.push("pot_l", "rev"); const id = pick(pool); g.inv[id] = (g.inv[id] ?? 0) + 1; extra = ` y ${ITEMS[id].name}`; }
    else if (r < 0.62) { const t = clamp(cr.tier + (Math.random() < 0.3 ? 1 : 0), 0, 11); const mem = pick(g.party); const drop = pick([`w_${CLASSES[mem.cls].weapon}_${t}`, `a_${t}`, `c_${t}`]); g.bag.push(drop); extra = ` y ${EQUIP[drop].name}`; }
    logc(cr, `Abres un cofre: ${gold} Cu${extra}.`); out.msg = `Cofre: ${gold} Cu${extra}`; out.sfx = "chest";
  } else if (c.k === "trap" && !c.done) {
    c.done = true; const rogue = g.party.find((m) => m.cls === "rogue" && m.hp > 0);
    if (rogue && Math.random() < 0.55) { logc(cr, `${rogue.name} detecta y desactiva una trampa.`); out.msg = `${rogue.name} desactiva la trampa`; out.sfx = "buff"; }
    else { g.party.forEach((m) => { if (m.hp <= 0) return; const mx = memberStats(g, m).hp; m.hp = Math.max(1, m.hp - Math.max(2, Math.round(mx * rnd(0.08, 0.16)))); }); logc(cr, "¡Una trampa de pinchos hiere al grupo!"); out.msg = "¡Trampa! El grupo sufre daño"; out.sfx = "trap"; }
  } else if (c.k === "spring" && !c.done) {
    c.done = true; g.party.forEach((m) => { if (m.hp <= 0) return; const s = memberStats(g, m); m.hp = Math.min(s.hp, m.hp + Math.round(s.hp * 0.4)); m.mp = Math.min(s.mp, m.mp + Math.round(s.mp * 0.3)); });
    logc(cr, "Bebes de una fuente cristalina: recuperas fuerzas."); out.msg = "La fuente restaura PS y PM"; out.sfx = "heal";
  } else if (c.k === "altar" && !c.done) {
    c.done = true; g.party.forEach((m) => { const s = memberStats(g, m); m.mp = s.mp; });
    const lv = addExp(g, Math.round((8 + enemyLevel(cr.tier, cr.floor) * 7) * 2.5));
    logc(cr, `Un altar antiguo restaura tu maná y concede experiencia.${lv.length ? " " + lv[0] : ""}`); out.msg = "El altar restaura PM y da EXP"; out.sfx = lv.length ? "levelup" : "holy";
  } else if (c.k === "stairs") { out.msg = "Hay unas escaleras hacia el siguiente piso"; out.sfx = "stairs"; }
  else if (c.k === "exit") { out.msg = "La salida de la mazmorra"; }
  if (cr.steps > 0 && cr.steps % 28 === 0) { const n = advance(g, 1); if (n) out.msg = `${out.msg ? out.msg + " · " : ""}Pasa un día (${n} novedades)`; }
  return out;
}

export function enemyGroup(cr: Crawl, c: Cell): Fighter[] {
  const lvl = enemyLevel(cr.tier, cr.floor) + (c.elite ? 2 : 0);
  const pool = MONSTERS.filter((m) => m.biomes.includes(cr.biome)); const mp = pool.length ? pool : MONSTERS;
  const lead = MONSTERS.find((m) => m.id === c.m) ?? pick(mp); const n = c.elite ? 3 : ri(1, 3);
  const out: Fighter[] = [monsterFighter(lead, lvl, 0, false)];
  for (let i = 1; i < n; i++) out.push(monsterFighter(c.elite ? lead : pick(mp), Math.max(1, lvl + ri(-1, 0)), i, false));
  if (c.elite) { out[0].name = `${out[0].name} Alfa`; out[0].maxHp = Math.round(out[0].maxHp * 1.5); out[0].hp = out[0].maxHp; out[0].scale = 1.25; out[0].atk = Math.round(out[0].atk * 1.15); }
  return out;
}
export function bossGroup(cr: Crawl): Fighter[] { const t = bossTemplate(cr.boss); return [monsterFighter(t, enemyLevel(cr.tier, cr.floor) + 1, 0, true, cr.boss)]; }

/** Recompensa por derrotar al jefe de la mazmorra explorada. */
export function crawlVictory(g: Game, cr: Crawl): { drop: string; rep: number } {
  const r = REGION_BY_ID[cr.rid]; const d = g.world.dungeons[cr.id];
  d.cleared++; d.lastBoss = g.day; d.threat = 0; d.maxFloor = Math.max(d.maxFloor, cr.floors); g.stats.dungeons++; g.stats.crawls = (g.stats.crawls ?? 0) + 1;
  const rep = Math.round((8 + r.tier * 8 + cr.floors * 2) * 1.5); g.rep += rep; g.joined.aventureros = (g.joined.aventureros ?? 0) + rep; g.fame[r.id] = (g.fame[r.id] ?? 0) + 10;
  g.world.kingdoms[r.id].stability = clamp(g.world.kingdoms[r.id].stability + 4, 0, 100);
  const t = clamp(r.tier + (Math.random() < 0.4 ? 1 : 0), 0, 11);
  const compPool = g.party.filter((x) => !x.divineWeaponId);
  const mem = pick(compPool.length ? compPool : g.party);
  const drop = pick([`w_${CLASSES[mem.cls].weapon}_${t}`, `a_${t}`, `c_${t}`]); g.bag.push(drop);
  pushEv(g, `Exploras «${cr.name}» y derrotas a ${cr.boss}. Obtienes ${EQUIP[drop].name}.`, "player", r.id, true); advance(g, Math.max(1, cr.floors));
  return { drop, rep };
}
