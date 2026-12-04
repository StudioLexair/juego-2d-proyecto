import type { ClassId, Look, Skill } from "./core";

export interface DivineWeaponDef {
  id: string;
  name: string;
  typeLabel: string;
  icon: string;
  desc: string;
  skillId: string;
  baseAtk: number;
  baseMag: number;
  baseDef: number;
  baseSpd: number;
  baseHp: number;
  growAtk: number;
  growMag: number;
  growDef: number;
  growSpd: number;
  growHp: number;
}

export type TrinityRole = "Tanque" | "Sanador" | "DPS";

export type CompanionArchetypeId =
  | "comp_tank"
  | "comp_healer"
  | "comp_blade"
  | "comp_rogue"
  | "comp_archer"
  | "comp_mage";

export interface CompanionTpl {
  id: string;
  name: string;
  roleTitle: string;
  trinityRole: TrinityRole;
  archetypeId: CompanionArchetypeId;
  cls: ClassId;
  look: Look;
}

export type HeroGoal = "rank" | "wealth" | "explore" | "hunt" | "protect" | "knowledge";

export interface EarthHeroDef {
  id: string;
  name: string;
  gender: "M" | "F";
  age: number;
  title: string;
  earthRole: string;
  earthBio: string;
  cls: ClassId;
  sponsorRealm: string;
  sponsorRuler: string;
  sponsorGuild: string;
  homeRegion: string; // región asignada tras partir del Reino Central
  look: Look;
  divineWeapon: DivineWeaponDef;
  companions: CompanionTpl[]; // 4 compañeros fijos asignados (Grupo de 5 = 1 Tanque + 1 Sanador + 3 DPS)
  personality: { ambition: number; caution: number; greed: number; honor: number; curiosity: number };
  goal: HeroGoal;
  goalText: string;
  intel: number;
}

// Habilidades únicas de las 13 Armas Divinas
export const DIVINE_SKILLS: Skill[] = [
  { id: "div_helios", name: "Tajo del Sol Naciente", icon: "sk_helios", mp: 12, target: "allEnemies", kind: "phys", power: 1.85, cat: "heavy", fx: "holy", desc: "Arma Divina Helios: onda solar que abrasa a todos los enemigos." },
  { id: "div_aegis", name: "Égida de las Estrellas", icon: "sacredshield", mp: 11, target: "allAllies", kind: "buff", power: 0, cat: "support", fx: "holy", effect: "barrier", desc: "Arma Divina Aegis: alza un domo astral que protege a todo el escuadrón." },
  { id: "div_longinus", name: "Perforación Celeste", icon: "trident", mp: 11, target: "enemy", kind: "phys", power: 2.35, cat: "heavy", fx: "bolt", effect: "pierce", desc: "Arma Divina Longinus: estocada relámpago que ignora la defensa." },
  { id: "div_ignis", name: "Puño Cataclísmico", icon: "fireball", mp: 12, target: "enemy", kind: "phys", power: 2.2, cat: "heavy", fx: "fire", effect: "stun", chance: 0.45, desc: "Arma Divina Ignis: impacto volcánico capaz de aturdir al enemigo." },
  { id: "div_codex", name: "Constelación del Juicio", icon: "nova", mp: 14, target: "allEnemies", kind: "mag", power: 1.95, cat: "magic", fx: "bolt", desc: "Arma Divina Codex: invoca meteoros estelares sobre todos los rivales." },
  { id: "div_nyx", name: "Danza del Eclipse", icon: "backstab", mp: 10, target: "enemy", kind: "phys", power: 2.25, cat: "light", fx: "dark", effect: "poison", chance: 0.85, desc: "Arma Divina Nyx & Erebus: corte doble sombrío que envenena." },
  { id: "div_zephyr", name: "Flecha del Viento Divino", icon: "arrows", mp: 11, target: "allEnemies", kind: "phys", power: 1.75, cat: "ranged", fx: "arrow", effect: "slow", chance: 0.55, desc: "Arma Divina Céfiro: ráfaga esmeralda que hiere y frena a los enemigos." },
  { id: "div_lumina", name: "Milagro de la Aurora", icon: "healall", mp: 14, target: "allAllies", kind: "heal", power: 1.95, cat: "support", fx: "heal", desc: "Arma Divina Lumina: luz cálida que restaura la salud de todo el escuadrón." },
  { id: "div_murakumo", name: "Corte del Cero Absoluto", icon: "ice", mp: 11, target: "enemy", kind: "phys", power: 2.2, cat: "light", fx: "ice", effect: "slow", chance: 0.75, desc: "Arma Divina Murakumo: desenvaine glacial que congela el ritmo rival." },
  { id: "div_ouroboros", name: "Lluvia del Firmamento", icon: "meteor", mp: 15, target: "allEnemies", kind: "mag", power: 2.0, cat: "magic", fx: "fire", desc: "Arma Divina Ouroboros: desata fuego astral sobre las filas enemigas." },
  { id: "div_andromeda", name: "Prisión de Nebulosa", icon: "chains", mp: 11, target: "allEnemies", kind: "phys", power: 1.65, cat: "light", fx: "dark", effect: "stun", chance: 0.3, desc: "Arma Divina Andrómeda: cadenas estelares que azotan y pueden aturdir." },
  { id: "div_orfeo", name: "Sinfonía del Renacer", icon: "halo", mp: 13, target: "allAllies", kind: "buff", power: 0, cat: "support", fx: "holy", effect: "atkUp", desc: "Arma Divina Orfeo: melodía celestial que inspira el ataque de todos." },
  { id: "div_nemesis", name: "Cosecha Carmesí", icon: "crescent", mp: 12, target: "enemy", kind: "phys", power: 2.15, cat: "heavy", fx: "dark", effect: "drain", desc: "Arma Divina Némesis: tajo de guadaña que absorbe vitalidad para curarte." },
];

