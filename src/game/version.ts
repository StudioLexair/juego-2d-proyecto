export interface ReleaseNote {
  version: string;
  title: string;
  badge?: string;
  items: string[];
}

export const GAME_VERSION = "1.2";

export const RELEASES: ReleaseNote[] = [
  {
    version: "1.2",
    title: "El Horizonte del Descanso",
    badge: "Más reciente",
    items: [
      "Nueva pantalla de carga ilustrada con los trece héroes mirando al horizonte.",
      "Nuevo emblema oficial y menú principal renovado con entrada animada.",
      "Modo sin conexión: el juego queda guardado para entrar rápido sin descargarlo otra vez.",
      "Nuevos paneles de Configuración y Novedades.",
    ],
  },
  {
    version: "1.1",
    title: "Ecos de las Mazmorras",
    items: [
      "Mazmorras explorables paso a paso con antorchas, cofres, trampas y altares.",
      "Nuevo Archivo con registro de criaturas y logros con recompensas.",
      "Mejoras visuales en los combates, nuevas criaturas y más habilidades.",
    ],
  },
  {
    version: "1.0",
    title: "Las Trece Estrellas",
    items: [
      "Aventura por turnos en un mundo vivo con 24 regiones, 12 gremios y 13 héroes.",
    ],
  },
];

const SEEN_KEY = "aur_seen_version";

export function hasUnseenNews(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) !== GAME_VERSION;
  } catch {
    return false;
  }
}

export function markNewsSeen(): void {
  try {
    localStorage.setItem(SEEN_KEY, GAME_VERSION);
  } catch {
    /* almacenamiento restringido */
  }
}
