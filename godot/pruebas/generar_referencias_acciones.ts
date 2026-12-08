// Ejecuta perform de la web para cada habilidad bajo secuencias de azar controladas.
import { perform } from '../../src/game/combat';
import { SKILLS } from '../../src/game/core';
const out:any[]=[];
const blank=()=>({guard:false,stun:0,poison:0,atkUp:0,barrier:0,slow:0,dodge:false,taunt:0,ward:0});
for(const skill of Object.values(SKILLS)) for(const escenario of [0,1,2]) {
 const tiradas=escenario===0?[.1,.9,.1,.9,.1,.9,.1,.9,.1,.9]:escenario===1?[.9,.1,.9,.1,.9,.1,.9,.1,.9,.1]:[.5,.5,.5,.5,.5,.5,.5,.5,.5,.5];
 const f:any[]=[
  {id:'a',name:'A',team:'ally',hp:55,maxHp:100,mp:100,maxMp:100,atk:35,def:13,mag:28,spd:12,st:{...blank(),atkUp:escenario===1?2:0}},
  {id:'b',name:'B',team:'ally',hp:skill.target==='deadAlly'?0:20,maxHp:120,mp:25,maxMp:50,atk:12,def:15,mag:11,spd:9,st:blank()},
  {id:'e0',name:'E0',team:'enemy',hp:escenario===2?3:600,maxHp:600,mp:30,maxMp:50,atk:14,def:18,mag:20,spd:9,st:{...blank(),guard:escenario===1,dodge:escenario===2,barrier:escenario===1?2:0},boss:escenario===1},
  {id:'e1',name:'E1',team:'enemy',hp:500,maxHp:500,mp:30,maxMp:50,atk:14,def:25,mag:15,spd:15,st:blank()}
 ];
 const indice=skill.target==='ally'||skill.target==='deadAlly'?1:2;
 const antes=structuredClone(f);const b:any={fighters:f,over:null,log:[],patterns:{heavy:0,magic:0,ranged:0,light:0,defend:0,item:0,total:0}};
 const old=Math.random;let n=0;Math.random=()=>tiradas[n++]??.5;
 try{perform(b,f[0],{kind:'skill',skill:skill.id,target:f[indice].id} as any);out.push({skill:skill.id,antes,indice,tiradas,despues:f.map(x=>({hp:x.hp,mp:x.mp,st:x.st})),consumidas:n});} finally{Math.random=old;}
}
console.log(JSON.stringify(out));
