import { EXTRA_MONSTERS } from "./monsterContent";

// ============ AURELION — Núcleo: tipos, rangos, clases, habilidades, objetos, monstruos ============
export const GAME_NAME = "AURELION";
export const GAME_SUB = "Crónicas de las Trece Estrellas";

export type ClassId = "blade" | "mage" | "archer" | "rogue" | "healer" | "tank";

export interface Look {
  skin: string; hair: string; hairStyle: number; eyes: string; c1: string; c2: string;
  outfit: "armor" | "robe" | "leather" | "cleric" | "noble" | "coat";
  weapon: "sword" | "staff" | "bow" | "dagger" | "greatsword" | "spear" | "book" | "shield" | "none";
  acc?: "hat" | "crown" | "elf" | "cape" | "horns" | "halo" | "ribbon" | "headband" | "none";
  aura?: string;
}
export interface Stats { hp: number; mp: number; atk: number; def: number; mag: number; spd: number }

export interface Member {
  id: string; name: string; cls: ClassId; level: number; exp: number; hp: number; mp: number;
  look: Look; equip: { weapon?: string; armor?: string; charm?: string }; isPlayer?: boolean;
}

// ---------- RANGOS ----------
export interface Rank { id: string; name: string; desc: string; color: string; glow: string }
export const RANKS: Rank[] = [
  { id: "G", name: "Principiantes absolutos", desc: "Recién registrados. Misiones sencillas y entrenamiento.", color: "#9ca3af", glow: "#d1d5db" },
  { id: "F", name: "Principiantes", desc: "Primeras expediciones y encargos de bajo riesgo.", color: "#a8794a", glow: "#d9a066" },
  { id: "E", name: "Aventureros novatos", desc: "Pueden afrontar peligros menores de forma independiente.", color: "#6b9a56", glow: "#9be37f" },
  { id: "D", name: "Aventureros experimentados", desc: "Dominan expediciones y combates de dificultad moderada.", color: "#4a9fc0", glow: "#7fd8ff" },
  { id: "C", name: "Especialistas", desc: "Tienen habilidades y experiencia reconocidas.", color: "#4f6fe0", glow: "#8aa3ff" },
  { id: "B", name: "Élite regional", desc: "Destacan entre los aventureros de una región.", color: "#8a5be0", glow: "#b999ff" },
  { id: "A", name: "Grandes aventureros", desc: "Pueden afrontar amenazas extraordinarias.", color: "#d0556f", glow: "#ff8fa6" },
  { id: "AA", name: "Élite extraordinaria", desc: "Aventureros de prestigio internacional.", color: "#e07a3a", glow: "#ffb070" },
  { id: "S", name: "Leyendas excepcionales", desc: "Figuras conocidas en múltiples reinos.", color: "#e0b53a", glow: "#ffe27a" },
  { id: "SS", name: "Leyendas superiores", desc: "Poder e influencia fuera de lo común.", color: "#e8d36a", glow: "#fff4b0" },
  { id: "SSS", name: "Leyendas supremas", desc: "Individuos extraordinariamente raros.", color: "#7af0e0", glow: "#c8fff6" },
  { id: "EX", name: "Categoría excepcional", desc: "Existencias que superan los parámetros normales de clasificación.", color: "#ff5ad0", glow: "#ffd0f4" },
];
export const rankNeedRep = (i: number) => Math.round(60 * Math.pow(i + 1, 1.7)); // reputación para pasar de i a i+1
export const rankNeedLevel = (i: number) => 4 + i * 5;

// ---------- MONEDA ----------
export function fmtMoney(c: number): string {
  c = Math.max(0, Math.floor(c));
  const pt = Math.floor(c / 1_000_000); c -= pt * 1_000_000;
  const au = Math.floor(c / 10_000); c -= au * 10_000;
  const ag = Math.floor(c / 100); const cu = c - ag * 100;
  const parts: string[] = [];
  if (pt) parts.push(`${pt} Pt`);
  if (au) parts.push(`${au} Au`);
  if (ag) parts.push(`${ag} Ag`);
  if (cu || !parts.length) parts.push(`${cu} Cu`);
  return parts.slice(0, 3).join(" ");
}
export const rewardBase = (tier: number) => 80 * Math.pow(2.15, tier);

