import { refreshBoard } from '../../src/game/state';
import { EARTH_HEROES } from '../../src/game/heroes13';
import { GUILDS } from '../../src/game/data';
const out:any[]=[];
for(const hero of EARTH_HEROES) for(const rank of [0,1,11]) for(const roll of [.1,.3,.5,.7,.785,.786,.9]){
 const joined:any={aventureros:0,[hero.sponsorGuild]:0};const guilds:any={};for(const g of GUILDS)guilds[g.id]={branches:g.branches};
 const g:any={boards:{},day:4,joined,world:{guilds,hooks:[]},rankIdx:rank}; const old=Math.random;let n=0;Math.random=()=>{n++;return roll};try{refreshBoard(g,'valtheris');out.push({heroe:hero.id,rank,joined:Object.keys(joined),roll,consumidas:n,board:g.boards.valtheris});}finally{Math.random=old}
}
console.log(JSON.stringify(out));
