import { ACHIEVEMENTS } from '../../src/components/Codex';
import { MAT_VALUE, EQUIP } from '../../src/game/core';
import { priceMod } from '../../src/game/state';
const situaciones = [
 {stats:{kills:0,quests:0,dungeons:0,crawls:0,chests:0,steps:0,duels:0},rankIdx:0,party:[{level:1}],joined:{aventureros:0},bestiary:{}},
 {stats:{kills:120,quests:8,dungeons:1,crawls:1,chests:10,steps:350,duels:2},rankIdx:4,party:[{level:12}],joined:{aventureros:0,magos:0,sanadores:0,cazadores:0},bestiary:{slime:1,wolf:4}},
 {stats:{kills:1200,quests:60,dungeons:10,crawls:5,chests:50,steps:999,duels:5},rankIdx:8,party:[{level:30}],joined:{aventureros:0},bestiary:{slime:1}},
];
const logros=ACHIEVEMENTS.map(a=>({id:a.id,nombre:a.name,desc:a.desc,meta:a.goal,premio:a.reward,avances:situaciones.map(g=>a.cur(g as any))}));
const ventas = [[],['Gel viscoso'],['Gel viscoso','Oreja de goblin','Gel viscoso'],['material inexistente']].flatMap(mats=>[false,true].map(comerciante=>{const joined:any={aventureros:0};if(comerciante)joined.comerciantes=0;const g:any={world:{kingdoms:{valtheris:{stability:70,atWar:null}},market:{valtheris:1}},fame:{valtheris:5},joined};const base=mats.reduce((a,n)=>a+(MAT_VALUE[n]??5),0);return {mats,comerciante,valor:Math.round(base*priceMod(g,'valtheris',false)*.6)};}));
const equipo=Object.values(EQUIP).slice(0,12).map(e=>({id:e.id,price:e.price}));
const valorEquipo = Math.round(equipo.reduce((a,e)=>a+e.price*.35,0));
console.log(JSON.stringify({logros,situaciones,ventas,equipo,valorEquipo}));
