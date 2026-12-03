import type { Biome, ClassId, Look } from "./core";
import { EARTH_HEROES, type CompanionTpl, type DivineWeaponDef } from "./heroes13";

// ============ REGIONES ============
export type DKind = "nat" | "ant" | "mag" | "sub" | "mon" | "sel" | "inf";
export const DKIND: Record<DKind, { name: string; icon: string; desc: string }> = {
  nat: { name: "Natural", icon: "cave", desc: "Cuevas, cavernas y abismos." },
  ant: { name: "Antigua", icon: "pillars", desc: "Ruinas de civilizaciones desaparecidas." },
  mag: { name: "Mágica", icon: "crystal", desc: "Afectada por energías desconocidas." },
  sub: { name: "Subterránea", icon: "chains", desc: "Ciudades, prisiones y complejos enterrados." },
  mon: { name: "De monstruos", icon: "monsterhead", desc: "Territorio dominado por criaturas." },
  sel: { name: "Sellada", icon: "padlock", desc: "Acceso con condiciones especiales." },
  inf: { name: "Infinita", icon: "infinity", desc: "Profundidad y comportamiento extraordinarios." },
};
export type DunDef = { name: string; kind: DKind; floors: number; boss: string; secret?: boolean };
export type RegionKind = "reino" | "imperio" | "ciudades libres" | "sin gobierno" | "disputado" | "orden" | "oculto";
export interface RegionDef {
  id: string; name: string; realm: string; subs: string[]; kind: RegionKind; x: number; y: number; tier: number; biome: Biome;
  climate: string; resources: string[]; settlements: string[]; desc: string; k0: number; dungeons: DunDef[]; capital: string;
}
const D = (name: string, kind: DKind, floors: number, boss: string, secret = false): DunDef => ({ name, kind, floors, boss, secret });
export const REGIONS: RegionDef[] = [
  { id: "valtheris", name: "Valtheris", realm: "Reino de la Corona", subs: ["Ducado de Eryndor"], kind: "reino", x: 48, y: 52, tier: 0, biome: "town", climate: "Templado", resources: ["Trigo", "Hierro", "Madera"], settlements: ["Aurelia (capital)", "Puerto Alba", "Aldea Brotes"], capital: "Aurelia", desc: "El corazón de Aurelion. Aquí está la sede central del Gremio de Aventureros.", k0: 4,
    dungeons: [D("Cueva de los Limos", "nat", 3, "Rey Limo"), D("Ruinas de Eryndor", "ant", 4, "Centinela Olvidado"), D("Cripta Sellada de la Corona", "sel", 5, "Rey Espectral", true)] },
  { id: "lumen", name: "Pradera de Lumen", realm: "Reino de Lumen", subs: ["Aldeas Medianas"], kind: "reino", x: 35, y: 61, tier: 1, biome: "forest", climate: "Templado húmedo", resources: ["Cereales", "Hierbas", "Lana"], settlements: ["Hogarverde", "Molino Dorado"], capital: "Hogarverde", desc: "Colinas tranquilas con aldeas de gente amable y cosechas generosas.", k0: 3,
    dungeons: [D("Madriguera de Lobos", "mon", 3, "Alfa Sombrío"), D("Túneles del Molino", "sub", 4, "Gólem Cavador")] },
  { id: "orlen", name: "Valle Dorado", realm: "Principado de Orlen", subs: ["Marca del Trigo"], kind: "reino", x: 40, y: 44, tier: 1, biome: "forest", climate: "Templado", resources: ["Vino", "Fruta", "Cobre"], settlements: ["Orlenburg", "Viñedos Altos"], capital: "Orlenburg", desc: "Tierra fértil gobernada por príncipes mercaderes.", k0: 3,
    dungeons: [D("Bodegas Malditas", "sub", 3, "Sumiller Fantasma"), D("Gruta del Eco", "nat", 4, "Murciélago Rey")] },
  { id: "marisma", name: "Costa Marisma", realm: "Ciudades Libres del Mar", subs: ["Liga de Puertos"], kind: "ciudades libres", x: 18, y: 70, tier: 2, biome: "forest", climate: "Marítimo", resources: ["Pescado", "Sal", "Perlas"], settlements: ["Puerto Bruma", "Isla Faro"], capital: "Puerto Bruma", desc: "Puertos libres, piratas, y el comercio marítimo más activo.", k0: 2,
    dungeons: [D("Cuevas de los Contrabandistas", "nat", 4, "Capitán Cangrejo"), D("Galeón Hundido", "ant", 5, "Almirante Ahogado")] },
  { id: "sylvaris", name: "Sylvaris", realm: "Reino del Bosque", subs: ["Territorios Élficos"], kind: "reino", x: 25, y: 38, tier: 3, biome: "forest", climate: "Bosque templado", resources: ["Madera élfica", "Hierbas raras", "Savia"], settlements: ["Lunaria", "Raíz Antigua"], capital: "Lunaria", desc: "Bosques milenarios guardados por elfos y espíritus.", k0: 2,
    dungeons: [D("Corazón del Árbol Madre", "mag", 5, "Dríade Corrupta"), D("Nido de Arañas Lunares", "mon", 5, "Reina Tejeluz"), D("Santuario Sellado de Sylvaris", "sel", 6, "Guardián Ancestral", true)] },
  { id: "kharzun", name: "Montes Ferrum", realm: "Reino de Kharzun", subs: ["Clanes Enanos"], kind: "reino", x: 62, y: 40, tier: 4, biome: "dungeon", climate: "Montañoso", resources: ["Mithril", "Carbón", "Gemas"], settlements: ["Forjahondo", "Puesto Yunque"], capital: "Forjahondo", desc: "Reino enano de forjas y túneles infinitos.", k0: 2,
    dungeons: [D("Minas Abandonadas de Kharzun", "sub", 5, "Capataz Autómata"), D("Foso de la Forja Eterna", "mag", 6, "Coloso de Magma")] },
  { id: "arcanum", name: "Arcanum", realm: "Reino Arcano", subs: ["Ciudad de los Magos"], kind: "orden", x: 72, y: 30, tier: 5, biome: "ruins", climate: "Alta energía mágica", resources: ["Cristales de maná", "Tomos", "Reactivos"], settlements: ["Torre Prisma", "Biblioteca Hueca"], capital: "Torre Prisma", desc: "Ciudad de magos donde los experimentos a veces escapan.", k0: 1,
    dungeons: [D("Laboratorio Colapsado", "mag", 6, "Homúnculo Furioso"), D("Biblioteca Prohibida", "sel", 7, "Bibliotecario Eterno", true), D("Torre Cambiante", "inf", 14, "Arquitecto del Caos")] },
  { id: "qadresh", name: "Qadresh", realm: "Imperio del Desierto", subs: ["Ciudades Comerciales"], kind: "imperio", x: 78, y: 70, tier: 4, biome: "ruins", climate: "Desértico", resources: ["Especias", "Seda", "Oro"], settlements: ["Sahir", "Oasis Zafiro"], capital: "Sahir", desc: "Imperio de caravanas y bazares, nacido entre dunas.", k0: 2,
    dungeons: [D("Tumbas del Faraón Solar", "ant", 6, "Faraón Solar"), D("Nido de Escorpiones", "mon", 5, "Escorpión Colosal")] },
  { id: "estepa", name: "Estepa de Zhorak", realm: "Hordas Nómadas", subs: [], kind: "sin gobierno", x: 66, y: 56, tier: 4, biome: "forest", climate: "Estepa fría", resources: ["Caballos", "Cuero", "Cobre"], settlements: ["Campamento Zhorak"], capital: "Campamento Zhorak", desc: "Llanuras sin ley donde las hordas cazan monstruos y caravanas.", k0: 2,
    dungeons: [D("Fosa de los Huesos", "mon", 5, "Jefe Orco"), D("Túmulo del Khan", "ant", 6, "Khan Eterno")] },
  { id: "pantano", name: "Pantano Mirthal", realm: "Sin gobierno", subs: [], kind: "sin gobierno", x: 38, y: 80, tier: 3, biome: "forest", climate: "Pantanoso", resources: ["Hierbas venenosas", "Ámbar", "Turba"], settlements: ["Poblado Palafito"], capital: "Poblado Palafito", desc: "Tierra de nadie plagada de nieblas y criaturas venenosas.", k0: 2,
    dungeons: [D("Ciénaga Hundida", "nat", 4, "Hidra Fangosa"), D("Templo Anegado", "ant", 5, "Sacerdote Anfibio")] },
  { id: "thalassia", name: "Thalassia", realm: "Reino de las Mareas", subs: ["Archipiélago Coral"], kind: "reino", x: 20, y: 86, tier: 5, biome: "forest", climate: "Tropical", resources: ["Coral", "Perlas", "Aceite"], settlements: ["Arrecife Real", "Isla Concha"], capital: "Arrecife Real", desc: "Reino costero de navegantes y sirenas.", k0: 1,
    dungeons: [D("Gruta Marina", "nat", 5, "Kraken Joven"), D("Ciudad Sumergida", "sub", 6, "Reina Abisal")] },
  { id: "marcas", name: "Marcas del Oeste", realm: "Fronteras Disputadas", subs: ["Fuerte Roble", "Fuerte Cuervo"], kind: "disputado", x: 8, y: 54, tier: 3, biome: "ruins", climate: "Estepa seca", resources: ["Hierro", "Armas", "Madera"], settlements: ["Fuerte Roble", "Fuerte Cuervo"], capital: "Fuerte Roble", desc: "Territorio en disputa permanente entre varios señores.", k0: 2,
    dungeons: [D("Campo de Batalla Maldito", "mon", 5, "General Revenant"), D("Catacumbas del Fuerte", "sub", 4, "Carcelero Eterno")] },
  { id: "nordheim", name: "Nórdheim", realm: "Reino de los Clanes", subs: ["Territorio de Hielo"], kind: "reino", x: 50, y: 12, tier: 6, biome: "dungeon", climate: "Glacial", resources: ["Pieles", "Hierro frío", "Hielo eterno"], settlements: ["Skaldholm", "Puerto Escarcha"], capital: "Skaldholm", desc: "Clanes guerreros que desafían el hielo y los gigantes.", k0: 1,
    dungeons: [D("Caverna del Gigante de Hielo", "nat", 6, "Gigante de Escarcha"), D("Salón de los Caídos", "ant", 7, "Rey Draugr"), D("Glaciar Infinito", "inf", 16, "Eco del Invierno")] },
  { id: "ambar", name: "Jardín de Ámbar", realm: "Reino de las Hadas", subs: ["Corte de Verano"], kind: "reino", x: 52, y: 28, tier: 5, biome: "forest", climate: "Primavera eterna", resources: ["Polvo de hada", "Ámbar", "Néctar"], settlements: ["Corte Brillante"], capital: "Corte Brillante", desc: "Un jardín donde el tiempo se curva y las promesas atan.", k0: 1,
    dungeons: [D("Laberinto de Espinas", "mag", 6, "Reina de las Espinas"), D("Claro del Anochecer", "sel", 6, "Rey del Crepúsculo", true)] },
  { id: "aethra", name: "Ruinas de Aethra", realm: "Tierras Disputadas", subs: ["Orden de los Excavadores"], kind: "disputado", x: 56, y: 68, tier: 6, biome: "ruins", climate: "Árido", resources: ["Reliquias", "Metal antiguo", "Rúnas"], settlements: ["Campamento Excavador"], capital: "Campamento Excavador", desc: "Restos de una civilización que dominó el cielo.", k0: 1,
    dungeons: [D("Ciudadela de Aethra", "ant", 7, "Autómata Soberano"), D("Cámara del Núcleo", "sel", 8, "Guardián del Cielo", true)] },
  { id: "ashkar", name: "Ashkar", realm: "Imperio de la Ceniza", subs: ["Casas Volcánicas"], kind: "imperio", x: 88, y: 48, tier: 7, biome: "abyss", climate: "Volcánico", resources: ["Obsidiana", "Azufre", "Fuego líquido"], settlements: ["Forja Negra", "Cráter Alto"], capital: "Forja Negra", desc: "Imperio volcánico de forjadores y guerreros de brasas.", k0: 1,
    dungeons: [D("Cráter del Dragón Rojo", "mon", 7, "Dragón de Ceniza"), D("Fundición Abandonada", "sub", 7, "Titán Fundido")] },
  { id: "dracovar", name: "Dracovar", realm: "Reino Dracónico", subs: ["Jinetes de Wyverns"], kind: "reino", x: 91, y: 31, tier: 8, biome: "abyss", climate: "Picos tormentosos", resources: ["Escamas", "Hueso de dragón", "Acero"], settlements: ["Nido Alto"], capital: "Nido Alto", desc: "Reino de jinetes de dragón entre picos eternamente tormentosos.", k0: 1,
    dungeons: [D("Nidos de Wyverns", "mon", 7, "Madre Wyvern"), D("Corazón de la Tormenta", "mag", 8, "Dragón Tempestad")] },
  { id: "tundra", name: "Tundra Espectral", realm: "Sin gobierno", subs: [], kind: "sin gobierno", x: 74, y: 8, tier: 8, biome: "abyss", climate: "Tundra sobrenatural", resources: ["Hielo espectral", "Ectoplasma"], settlements: ["Refugio Gélido"], capital: "Refugio Gélido", desc: "Fantasmas vagan por una tundra bajo auroras eternas.", k0: 0,
    dungeons: [D("Cripta del Invierno", "ant", 8, "Reina Lich"), D("Abismo Congelado", "nat", 8, "Wendigo")] },
  { id: "silente", name: "Bosque Silente", realm: "Territorio sin cartografiar", subs: [], kind: "oculto", x: 14, y: 30, tier: 7, biome: "forest", climate: "Niebla perpetua", resources: ["Madera negra", "Hongos raros"], settlements: [], capital: "—", desc: "Nadie ha regresado de su interior. Dicen que el bosque escucha.", k0: 0,
    dungeons: [D("Raíces del Silencio", "inf", 15, "El Que Escucha", true), D("Claro Sin Retorno", "mag", 8, "Ente Silente")] },
  { id: "velada", name: "Isla Velada", realm: "Archipiélago desconocido", subs: [], kind: "oculto", x: 6, y: 16, tier: 8, biome: "ruins", climate: "Subtropical", resources: ["Reliquias", "Especias raras"], settlements: [], capital: "—", desc: "Una isla que no figura en los mapas comerciales.", k0: 0,
    dungeons: [D("Templo del Faro Fantasma", "ant", 8, "Vigía Eterno"), D("Cámara de las Mareas", "sel", 9, "Leviatán Dormido", true)] },
  { id: "cumbres", name: "Cumbres Ocultas", realm: "Civilización Oculta", subs: ["Monasterio de Nubes"], kind: "oculto", x: 62, y: 20, tier: 9, biome: "dungeon", climate: "Alta montaña", resources: ["Jade", "Elixires", "Pergaminos"], settlements: ["Monasterio de Nubes"], capital: "Monasterio de Nubes", desc: "Una civilización entera oculta tras montañas imposibles.", k0: 0,
    dungeons: [D("Sendero de las Mil Pruebas", "inf", 18, "Maestro del Cielo", true), D("Templo de la Nube", "ant", 9, "Monje Ascendido")] },
  { id: "celeste", name: "Torre Celeste", realm: "Orden de los Cielos", subs: ["Islas Flotantes"], kind: "orden", x: 30, y: 12, tier: 9, biome: "ruins", climate: "Cielo abierto", resources: ["Cristal del cielo", "Plumas"], settlements: ["Torre Celeste"], capital: "Torre Celeste", desc: "Islas flotantes y una orden que observa a la humanidad.", k0: 0,
    dungeons: [D("Jardines Flotantes", "mag", 9, "Serafín Caído"), D("Trono del Cielo", "sel", 10, "Arcángel Centinela", true)] },
  { id: "vorn", name: "Abismo de Vorn", realm: "Ciudad subterránea de Vorn", subs: ["Gran Fosa"], kind: "oculto", x: 46, y: 93, tier: 10, biome: "abyss", climate: "Subterráneo profundo", resources: ["Cristal negro", "Reliquias oscuras"], settlements: ["Vorn"], capital: "Vorn", desc: "Una ciudad enterrada desde antes de los reinos.", k0: 0,
    dungeons: [D("Fosa sin Fondo", "inf", 20, "Primer Habitante"), D("Prisión de Vorn", "sub", 10, "Carcelero Eterno")] },
  { id: "eclipsia", name: "Eclipsia", realm: "Tierras Corruptas", subs: ["Zonas Prohibidas"], kind: "oculto", x: 92, y: 12, tier: 11, biome: "abyss", climate: "Eclipse perpetuo", resources: ["Esencia corrupta", "Fragmentos de estrella"], settlements: ["Ciudad Eclipse (ruinas)"], capital: "Ciudad Eclipse", desc: "Tierras prohibidas bajo un eclipse que nunca termina.", k0: 0,
    dungeons: [D("Catedral del Eclipse", "ant", 10, "Heraldo del Eclipse"), D("Trono Vacío", "sel", 12, "El Rey Sin Nombre", true)] },
];
export const REGION_BY_ID: Record<string, RegionDef> = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
export const distance = (a: string, b: string) => { const A = REGION_BY_ID[a], B = REGION_BY_ID[b]; return Math.hypot(A.x - B.x, A.y - B.y); };
export const travelDays = (a: string, b: string) => Math.max(1, Math.ceil(distance(a, b) / 9));
export const KNOW = ["Desconocido", "Rumores", "Explorado", "Cartografiado", "Documentado"];
export const KNOW_COLOR = ["#6b7280", "#a78bfa", "#60a5fa", "#34d399", "#fbbf24"];