/**
 * 6 Arquetipos Visuales de Compañeros de Gremio:
 * Permiten reutilizar sprites entre los 13 héroes (6 sets en vez de 52+),
 * garantizando que dentro de un mismo Grupo de 5 NUNCA se repita el mismo aspecto
 * y se cumpla siempre la Trinidad Táctica (1 Tanque + 1 Sanador + 3 DPS).
 */
export const COMPANION_ARCHETYPES: Record<
  CompanionArchetypeId,
  { cls: ClassId; trinityRole: TrinityRole; archetypeLabel: string; look: Look }
> = {
  comp_tank: {
    cls: "tank",
    trinityRole: "Tanque",
    archetypeLabel: "Baluarte Jurado",
    look: {
      skin: "#ecc29e",
      hair: "#6b4428",
      hairStyle: 4,
      eyes: "#3a7ae0",
      c1: "#4a5f88",
      c2: "#f3c969",
      outfit: "armor",
      weapon: "shield",
      acc: "cape",
      spriteId: "comp_tank",
    },
  },
  comp_healer: {
    cls: "healer",
    trinityRole: "Sanador",
    archetypeLabel: "Clériga del Alba",
    look: {
      skin: "#ffead8",
      hair: "#ffd47e",
      hairStyle: 1,
      eyes: "#4ea8ff",
      c1: "#f8fafc",
      c2: "#7ec8ff",
      outfit: "cleric",
      weapon: "staff",
      acc: "ribbon",
      spriteId: "comp_healer",
    },
  },
  comp_blade: {
    cls: "blade",
    trinityRole: "DPS",
    archetypeLabel: "Campeón de Acero",
    look: {
      skin: "#e6b890",
      hair: "#b83e2c",
      hairStyle: 5,
      eyes: "#d86a28",
      c1: "#7a2e2e",
      c2: "#f0c468",
      outfit: "armor",
      weapon: "greatsword",
      acc: "headband",
      spriteId: "comp_blade",
    },
  },
  comp_rogue: {
    cls: "rogue",
    trinityRole: "DPS",
    archetypeLabel: "Sombra Veloz",
    look: {
      skin: "#eab894",
      hair: "#2e2838",
      hairStyle: 3,
      eyes: "#f0b840",
      c1: "#342c48",
      c2: "#c098f8",
      outfit: "coat",
      weapon: "dagger",
      acc: "headband",
      spriteId: "comp_rogue",
    },
  },
  comp_archer: {
    cls: "archer",
    trinityRole: "DPS",
    archetypeLabel: "Tiradora Silvana",
    look: {
      skin: "#f6d8be",
      hair: "#4c8c58",
      hairStyle: 2,
      eyes: "#4fbf6f",
      c1: "#2f6444",
      c2: "#e8dc98",
      outfit: "leather",
      weapon: "bow",
      acc: "elf",
      spriteId: "comp_archer",
    },
  },
  comp_mage: {
    cls: "mage",
    trinityRole: "DPS",
    archetypeLabel: "Arcanista Astral",
    look: {
      skin: "#ffe8dc",
      hair: "#7a5af0",
      hairStyle: 2,
      eyes: "#d06aff",
      c1: "#3e2c7c",
      c2: "#f4dcff",
      outfit: "robe",
      weapon: "book",
      acc: "hat",
      spriteId: "comp_mage",
    },
  },
};

const GC = (
  id: string,
  name: string,
  roleTitle: string,
  archetypeId: CompanionArchetypeId
): CompanionTpl => {
  const arch = COMPANION_ARCHETYPES[archetypeId];
  return {
    id,
    name,
    roleTitle,
    trinityRole: arch.trinityRole,
    archetypeId,
    cls: arch.cls,
    look: { ...arch.look },
  };
};

export function heroTrinityRole(cls: ClassId): TrinityRole {
  if (cls === "tank") return "Tanque";
  if (cls === "healer") return "Sanador";
  return "DPS";
}

