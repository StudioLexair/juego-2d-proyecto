import { aiChoose, perform } from '../../src/game/combat';
import { SKILLS, MONSTERS } from '../../src/game/core';
const out:any[]=[];const st=()=>({guard:false,stun:0,poison:0,atkUp:0,barrier:0,slow:0,dodge:false,taunt:0,ward:0});
const conjuntos = [...Object.keys(SKILLS).map(x=>[x]),...MONSTERS.map(x=>x.skills), ['pierce','dodge','ward','fire','heal','smoke','atk','revive']];
for(const skills of conjuntos) for(let scene=0;scene<8;scene++) {
 const f:any[]=[
  {id:'a',name:'A',team:'ally',cls:'tank',hp:scene%3===0?15:75,maxHp:100,mp:20,maxMp:30,atk:20,def:18,mag:6,spd:9,st:{...st(),taunt:scene%4===0?1:0,slow:scene===7?1:0}},
  {id:'b',name:'B',team:'ally',cls:'mage',hp:scene%2===0?12:60,maxHp:80,mp:20,maxMp:30,atk:12,def:8,mag:20,spd:11,st:{...st(),poison:scene%3===1?1:0}},
  {id:'c',name:'C',team:'ally',cls:'archer',hp:90,maxHp:90,mp:20,maxMp:30,atk:20,def:8,mag:8,spd:15,st:st()},
  {id:'e0',name:'Enemigo',team:'enemy',hp:scene%2===0?24:90,maxHp:100,mp:scene===6?0:100,maxMp:100,atk:24,def:13,mag:26,spd:10,skills,intel:.75,caution:.8,learn:.9,st:{...st(),atkUp:scene===2?1:0,barrier:scene===3?1:0,dodge:scene===4,ward:scene===5?1:0}},
  {id:'e1',name:'Otro',team:'enemy',hp:scene%3===0?10:90,maxHp:100,mp:20,maxMp:30,atk:10,def:10,mag:10,spd:10,st:st()}
 ];
 const patterns = scene%4===0?{heavy:8,magic:1,ranged:2,light:1,defend:8,item:1,total:21}:scene%4===1?{heavy:0,magic:10,ranged:4,light:1,defend:0,item:2,total:17}:{heavy:0,magic:0,ranged:0,light:0,defend:0,item:0,total:0};
 const b:any={fighters:f,patterns};const old=Math.random;let n=0;const rolls=[.1,.7,.3,.9,.4,.2,.8,.5];Math.random=()=>rolls[n++%rolls.length];try{const r=aiChoose(b,f[3]);out.push({fighters:f,patterns,rolls,consumidas:n,kind:r.action.kind,skill:r.action.kind==='skill'?r.action.skill:'',target:r.action.kind==='skill' && r.action.target?f.findIndex(x=>x.id===r.action.target):-1,note:r.note??''});}finally{Math.random=old}
}
// Reference decay and category accumulation for player actions.
const p:any={heavy:2,magic:3,ranged:4,light:5,defend:6,item:7,total:27};const f:any=[{id:'a',name:'A',team:'ally',hp:80,maxHp:100,mp:100,maxMp:100,atk:30,def:10,mag:20,spd:10,st:st()},{id:'e',name:'E',team:'enemy',hp:9999,maxHp:9999,mp:10,maxMp:10,atk:10,def:10,mag:10,spd:10,st:st()}];let b:any={fighters:f,patterns:p,log:[]};for(const action of [{kind:'defend'},{kind:'skill',skill:'atk',target:'e'},{kind:'skill',skill:'fire',target:'e'},{kind:'item',item:'pot_s',target:'a'}] as any[]){perform(b,f[0],action,{},1);out.push({tipo:'patrones',accion:action,patterns:structuredClone(p)});}
console.log(JSON.stringify(out));