// ============ GREMIOS ============
export interface GuildDef { id: string; name: string; icon: string; hq: string; master: string; desc: string; tasks: string; perk: string; joinCost: number; reqRank: number; branches: string[]; members: { name: string; role: string; trait: string }[]; rules: string[]; tension: string }
export const GUILDS: GuildDef[] = [
  { id: "aventureros", name: "Gremio de Aventureros", icon: "sword", hq: "valtheris", master: "Gran Maestra Odalys Verhart", desc: "Explorar mazmorras, eliminar monstruos, investigar ruinas, rescatar personas, escoltar viajeros y proteger inocentes.", tasks: "Caza, escolta, rescate, mazmorras", perk: "Asciende de rango. Acceso a sucursales y a misiones del tablón.", joinCost: 0, reqRank: 0, branches: ["valtheris", "lumen", "orlen", "marisma", "sylvaris", "kharzun", "qadresh", "nordheim", "arcanum", "ashkar"],
    members: [{ name: "Odalys Verhart", role: "Gran Maestra", trait: "Severa y justa" }, { name: "Tomm el Cartero", role: "Recepcionista", trait: "Cotilla" }, { name: "Brega Piedrapuño", role: "Instructora", trait: "Dura" }, { name: "Felix Ardiente", role: "Jefe regional", trait: "Impulsivo" }],
    rules: ["Neutral ante guerras entre reinos.", "Acepta contratos civiles aun en guerra.", "Interviene si hay amenaza directa a miembros, sedes o población."], tension: "Tensión con el Gremio de Mercenarios por contratos de guerra." },
  { id: "ladrones", name: "Gremio de Ladrones", icon: "key", hq: "marisma", master: "La Sombra Velvet", desc: "Robos, infiltración, recuperación de objetos, contrabando y operaciones clandestinas. Con diferentes ramas y códigos internos.", tasks: "Infiltración, contrabando, robos", perk: "Misiones de alta paga. Mercado negro (-10% compras).", joinCost: 8000, reqRank: 1, branches: ["marisma", "qadresh", "pantano", "marcas"],
    members: [{ name: "Velvet", role: "Maestra", trait: "Calculadora" }, { name: "Dedos", role: "Cerrajero", trait: "Nervioso" }, { name: "Corvo", role: "Jefe de la rama Cuervo", trait: "Ambicioso" }],
    rules: ["No robar a otros miembros.", "El diezmo va a la tesorería.", "Quien delata, desaparece."], tension: "Ramas internas disputan el liderazgo (Cuervo vs. Velvet)." },
  { id: "comerciantes", name: "Gremio de Comerciantes", icon: "coins", hq: "orlen", master: "Maestro Ambrose Quill", desc: "Mercados, caravanas, contratos, transporte, inversiones, almacenes, rutas y acuerdos comerciales.", tasks: "Caravanas, transporte, contratos", perk: "Descuento de -10% en tiendas y +10% al vender.", joinCost: 15000, reqRank: 2, branches: ["orlen", "valtheris", "qadresh", "marisma", "thalassia", "kharzun"],
    members: [{ name: "Ambrose Quill", role: "Maestro", trait: "Frío" }, { name: "Dama Perla", role: "Tesorera", trait: "Generosa con interés" }, { name: "Haggar", role: "Jefe de caravanas", trait: "Cauto" }],
    rules: ["Los contratos son sagrados.", "Neutral ante guerras mientras haya comercio."], tension: "Disputa de rutas con el Imperio del Desierto." },
  { id: "magos", name: "Gremio de Magos", icon: "hat", hq: "arcanum", master: "Archimago Ysolde Varn", desc: "Investigación mágica, artefactos, hechizos, experimentación, conocimientos prohibidos y anomalías.", tasks: "Anomalías, artefactos, investigación", perk: "+15% PM máximos para todo el equipo.", joinCost: 40000, reqRank: 3, branches: ["arcanum", "valtheris", "celeste", "sylvaris"],
    members: [{ name: "Ysolde Varn", role: "Archimaga", trait: "Cerebral" }, { name: "Pip el Aprendiz", role: "Becario", trait: "Torpe" }, { name: "Maestro Orvel", role: "Custodio de lo prohibido", trait: "Sombrío" }],
    rules: ["Los hechizos prohibidos se sellan.", "Toda anomalía debe reportarse."], tension: "Facción 'Velo Abierto' quiere liberar el conocimiento prohibido." },
  { id: "artesanos", name: "Gremio de Artesanos", icon: "hammer", hq: "kharzun", master: "Maestro Forjador Durin Cobrefuego", desc: "Herrería, armaduras, armas, alquimia, construcción, fabricación y comercio de materiales.", tasks: "Materiales, encargos de forja", perk: "Equipo -15% de precio y +10% PS/DEF base de armadura.", joinCost: 30000, reqRank: 3, branches: ["kharzun", "valtheris", "ashkar"],
    members: [{ name: "Durin Cobrefuego", role: "Maestro", trait: "Obstinado" }, { name: "Mina Chispa", role: "Alquimista", trait: "Explosiva" }],
    rules: ["Toda obra lleva el sello de su autor."], tension: "Huelga de aprendices por salarios." },
  { id: "sanadores", name: "Gremio de Sanadores", icon: "heartc", hq: "lumen", master: "Hermana Maelis", desc: "Curación, hospitales, tratamiento de enfermedades, rescate de heridos y expediciones médicas.", tasks: "Rescate, hierbas, hospitales", perk: "Posadas gratis en sucursales y +10% de curación.", joinCost: 12000, reqRank: 1, branches: ["lumen", "valtheris", "sylvaris", "thalassia"],
    members: [{ name: "Maelis", role: "Hermana Mayor", trait: "Compasiva" }, { name: "Dr. Quentin", role: "Médico de campo", trait: "Pragmático" }],
    rules: ["Atender a todos sin distinción, incluso en guerra."], tension: "Escasez de hierbas raras en Sylvaris." },
  { id: "exploradores", name: "Gremio de Exploradores", icon: "compass", hq: "orlen", master: "Cartógrafa Ilyra Windfoot", desc: "Cartografía, descubrimiento de territorios, investigación de ruinas y documentación de tierras desconocidas.", tasks: "Mapas, expediciones", perk: "Cada exploración revela más del mapa (+1 conocimiento extra).", joinCost: 10000, reqRank: 2, branches: ["orlen", "valtheris", "marisma", "estepa", "aethra"],
    members: [{ name: "Ilyra Windfoot", role: "Cartógrafa Jefa", trait: "Aventurera" }, { name: "Bartho", role: "Guía", trait: "Mentiroso encantador" }],
    rules: ["Toda fuente debe anotarse.", "Rumores no confirmados se marcan."], tension: "Rivalidad con el Gremio de Informantes sobre la veracidad." },
  { id: "informantes", name: "Gremio de Informantes", icon: "eye", hq: "qadresh", master: "El Susurro", desc: "Recopilación y venta de información, investigación, rumores, secretos y localización de personas.", tasks: "Rumores, localización", perk: "Compra rumores y mapas. Verifica rumores a bajo coste.", joinCost: 12000, reqRank: 1, branches: ["qadresh", "marisma", "valtheris", "arcanum"],
    members: [{ name: "El Susurro", role: "Líder", trait: "Anónimo" }, { name: "Gata", role: "Agente", trait: "Silenciosa" }],
    rules: ["Toda información tiene precio.", "Jamás revelan al cliente."], tension: "Un doble agente vendió información a un reino." },
  { id: "alquimistas", name: "Gremio de Alquimistas", icon: "flask", hq: "arcanum", master: "Maese Flamel Orr", desc: "Pociones, transmutación y venenos.", tasks: "Pociones y materiales", perk: "Pociones -20%.", joinCost: 20000, reqRank: 2, branches: ["arcanum", "valtheris", "pantano"], members: [{ name: "Flamel Orr", role: "Maese", trait: "Excéntrico" }], rules: ["Los venenos letales se registran."], tension: "Disputa de patentes con Artesanos." },
  { id: "mercenarios", name: "Gremio de Mercenarios", icon: "shield", hq: "marcas", master: "Capitán Rhogar Valk", desc: "Contratos de guerra, escolta armada y defensa de fortalezas.", tasks: "Guerra y escolta", perk: "+8% ATK del equipo.", joinCost: 25000, reqRank: 3, branches: ["marcas", "estepa", "ashkar", "nordheim"], members: [{ name: "Rhogar Valk", role: "Capitán", trait: "Pragmático" }], rules: ["Se vende al mejor postor; jamás rompe un contrato."], tension: "Choque con Aventureros por su neutralidad." },
  { id: "cazadores", name: "Gremio de Cazadores de Monstruos", icon: "wolf", hq: "nordheim", master: "Skadi la Cazadora", desc: "Caza de bestias y jefes de mazmorra.", tasks: "Caza mayor", perk: "+15% botín y drops.", joinCost: 30000, reqRank: 4, branches: ["nordheim", "estepa", "sylvaris"], members: [{ name: "Skadi", role: "Cazadora Jefa", trait: "Silenciosa" }], rules: ["Cada presa se aprovecha por completo."], tension: "Choque con druidas de Sylvaris." },
  { id: "navegantes", name: "Gremio de Navegantes", icon: "anchor", hq: "thalassia", master: "Almirante Nerea Coralgrey", desc: "Rutas marítimas, transporte y cartografía de costas.", tasks: "Rutas marítimas", perk: "Viajes entre regiones costeras -1 día.", joinCost: 18000, reqRank: 2, branches: ["thalassia", "marisma", "valtheris"], members: [{ name: "Nerea Coralgrey", role: "Almirante", trait: "Supersticiosa" }], rules: ["Nunca zarpar con tormenta de Kraken."], tension: "Ataques piratas." },
];
export const GUILD_BY_ID = Object.fromEntries(GUILDS.map((g) => [g.id, g]));