// ---------- CLASES ----------
export interface ClassDef { id: ClassId; name: string; icon: string; desc: string; base: Stats; grow: Stats; weapon: "blade" | "staff" | "bow" | "dagger"; kit: [number, string][] }
export const CLASSES: Record<ClassId, ClassDef> = {
  blade: { id: "blade", name: "Espadachín", icon: "⚔️", desc: "Equilibrado. Daño físico y apoyo ofensivo.", weapon: "blade",
    base: { hp: 60, mp: 20, atk: 10, def: 6, mag: 4, spd: 8 }, grow: { hp: 12, mp: 4, atk: 3, def: 2, mag: 1.2, spd: 0.6 },
    kit: [[1, "atk"], [1, "slash2"], [3, "heavy"], [5, "warcry"], [10, "crescent"], [20, "ultBlade"]] },
  mage: { id: "mage", name: "Mago", icon: "🔮", desc: "Gran magia de área, frágil en defensa.", weapon: "staff",
    base: { hp: 45, mp: 50, atk: 5, def: 4, mag: 12, spd: 7 }, grow: { hp: 9, mp: 8, atk: 1.2, def: 1.4, mag: 3.4, spd: 0.5 },
    kit: [[1, "atk"], [1, "fire"], [3, "bolt"], [5, "barrier"], [8, "storm"], [18, "nova"]] },
  archer: { id: "archer", name: "Arquero", icon: "🏹", desc: "Ataque a distancia y venenos.", weapon: "bow",
    base: { hp: 52, mp: 28, atk: 10, def: 5, mag: 5, spd: 11 }, grow: { hp: 10, mp: 5, atk: 2.8, def: 1.6, mag: 1.2, spd: 0.8 },
    kit: [[1, "atk"], [1, "aimed"], [4, "rain"], [6, "parrow"], [12, "snipe"]] },
  rogue: { id: "rogue", name: "Pícaro", icon: "🗡️", desc: "Veloz, venenos y golpes críticos.", weapon: "dagger",
    base: { hp: 50, mp: 26, atk: 9, def: 4, mag: 5, spd: 14 }, grow: { hp: 10, mp: 4, atk: 2.6, def: 1.4, mag: 1.2, spd: 1 },
    kit: [[1, "atk"], [1, "quick"], [3, "pblade"], [5, "smoke"], [8, "backstab"], [14, "dance"]] },
  healer: { id: "healer", name: "Sanador", icon: "✨", desc: "Cura, escudos y luz sagrada.", weapon: "staff",
    base: { hp: 50, mp: 55, atk: 4, def: 5, mag: 11, spd: 8 }, grow: { hp: 10, mp: 8, atk: 1, def: 1.6, mag: 3, spd: 0.5 },
    kit: [[1, "atk"], [1, "heal"], [2, "shield"], [3, "holy"], [4, "healAll"], [10, "revive"]] },
  tank: { id: "tank", name: "Guardián", icon: "🛡️", desc: "Resistente. Provoca y aturde.", weapon: "blade",
    base: { hp: 85, mp: 18, atk: 8, def: 10, mag: 3, spd: 5 }, grow: { hp: 16, mp: 3, atk: 2.4, def: 3, mag: 0.8, spd: 0.4 },
    kit: [[1, "atk"], [1, "bash"], [2, "taunt"], [4, "heavy"], [6, "guard"]] },
};
export function statsFor(cls: ClassId, level: number): Stats {
  const c = CLASSES[cls]; const L = level - 1;
  const f = (k: keyof Stats) => Math.round(c.base[k] + c.grow[k] * L);
  return { hp: f("hp"), mp: f("mp"), atk: f("atk"), def: f("def"), mag: f("mag"), spd: f("spd") };
}
export const expNeed = (L: number) => Math.round(18 * Math.pow(L, 1.35));

