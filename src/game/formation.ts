import type { Fighter } from "./combat";

type Placement = { left: string; bottom: string };

function priority(f: Fighter): number {
  if (f.cls === "tank") return 0;
  if (f.cls === "healer") return 3;
  if (f.cls === "archer" || f.cls === "mage" || ["bow", "staff", "book"].includes(f.look?.weapon ?? "")) return 2;
  return 1;
}

/** Posiciones estables para cada aliado: vanguardia a la derecha y apoyos detrás. */
export function allyFormation(allies: Fighter[]): Map<string, Placement> {
  const ranked = allies.map((fighter, index) => ({ fighter, index, rank: priority(fighter) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index);
  const placements = new Map<string, Placement>();
  if (ranked.length === 1) {
    placements.set(ranked[0].fighter.id, { left: "22%", bottom: "20%" });
    return placements;
  }
  // La separación de profundidad evita una fila que oculte a los miembros.
  const slots = [
    { left: "25%", bottom: "20%" },
    { left: "14%", bottom: "12%" },
    { left: "4%", bottom: "28%" },
    { left: "15%", bottom: "40%" },
    { left: "3%", bottom: "8%" },
    { left: "26%", bottom: "42%" },
    { left: "3%", bottom: "47%" },
  ];
  ranked.forEach(({ fighter }, index) => placements.set(fighter.id, slots[Math.min(index, slots.length - 1)]));
  return placements;
}
