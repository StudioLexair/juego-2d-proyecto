import { monsterFighter } from '../../src/game/combat';
import { MONSTERS, CLASSES, skillsFor } from '../../src/game/core';
const monstruos:any[]=[];for(const tpl of MONSTERS) for(const level of [1,4,10,30]) for(const boss of [false,true]) { const f=monsterFighter(tpl,level,0,boss);monstruos.push({id:tpl.id,level,boss,f}); }
const clases:any[]=[];for(const cls of Object.keys(CLASSES) as (keyof typeof CLASSES)[]) for(const level of [1,2,3,4,5,6,10,12,14,20,30,99]) clases.push({cls,level,skills:skillsFor(cls,level)});
console.log(JSON.stringify({monstruos,clases}));