// ---------- HABILIDADES ----------
export type SkillTarget = "enemy" | "allEnemies" | "ally" | "allAllies" | "self" | "deadAlly";
export type SkillKind = "phys" | "mag" | "heal" | "buff" | "debuff";
export type Cat = "light" | "heavy" | "magic" | "ranged" | "support";
export type Effect = "poison" | "stun" | "atkUp" | "barrier" | "taunt" | "slow" | "dodge" | "drain" | "pierce" | "guard" | "ward" | "shield";
export interface Skill { id: string; name: string; icon: string; mp: number; target: SkillTarget; kind: SkillKind; power: number; cat: Cat; effect?: Effect; chance?: number; desc: string; fx: string }
const S = (id: string, name: string, icon: string, mp: number, target: SkillTarget, kind: SkillKind, power: number, cat: Cat, fx: string, desc: string, effect?: Effect, chance?: number): Skill => ({ id, name, icon, mp, target, kind, power, cat, fx, desc, effect, chance });
export const SKILLS: Record<string, Skill> = Object.fromEntries([
  S("atk", "Atacar", "⚔️", 0, "enemy", "phys", 1, "light", "slash", "Ataque básico."),
  S("slash2", "Tajo Doble", "⚔️", 6, "enemy", "phys", 1.5, "light", "slash", "Dos cortes rápidos."),
  S("heavy", "Embestida Pesada", "💥", 10, "enemy", "phys", 2.1, "heavy", "smash", "Golpe lento y devastador."),
  S("warcry", "Grito de Guerra", "📣", 9, "allAllies", "buff", 0, "support", "buff", "Sube el ataque del equipo.", "atkUp"),
  S("crescent", "Filo Lunar", "🌙", 18, "allEnemies", "phys", 1.3, "light", "slash", "Onda cortante en área."),
  S("ultBlade", "Corte Celestial", "🌠", 34, "enemy", "phys", 3.6, "heavy", "holy", "Tajo supremo.", "pierce"),
  S("fire", "Bola de Fuego", "🔥", 8, "enemy", "mag", 1.7, "magic", "fire", "Esfera ígnea."),
  S("bolt", "Rayo", "⚡", 11, "enemy", "mag", 1.9, "magic", "bolt", "Descarga eléctrica. Puede aturdir.", "stun", 0.25),
  S("barrier", "Barrera Arcana", "🔷", 12, "allAllies", "buff", 0, "support", "buff", "Reduce el daño recibido.", "barrier"),
  S("storm", "Tormenta Arcana", "🌪️", 22, "allEnemies", "mag", 1.3, "magic", "bolt", "Magia en área."),
  S("nova", "Supernova", "☄️", 42, "allEnemies", "mag", 2.3, "magic", "fire", "Explosión estelar."),
  S("aimed", "Disparo Certero", "🎯", 5, "enemy", "phys", 1.6, "ranged", "arrow", "Flecha precisa."),
  S("rain", "Lluvia de Flechas", "🏹", 16, "allEnemies", "phys", 1.2, "ranged", "arrow", "Flechas en área."),
  S("parrow", "Flecha Venenosa", "🧪", 9, "enemy", "phys", 1.2, "ranged", "poison", "Envenena al objetivo.", "poison", 0.9),
  S("snipe", "Tiro Mortal", "💀", 24, "enemy", "phys", 3, "ranged", "arrow", "Tiro que ignora defensa.", "pierce"),
  S("quick", "Estocada Veloz", "💨", 4, "enemy", "phys", 1.35, "light", "slash", "Ataque rápido."),
  S("pblade", "Daga Venenosa", "🧪", 9, "enemy", "phys", 1.3, "light", "poison", "Envenena.", "poison", 0.9),
  S("smoke", "Cortina de Humo", "🌫️", 10, "allEnemies", "debuff", 0, "support", "dark", "Ralentiza a los enemigos.", "slow", 0.85),
  S("backstab", "Puñalada Trapera", "🗡️", 15, "enemy", "phys", 2.8, "heavy", "slash", "Golpe letal por la espalda.", "pierce"),
  S("dance", "Danza de Cuchillas", "🌀", 26, "allEnemies", "phys", 1.7, "light", "slash", "Torbellino de filos."),
  S("heal", "Curar", "💚", 8, "ally", "heal", 2.2, "support", "heal", "Restaura salud."),
  S("healAll", "Curación Grupal", "💞", 20, "allAllies", "heal", 1.5, "support", "heal", "Cura a todo el equipo."),
  S("shield", "Escudo Sagrado", "🔰", 10, "ally", "buff", 0, "support", "buff", "Protege a un aliado.", "shield"),
  S("holy", "Luz Sagrada", "☀️", 9, "enemy", "mag", 1.6, "magic", "holy", "Daño sagrado."),
  S("revive", "Resurrección", "🕊️", 40, "deadAlly", "heal", 1.5, "support", "holy", "Revive a un aliado caído."),
  S("bash", "Golpe de Escudo", "🛡️", 6, "enemy", "phys", 1.1, "heavy", "smash", "Puede aturdir.", "stun", 0.45),
  S("taunt", "Provocar", "😤", 4, "self", "buff", 0, "support", "buff", "Atrae los ataques enemigos.", "taunt"),
  S("guard", "Muro de Hierro", "🏰", 14, "allAllies", "buff", 0, "support", "buff", "El equipo se protege.", "guard"),
  // monstruos / héroes
  S("bite", "Mordisco", "🦷", 0, "enemy", "phys", 1, "light", "slash", "—"),
  S("claw", "Zarpazo", "🐾", 0, "enemy", "phys", 1.15, "light", "slash", "—"),
  S("slam", "Aplastar", "🔨", 6, "enemy", "phys", 1.9, "heavy", "smash", "—"),
  S("acid", "Ácido", "🧪", 6, "enemy", "mag", 1.1, "magic", "poison", "—", "poison", 0.8),
  S("howl", "Aullido", "📣", 5, "self", "buff", 0, "support", "buff", "—", "atkUp"),
  S("flame", "Aliento Ígneo", "🔥", 10, "allEnemies", "mag", 1.1, "magic", "fire", "—"),
  S("drainM", "Drenar", "🩸", 8, "enemy", "mag", 1.1, "magic", "dark", "—", "drain"),
  S("roar", "Rugido Atronador", "😱", 8, "enemy", "phys", 0.8, "heavy", "smash", "—", "stun", 0.6),
  S("curse", "Maldición", "☠️", 8, "allEnemies", "debuff", 0, "support", "dark", "—", "slow", 0.7),
  S("dodge", "Postura Evasiva", "🌬️", 4, "self", "buff", 0, "support", "buff", "El siguiente golpe físico falla.", "dodge"),
  S("ward", "Contramagia", "🔮", 5, "self", "buff", 0, "support", "buff", "Reduce el daño mágico recibido.", "ward"),
  S("pierce", "Estocada Perforante", "🔱", 8, "enemy", "phys", 1.6, "heavy", "arrow", "—", "pierce"),
  S("apoc", "Apocalipsis", "🌑", 20, "allEnemies", "mag", 1.9, "magic", "dark", "—"),
].map((s) => [s.id, s]));
export const skillsFor = (cls: ClassId, level: number): string[] => CLASSES[cls].kit.filter(([l]) => level >= l).map(([, id]) => id);

