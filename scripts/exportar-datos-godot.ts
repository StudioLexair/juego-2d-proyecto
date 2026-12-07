import { EARTH_HEROES, PROLOGUE_SCRIPT, DIVINE_SKILLS } from '../src/game/heroes13';
import { MONSTERS, CLASSES, SKILLS, ITEMS, EQUIP, RANKS } from '../src/game/core';
import { REGIONS, GUILDS, HEROES, DKIND } from '../src/game/data';
import { BOSS_ARCHETYPES } from '../src/game/monsterContent';
import { writeFileSync, mkdirSync } from 'node:fs';
const dir = 'godot/datos'; mkdirSync(dir, { recursive: true });
const entries = { heroes: EARTH_HEROES, prologo: PROLOGUE_SCRIPT, habilidades_divinas: DIVINE_SKILLS, monstruos: MONSTERS, clases: CLASSES, habilidades: SKILLS, objetos: ITEMS, equipo: EQUIP, rangos: RANKS, regiones: REGIONS, gremios: GUILDS, heroes_mundo: HEROES, tipos_mazmorra: DKIND, jefes_arquetipos: BOSS_ARCHETYPES };
for (const [name, value] of Object.entries(entries)) writeFileSync(`${dir}/${name}.json`, JSON.stringify(value, null, 2) + '\n');
console.log(`Exportados ${EARTH_HEROES.length} héroes, ${EARTH_HEROES.flatMap(h => h.companions).length} compañeros, ${MONSTERS.length} monstruos, ${REGIONS.length} regiones, ${GUILDS.length} gremios y ${PROLOGUE_SCRIPT.length} escenas de diálogo.`);
