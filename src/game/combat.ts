import { CLASSES, ITEMS, MONSTERS, SKILLS, skillsFor, statsFor, type Look, type MonsterTpl, type Skill } from "./core";
import type { Game, HState, Patterns } from "./state";
import { memberStats, pick, rnd, clamp } from "./state";
import type { HeroDef } from "./data";
import { bossTemplate } from "./monsterContent";
import { divineWeaponBonus, EARTH_HERO_BY_ID } from "./heroes13";

export interface Status { guard: boolean; stun: number; poison: number; atkUp: number; barrier: number; slow: number; dodge: boolean; taunt: number; ward: number }
export interface Fighter {
  id: string; name: string; team: "ally" | "enemy"; art?: string; color?: string; look?: Look; cls?: string; memberId?: string; level: number;
  maxHp: number; hp: number; maxMp: number; mp: number; atk: number; def: number; mag: number; spd: number; skills: string[]; st: Status;
  boss?: boolean; hero?: boolean; tpl?: string; intel: number; caution: number; learn: number; drop?: { name: string; value: number }; scale: number; auraColor?: string;
}
export type Action = { kind: "skill"; skill: string; target?: string } | { kind: "item"; item: string; target?: string } | { kind: "defend" } | { kind: "flee" };
export interface FxEv { kind: "dmg" | "heal" | "miss" | "text" | "fx"; target: string; actor?: string; value?: number; crit?: boolean; fx?: string; text?: string; status?: string }
export interface Battle { fighters: Fighter[]; queue: string[]; round: number; log: string[]; over: null | "win" | "lose" | "fled"; patterns: Patterns; noFlee?: boolean }

const blank = (): Status => ({ guard: false, stun: 0, poison: 0, atkUp: 0, barrier: 0, slow: 0, dodge: false, taunt: 0, ward: 0 });

export function fighterFromMember(g: Game, m: { id: string; name: string; cls: any; level: number; hp: number; mp: number; look: Look; equip: any; exp: number; isPlayer?: boolean; divineWeaponId?: string }): Fighter {
  const s = memberStats(g, m as never);
  const baseSkills = skillsFor(m.cls, m.level);
  const hd = m.divineWeaponId ? (EARTH_HERO_BY_ID[g.heroId] ?? EARTH_HERO_BY_ID[m.id]) : undefined;
  const sk = hd ? [baseSkills[0], hd.divineWeapon.skillId, ...baseSkills.slice(1)] : baseSkills;
  return {
    id: m.id, memberId: m.id, name: m.name, team: "ally", look: m.look, cls: m.cls, level: m.level,
    maxHp: s.hp, hp: Math.min(m.hp, s.hp), maxMp: s.mp, mp: Math.min(m.mp, s.mp),
    atk: s.atk, def: s.def, mag: s.mag, spd: s.spd, skills: [...new Set(sk)],
    st: blank(), intel: 1, caution: 0, learn: 0, scale: 1, auraColor: m.look.aura,
  };
}
export function monsterFighter(tpl: MonsterTpl, level: number, idx: number, boss = false, name?: string): Fighter {
  const hp = Math.round((26 + level * 15) * tpl.hp * (boss ? 4.2 : 1.15)); const mp = 40 + level * 4;
  const skills = [...tpl.skills]; if (boss) { skills.push("slam"); if (level >= 10) skills.push("apoc"); }
  return {
    id: `e${idx}`, tpl: tpl.id, name: name ?? tpl.name, team: "enemy", art: tpl.art, color: tpl.color, level, maxHp: hp, hp, maxMp: mp, mp,
    atk: Math.round((7 + level * 2.7) * tpl.atk * (boss ? 1.18 : 1)), def: Math.round((4 + level * 1.8) * tpl.def * (boss ? 1.15 : 1)), mag: Math.round((6 + level * 2.6) * tpl.mag * (boss ? 1.2 : 1)), spd: Math.round((7 + level * 0.55) * tpl.spd),
    skills: [...new Set(skills)], st: blank(), boss, intel: boss ? Math.max(tpl.intel, 0.6) : tpl.intel, caution: boss ? 0.1 : tpl.caution, learn: boss ? Math.max(tpl.learn, 0.5) : tpl.learn, drop: tpl.drop, scale: boss ? 1.55 : 1,
  };
}
export function heroFighter(def: HeroDef, h: HState, level: number): Fighter {
  const s = statsFor(def.cls, level); const t = h.rank;
  const dw = divineWeaponBonus(def.divineWeapon, level);
  const eq = { atk: dw.atk, mag: dw.mag, def: dw.def + 3 + t * 5, hp: dw.hp + t * 12, spd: dw.spd };
  const sk = [def.divineWeapon.skillId, ...skillsFor(def.cls, level)];
  if (def.intel > 0.5) sk.push("dodge", "ward");
  if (def.cls === "blade" || def.cls === "rogue") sk.push("pierce");
  const hp = Math.round((s.hp + eq.hp) * 2.6);
  return { id: "e0", name: def.name, team: "enemy", look: def.look, cls: def.cls, level, maxHp: hp, hp, maxMp: s.mp + 70, mp: s.mp + 70, atk: s.atk + eq.atk, def: s.def + eq.def, mag: s.mag + eq.mag, spd: s.spd + eq.spd + 3, skills: [...new Set(sk)], st: blank(), boss: true, hero: true, intel: def.intel, caution: def.personality.caution, learn: clamp(def.intel * 0.95, 0.2, 1), scale: 1.2, auraColor: def.look.aura, memberId: h.id };
}
export function heroSquadFighters(def: HeroDef, h: HState, level: number): Fighter[] {
  const leader = heroFighter(def, h, level);
  const guards = def.companions.slice(0, 2).map((c, idx) => {
    const lv = Math.max(1, level - 1);
    const s = statsFor(c.cls, lv);
    const hp = Math.round(s.hp * 1.45);
    return {
      id: `e${idx + 1}`, name: c.name, team: "enemy" as const, look: c.look, cls: c.cls, level: lv,
      maxHp: hp, hp, maxMp: s.mp + 20, mp: s.mp + 20, atk: s.atk + 3 + h.rank * 4, def: s.def + 3 + h.rank * 3, mag: s.mag + 3 + h.rank * 4, spd: s.spd + 1,
      skills: skillsFor(c.cls, lv), st: blank(), hero: true, intel: 0.65, caution: 0.4, learn: 0.3, scale: 0.98,
    };
  });
  return [leader, ...guards];
}
export function makeEnemies(biome: string, level: number, count: number, boss?: { name: string }): Fighter[] {
  const pool = MONSTERS.filter((m) => m.biomes.includes(biome as never)); const pool2 = pool.length ? pool : MONSTERS;
  if (boss) { const t = bossTemplate(boss.name); return [monsterFighter(t, level + 1, 0, true, boss.name)]; }
  const out: Fighter[] = []; for (let i = 0; i < count; i++) out.push(monsterFighter(pick(pool2), Math.max(1, level + Math.round(rnd(-1, 1))), i));
  return out;
}

