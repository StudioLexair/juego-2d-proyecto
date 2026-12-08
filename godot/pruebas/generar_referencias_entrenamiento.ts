// Bundlear con esbuild para ejecutar el código web y generar referencias reproducibles.
import { perform, monsterFighter } from '../../src/game/combat';
import { MONSTERS } from '../../src/game/core';
const resultados: any[] = [];
const blank = () => ({guard:false,stun:0,poison:0,atkUp:0,barrier:0,slow:0,dodge:false,taunt:0,ward:0});
for (const atk of [4, 12, 31]) for (const def of [3, 14, 40]) for (const guard of [false, true]) for (const speed of [[5,12],[14,7]]) for (const rolls of [[0,.99],[.5,.04],[.999,.99],[.2,.01]]) {
 const actor:any = {id:'a',name:'A',team:'ally',atk,mag:8,spd:speed[0],hp:100,maxHp:100,mp:10,maxMp:10,st:blank()};
 const target:any = {id:'b',name:'B',team:'enemy',def,mag:9,spd:speed[1],hp:10000,maxHp:10000,st:{...blank(),guard}};
 const b:any = {fighters:[actor,target],over:null,log:[],patterns:{heavy:0,magic:0,ranged:0,light:0,defend:0,item:0,total:0}};
 const old=Math.random; let index=0; Math.random=()=>rolls[index++];
 try { const ev=perform(b,actor,{kind:'skill',skill:'atk',target:'b'} as any); const dmg=ev.find(e=>e.kind==='dmg')!; resultados.push({actor:{atk,mag:8,spd:speed[0],st:actor.st},target:{def,mag:9,spd:speed[1],st:target.st},rolls,valor:dmg.value,critico:!!dmg.crit}); } finally { Math.random=old; }
}
const slime=monsterFighter(MONSTERS.find(m=>m.id==='slime')!,1,0);
console.log(JSON.stringify({casos:resultados,slime:{hp:slime.hp,maxHp:slime.maxHp,mp:slime.mp,maxMp:slime.maxMp,atk:slime.atk,def:slime.def,mag:slime.mag,spd:slime.spd}}));
