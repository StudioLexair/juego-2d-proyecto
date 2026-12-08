import { perform } from '../../src/game/combat';
import { ITEMS } from '../../src/game/core';
const out:any[]=[];
for(const item of Object.values(ITEMS).filter(x=>!x.field)) for(const nivel of [1,10]) {
 const st=()=>({guard:false,stun:0,poison:2,atkUp:0,barrier:0,slow:0,dodge:false,taunt:0,ward:0});
 const f:any[]=[{id:'a',team:'ally',name:'A',hp:40,maxHp:100,mp:10,maxMp:40,st:st()}, {id:'b',team:'ally',name:'B',hp:item.revive?0:20,maxHp:100,mp:10,maxMp:40,st:st()}, {id:'e0',team:'enemy',name:'E0',hp:70,maxHp:70,st:st()}, {id:'e1',team:'enemy',name:'E1',hp:40,maxHp:40,st:st()}];
 const antes=structuredClone(f), inv:any={[item.id]:2}; const b:any={fighters:f,patterns:{heavy:0,magic:0,ranged:0,light:0,defend:0,item:0,total:0},log:[]};
 perform(b,f[0],{kind:'item',item:item.id,target:'b'},inv,nivel);
 out.push({id:item.id,nivel,antes,despues:f.map(x=>({hp:x.hp,mp:x.mp??null,poison:x.st.poison})),inv:inv[item.id]});
}
console.log(JSON.stringify(out));