export function newBattle(allies: Fighter[], enemies: Fighter[], patterns: Patterns, noFlee = false): Battle {
  const b: Battle = { fighters: [...allies, ...enemies], queue: [], round: 0, log: [], over: null, patterns: { ...patterns }, noFlee };
  startRound(b); return b;
}
const alive = (b: Battle, team: "ally" | "enemy") => b.fighters.filter((f) => f.team === team && f.hp > 0);
const byId = (b: Battle, id: string) => b.fighters.find((f) => f.id === id)!;
const say = (b: Battle, t: string) => { b.log.unshift(t); if (b.log.length > 40) b.log.length = 40; };
function startRound(b: Battle) { b.round++; b.queue = b.fighters.filter((f) => f.hp > 0).map((f) => ({ id: f.id, v: f.spd * (f.st.slow > 0 ? 0.5 : 1) + Math.random() * 4 })).sort((a, c) => c.v - a.v).map((x) => x.id); }
export function checkEnd(b: Battle) { if (!alive(b, "ally").length) b.over = "lose"; else if (!alive(b, "enemy").length) b.over = "win"; return b.over; }

/** Avanza al siguiente combatiente que puede actuar. Aplica efectos de inicio de turno. */
export function nextActor(b: Battle): { actor: Fighter | null; events: FxEv[] } {
  const events: FxEv[] = [];
  for (let guard = 0; guard < 50; guard++) {
    if (checkEnd(b)) return { actor: null, events };
    if (!b.queue.length) startRound(b);
    const f = byId(b, b.queue.shift()!); if (f.hp <= 0) continue;
    f.st.guard = false; if (f.st.barrier > 0) f.st.barrier--; if (f.st.atkUp > 0) f.st.atkUp--; if (f.st.taunt > 0) f.st.taunt--; if (f.st.slow > 0) f.st.slow--; if (f.st.ward > 0) f.st.ward--;
    f.mp = Math.min(f.maxMp, f.mp + Math.ceil(f.maxMp * 0.04));
    if (f.st.poison > 0) { const d = Math.max(1, Math.round(f.maxHp * 0.06)); f.hp = Math.max(0, f.hp - d); f.st.poison--; events.push({ kind: "dmg", target: f.id, value: d, fx: "poison" }); say(b, `${f.name} sufre ${d} de veneno.`); if (f.hp <= 0) { say(b, `${f.name} cae por el veneno.`); continue; } }
    if (f.st.stun > 0) { f.st.stun--; events.push({ kind: "text", target: f.id, text: "¡Aturdido!" }); say(b, `${f.name} está aturdido y pierde el turno.`); continue; }
    return { actor: f, events };
  }
  return { actor: null, events };
}

