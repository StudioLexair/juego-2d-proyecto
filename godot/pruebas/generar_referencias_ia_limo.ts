import { aiChoose } from '../../src/game/combat';
const out:any[]=[]; const blank=()=>({guard:false,stun:0,poison:0,atkUp:0,barrier:0,slow:0,dodge:false,taunt:0,ward:0});
for (const mp of [0,6,44]) for (const hp of [10,42]) for(const taunt of [-1,0,1]) for(const roll of [.1,.5,.9]) {
 const allies:any[]=[{id:'a',name:'A',team:'ally',cls:'tank',hp:30,maxHp:70,mp:10,maxMp:30,atk:20,def:15,mag:5,spd:8,st:{...blank(),taunt:taunt===0?1:0}}, {id:'b',name:'B',team:'ally',cls:'mage',hp:14,maxHp:50,mp:15,maxMp:40,atk:10,def:5,mag:20,spd:8,st:{...blank(),taunt:taunt===1?1:0,poison:1}}, {id:'c',name:'C',team:'ally',cls:'rogue',hp:75,maxHp:75,mp:10,maxMp:30,atk:18,def:10,mag:5,spd:12,st:blank()}];
 const enemy:any={id:'e0',name:'Limo',team:'enemy',hp,maxHp:42,mp,maxMp:44,atk:8,def:5,mag:5,spd:5,st:blank(),skills:['bite','acid'],intel:.1,caution:.2,learn:0}; const f=[...allies,enemy];
 const b:any={fighters:f,patterns:{heavy:0,magic:0,ranged:0,light:0,defend:0,item:0,total:0}};const old=Math.random;let n=0;Math.random=()=>{n++;return roll};try{const r=aiChoose(b,enemy);out.push({fighters:f,roll,kind:r.action.kind,skill:r.action.kind==='skill'?r.action.skill:'',target:r.action.kind==='skill'?allies.findIndex(x=>x.id===r.action.target):-1,consumidas:n});}finally{Math.random=old;}
}
console.log(JSON.stringify(out));
