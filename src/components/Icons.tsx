// Set de iconos vectoriales originales (trazo 1.7, viewBox 24) — sustituye a los emoji.
import type { CSSProperties } from "react";

export type IconName =
  | "city" | "map" | "dungeon" | "party" | "heroes" | "kingdoms" | "guilds" | "chronicle"
  | "war" | "econ" | "monster" | "discovery" | "politic" | "player" | "gold" | "coin"
  | "sword" | "staff" | "bow" | "dagger" | "shield" | "potion" | "star" | "skull"
  | "location" | "book" | "flag" | "heart" | "flame" | "ice" | "bolt" | "leaf";

const P: Record<IconName, string> = {
  city: "M3 21h18M5 21V9l4-2v14M19 21V9l-4-2v14M9 21v-4h6v4M9 12h1M14 12h1",
  map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14",
  dungeon: "M4 20V9a8 8 0 0 1 16 0v11M8 20v-6a4 4 0 0 1 8 0v6M12 7v3",
  party: "M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Zm-2 6h4m-2-2v4",
  heroes: "M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8L12 3Z",
  kingdoms: "M3 8l4 4 5-7 5 7 4-4v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8Z",
  guilds: "M3 21h18M4 21V8l8-5 8 5v13M9 21v-6h6v6M8 11h1m6 0h1",
  chronicle: "M4 5a2 2 0 0 1 2-2h6v18H6a2 2 0 0 1-2-2V5Zm8-2h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6M8 8h2m-2 4h2",
  war: "M4 20 20 4M4 4l16 16M7 17l-3 3m13-13 3-3m-6 2 4 4M6 8l4 4",
  econ: "M4 17h16M6 17V9m4 8V9m4 8V9m4 8V9M4 9l8-5 8 5H4Z",
  monster: "M12 3a7 7 0 0 1 7 7v4a7 7 0 0 1-14 0v-4a7 7 0 0 1 7-7Zm-3 6v2m6-2v2m-3 5v-2m-3 4h6",
  discovery: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm3.5 6.5-2 5-5 2 2-5 5-2Z",
  politic: "M12 3v3m-7 4 7-4 7 4M4 21h16M6 21v-8m4 8v-8m4 8v-8m4 8v-8M3 10h18",
  player: "M12 2l2.4 2.4 3.3-.4.4 3.3L20.5 9.7 18.6 12l1.9 2.3-2.4 2.4-.4 3.3-3.3-.4L12 22l-2.4-2.4-3.3.4-.4-3.3L3.5 12l1.9-2.3-1.9-2.4 2.4-2.4.4-3.3 3.3.4L12 2Zm0 6v4l2.5 2",
  gold: "M12 3c4.4 0 8 1.6 8 3.5S16.4 10 12 10 4 8.4 4 6.5 7.6 3 12 3Zm8 6v4c0 2-3.6 3.5-8 3.5S4 15 4 13v-4m16 7v3c0 2-3.6 3.5-8 3.5S4 21 4 19v-6",
  coin: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v8m-2.5-6h5m-5 4h5",
  sword: "M14 3l7 0 0 7-9 9-7-7 9-9ZM5 19l-2 2m4-8 4 4",
  staff: "M12 21V9m0 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-4-3 4 3 4-3",
  bow: "M17 3a15 15 0 0 1 0 18L7 12 17 3ZM7 12H3m14-7-9 14",
  dagger: "M15 3l6 6-8 3-3-3 5-6ZM9 12l-5 5v4h4l5-5",
  shield: "M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3Z",
  potion: "M9 3h6m-3 0v5m-2-2h4m-2 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12Zm-4 8h8",
  star: "M12 3l2.9 6 6.1.9-4.5 4.3 1.1 6.3L12 17.5 6.4 20.5l1.1-6.3L3 9.9l6.1-.9L12 3Z",
  skull: "M12 3a8 8 0 0 1 8 8c0 2.4-1 3.8-2 4.8V19a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-3.2c-1-1-2-2.4-2-4.8a8 8 0 0 1 8-8Zm-3 8v2m6-2v2",
  location: "M12 21s7-6.3 7-11a7 7 0 1 0-14 0c0 4.7 7 11 7 11Zm0-8a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  book: "M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6Zm0 0v13",
  flag: "M5 21V4m0 0 12 2-3 4 3 4-12-2",
  heart: "M12 20S4 14.5 4 9a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 5.5-8 11-8 11Z",
  flame: "M12 22c4 0 7-2.7 7-6.5 0-4.5-4-6-4-10-3 1.5-4 4-4 6-1-1-2-2-2-4-2 2-4 4.6-4 8C5 19.3 8 22 12 22Z",
  ice: "M12 2v20M4 7l16 10M20 7L4 17M9 4l3 3 3-3M9 20l3-3 3 3",
  bolt: "M13 2 4 14h6l-1 8 9-12h-6l1-8Z",
  leaf: "M4 20c0-9 6-16 16-16 0 10-6 16-16 16Zm0 0C6 14 10 10 16 8",
};

export function Icon({ name, size = 20, className = "", style, strokeWidth = 1.7, fill = false }: {
  name: IconName; size?: number; className?: string; style?: CSSProperties; strokeWidth?: number; fill?: boolean;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} style={style} aria-hidden="true"
      fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round">
      <path d={P[name]} />
    </svg>
  );
}

// Mapa de clase -> icono de arma
export const CLASS_ICON: Record<string, IconName> = { blade: "sword", mage: "staff", archer: "bow", rogue: "dagger", healer: "staff", tank: "shield" };
