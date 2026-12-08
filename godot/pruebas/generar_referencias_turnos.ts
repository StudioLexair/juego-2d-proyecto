import { nextActor } from '../../src/game/combat';
const out:any[]=[];const blank=()=>({guard:false,stun:0,poison:0,atkUp:0,barrier:0,slow:0,dodge:false,taunt:0,ward:0});
for(const hp of [1,50]) for(const poison of [0,2]) for(const stun of [0,1]) for(const estado of [0,2]) {
 const f:any[]=[{id:'a',name:'A',team:'ally',hp,maxHp:100,mp:10,maxMp:50,spd:10,st:{...blank(),guard:true,stun,poison,barrier:estado,atkUp:estado,slow:estado,taunt:estado,ward:estado}}, {id:'b',name:'B',team:'ally',hp:100,maxHp:100,mp:50,maxMp:50,spd:10,st:blank()}, {id:'e',name:'E',team:'enemy',hp:100,maxHp:100,mp:50,maxMp:50,spd:8,st:blank()}];
 const antes=structuredClone(f);const b:any={fighters:f,queue:['a','b','e'],round:1,log:[],over:null};const actor=nextActor(b).actor;out.push({antes,despues:f,actor:actor?.id??null,cola:b.queue});
} console.log(JSON.stringify(out));
