// Genera casos ejecutando perform() de combat.ts con tiradas controladas.
import { perform } from '../../src/game/combat';
const sal: any[] = [];
const blank = () => ({guard:false,stun:0,poison:0,atkUp:0,barrier:0,slow:0,dodge:false,taunt:0,ward:0});
for (const skill of ['slash2','fire','aimed','quick','bash','heal'])
 for (const guard of [false,true])
  for (const rolls of [[0,.99,.1],[.5,.02,.8],[.999,.99,.1],[.2,.01,.8]])
   for (const stats of [[14,12,10,9],[27,31,24,19]]) {
    const actor:any={id:'a',name:'A',team:'ally',atk:stats[0],mag:stats[1],spd:stats[2],hp:100,maxHp:100,mp:40,maxMp:40,st:blank()};
    const ally:any={id:'c',name:'C',team:'ally',atk:5,mag:5,def:5,spd:5,hp:12,maxHp:1000,st:blank()};
    const enemy:any={id:'b',name:'B',team:'enemy',atk:10,def:stats[3],mag:9,spd:8,hp:1000,maxHp:1000,st:{...blank(),guard}};
    const target = skill==='heal' ? ally : enemy;
    const b:any={fighters:[actor,ally,enemy],over:null,log:[],patterns:{heavy:0,magic:0,ranged:0,light:0,defend:0,item:0,total:0}};
    const old=Math.random;let index=0;Math.random=()=>rolls[index++];
    try { const ev=perform(b,actor,{kind:'skill',skill,target:target.id} as any);const effect=ev.find(e=>e.kind==='dmg'||e.kind==='heal')!;sal.push({skill,actor:{atk:stats[0],mag:stats[1],spd:stats[2],st:blank()},target:{def:stats[3],mag:9,spd:8,hp:12,maxHp:1000,st:{...blank(),guard}},rolls,valor:effect.value,critico:!!effect.crit,stun:enemy.st.stun,mp:actor.mp});} finally {Math.random=old;}
   }
console.log(JSON.stringify(sal));