// ============ LOS 13 AMIGOS DE LA TIERRA (7 CHICOS + 6 CHICAS, 18 A 22 AÑOS) ============
export const EARTH_HEROES: EarthHeroDef[] = [
  // --- 7 CHICOS ---
  {
    id: "ren",
    name: "Ren Takahashi",
    gender: "M",
    age: 21,
    title: "Portador de la Espada Solar",
    earthRole: "21 años · Estudiante de ingeniería y conductor de la guagua",
    earthBio: "Responsable y sereno. Consiguió el permiso para conducir la guagua rumbo a la casa de campo y luchó con el volante hasta el último instante en el barranco.",
    cls: "blade",
    sponsorRealm: "Reino Central de Valtheris",
    sponsorRuler: "Rey Aldric IV de la Corona",
    sponsorGuild: "aventureros",
    homeRegion: "valtheris",
    intel: 0.85,
    look: { skin: "#f4d2b0", hair: "#1f2638", hairStyle: 0, eyes: "#f0a830", c1: "#243b7a", c2: "#ffe28a", outfit: "noble", weapon: "sword", acc: "cape", aura: "#ffd25a", spriteId: "ren" },
    divineWeapon: {
      id: "dw_helios", name: "Helios, Espada del Alba", typeLabel: "Espada Divina", icon: "sword",
      desc: "Hoja sagrada forjada con el primer rayo de Aurelion. Evoluciona al absorber experiencia en combate.",
      skillId: "div_helios", baseAtk: 7, baseMag: 3, baseDef: 3, baseSpd: 2, baseHp: 18, growAtk: 3.2, growMag: 1.1, growDef: 1.2, growSpd: 0.5, growHp: 9,
    },
    companions: [
      GC("ren_c1", "Sir Caelum", "Guardia Real de Aurelia", "comp_tank"),
      GC("ren_c2", "Varek", "Arquero Montaraz", "comp_archer"),
      GC("ren_c3", "Lyra", "Sacerdotisa de la Corona", "comp_healer"),
      GC("ren_c4", "Iris", "Maga de la Corte", "comp_mage"),
    ],
    personality: { ambition: 0.75, caution: 0.65, greed: 0.1, honor: 0.95, curiosity: 0.6 },
    goal: "protect",
    goalText: "Proteger a sus doce amigos y mantener la paz entre los reinos.",
  },
  {
    id: "liam",
    name: "Liam Vance",
    gender: "M",
    age: 20,
    title: "Portador del Baluarte Astral",
    earthRole: "20 años · Copiloto del viaje y alma del grupo",
    earthBio: "Iba de copiloto poniendo música y haciendo reír a todos en la subida a la montaña. En Aurelion juró convertirse en el escudo que jamás vuelva a fallar.",
    cls: "tank",
    sponsorRealm: "Reino de Nórdheim",
    sponsorRuler: "Reina Guerrera Freya de Nórdheim",
    sponsorGuild: "mercenarios",
    homeRegion: "nordheim",
    intel: 0.75,
    look: { skin: "#f6d4b8", hair: "#d88438", hairStyle: 5, eyes: "#38a8f0", c1: "#2d527c", c2: "#cde8ff", outfit: "armor", weapon: "shield", acc: "cape", aura: "#7fd8ff", spriteId: "liam" },
    divineWeapon: {
      id: "dw_aegis", name: "Aegis Astral", typeLabel: "Escudo Divino", icon: "sacredshield",
      desc: "Baluarte indestructible bendecido por las estrellas del norte. Protege a todo el escuadrón.",
      skillId: "div_aegis", baseAtk: 5, baseMag: 2, baseDef: 8, baseSpd: 1, baseHp: 32, growAtk: 2.2, growMag: 0.8, growDef: 3.4, growSpd: 0.3, growHp: 15,
    },
    companions: [
      GC("liam_c1", "Torvald", "Campeón de Escarcha", "comp_blade"),
      GC("liam_c2", "Kara", "Exploradora de Clanes", "comp_rogue"),
      GC("liam_c3", "Soren", "Clériga Rúnica", "comp_healer"),
      GC("liam_c4", "Astrid", "Cazadora Boreal", "comp_archer"),
    ],
    personality: { ambition: 0.65, caution: 0.55, greed: 0.15, honor: 0.95, curiosity: 0.55 },
    goal: "protect",
    goalText: "Contener las amenazas del norte junto al escuadrón de Nórdheim.",
  },
  {
    id: "kaelen",
    name: "Kaelen Moreau",
    gender: "M",
    age: 22,
    title: "Portador de la Lanza del Horizonte",
    earthRole: "22 años · El mayor del grupo y organizador del campamento",
    earthBio: "Estudiante de historia, sereno y calculador. Llevaba la ruta impresa y el botiquín del viaje; ahora lidera con táctica impecable.",
    cls: "blade",
    sponsorRealm: "Principado de Orlen",
    sponsorRuler: "Gran Maestra Odalys Verhart",
    sponsorGuild: "exploradores",
    homeRegion: "orlen",
    intel: 0.92,
    look: { skin: "#f0CEAC", hair: "#3d4c63", hairStyle: 3, eyes: "#48d0b0", c1: "#234a52", c2: "#d8f6ee", outfit: "coat", weapon: "spear", acc: "cape", aura: "#5af0d0", spriteId: "kaelen" },
    divineWeapon: {
      id: "dw_longinus", name: "Longinus, Lanza del Horizonte", typeLabel: "Lanza Divina", icon: "trident",
      desc: "Lanza relámpago capaz de atravesar cualquier coraza sin perder velocidad.",
      skillId: "div_longinus", baseAtk: 8, baseMag: 2, baseDef: 3, baseSpd: 4, baseHp: 16, growAtk: 3.3, growMag: 0.9, growDef: 1.3, growSpd: 0.8, growHp: 8,
    },
    companions: [
      GC("kae_c1", "Darian", "Vanguardia de Orlen", "comp_tank"),
      GC("kae_c2", "Riven", "Batidor de Caminos", "comp_rogue"),
      GC("kae_c3", "Nessa", "Sanadora de Campaña", "comp_healer"),
      GC("kae_c4", "Talia", "Arcanista Cartógrafa", "comp_mage"),
    ],
    personality: { ambition: 0.7, caution: 0.8, greed: 0.2, honor: 0.85, curiosity: 0.9 },
    goal: "explore",
    goalText: "Cartografiar las veinticuatro regiones y dar con todos sus amigos.",
  },
  {
    id: "dante",
    name: "Dante Bellini",
    gender: "M",
    age: 19,
    title: "Portador de los Puños del Titán",
    earthRole: "19 años · Deportista incansable de espíritu ardiente",
    earthBio: "Pura energía y coraje. Iba admirando las cumbres por la ventana antes del accidente; en este mundo canaliza el fuego volcánico con sus propias manos.",
    cls: "tank",
    sponsorRealm: "Reino Forjador de Kharzun",
    sponsorRuler: "Maestro Forjador Durin Cobrefuego",
    sponsorGuild: "artesanos",
    homeRegion: "kharzun",
    intel: 0.7,
    look: { skin: "#e6b68a", hair: "#9e2a22", hairStyle: 5, eyes: "#ff8828", c1: "#7a2420", c2: "#ffc868", outfit: "armor", weapon: "greatsword", acc: "headband", aura: "#ff7a38", spriteId: "dante" },
    divineWeapon: {
      id: "dw_ignis", name: "Ignis, Guanteletes del Titán", typeLabel: "Guanteletes Divinos", icon: "fireball",
      desc: "Brazales sagrados de magma vivo que convierten cada embestida en un terremoto ígneo.",
      skillId: "div_ignis", baseAtk: 8, baseMag: 2, baseDef: 6, baseSpd: 2, baseHp: 26, growAtk: 3.0, growMag: 0.8, growDef: 2.6, growSpd: 0.4, growHp: 13,
    },
    companions: [
      GC("dan_c1", "Kael", "Herrero de Batalla", "comp_blade"),
      GC("dan_c2", "Sylva", "Ballestera de la Fragua", "comp_archer"),
      GC("dan_c3", "Rhea", "Clériga de la Fragua", "comp_healer"),
      GC("dan_c4", "Mina", "Alquimista de Fuego", "comp_mage"),
    ],
    personality: { ambition: 0.85, caution: 0.35, greed: 0.25, honor: 0.85, curiosity: 0.5 },
    goal: "hunt",
    goalText: "Abatir a los colosos de las profundidades y superar sus límites.",
  },
  {
    id: "sora",
    name: "Sora Hoshino",
    gender: "M",
    age: 18,
    title: "Portador del Grimorio del Cosmos",
    earthRole: "18 años · Aficionado a la astronomía; llevaba su telescopio al campamento",
    earthBio: "Curioso y soñador, conocía cada constelación de memoria. El Dios de Aurelion puso en sus manos las verdaderas leyes del firmamento.",
    cls: "mage",
    sponsorRealm: "Ciudad Arcana de Arcanum",
    sponsorRuler: "Archimaga Ysolde Varn",
    sponsorGuild: "magos",
    homeRegion: "arcanum",
    intel: 0.94,
    look: { skin: "#ffe6d4", hair: "#4f62d8", hairStyle: 1, eyes: "#ffd23a", c1: "#2e2a6e", c2: "#ffe89e", outfit: "robe", weapon: "book", acc: "hat", aura: "#9a7aff", spriteId: "sora" },
    divineWeapon: {
      id: "dw_codex", name: "Codex Aeterna", typeLabel: "Grimorio Divino", icon: "book",
      desc: "Tomo flotante cuyas páginas escriben hechizos estelares a medida que su portador madura.",
      skillId: "div_codex", baseAtk: 2, baseMag: 10, baseDef: 3, baseSpd: 3, baseHp: 14, growAtk: 0.8, growMag: 4.0, growDef: 1.2, growSpd: 0.6, growHp: 7,
    },
    companions: [
      GC("sor_c1", "Orin", "Custodio del Prisma", "comp_tank"),
      GC("sor_c2", "Vael", "Espada Rúnica", "comp_blade"),
      GC("sor_c3", "Sylvi", "Acólita de Luz", "comp_healer"),
      GC("sor_c4", "Fen", "Tiradora Rúnica", "comp_archer"),
    ],
    personality: { ambition: 0.65, caution: 0.72, greed: 0.1, honor: 0.8, curiosity: 1.0 },
    goal: "knowledge",
    goalText: "Descifrar el secreto de las Trece Estrellas y del retorno a casa.",
  },
  {
    id: "noel",
    name: "Noel Richter",
    gender: "M",
    age: 21,
    title: "Portador de las Dagas del Eclipse",
    earthRole: "21 años · Músico nocturno de humor afilado y lealtad absoluta",
    earthBio: "Iba en el asiento del fondo con sus auriculares puestos. Parece despreocupado, pero haría cualquier cosa por proteger a sus amigos desde las sombras.",
    cls: "rogue",
    sponsorRealm: "Ciudades Libres de Costa Marisma",
    sponsorRuler: "Consejo de Puerto Bruma & Velvet",
    sponsorGuild: "informantes",
    homeRegion: "marisma",
    intel: 0.88,
    look: { skin: "#eed0b4", hair: "#24222e", hairStyle: 3, eyes: "#c05aff", c1: "#26203a", c2: "#b88cff", outfit: "coat", weapon: "dagger", acc: "cape", aura: "#b05aff", spriteId: "noel" },
    divineWeapon: {
      id: "dw_nyx", name: "Nyx & Erebus", typeLabel: "Dagas Gemelas Divinas", icon: "dagger",
      desc: "Hojas mellizas de sombra y plata lunar que cortan el viento antes de ser vistas.",
      skillId: "div_nyx", baseAtk: 7, baseMag: 3, baseDef: 2, baseSpd: 6, baseHp: 14, growAtk: 3.1, growMag: 1.1, growDef: 1.0, growSpd: 1.3, growHp: 7,
    },
    companions: [
      GC("noe_c1", "Garran", "Escudo del Muelle", "comp_tank"),
      GC("noe_c2", "Corvo", "Espadachín Corsario", "comp_blade"),
      GC("noe_c3", "Vela", "Boticaria del Puerto", "comp_healer"),
      GC("noe_c4", "Jace", "Tiradora de Cubierta", "comp_archer"),
    ],
    personality: { ambition: 0.72, caution: 0.75, greed: 0.45, honor: 0.65, curiosity: 0.85 },
    goal: "wealth",
    goalText: "Dominar la red de información de los puertos y velar por el grupo.",
  },
  {
    id: "aiden",
    name: "Aiden Cross",
    gender: "M",
    age: 20,
    title: "Portador del Arco de las Mil Leguas",
    earthRole: "20 años · Tirador deportivo de vista infalible",
    earthBio: "De pulso firme y mente fría; fue el primero en advertir el peligro en la curva del precipicio. Jamás yerra un disparo cuando alguien depende de él.",
    cls: "archer",
    sponsorRealm: "Reino Élfico de Sylvaris",
    sponsorRuler: "Reina Aeloria de Sylvaris",
    sponsorGuild: "cazadores",
    homeRegion: "sylvaris",
    intel: 0.84,
    look: { skin: "#f4d4b6", hair: "#4a7c58", hairStyle: 0, eyes: "#4fe07a", c1: "#28583c", c2: "#e8f4b8", outfit: "leather", weapon: "bow", acc: "cape", aura: "#6ff098", spriteId: "aiden" },
    divineWeapon: {
      id: "dw_zephyr", name: "Céfiro, Arco de las Mil Leguas", typeLabel: "Arco Divino", icon: "bow",
      desc: "Arco tallado en luz de viento eterno; sus flechas se multiplican en pleno vuelo.",
      skillId: "div_zephyr", baseAtk: 8, baseMag: 3, baseDef: 2, baseSpd: 5, baseHp: 15, growAtk: 3.2, growMag: 1.0, growDef: 1.1, growSpd: 1.1, growHp: 8,
    },
    companions: [
      GC("aid_c1", "Thalor", "Guardián del Roble", "comp_tank"),
      GC("aid_c2", "Faelan", "Sombra del Dosel", "comp_rogue"),
      GC("aid_c3", "Liriel", "Druida de Lunaria", "comp_healer"),
      GC("aid_c4", "Nyra", "Cantora Arcana", "comp_mage"),
    ],
    personality: { ambition: 0.68, caution: 0.74, greed: 0.15, honor: 0.9, curiosity: 0.72 },
    goal: "hunt",
    goalText: "Purificar los bosques antiguos y cazar a las bestias abisales.",
  },

  // --- 6 CHICAS ---
  {
    id: "aria",
    name: "Aria Lindholm",
    gender: "F",
    age: 20,
    title: "Portadora del Cetro de la Aurora",
    earthRole: "20 años · Estudiante de medicina que organizó el reencuentro",
    earthBio: "Cálida, empática y valiente; fue quien reunió a los trece amigos para aquel viaje de fin de curso. Su luz mantiene viva la esperanza de todos.",
    cls: "healer",
    sponsorRealm: "Reino de Lumen",
    sponsorRuler: "Reina Hestia de Lumen & Hermana Maelis",
    sponsorGuild: "sanadores",
    homeRegion: "lumen",
    intel: 0.86,
    look: { skin: "#ffead8", hair: "#f6cf68", hairStyle: 1, eyes: "#48a8ff", c1: "#fffaf0", c2: "#f3c969", outfit: "noble", weapon: "staff", acc: "halo", aura: "#ffe999", spriteId: "aria" },
    divineWeapon: {
      id: "dw_lumina", name: "Lumina, Cetro de la Gracia", typeLabel: "Cetro Divino", icon: "sun",
      desc: "Cetro coronado por un lucero puro que sana heridas y disipa cualquier oscuridad.",
      skillId: "div_lumina", baseAtk: 2, baseMag: 10, baseDef: 4, baseSpd: 3, baseHp: 20, growAtk: 0.8, growMag: 3.8, growDef: 1.6, growSpd: 0.6, growHp: 10,
    },
    companions: [
      GC("ari_c1", "Sir Roland", "Paladín del Alba", "comp_tank"),
      GC("ari_c2", "Maren", "Campeón Jurado", "comp_blade"),
      GC("ari_c3", "Theo", "Arquera de Hogarverde", "comp_archer"),
      GC("ari_c4", "Celina", "Hechicera Solar", "comp_mage"),
    ],
    personality: { ambition: 0.6, caution: 0.72, greed: 0.05, honor: 1.0, curiosity: 0.7 },
    goal: "protect",
    goalText: "Sanar las tierras heridas por la guerra y cuidar de sus doce amigos.",
  },
  {
    id: "yuki",
    name: "Yuki Shinohara",
    gender: "F",
    age: 19,
    title: "Portadora de la Katana Celestial",
    earthRole: "19 años · Campeona juvenil de kendo, disciplinada y leal",
    earthBio: "Seria por fuera pero profundamente protectora con sus amigas. En el último instante abrazó a Mei para intentar cubrirla de la caída.",
    cls: "blade",
    sponsorRealm: "Reino de Dracovar y las Marcas",
    sponsorRuler: "Señor Vaelor & Capitán Rhogar Valk",
    sponsorGuild: "cazadores",
    homeRegion: "marcas",
    intel: 0.87,
    look: { skin: "#fff0e6", hair: "#dcebff", hairStyle: 2, eyes: "#48b8ff", c1: "#24345c", c2: "#d8f2ff", outfit: "coat", weapon: "sword", acc: "ribbon", aura: "#88e2ff", spriteId: "yuki" },
    divineWeapon: {
      id: "dw_murakumo", name: "Murakumo, Hoja de Escarcha", typeLabel: "Katana Divina", icon: "ice",
      desc: "Katana cristalina cuyo filo congela el aire y parte la magia enemiga en dos.",
      skillId: "div_murakumo", baseAtk: 9, baseMag: 3, baseDef: 2, baseSpd: 5, baseHp: 15, growAtk: 3.5, growMag: 1.0, growDef: 1.1, growSpd: 1.0, growHp: 8,
    },
    companions: [
      GC("yuk_c1", "Garrick", "Muralla de las Marcas", "comp_tank"),
      GC("yuk_c2", "Kestrel", "Cazador de Sombras", "comp_rogue"),
      GC("yuk_c3", "Sela", "Clériga de Campaña", "comp_healer"),
      GC("yuk_c4", "Alaric", "Arcanista de Tormentas", "comp_mage"),
    ],
    personality: { ambition: 0.82, caution: 0.6, greed: 0.1, honor: 0.96, curiosity: 0.55 },
    goal: "rank",
    goalText: "Alcanzar la cima de los rangos para abrir camino seguro a sus amigos.",
  },
  {
    id: "elena",
    name: "Elena Kovács",
    gender: "F",
    age: 22,
    title: "Portadora del Báculo del Firmamento",
    earthRole: "22 años · Estudiante de física; tomó la última foto del grupo",
    earthBio: "Mente brillante y serena. Guardaba cada recuerdo de sus amigos con su cámara; en Aurelion domina la energía arcana como una ciencia exacta.",
    cls: "mage",
    sponsorRealm: "Imperio Solar de Qadresh",
    sponsorRuler: "Emperador Sahir de Qadresh",
    sponsorGuild: "alquimistas",
    homeRegion: "qadresh",
    intel: 0.96,
    look: { skin: "#ffe8da", hair: "#6c48c8", hairStyle: 1, eyes: "#e066ff", c1: "#3d2674", c2: "#ffd97d", outfit: "noble", weapon: "staff", acc: "crown", aura: "#c47aff", spriteId: "elena" },
    divineWeapon: {
      id: "dw_ouroboros", name: "Ouroboros, Báculo Estelar", typeLabel: "Báculo Divino", icon: "staff",
      desc: "Báculo de oro y zafiro eterno que canaliza tormentas astrales sin agotar el espíritu.",
      skillId: "div_ouroboros", baseAtk: 2, baseMag: 11, baseDef: 3, baseSpd: 3, baseHp: 15, growAtk: 0.7, growMag: 4.1, growDef: 1.2, growSpd: 0.6, growHp: 7,
    },
    companions: [
      GC("ele_c1", "Rashid", "Guardián del Sol", "comp_tank"),
      GC("ele_c2", "Zahra", "Campeón de Acero", "comp_blade"),
      GC("ele_c3", "Nadia", "Sacerdotisa del Zafiro", "comp_healer"),
      GC("ele_c4", "Tariq", "Arquera del Oasis", "comp_archer"),
    ],
    personality: { ambition: 0.78, caution: 0.8, greed: 0.2, honor: 0.8, curiosity: 0.98 },
    goal: "knowledge",
    goalText: "Investigar las ruinas antiguas de Aethra y Qadresh.",
  },
  {
    id: "chloe",
    name: "Chloe Dubois",
    gender: "F",
    age: 19,
    title: "Portadora de las Cadenas Estelares",
    earthRole: "19 años · Artista y acróbata llena de chispa y alegría",
    earthBio: "Iba cantando a todo pulmón en la guagua con una sonrisa contagiosa. Ágil, audaz e impredecible, convierte cada batalla en un espectáculo.",
    cls: "rogue",
    sponsorRealm: "Reino Marítimo de Thalassia",
    sponsorRuler: "Almirante Nerea Coralgrey",
    sponsorGuild: "navegantes",
    homeRegion: "thalassia",
    intel: 0.8,
    look: { skin: "#ffe6d2", hair: "#ff74a6", hairStyle: 4, eyes: "#38c8f0", c1: "#8a2f64", c2: "#ffe8f4", outfit: "coat", weapon: "dagger", acc: "ribbon", aura: "#ff8ac8", spriteId: "chloe" },
    divineWeapon: {
      id: "dw_andromeda", name: "Andrómeda, Cadenas de Luz", typeLabel: "Cadenas Divinas", icon: "chains",
      desc: "Eslabones de luz rosada que se extienden a voluntad para atrapar y quebrar filas enteras.",
      skillId: "div_andromeda", baseAtk: 7, baseMag: 4, baseDef: 3, baseSpd: 6, baseHp: 15, growAtk: 2.9, growMag: 1.4, growDef: 1.1, growSpd: 1.2, growHp: 8,
    },
    companions: [
      GC("chl_c1", "Nerón", "Baluarte del Arrecife", "comp_tank"),
      GC("chl_c2", "Caspian", "Tiradora del Mar", "comp_archer"),
      GC("chl_c3", "Marina", "Cantora del Coral", "comp_healer"),
      GC("chl_c4", "Coralia", "Maga de las Mareas", "comp_mage"),
    ],
    personality: { ambition: 0.7, caution: 0.45, greed: 0.3, honor: 0.82, curiosity: 0.92 },
    goal: "explore",
    goalText: "Surcar todos los mares e islas ocultas de Aurelion.",
  },
  {
    id: "mei",
    name: "Mei Lin",
    gender: "F",
    age: 18,
    title: "Portadora de la Reliquia Armónica",
    earthRole: "18 años · La menor del grupo; preparó la comida para todos",
    earthBio: "Dulce, observadora y con una fortaleza silenciosa sorprendente. Preparó bocadillos para los trece antes de salir; su música ahora protege vidas.",
    cls: "healer",
    sponsorRealm: "Reino Feérico del Jardín de Ámbar",
    sponsorRuler: "Corte Brillante de Ámbar",
    sponsorGuild: "comerciantes",
    homeRegion: "ambar",
    intel: 0.82,
    look: { skin: "#ffece0", hair: "#2b3a34", hairStyle: 4, eyes: "#48c878", c1: "#388e6c", c2: "#fff2c2", outfit: "cleric", weapon: "staff", acc: "ribbon", aura: "#7ef4b8", spriteId: "mei" },
    divineWeapon: {
      id: "dw_orfeo", name: "Orfeo, Lira del Viento Eterno", typeLabel: "Reliquia Armónica Divina", icon: "halo",
      desc: "Arpa astral cuyas cuerdas de jade curan el alma y multiplican el valor de sus aliados.",
      skillId: "div_orfeo", baseAtk: 3, baseMag: 9, baseDef: 4, baseSpd: 4, baseHp: 18, growAtk: 0.9, growMag: 3.6, growDef: 1.5, growSpd: 0.8, growHp: 9,
    },
    companions: [
      GC("mei_c1", "Oberon", "Caballero de Ámbar", "comp_tank"),
      GC("mei_c2", "Fiora", "Espada Primavera", "comp_blade"),
      GC("mei_c3", "Puck", "Explorador del Crepúsculo", "comp_rogue"),
      GC("mei_c4", "Lyris", "Maga de Néctar", "comp_mage"),
    ],
    personality: { ambition: 0.55, caution: 0.78, greed: 0.1, honor: 0.95, curiosity: 0.85 },
    goal: "protect",
    goalText: "Reunir noticias de los doce amigos y mantener la armonía en los caminos.",
  },
  {
    id: "valeria",
    name: "Valeria Solís",
    gender: "F",
    age: 21,
    title: "Portadora de la Guadaña del Crepúsculo",
    earthRole: "21 años · Líder estudiantil, valiente y de carácter indomable",
    earthBio: "Carismática y frontal, iba animando a Ren junto a la puerta delantera en las curvas de la montaña. Ni la muerte logró doblar su determinación.",
    cls: "blade",
    sponsorRealm: "Orden de la Torre Celeste & Corona",
    sponsorRuler: "Alto Consejo Celeste & Rey Aldric IV",
    sponsorGuild: "aventureros",
    homeRegion: "valtheris",
    intel: 0.89,
    look: { skin: "#ecc29e", hair: "#b8293d", hairStyle: 2, eyes: "#ffd23a", c1: "#5c1a2e", c2: "#ffd88a", outfit: "noble", weapon: "greatsword", acc: "cape", aura: "#ff5a7a", spriteId: "valeria" },
    divineWeapon: {
      id: "dw_nemesis", name: "Némesis, Guadaña Carmesí", typeLabel: "Guadaña Divina", icon: "crescent",
      desc: "Guadaña de filo crepuscular que siega monstruos y convierte el daño en fuerza vital.",
      skillId: "div_nemesis", baseAtk: 9, baseMag: 4, baseDef: 3, baseSpd: 4, baseHp: 18, growAtk: 3.4, growMag: 1.3, growDef: 1.2, growSpd: 0.7, growHp: 9,
    },
    companions: [
      GC("val_c1", "Seraph", "Templario Celeste", "comp_tank"),
      GC("val_c2", "Viktor", "Cazadora de Abismos", "comp_archer"),
      GC("val_c3", "Cassia", "Sacerdotisa Estelar", "comp_healer"),
      GC("val_c4", "Lyss", "Hechicera del Alba", "comp_mage"),
    ],
    personality: { ambition: 0.9, caution: 0.55, greed: 0.15, honor: 0.9, curiosity: 0.75 },
    goal: "rank",
    goalText: "Conquistar las mazmorras selladas y liderar la defensa contra el Eclipse.",
  },
];