// ============ LOS 13 HÉROES DE LA TIERRA ============
export type Goal = "rank" | "wealth" | "explore" | "hunt" | "protect" | "knowledge";
export interface HeroDef {
  id: string;
  name: string;
  gender: "M" | "F";
  age: number;
  title: string;
  earthRole: string;
  rank: number;
  cls: ClassId;
  level: number;
  start: string;
  sponsorRealm: string;
  sponsorRuler: string;
  sponsorGuild: string;
  divineWeapon: DivineWeaponDef;
  companions: CompanionTpl[];
  look: Look;
  personality: { ambition: number; caution: number; greed: number; honor: number; curiosity: number };
  goal: Goal;
  goalText: string;
  intel: number;
  bio: string;
}
export const HEROES: HeroDef[] = EARTH_HEROES.map((h) => ({
  id: h.id,
  name: h.name,
  gender: h.gender,
  age: h.age,
  title: h.title,
  earthRole: h.earthRole,
  rank: 0,
  cls: h.cls,
  level: 2,
  start: h.homeRegion,
  sponsorRealm: h.sponsorRealm,
  sponsorRuler: h.sponsorRuler,
  sponsorGuild: h.sponsorGuild,
  divineWeapon: h.divineWeapon,
  companions: h.companions,
  look: h.look,
  personality: h.personality,
  goal: h.goal,
  goalText: h.goalText,
  intel: h.intel,
  bio: h.earthBio,
}));
export const HERO_BY_ID = Object.fromEntries(HEROES.map((h) => [h.id, h]));
export const NAMES_F = ["Aldric", "Brenna", "Cael", "Dara", "Eryk", "Fenna", "Garrick", "Helga", "Ivo", "Jora", "Kael", "Lysa", "Marek", "Nessa", "Orin", "Petra", "Quin", "Rowan", "Sela", "Torin"];