export function estDamage(a: Fighter, t: Fighter, s: Skill): number {
  const phys = s.kind === "phys"; const stat = phys ? a.atk : a.mag; let defv = phys ? t.def : (t.def + t.mag) / 2; if (s.effect === "pierce") defv *= 0.25;
  let d = s.power * stat * (stat / (stat + 0.7 * defv)); if (a.st.atkUp > 0) d *= 1.35; if (t.st.guard) d *= 0.5; if (t.st.barrier > 0) d *= 0.65; if (!phys && t.st.ward > 0) d *= 0.4; return Math.max(1, d);
}

export function perform(b: Battle, actor: Fighter, act: Action, inv?: Record<string, number>, level?: number): FxEv[] {
  const ev: FxEv[] = [];
  if (act.kind === "defend") { actor.st.guard = true; actor.mp = Math.min(actor.maxMp, actor.mp + Math.ceil(actor.maxMp * 0.08)); say(b, `${actor.name} se pone en guardia.`); ev.push({ kind: "text", target: actor.id, text: "Guardia" }); if (actor.team === "ally") bump(b, "defend"); }
  else if (act.kind === "flee") { const foes = alive(b, "enemy"); const sp = foes.reduce((s, f) => s + f.spd, 0) / foes.length; const ok = Math.random() < clamp(0.5 + (actor.spd - sp) * 0.03, 0.25, 0.9); if (ok) { b.over = "fled"; say(b, "¡El equipo huye!"); } else { say(b, "¡No se puede huir!"); ev.push({ kind: "text", target: actor.id, text: "¡No puede huir!" }); } }
  else if (act.kind === "item") {
    const it = ITEMS[act.item]; if (inv) inv[act.item] = (inv[act.item] ?? 1) - 1;
    if (it.bomb) { const dmg = Math.round(25 + (level ?? 1) * 7); alive(b, "enemy").forEach((t) => { t.hp = Math.max(0, t.hp - dmg); ev.push({ kind: "dmg", target: t.id, value: dmg, fx: "fire", actor: actor.id }); }); say(b, `${actor.name} lanza una Bomba Arcana (${dmg}).`); }
    else { const t = byId(b, act.target ?? actor.id);
      if (it.revive && t.hp <= 0) { t.hp = Math.round(t.maxHp * 0.5); ev.push({ kind: "heal", target: t.id, value: t.hp, fx: "holy" }); say(b, `${t.name} revive.`); }
      else if (t.hp > 0) { if (it.heal) { const h = Math.min(it.heal, t.maxHp - t.hp); t.hp += h; ev.push({ kind: "heal", target: t.id, value: h, fx: "heal" }); say(b, `${t.name} recupera ${h} PS.`); } if (it.mp) { t.mp = Math.min(t.maxMp, t.mp + it.mp); ev.push({ kind: "text", target: t.id, text: `+${it.mp} PM`, fx: "heal" }); say(b, `${t.name} recupera PM.`); } if (it.cure) { t.st.poison = 0; ev.push({ kind: "text", target: t.id, text: "Curado" }); } } }
    if (actor.team === "ally") bump(b, "item");
  } else {
    const s = SKILLS[act.skill]; actor.mp -= s.mp; ev.push({ kind: "text", target: actor.id, text: s.name, actor: actor.id });
    say(b, `${actor.name} usa ${s.name}.`);
    if (actor.team === "ally") bump(b, s.cat);
    let targets: Fighter[] = [];
    switch (s.target) {
      case "enemy": { const foes = alive(b, actor.team === "ally" ? "enemy" : "ally"); let t = act.target ? byId(b, act.target) : foes[0]; if (!t || t.hp <= 0) t = foes[0]; targets = t ? [t] : []; break; }
      case "allEnemies": targets = alive(b, actor.team === "ally" ? "enemy" : "ally"); break;
      case "ally": { const t = act.target ? byId(b, act.target) : actor; targets = [t.hp > 0 ? t : actor]; break; }
      case "allAllies": targets = alive(b, actor.team); break;
      case "self": targets = [actor]; break;
      case "deadAlly": { const t = act.target ? byId(b, act.target) : b.fighters.find((f) => f.team === actor.team && f.hp <= 0); targets = t ? [t] : []; break; }
    }
    for (const t of targets) {
      if (s.kind === "phys" || s.kind === "mag") {
        if (t.st.dodge && s.kind === "phys" && s.target === "enemy") { t.st.dodge = false; ev.push({ kind: "miss", target: t.id, actor: actor.id, fx: s.fx }); say(b, `${t.name} esquiva el golpe.`); continue; }
        let d = estDamage(actor, t, s) * rnd(0.9, 1.1); const crit = Math.random() < 0.08 + (actor.spd - t.spd) * 0.004; if (crit) d *= 1.5; d = Math.max(1, Math.round(d));
        t.hp = Math.max(0, t.hp - d); ev.push({ kind: "dmg", target: t.id, actor: actor.id, value: d, crit, fx: s.fx }); say(b, `${t.name} recibe ${d}${crit ? " (¡crítico!)" : ""}.`);
        if (s.effect === "drain") { const h = Math.round(d * 0.5); actor.hp = Math.min(actor.maxHp, actor.hp + h); ev.push({ kind: "heal", target: actor.id, value: h }); }
        if (t.hp <= 0) { say(b, `${t.name} es derrotado.`); }
        else applyEffect(b, s, actor, t, ev);
      } else if (s.kind === "heal") {
        if (s.effect !== undefined) { /* none */ }
        if (act.skill === "revive") { if (t.hp <= 0) { t.hp = Math.round(t.maxHp * 0.4); ev.push({ kind: "heal", target: t.id, value: t.hp, fx: "holy" }); say(b, `${t.name} regresa a la vida.`); } continue; }
        const h = Math.min(Math.round(s.power * (actor.mag + 8) * rnd(0.95, 1.05)), t.maxHp - t.hp); t.hp += h; ev.push({ kind: "heal", target: t.id, value: h, fx: "heal", actor: actor.id }); say(b, `${t.name} recupera ${h} PS.`);
      } else { applyEffect(b, s, actor, t, ev); }
    }
  }
  checkEnd(b); return ev;
}
function applyEffect(_b: Battle, s: Skill, _a: Fighter, t: Fighter, ev: FxEv[]) {
  if (!s.effect || s.effect === "pierce" || s.effect === "drain") return;
  if (s.chance !== undefined && Math.random() > s.chance) return;
  const txt = (x: string, status?: string) => ev.push({ kind: "text", target: t.id, text: x, status });
  switch (s.effect) {
    case "poison": t.st.poison = 3; txt("Veneno", "poison"); break;
    case "stun": if (!(t.boss && Math.random() < 0.5)) { t.st.stun = 1; txt("Aturdido", "stun"); } break;
    case "slow": t.st.slow = 2; txt("Lento", "slow"); break;
    case "atkUp": t.st.atkUp = 3; txt("Ataque", "atkup"); break;
    case "barrier": case "shield": case "guard": t.st.barrier = 3; txt("Protegido", "barrier"); break;
    case "taunt": t.st.taunt = 2; txt("Provoca", "taunt"); break;
    case "dodge": t.st.dodge = true; txt("Evasión", "dodge"); break;
    case "ward": t.st.ward = 2; txt("Contramagia", "ward"); break;
  }
}
function bump(b: Battle, cat: string) {
  const p = b.patterns; (Object.keys(p) as (keyof Patterns)[]).forEach((k) => (p[k] *= 0.97));
  if (cat in p) (p as never as Record<string, number>)[cat] += 1; p.total += 1;
}

