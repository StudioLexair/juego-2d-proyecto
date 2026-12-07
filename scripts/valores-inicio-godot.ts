import { EARTH_HEROES } from '../src/game/heroes13';
import { mkMember, memberStats } from '../src/game/state';
import { writeFileSync } from 'node:fs';
const casos = EARTH_HEROES.flatMap(h => {
  const g: any = { heroId: h.id, joined: { aventureros: 0, [h.sponsorGuild]: 0 } };
  const miembros = [mkMember(h.id,h.name,h.cls,1,h.look,true,h.title,h.divineWeapon.id),
    ...h.companions.map(c => mkMember(c.id,c.name,c.cls,1,c.look,false,c.roleTitle))];
  return miembros.map(m => ({heroe:h.id,miembro:m.id,atributos:memberStats(g,m)}));
});
writeFileSync('godot/pruebas/referencias_inicio.json', JSON.stringify(casos,null,2));