export const EARTH_HERO_BY_ID: Record<string, EarthHeroDef> = Object.fromEntries(
  EARTH_HEROES.map((h) => [h.id, h])
);

/** Bonificación dinámica del Arma Divina según el nivel de su portador (evoluciona con EXP). */
export function divineWeaponBonus(dw: DivineWeaponDef, level: number) {
  const L = Math.max(0, level - 1);
  const stage = Math.min(12, 1 + Math.floor(level / 4));
  return {
    stage,
    nameWithStage: `${dw.name} · Despertar ${stage}`,
    atk: Math.round(dw.baseAtk + dw.growAtk * L),
    mag: Math.round(dw.baseMag + dw.growMag * L),
    def: Math.round(dw.baseDef + dw.growDef * L),
    spd: Math.round(dw.baseSpd + dw.growSpd * L),
    hp: Math.round(dw.baseHp + dw.growHp * L),
  };
}

// ============ GUION DEL PRÓLOGO CINEMÁTICO (NARRADOR + DIÁLOGOS) ============
export interface PrologueBeat {
  act: string;
  scene: "earth_bus" | "ravine_crash" | "astral_god" | "central_summon";
  speaker: string;
  role?: string;
  isNarrator?: boolean;
  sfx?: string;
  shake?: boolean;
  flash?: string;
  text: string;
}