// ============ IA DE COMBATE ============
export function aiChoose(b: Battle, a: Fighter): { action: Action; note?: string } {
  const foes = alive(b, "ally"); const friends = alive(b, "enemy"); const p = b.patterns; const tot = Math.max(1, p.heavy + p.magic + p.ranged + p.light + p.defend + p.item);
  const share = { heavy: p.heavy / tot, magic: p.magic / tot, ranged: p.ranged / tot, defend: p.defend / tot, item: p.item / tot }; const learning = a.learn > 0 && p.total >= 6;
  const hpPct = a.hp / a.maxHp; const noise = (1 - a.intel) * 6;
  const taunter = foes.find((f) => f.st.taunt > 0);
  let best: { score: number; action: Action; note?: string } = { score: -999, action: { kind: "defend" } };
  const consider = (score: number, action: Action, note?: string) => { score += Math.random() * noise; if (score > best.score) best = { score, action, note }; };
  for (const sid of a.skills) {
    const s = SKILLS[sid]; if (s.mp > a.mp) continue;
    const mpPen = s.mp * 0.04;
    if (s.target === "enemy") {
      for (const t of foes) {
        if (taunter && t.id !== taunter.id && Math.random() < 0.8) continue;
        const est = estDamage(a, t, s); let sc = 10 * Math.min(est / t.hp, 1.2) + (est >= t.hp ? 6 : 0) + (1 - t.hp / t.maxHp) * 3 * a.intel;
        if (t.cls === "healer" || t.cls === "mage") sc += 1.8 * a.intel;
        if (s.effect === "stun" && !t.st.stun) sc += 3; if (s.effect === "poison" && !t.st.poison && t.hp > est * 2) sc += 2.5; if (s.effect === "pierce" && t.def > a.atk * 0.5) sc += 2;
        let note: string | undefined;
        if (learning) { if (t.cls === "archer" || t.cls === "rogue") sc += a.learn * share.ranged * 6; if (t.cls === "mage") sc += a.learn * share.magic * 6; if (s.effect === "pierce" && share.defend > 0.25) { sc += a.learn * 8; note = `¡${a.name} aprende que te proteges y usa un ataque perforante!`; } if (s.effect === "stun" && share.heavy > 0.35) { sc += a.learn * 8; note = `¡${a.name} intenta interrumpir tus ataques pesados!`; } }
        if (hpPct < 0.3) sc -= a.caution * 5;
        consider(sc - mpPen, { kind: "skill", skill: sid, target: t.id }, note);
      }
    } else if (s.target === "allEnemies") {
      let sc = 0; foes.forEach((t) => { const est = estDamage(a, t, s); sc += 7 * Math.min(est / t.hp, 1); }); sc *= foes.length > 1 ? 0.95 : 0.7; consider(sc - mpPen, { kind: "skill", skill: sid });
    } else if (s.kind === "heal" && s.target === "ally") {
      const hurt = friends.filter((f) => f.hp / f.maxHp < 0.55).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; if (hurt) consider((1 - hurt.hp / hurt.maxHp) * 14 - mpPen, { kind: "skill", skill: sid, target: hurt.id });
    } else if (s.kind === "heal" && s.target === "allAllies") { const n = friends.filter((f) => f.hp / f.maxHp < 0.6).length; if (n >= 2) consider(n * 5 - mpPen, { kind: "skill", skill: sid }); }
    else if (s.effect === "atkUp") { if (!a.st.atkUp) consider(4 + a.atk * 0.02, { kind: "skill", skill: sid }); }
    else if (s.effect === "dodge") { let sc = 0.5; let note; if (learning && share.heavy > 0.3 && !a.st.dodge) { sc += a.learn * share.heavy * 16; note = `¡${a.name} se adapta a tus golpes pesados y adopta una postura evasiva!`; } consider(sc, { kind: "skill", skill: sid }, note); }
    else if (s.effect === "ward") { let sc = 0.4; let note; if (learning && share.magic > 0.3 && !a.st.ward) { sc += a.learn * share.magic * 16; note = `¡${a.name} reconoce tu magia y levanta una contramagia!`; } consider(sc, { kind: "skill", skill: sid }, note); }
    else if (s.effect === "slow") { if (foes.some((f) => !f.st.slow)) consider(3.5 - mpPen, { kind: "skill", skill: sid }); }
    else if (s.effect === "taunt" || s.effect === "barrier" || s.effect === "guard") { if (!a.st.barrier) consider(2 + (1 - hpPct) * 3, { kind: "skill", skill: sid }); }
  }
  consider(1 + (hpPct < 0.35 ? a.caution * 9 + a.intel * 2 : 0), { kind: "defend" }, hpPct < 0.35 && a.caution > 0.5 ? `${a.name} adopta una estrategia defensiva.` : undefined);
  return { action: best.action, note: best.note };
}
export const classIcon = (c?: string) => (c ? CLASSES[c as keyof typeof CLASSES]?.icon : "");
