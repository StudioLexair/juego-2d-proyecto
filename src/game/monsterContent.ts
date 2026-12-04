import type { Biome, MonsterTpl } from "./core";

// 55 criaturas adicionales: ilustraciones propias cuando están disponibles y arte provisional para las demás.
type Row = [id: string, name: string, art: string, color: string, hp: number, atk: number, def: number, mag: number, spd: number, skills: string[], drop: string, value: number, intel: number, biomes: Biome[]];
const rows: Row[] = [
  ["mossling","Brote Musgoso","mossling","#7cc66a",.8,.8,1,.7,.8,["bite","acid"],"Musgo luminiscente",8,.12,["forest"]],
  ["thornhare","Liebre Espinosa","thornhare","#9dbd72",.7,1,.7,.4,1.7,["claw","dodge"],"Espina curva",9,.18,["forest"]],
  ["barkling","Tronquito Andante","barkling","#7a9a55",1.2,.9,1.4,.5,.7,["slam","ward"],"Corteza viva",15,.2,["forest","ruins"]],
  ["faefox","Zorro Feérico","faefox","#e9a6d5",.8,1,.8,1.2,1.5,["claw","dodge","curse"],"Cola de hada",22,.55,["forest"]],
  ["pollenwisp","Luciérnaga de Polen","pollenwisp","#f7dd68",.6,.5,.5,1.4,1.6,["flame","ward"],"Polen dorado",13,.3,["forest"]],
  ["miretoad","Sapo de Turbera","miretoad","#77a86b",1.1,.9,1,.8,.6,["bite","acid"],"Saco de toxina",16,.24,["forest","dungeon"]],
  ["reedstalker","Acechajuncos","spider+leaf","#547d61",.9,1.1,.8,.8,1.3,["bite","acid","dodge"],"Fibra de junco",18,.4,["forest"]],
  ["moonmoth","Polilla Lunar","moonmoth","#b49af2",.7,.7,.6,1.3,1.4,["drainM","curse"],"Polvo lunar",20,.5,["forest","abyss"]],
  ["cavecrab","Cangrejo de Cueva","crab","#c77a56",1.3,1,1.5,.4,.6,["slam","guard"],"Pinza pétrea",21,.22,["dungeon"]],
  ["dustgnat","Mosca de Polvo","dustgnat","#c7b77f",.6,.7,.6,.5,1.8,["bite","dodge"],"Ala seca",7,.15,["dungeon","ruins"]],
  ["runeleech","Sanguijuela Rúnica","runeleech","#8d54bd",.9,.8,.9,1.1,.8,["drainM","curse"],"Sangre rúnica",25,.5,["dungeon","ruins"]],
  ["ironmite","Ácaro de Hierro","ironmite","#788493",.8,1,.9,.4,1.2,["bite","pierce"],"Quitina férrea",17,.3,["dungeon"]],
  ["cryptknight","Caballero de Cripta","cryptknight","#c6c2b5",1.4,1.3,1.4,.7,.7,["slam","pierce","guard"],"Sello funerario",35,.56,["dungeon","ruins"]],
  ["lanternwraith","Espectro Farol","lanternwraith","#83dcf0",.8,.6,.7,1.6,1.1,["drainM","curse","ward"],"Mecha espectral",32,.62,["dungeon","ruins"]],
  ["mimicbud","Mímico de Bronce","mimicbud","#c99a47",1.5,1.2,1.6,.8,.5,["slam","bite"],"Bisagra encantada",38,.45,["dungeon","ruins"]],
  ["ashcrawler","Reptador de Ceniza","scorpion+fire","#a9694f",.9,1.2,.7,1,1.2,["claw","flame"],"Glándula ígnea",29,.35,["abyss","ruins"]],
  ["emberling","Diablillo de Brasa","emberling","#f07848",.8,1,.7,1.3,1.3,["claw","flame"],"Carbón vivo",24,.42,["abyss"]],
  ["obsidianox","Búfalo de Obsidiana","obsidianox","#59546b",1.8,1.4,1.8,.5,.5,["slam","roar"],"Cuerno obsidiano",44,.28,["abyss"]],
  ["soulkite","Cometa de Almas","bird+void","#8a73ee",.7,.7,.6,1.5,1.7,["drainM","apoc"],"Fragmento de alma",40,.72,["abyss"]],
  ["voidling","Cría del Vacío","demon+void","#643b87",1,1.1,.9,1.5,1,["curse","drainM"],"Médula umbría",48,.72,["abyss","dungeon"]],
  ["sandjackal","Chacal de Duna","sandjackal","#d0a060",.9,1.2,.8,.4,1.5,["bite","howl"],"Colmillo arenoso",18,.3,["ruins"]],
  ["scarabguard","Escarabajo Sepulcral","beetle+gold","#bd9b42",1.4,1.1,1.6,.5,.7,["slam","guard"],"Caparazón solar",28,.25,["ruins"]],
  ["dustoracle","Oráculo de Polvo","dustoracle","#d9bb83",.8,.6,.7,1.5,1,["curse","ward","flame"],"Ojo de arena",36,.68,["ruins"]],
  ["relicsentinel","Centinela de Reliquia","skeleton+gold","#b9a879",1.5,1.2,1.5,1,.6,["pierce","slam","ward"],"Placa antigua",42,.6,["ruins"]],
  ["vineghoul","Necrófago de Enredadera","vineghoul","#718e62",1.1,1.1,1,.8,.9,["claw","acid","curse"],"Raíz marchita",25,.4,["forest","ruins"]],
  ["frostkit","Cachorro de Escarcha","frostkit","#a8d9ed",.9,1.1,.8,.7,1.4,["bite","howl"],"Pelaje glacial",21,.32,["dungeon"]],
  ["icewraith","Aparición de Hielo","wraith+ice","#94e3f5",.8,.7,.8,1.4,1.1,["curse","ward","drainM"],"Aliento helado",36,.64,["dungeon","abyss"]],
  ["rimegolem","Gólem de Escarcha","golem+ice","#8cb6d0",1.8,1.2,1.9,.8,.4,["slam","roar","ward"],"Núcleo de permafrost",50,.36,["dungeon"]],
  ["snowowl","Búho de Nieve","snowowl","#e3edf7",.7,.9,.7,.8,1.6,["claw","dodge"],"Pluma de ventisca",19,.38,["forest","dungeon"]],
  ["frostwyrm","Cría de Vermis Glacial","drake+ice","#78c8df",1.5,1.3,1.1,1.2,1,["claw","flame","roar"],"Escama de hielo",56,.58,["dungeon","abyss"]],
  ["reefling","Duende Coralino","goblin+aqua","#56c7ba",.9,1,.8,.8,1.1,["claw","acid"],"Coral rosa",17,.3,["forest"]],
  ["tidebat","Murciélago de Marea","tidebat","#4586bd",.7,.9,.6,1,1.7,["bite","drainM"],"Membrana salina",15,.32,["dungeon"]],
  ["shellback","Tortuga de Nácar","shellback","#74b8ad",1.7,.9,1.9,.7,.4,["guard","slam","ward"],"Nácar pulido",40,.35,["dungeon"]],
  ["kelpstrangler","Estrangulador de Kelp","serpent+leaf","#348b70",1.1,1.2,1,.9,.9,["acid","curse","bite"],"Kelp espectral",28,.45,["forest","dungeon"]],
  ["abyssangler","Pez Linterna Abisal","abyssangler","#4e79bd",1,1,1,1.4,.8,["flame","drainM"],"Cebo luminiscente",38,.55,["abyss"]],
  ["reefdrake","Draco de Arrecife","drake+aqua","#52bca2",1.4,1.2,1.1,1,1.2,["claw","flame"],"Escama de coral",45,.48,["forest","abyss"]],
  ["stormkite","Cometa de Tormenta","bird+storm","#6e8ee8",.8,.8,.7,1.4,1.7,["bolt","dodge"],"Pluma tormentosa",35,.58,["abyss","ruins"]],
  ["highlandram","Carnero de las Cumbres","highlandram","#b9c9d1",1.3,1.3,1.2,.4,.9,["slam","roar"],"Cuerno de altura",32,.3,["forest","dungeon"]],
  ["cloudsprite","Duende de Nube","cloudsprite","#b7e6ff",.7,.6,.6,1.5,1.6,["bolt","ward"],"Hilo de nube",28,.62,["forest","ruins"]],
  ["skyray","Raya Celeste","fish+storm","#8dc4ff",1,1,.9,1.2,1.3,["claw","bolt"],"Aleta celeste",39,.45,["abyss"]],
  ["stormrook","Cuervo de Tempestad","stormrook","#596a91",.9,1.1,.8,1,1.5,["claw","bolt","howl"],"Pluma de trueno",30,.5,["forest","ruins"]],
  ["sunscarab","Escarabajo Solar","beetle+fire","#e4b74b",1.2,1.1,1.4,1,.8,["slam","flame","ward"],"Élitro solar",33,.38,["ruins"]],
  ["mirrorwisp","Fuego Espejo","wisp+void","#edb7fd",.8,.7,.7,1.6,1.2,["drainM","dodge","curse"],"Esquirla reflectante",41,.76,["ruins","abyss"]],
  ["clockworkfox","Zorro Mecánico","fox+gold","#cc9b55",1,1.2,1.1,.8,1.1,["pierce","dodge","slam"],"Engranaje fino",36,.5,["ruins","dungeon"]],
  ["boghydra","Hidra de Junco","hydra+aqua","#5e9a63",1.8,1.3,1.1,1.2,.7,["bite","acid","flame"],"Escama cenagosa",55,.45,["forest","abyss"]],
  ["marshlantern","Farol de la Ciénaga","wisp+leaf","#a3dc8a",.8,.7,.6,1.4,1.1,["curse","drainM"],"Luz pantanosa",27,.5,["forest"]],
  ["redcap","Trasgo Cascarrojo","goblin","#bd514b",1,1.1,.9,.6,1.1,["claw","slam","howl"],"Gorro carmesí",21,.35,["forest","dungeon"]],
  ["warboar","Jabalí de Guerra","warboar","#946b55",1.4,1.4,1,.4,1,["slam","roar"],"Colmillo de guerra",29,.26,["forest"]],
  ["ironhawk","Halcón de Hierro","bird+gold","#9cabb9",.9,1.2,.9,.7,1.6,["claw","pierce"],"Garra de acero",26,.4,["ruins","forest"]],
  ["plagueknight","Caballero de la Peste","skeleton+void","#7c9a72",1.4,1.2,1.2,1.1,.7,["pierce","curse","acid"],"Emblema corroído",45,.7,["ruins","abyss"]],
  ["hollowmage","Mago Hueco","wraith+void","#c0a9df",.9,.6,.8,1.6,.8,["apoc","ward","curse"],"Página maldita",48,.78,["ruins","dungeon"]],
  ["shardbeast","Bestia de Cristal","golem+ice","#85d6d2",1.5,1.1,1.5,1.2,.7,["slam","bolt","ward"],"Prisma quebrado",53,.55,["ruins","abyss"]],
  ["emberdrake","Draco de Brasa","drake+fire","#e76c43",1.5,1.4,1.1,1.4,1.1,["flame","claw","roar"],"Escama incandescente",62,.62,["abyss"]],
  ["nightmare","Pesadilla Errante","demon+void","#7c447f",1.2,1,.9,1.5,1,["curse","drainM","apoc"],"Crin de pesadilla",58,.78,["abyss","dungeon"]],
  ["starviper","Víbora Estelar","serpent+storm","#c28ce8",.8,1,.7,1.5,1.5,["acid","bolt","dodge"],"Veneno estelar",47,.7,["abyss","ruins"]],
];
export const EXTRA_MONSTERS: MonsterTpl[] = rows.map(([id,name,art,color,hp,atk,def,mag,spd,skills,drop,value,intel,biomes]) => ({ id,name,art,color,hp,atk,def,mag,spd,skills,drop:{name:drop,value},intel,caution:Math.min(.85,intel*.65),learn:Math.min(.9,intel*.7),biomes }));

