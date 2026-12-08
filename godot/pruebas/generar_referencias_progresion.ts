import { addExp, memberStats, mkMember } from '../../src/game/state';
import { EARTH_HEROES } from '../../src/game/heroes13';
const experiencia:any[]=[];
for(const h of EARTH_HEROES) for(const level of [1,3,4,25,98,99]) for(const cantidad of [0,24,250,5000]) {
 const members:any[]=[mkMember(h.id,h.name,h.cls,level,h.look,true,h.title,h.divineWeapon.id),...h.companions.map(c=>mkMember(c.id,c.name,c.cls,level,c.look,false,c.roleTitle))];
 const g:any={heroId:h.id,party:members,joined:{aventureros:0,[h.sponsorGuild]:0}};
 for(const m of members){m.hp=Math.round(memberStats(g,m).hp*.2);m.exp=7}
 const antes=structuredClone(members.map(m=>({id:m.id,name:m.name,level:m.level,exp:m.exp,hp:m.hp,divina:!!m.divineWeaponId,nombre_arma:h.divineWeapon.name})));
 const msgs=addExp(g,cantidad);
 experiencia.push({heroe:h.id,cantidad,antes,despues:members.map(m=>({level:m.level,exp:m.exp,hp:m.hp})),msgs});
}
const botines:any[]=[];
for(const boss of [false,true]) for(const hunter of [false,true]) for(const noMoney of [false,true]) for(const roll of [.1,.5,.9]){
 const enemigos:any[]=[{level:1,boss,drop:{name:'A'}},{level:10,boss:false,drop:{name:'B'}},{level:30,boss:false}];let n=0;const rnd=()=>{n++;return roll};let exp=0,copper=0;const items:string[]=[];
 for(const f of enemigos){exp+=Math.round((8+f.level*7)*(f.boss?5:1));if(!noMoney)copper+=Math.round(10*Math.pow(1.18,f.level)*(f.boss?6:1)*(.8+rnd()*.4));if(f.drop&&rnd()<.7)items.push(f.drop.name)} copper=Math.round(copper*(hunter?1.15:1));
 botines.push({enemigos,hunter,noMoney,roll,consumidas:n,experiencia:exp,dinero:copper,materiales:items});
}
console.log(JSON.stringify({experiencia,botines}));