// ---------- OBJETOS ----------
export interface Item { id: string; name: string; icon: string; desc: string; price: number; heal?: number; mp?: number; revive?: boolean; cure?: boolean; bomb?: boolean }
export const ITEMS: Record<string, Item> = Object.fromEntries([
  { id: "pot_s", name: "Poción menor", icon: "🧪", desc: "Restaura 60 PS.", price: 40, heal: 60 },
  { id: "pot_m", name: "Poción", icon: "🧪", desc: "Restaura 200 PS.", price: 200, heal: 200 },
  { id: "pot_l", name: "Gran Poción", icon: "⚗️", desc: "Restaura 600 PS.", price: 900, heal: 600 },
  { id: "pot_x", name: "Elixir Vital", icon: "💖", desc: "Restaura 2000 PS.", price: 4500, heal: 2000 },
  { id: "eth_s", name: "Éter menor", icon: "💧", desc: "Restaura 30 PM.", price: 60, mp: 30 },
  { id: "eth_m", name: "Éter", icon: "💧", desc: "Restaura 100 PM.", price: 320, mp: 100 },
  { id: "eth_l", name: "Gran Éter", icon: "🌊", desc: "Restaura 300 PM.", price: 1500, mp: 300 },
  { id: "rev", name: "Pluma de Fénix", icon: "🪶", desc: "Revive con 50% PS.", price: 900, revive: true },
  { id: "anti", name: "Antídoto", icon: "🍃", desc: "Cura veneno.", price: 50, cure: true },
  { id: "bomb", name: "Bomba Arcana", icon: "💣", desc: "Daña a todos los enemigos.", price: 250, bomb: true },
].map((i) => [i.id, i]));

export type Slot = "weapon" | "armor" | "charm";
export interface Equip { id: string; name: string; slot: Slot; wtype?: "blade" | "staff" | "bow" | "dagger"; tier: number; atk: number; def: number; mag: number; spd: number; hp: number; price: number }
const MATS = ["Madera", "Hierro", "Acero", "Plata", "Mithril", "Orichalco", "Adamantita", "Estelar", "Dracónico", "Celestial", "Primordial", "Divino"];
export const EQUIP: Record<string, Equip> = {};
const WN: Record<string, string> = { blade: "Espada", staff: "Báculo", bow: "Arco", dagger: "Daga" };
for (let t = 0; t < 12; t++) {
  const m = MATS[t]; const mult = Math.pow(2.3, t);
  (["blade", "staff", "bow", "dagger"] as const).forEach((w) => {
    const id = `w_${w}_${t}`;
    EQUIP[id] = { id, name: `${WN[w]} de ${m}`, slot: "weapon", wtype: w, tier: t, atk: w === "staff" ? 0 : Math.round((w === "dagger" ? 3 : 4) + t * 7), mag: w === "staff" ? 5 + t * 8 : 0, def: 0, spd: w === "dagger" ? 1 + t : w === "bow" ? 1 + Math.round(t * 0.5) : 0, hp: 0, price: Math.round(150 * mult) };
  });
  EQUIP[`a_${t}`] = { id: `a_${t}`, name: `Armadura de ${m}`, slot: "armor", tier: t, atk: 0, mag: 0, spd: 0, def: 3 + t * 5, hp: t * 12, price: Math.round(180 * mult) };
  EQUIP[`c_${t}`] = { id: `c_${t}`, name: `Amuleto de ${m}`, slot: "charm", tier: t, atk: 0, def: Math.round(t * 1.2), mag: 2 + t * 3, spd: 1 + Math.round(t * 0.8), hp: 10 + t * 14, price: Math.round(140 * mult) };
}
export const weaponIdFor = (wtype: string, tier: number) => `w_${wtype}_${tier}`;

