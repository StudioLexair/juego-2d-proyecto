import type { IconName } from "./Icons";

// Traduce datos del juego (habilidades, objetos, gremios, mazmorras) a iconos vectoriales.
type Sk = { kind?: string; cat?: string; fx?: string; id?: string };

export function skillIcon(s: Sk): IconName {
  const fx = s.fx ?? "";
  if (fx === "fire") return "flame";
  if (fx === "bolt") return "bolt";
  if (fx === "ice") return "ice";
  if (fx === "holy") return "star";
  if (fx === "dark") return "skull";
  if (fx === "slash" || fx === "smash") return "sword";
  if (fx === "buff") return "star";
  if (s.kind === "heal") return "heart";
  if (s.kind === "buff") return "star";
  if (s.kind === "mag") return "staff";
  if (s.kind === "phys") return "sword";
  return "star";
}

const ITEM_ICON: Record<string, IconName> = {
  potion: "potion", hp: "potion", ether: "potion", mp: "potion", elixir: "potion",
  rev: "star", anti: "leaf", bomb: "flame",
};
export function itemIcon(id: string, kind?: string): IconName {
  if (ITEM_ICON[id]) return ITEM_ICON[id];
  if (kind === "heal") return "heart";
  if (kind === "mp") return "bolt";
  return "potion";
}

export const GUILD_ICON: Record<string, IconName> = {
  aventureros: "sword", ladrones: "dagger", comerciantes: "coin", magos: "staff",
  artesanos: "flame", sanadores: "heart", exploradores: "discovery", informantes: "book",
  alquimistas: "potion", mercenarios: "shield", cazadores: "monster", navegantes: "map",
};
export const guildIcon = (id: string): IconName => GUILD_ICON[id] ?? "guilds";

export const DUNGEON_ICON: Record<string, IconName> = {
  natural: "leaf", antigua: "book", magica: "star", subterranea: "city",
  monstruos: "monster", sellada: "shield", infinita: "discovery", cambiente: "discovery",
};
export const dungeonIcon = (kind: string): IconName => DUNGEON_ICON[kind] ?? "dungeon";
