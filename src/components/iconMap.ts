import { ITEMS, SKILLS, type Skill } from "../game/core";
import { DKIND, GUILD_BY_ID, type DKind } from "../game/data";
import type { GName, Tone } from "./GameIcons";

// Traduce datos del juego (habilidades, objetos, gremios, mazmorras) a iconos ilustrados propios.
export const skillIcon = (s: Pick<Skill, "icon"> | string): GName => (typeof s === "string" ? SKILLS[s]?.icon : s.icon) as GName ?? "star";
export const itemIcon = (id: string): GName => (ITEMS[id]?.icon as GName) ?? "potion_r";
export const guildIcon = (id: string): GName => (GUILD_BY_ID[id]?.icon as GName) ?? "building";
export const dungeonIcon = (kind: string): GName => (DKIND[kind as DKind]?.icon as GName) ?? "cave";

export const itemTone = (id: string): Tone => {
  const it = ITEMS[id]; if (!it) return "steel";
  if (it.bomb) return "fire"; if (it.revive) return "holy"; if (it.cure) return "nature"; if (it.mp) return "arcane"; if (it.heal) return "blood";
  if (it.field === "torch") return "fire"; return "gold";
};
export const guildTone = (id: string): Tone => ({ aventureros: "steel", ladrones: "dark", comerciantes: "gold", magos: "arcane", artesanos: "fire", sanadores: "nature", exploradores: "wind", informantes: "dark", alquimistas: "nature", mercenarios: "steel", cazadores: "blood", navegantes: "ice" } as Record<string, Tone>)[id] ?? "steel";
export const dungeonTone = (kind: string): Tone => ({ nat: "steel", ant: "gold", mag: "arcane", sub: "steel", mon: "blood", sel: "dark", inf: "arcane" } as Record<string, Tone>)[kind] ?? "steel";
