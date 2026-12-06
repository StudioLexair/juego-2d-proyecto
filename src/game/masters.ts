// Apariencia determinista de los maestros y miembros de gremio (chibi vectorial 64x64).
import type { Look } from "./core";

const HAIR = ["#ff7fb0", "#38c8f0", "#8fe07a", "#f0c040", "#6a4fd0", "#22273a", "#7a4a2a", "#f6f2ff", "#b8402a", "#5ad0c0"];
const EYES = ["#ff5a9a", "#3a7ae0", "#2fa84f", "#ffd23a", "#b04fff", "#e03a3a", "#5ac8ff"];
const ROBE = ["#8a5be0", "#2a3f6a", "#4fbf6f", "#d0556f", "#e0b53a", "#4f6fe0", "#8a4a2a", "#2a5a5a"];
const SKIN = ["#ffe8d8", "#ffe0c8", "#f4d2b0", "#e6b890", "#c58c5e"];

function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
const pickAt = <T,>(arr: T[], h: number, salt = 0) => arr[(h >>> (salt * 5)) % arr.length];

const OUTFITS: Look["outfit"][] = ["robe", "leather", "coat", "noble", "cleric", "armor"];
const WEAPONS: Look["weapon"][] = ["staff", "dagger", "book", "sword", "shield", "bow"];
const ACCS: Look["acc"][] = ["none", "hat", "headband", "cape", "ribbon", "none", "halo"];

const MASTER_SPRITES: Record<string, string> = {
  aventureros: "npc_odalys", ladrones: "npc_velvet", comerciantes: "npc_ambrose",
  magos: "npc_ysolde", artesanos: "npc_durin", sanadores: "npc_maelis",
  exploradores: "npc_ilyra", informantes: "npc_susurro", alquimistas: "npc_flamel",
  cazadores: "npc_skadi", mercenarios: "npc_rhogar", navegantes: "npc_nerea",
};
const MASTER_MEMBERS: Record<string, string> = {
  "aventureros|Odalys Verhart": "npc_odalys", "ladrones|Velvet": "npc_velvet",
  "comerciantes|Ambrose Quill": "npc_ambrose", "magos|Ysolde Varn": "npc_ysolde",
  "artesanos|Durin Cobrefuego": "npc_durin", "sanadores|Maelis": "npc_maelis",
  "exploradores|Ilyra Windfoot": "npc_ilyra", "informantes|El Susurro": "npc_susurro",
  "alquimistas|Flamel Orr": "npc_flamel", "cazadores|Skadi": "npc_skadi",
  "mercenarios|Rhogar Valk": "npc_rhogar", "navegantes|Nerea Coralgrey": "npc_nerea",
};

export function memberLook(seed: string): Look {
  const h = hash(seed);
  return {
    skin: pickAt(SKIN, h, 0),
    hair: pickAt(HAIR, h, 1),
    hairStyle: h % 6,
    eyes: pickAt(EYES, h, 2),
    c1: pickAt(ROBE, h, 3),
    c2: pickAt(["#ffe9a8", "#fff0f6", "#c8d4ff", "#d8d0c0"], h, 2),
    outfit: pickAt(OUTFITS, h, 1),
    weapon: pickAt(WEAPONS, h, 2),
    acc: pickAt(ACCS, h, 3),
    // El miembro destacado y la gran maestra son la misma persona.
    ...(MASTER_MEMBERS[seed] ? { spriteId: MASTER_MEMBERS[seed] } : {}),
  };
}

// El maestro del gremio recibe un aura de su color de gremio
export const GUILD_AURA: Record<string, string> = {
  aventureros: "#f3c969", ladrones: "#b04fff", comerciantes: "#e0b53a", magos: "#7ab8ff",
  artesanos: "#e07a3a", sanadores: "#7af0a0", exploradores: "#5ad0c0", informantes: "#9aa8ff",
  alquimistas: "#a0e05a", mercenarios: "#e05555", cazadores: "#c88a4a", navegantes: "#4fa8e0",
};
export function masterLook(id: string, name: string): Look {
  return { ...memberLook(id + "|" + name), aura: GUILD_AURA[id], ...(MASTER_SPRITES[id] ? { spriteId: MASTER_SPRITES[id] } : {}) };
}
