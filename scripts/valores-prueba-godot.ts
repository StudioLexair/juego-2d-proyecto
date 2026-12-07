import { EARTH_HEROES, divineWeaponBonus } from '../src/game/heroes13';
import { statsFor, expNeed } from '../src/game/core';
import { writeFileSync } from 'node:fs';
const casos=EARTH_HEROES.flatMap(h => [1, 4, 10, 30, 60].map(nivel => ({heroe:h.id,nivel,atributos:statsFor(h.cls,nivel),arma:divineWeaponBonus(h.divineWeapon,nivel),exp:expNeed(nivel)})));
writeFileSync('godot/pruebas/referencias_reglas.json',JSON.stringify(casos,null,2));
