// Desde la raíz del repositorio: esbuild godot/pruebas/generar_referencias_armeria.ts
// --bundle --platform=node --format=cjs --outfile=/tmp/ref.cjs && node /tmp/ref.cjs > godot/pruebas/referencias_armeria.json
import { priceMod, memberStats } from '../../src/game/state';
import { EARTH_HERO_BY_ID } from '../../src/game/heroes13';
import { CLASSES, EQUIP } from '../../src/game/core';
const salida: any[] = [];
for (const h of Object.values(EARTH_HERO_BY_ID)) {
  const joined: any = { aventureros: 0 }; joined[h.sponsorGuild] = 0;
  const g: any = { heroId: h.id, joined, world: { kingdoms: { valtheris: { stability: 70, atWar: null } }, market: { valtheris: 1 } }, fame: { valtheris: 5 } };
  const tipos = [...new Set(h.companions.map((m: any) => (CLASSES as any)[m.cls].weapon))];
  const ids: string[] = [];
  for (const nivel of [0, 1]) { for (const tipo of tipos) ids.push(`w_${tipo}_${nivel}`); ids.push(`a_${nivel}`, `c_${nivel}`); }
  const precios = ids.map(id => ({ id, precio: Math.round((EQUIP as any)[id].price * priceMod(g, 'valtheris') * (joined.artesanos !== undefined ? .85 : 1)) }));
  const miembros = [h, ...h.companions].map((m: any, i) => {
    const equip: any = { armor: 'a_1', charm: 'c_1' };
    if (i) equip.weapon = `w_${(CLASSES as any)[m.cls].weapon}_1`;
    return { id: m.id, equip, stats: memberStats(g, { id: m.id, cls: m.cls, level: 1, equip, divineWeaponId: i ? undefined : h.id } as any) };
  });
  salida.push({ heroe: h.id, precios, miembros });
}
console.log(JSON.stringify(salida));