// 24 perfiles de jefes de mazmorra: se asigna un perfil estable a cada nombre de jefe existente.
const forms = [
  ["Monarca de Limo","slime+gold","#62e89c",2.5,1.1,1.2,1.2,.7,["acid","slam","apoc"]], ["Centinela Primordial","golem+gold","#a7a28f",2.4,1.4,2.1,.8,.5,["slam","ward","roar"]],
  ["Soberano Espectral","wraith+void","#ad83f5",1.8,.9,1.2,2,1,["drainM","curse","apoc"]], ["Alfa de la Cacería","wolf+horn","#8a94aa",2,1.7,1.2,.8,1.5,["howl","claw","roar"]],
  ["Coloso Excavador","golem","#b89565",3,1.6,2.2,.7,.4,["slam","guard","roar"]], ["Maestro de Bodega","wraith","#c9a38f",1.9,1.1,1.1,1.8,.8,["curse","drainM","ward"]],
  ["Rey de la Marea","drake+aqua","#5c9dda",2.5,1.6,1.4,1.5,1,["flame","roar","slam"]], ["Capitán de las Profundidades","skeleton+aqua","#7e91a6",2.2,1.5,1.6,1.3,.8,["pierce","curse","slam"]],
  ["Matriarca Tejeluz","spider+void","#d28ce9",2.1,1.4,1.3,1.7,1.2,["acid","curse","apoc"]], ["Guardián de Raíz","treant+gold","#77a765",2.8,1.3,2,1.1,.5,["guard","slam","ward"]],
  ["Capataz de Hierro","golem+fire","#939da8",3.1,1.7,2.4,.8,.4,["slam","pierce","roar"]], ["Titán Magmático","golem+fire","#e27642",3,1.9,1.8,1.7,.6,["flame","slam","apoc"]],
  ["Archivero Eterno","skeleton+void","#a990cc",1.9,1,1.4,2.2,.7,["curse","ward","apoc"]], ["Arquitecto Cambiante","demon+gold","#9b5ac7",2.5,1.4,1.5,2.1,1,["apoc","drainM","dodge"]],
  ["Faraón del Mediodía","skeleton+gold","#e7bd5a",2.4,1.5,1.8,1.6,.8,["flame","curse","slam"]], ["Escorpión Colosal","scorpion+gold","#d77948",2.7,1.8,1.8,.8,1,["acid","slam","pierce"]],
  ["Khan de Hueso","skeleton+horn","#9c7d68",2.5,1.8,1.7,.9,1,["howl","pierce","slam"]], ["Hidra de la Ciénaga","hydra+aqua","#6fae70",3,1.7,1.5,1.8,.7,["acid","flame","roar"]],
  ["Kraken Abisal","hydra+void","#638bd1",3.2,1.8,1.7,1.8,.8,["flame","drainM","roar"]], ["Reina del Velo","wraith+gold","#bd5fc2",2.7,1.6,1.5,2,1.1,["curse","apoc","dodge"]],
  ["Rey de la Escarcha","golem+ice","#9fd9f0",3.1,1.8,2.1,1.5,.5,["slam","roar","ward"]], ["Reina de las Espinas","treant+leaf","#78ba76",2.5,1.6,1.5,1.8,1,["acid","curse","howl"]],
  ["Autómata Soberano","golem+gold","#d5b66d",2.9,1.8,2.4,1.4,.6,["pierce","slam","ward"]], ["Dragón del Eclipse","drake+void","#8e4c9c",3.4,2,1.8,2.2,1.1,["flame","apoc","curse"]],
] as const;
export interface BossArchetype { name:string; art:string; color:string; hp:number; atk:number; def:number; mag:number; spd:number; skills:readonly string[] }
export const BOSS_ARCHETYPES: BossArchetype[] = forms.map(([name,art,color,hp,atk,def,mag,spd,skills]) => ({name,art,color,hp,atk,def,mag,spd,skills}));
export function bossTemplate(name: string): MonsterTpl {
  let hash = 2166136261; for (const c of name) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  const form = BOSS_ARCHETYPES[(hash >>> 0) % BOSS_ARCHETYPES.length];
  return { id:`boss-${name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}`, name, art:form.art, color:form.color, hp:form.hp, atk:form.atk, def:form.def, mag:form.mag, spd:form.spd, skills:[...form.skills], drop:{name:`Reliquia de ${name}`,value:180+((hash>>>0)%480)}, intel:.72,caution:.55,learn:.8,biomes:["forest","dungeon","ruins","abyss"] };
}