// ---------- MONSTRUOS ----------
export type Biome = "forest" | "dungeon" | "ruins" | "abyss" | "town";
export interface MonsterTpl { id: string; name: string; art: string; hp: number; atk: number; def: number; mag: number; spd: number; skills: string[]; drop: { name: string; value: number }; intel: number; caution: number; learn: number; biomes: Biome[]; color: string }
const M = (id: string, name: string, art: string, color: string, hp: number, atk: number, def: number, mag: number, spd: number, skills: string[], drop: [string, number], intel: number, biomes: Biome[], learn = 0): MonsterTpl =>
  ({ id, name, art, color, hp, atk, def, mag, spd, skills, drop: { name: drop[0], value: drop[1] }, intel, caution: 0.2, learn, biomes });
export const MONSTERS: MonsterTpl[] = [
  M("slime", "Limo Gelatinoso", "slime", "#6fd36f", 0.9, 0.8, 0.8, 0.6, 0.7, ["bite", "acid"], ["Gel viscoso", 6], 0.1, ["forest", "dungeon"]),
  M("wolf", "Lobo Sombrío", "wolf", "#7a8296", 0.9, 1.1, 0.9, 0.5, 1.4, ["bite", "claw", "howl"], ["Colmillo de lobo", 10], 0.3, ["forest"]),
  M("goblin", "Goblin Saqueador", "goblin", "#7bbf4a", 0.9, 1.0, 0.9, 0.6, 1.1, ["claw", "slam", "dodge"], ["Oreja de goblin", 9], 0.35, ["forest", "dungeon", "ruins"], 0.3),
  M("bat", "Murciélago Abismal", "bat", "#8a6fd0", 0.7, 0.9, 0.6, 0.8, 1.6, ["bite", "drainM"], ["Ala membranosa", 8], 0.25, ["dungeon", "abyss"]),
  M("skeleton", "Esqueleto Guerrero", "skeleton", "#e6e2d0", 1.0, 1.1, 1.1, 0.6, 0.9, ["claw", "slam", "pierce"], ["Hueso antiguo", 12], 0.4, ["ruins", "dungeon", "abyss"], 0.3),
  M("golem", "Gólem de Piedra", "golem", "#9a8f80", 1.8, 1.1, 1.8, 0.4, 0.4, ["slam", "roar", "ward"], ["Núcleo rúnico", 28], 0.3, ["ruins", "dungeon"]),
  M("spider", "Araña Tejevenenos", "spider", "#5a3a6a", 0.9, 1.0, 0.8, 0.9, 1.2, ["bite", "acid", "curse"], ["Seda venenosa", 14], 0.4, ["forest", "dungeon", "abyss"]),
  M("wisp", "Fuego Fatuo", "wisp", "#6fd0ff", 0.7, 0.6, 0.6, 1.5, 1.3, ["flame", "ward", "drainM"], ["Esencia espectral", 18], 0.5, ["ruins", "abyss", "forest"], 0.4),
  M("drake", "Wyvern Rapaz", "drake", "#d0553f", 1.4, 1.3, 1.2, 1.0, 1.1, ["claw", "flame", "roar"], ["Escama de wyvern", 40], 0.55, ["ruins", "abyss", "forest"], 0.4),
  M("demon", "Demonio Menor", "demon", "#b03a5a", 1.3, 1.3, 1.0, 1.4, 1.0, ["claw", "flame", "curse", "drainM"], ["Cuerno infernal", 50], 0.65, ["abyss", "ruins"], 0.5),
  ...EXTRA_MONSTERS,
];
export const MAT_VALUE: Record<string, number> = Object.fromEntries(MONSTERS.map((m) => [m.drop.name, m.drop.value]));
