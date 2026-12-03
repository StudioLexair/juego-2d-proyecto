import { MONSTERS, type Biome } from "./core";
import { REGION_BY_ID, travelDays } from "./data";
import { advance, healAll, pushEv, type Game, clamp } from "./state";
import { makeEnemies, monsterFighter, type Fighter } from "./combat";
import type { Look } from "./core";

export const enemyLevel = (tier: number, floor = 0) => Math.max(1, Math.round(1 + tier * 5 + floor * 1.1));
export function buildWaves(biome: Biome, tier: number, floors: number, bossName?: string): Fighter[][] {
  const waves: Fighter[][] = [];
  for (let i = 0; i < floors; i++) {
    const last = bossName && i === floors - 1; const lvl = enemyLevel(tier, i);
    waves.push(last ? makeEnemies(biome, lvl, 1, { name: bossName! }) : makeEnemies(biome, lvl, clamp(3 + (i > 0 ? 1 : 0), 3, 4)));
  }
  return waves;
}
export const EXAMINER_LOOK: Look = { skin: "#f2c9a0", hair: "#b0b8c8", hairStyle: 4, eyes: "#c0392b", c1: "#6a2a2a", c2: "#e0b53a", outfit: "armor", weapon: "greatsword", acc: "none" };
export function examinerFighter(level: number): Fighter {
  const f = monsterFighter(MONSTERS[2], level, 0, true, "Examinadora Brega");
  f.art = undefined; f.look = EXAMINER_LOOK; f.cls = "blade"; f.skills = ["slash2", "heavy", "dodge", "ward", "pierce", "warcry"]; f.intel = 0.75; f.learn = 0.7; f.caution = 0.5; f.scale = 1.2; f.maxHp = Math.round(f.maxHp * 0.7); f.hp = f.maxHp; return f;
}
/** Derrota: se pierde 10% del dinero, se despierta en la posada. */
export function defeatPenalty(g: Game, where = g.loc) {
  const lost = Math.floor(g.money * 0.1); g.money -= lost; healAll(g); advance(g, 2);
  pushEv(g, `Tu equipo fue derrotado cerca de ${REGION_BY_ID[where].name}. Pierdes ${lost} Cu y despiertas en la posada.`, "player", where);
}
const COAST = ["valtheris", "marisma", "thalassia", "qadresh", "velada", "lumen"];
export function tripDays(g: Game, a: string, b: string) {
  let d = travelDays(a, b); if (g.joined.navegantes !== undefined && COAST.includes(a) && COAST.includes(b)) d = Math.max(1, d - 1); return d;
}