export const PROLOGUE_SCRIPT: PrologueBeat[] = [
  // ACTO I — EL VIAJE EN LA TIERRA
  {
    act: "Acto I · El Camino a las Cumbres",
    scene: "earth_bus",
    speaker: "Narrador",
    isNarrator: true,
    text: "Antes de las espadas, de los gremios y de los trece luceros en el firmamento… hubo una tarde dorada en la Tierra y una guagua subiendo hacia las montañas.",
  },
  {
    act: "Acto I · El Camino a las Cumbres",
    scene: "earth_bus",
    speaker: "Narrador",
    isNarrator: true,
    text: "Eran trece amigos inseparables, siete chicos y seis chicas de entre dieciocho y veintidós años. Tras meses de estudio y trabajo, por fin viajaban juntos de campamento hacia una casa de campo más allá de la cordillera.",
  },
  {
    act: "Acto I · El Camino a las Cumbres",
    scene: "earth_bus",
    speaker: "Liam Vance",
    role: "Copiloto · 20 años",
    text: "¡Vamos, Ren! Admítelo: conseguir el permiso para traer la guagua entera para nosotros solos fue la jugada del siglo.",
  },
  {
    act: "Acto I · El Camino a las Cumbres",
    scene: "earth_bus",
    speaker: "Ren Takahashi",
    role: "Al volante · 21 años",
    text: "Prometí devolverla sin un rasguño, así que no me distraigas ahora. Este paso de montaña se estrecha bastante y el barranco a la derecha impone respeto.",
  },
  {
    act: "Acto I · El Camino a las Cumbres",
    scene: "earth_bus",
    speaker: "Aria Lindholm",
    role: "20 años",
    text: "Miren ese cielo entre las cumbres… Hacía tanto tiempo que no estábamos los trece juntos sin prisas. Mei trajo comida como para una semana entera.",
  },
  {
    act: "Acto I · El Camino a las Cumbres",
    scene: "earth_bus",
    speaker: "Chloe Dubois",
    role: "19 años",
    text: "¡Elena, saca otra foto antes de que anochezca! Cuando lleguemos a la casa de campo encenderemos la fogata bajo las estrellas.",
  },

  // ACTO II — EL DESFILADERO
  {
    act: "Acto II · El Desfiladero",
    scene: "ravine_crash",
    speaker: "Narrador",
    isNarrator: true,
    text: "La carretera serpenteaba al borde de un precipicio profundo, sin apenas muro que separara el asfalto del abismo. Nadie imaginaba que aquella risa compartida sería la última en su mundo.",
  },
  {
    act: "Acto II · El Desfiladero",
    scene: "ravine_crash",
    speaker: "Aiden Cross",
    role: "20 años",
    sfx: "trap",
    shake: true,
    flash: "rgba(255,90,70,.55)",
    text: "¡¿Qué fue ese estallido?! ¡Ren, cuidado, la rueda delantera derecha acaba de reventar!",
  },
  {
    act: "Acto II · El Desfiladero",
    scene: "ravine_crash",
    speaker: "Ren Takahashi",
    role: "Al volante",
    sfx: "smash",
    shake: true,
    text: "¡No responde la dirección, me arrastra hacia afuera! ¡Sujétense todos, por favor, sujétense!",
  },
  {
    act: "Acto II · El Desfiladero",
    scene: "ravine_crash",
    speaker: "Valeria Solís",
    role: "21 años",
    text: "¡El contén cede…! ¡No se suelten las manos!",
  },
  {
    act: "Acto II · El Desfiladero",
    scene: "ravine_crash",
    speaker: "Narrador",
    isNarrator: true,
    sfx: "dark",
    flash: "rgba(0,0,0,.92)",
    text: "El neumático derecho reventado lanzó la guagua más allá del contén de la carretera, precipitándola al vacío del barranco. Fue rápido. Silencioso al final. En aquella montaña de la Tierra… no quedó ningún sobreviviente.",
  },

  // ACTO III — LA COMPASIÓN DE UN DIOS
  {
    act: "Acto III · Entre Dos Mundos",
    scene: "astral_god",
    speaker: "Narrador",
    isNarrator: true,
    sfx: "holy",
    text: "Pero la oscuridad no fue el final. Lejos del tiempo, bajo un océano sereno coronado por trece estrellas doradas, trece almas jóvenes despertaron sin dolor.",
  },
  {
    act: "Acto III · Entre Dos Mundos",
    scene: "astral_god",
    speaker: "Sora Hoshino",
    role: "18 años",
    text: "¿Chicos…? ¿Están todos aquí? Recuerdo el barranco… ¿Cómo es posible que sigamos juntos?",
  },
  {
    act: "Acto III · Entre Dos Mundos",
    scene: "astral_god",
    speaker: "Aurelion, Dios del Firmamento",
    role: "Deidad de otro mundo",
    sfx: "holy",
    text: "«Os vi caer desde el otro lado del velo, jóvenes de la Tierra. Vuestro final fue inmerecido y cruel para corazones tan nobles… y no pude apartar la mirada.»",
  },
  {
    act: "Acto III · Entre Dos Mundos",
    scene: "astral_god",
    speaker: "Aurelion, Dios del Firmamento",
    role: "Deidad de otro mundo",
    text: "«No puedo devolveros a un destino ya quebrado en vuestro mundo. Pero puedo entregaros una nueva vida en el mío: un mundo vivo de magia, habilidades y bestias ancestrales que hoy necesita verdaderos héroes.»",
  },
  {
    act: "Acto III · Entre Dos Mundos",
    scene: "astral_god",
    speaker: "Aurelion, Dios del Firmamento",
    role: "Deidad de otro mundo",
    text: "«A cada uno de vosotros trece os confío un Arma Bendita única. Escuchad bien su ley divina: estas armas requieren un caudal inmenso de experiencia para despertar su poder. Si lucháis juntos, vuestras armas resonarán entre sí anulando vuestro crecimiento.»",
  },
  {
    act: "Acto III · Entre Dos Mundos",
    scene: "astral_god",
    speaker: "Kaelen Moreau",
    role: "22 años",
    text: "Entonces… ¿tendremos que separarnos al llegar, aunque estemos en el mismo mundo?",
  },
  {
    act: "Acto III · Entre Dos Mundos",
    scene: "astral_god",
    speaker: "Aurelion, Dios del Firmamento",
    role: "Deidad de otro mundo",
    text: "«Para fortalecer vuestras Armas Divinas deberéis recorrer caminos propios, mas no estaréis solos. En el corazón del continente ya os aguardan quienes caminarán a vuestro lado.»",
  },

  // ACTO IV — LA GRAN CONVOCATORIA EN EL REINO CENTRAL
  {
    act: "Acto IV · La Gran Convocatoria Central",
    scene: "central_summon",
    speaker: "Narrador",
    isNarrator: true,
    sfx: "levelup",
    flash: "rgba(243,201,105,.55)",
    text: "Un pilar de trece luces descendió sobre Aurelia, la gran capital del Reino más Central. En su salón sagrado se habían reunido por primera vez los Reyes, las Reinas y los Grandes Maestros de todos los Gremios del continente.",
  },
  {
    act: "Acto IV · La Gran Convocatoria Central",
    scene: "central_summon",
    speaker: "Rey Aldric IV",
    role: "Soberano del Reino Central",
    text: "¡Bienvenidos, Portadores de las Trece Armas Benditas! Hoy las coronas y los doce gremios dejamos atrás nuestras disputas para recibiros en el corazón de Aurelion.",
  },
  {
    act: "Acto IV · La Gran Convocatoria Central",
    scene: "central_summon",
    speaker: "Gran Maestra Odalys Verhart",
    role: "Líder del Gremio de Aventureros",
    text: "Conocemos la ley de vuestras Armas Divinas. Por ello, cada reino y cada gremio apadrinará a uno de vosotros con cuatro compañeros juramentados: un grupo táctico de cinco equilibrado entre defensa, sanación y ataque, listo para unir escuadrones en incursiones de diez o veinticinco cuando despierten los colosos.",
  },
  {
    act: "Acto IV · La Gran Convocatoria Central",
    scene: "central_summon",
    speaker: "Archimaga Ysolde Varn",
    role: "Maestra del Gremio de Magos",
    text: "Este mundo no se detiene por nadie: los reinos comercian y combaten, las mazmorras despiertan y cada uno de vuestros doce amigos forjará su propia leyenda al mismo tiempo que vosotros.",
  },
  {
    act: "Acto IV · La Gran Convocatoria Central",
    scene: "central_summon",
    speaker: "Aria Lindholm",
    role: "Mirando a sus doce amigos",
    text: "Aunque tengamos que tomar rutas distintas para hacernos fuertes… prometamos que sobreviviremos los trece y volveremos a vernos en el camino.",
  },
  {
    act: "Acto IV · La Gran Convocatoria Central",
    scene: "central_summon",
    speaker: "Ren Takahashi",
    role: "Sonriendo al grupo",
    text: "Es una promesa. Nadie se queda atrás esta vez.",
  },
  {
    act: "Acto IV · La Gran Convocatoria Central",
    scene: "central_summon",
    speaker: "Narrador",
    isNarrator: true,
    text: "Las puertas del Gran Salón se abren ante los trece jóvenes de la Tierra y sus nuevos escuadrones. Elige ahora: ¿quién de los trece eres tú?",
  },
];
