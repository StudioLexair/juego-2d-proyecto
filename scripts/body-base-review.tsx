import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";
import {CharacterRig,bodyOptions,type BodyGender} from "../src/components/CharacterRig";
const W=1280,H=760,dir=path.join(process.cwd(),"review");await fs.mkdir(dir,{recursive:true});
const skins=["#f2c9a0","#f2c9a0"];
const cards:{gender:BodyGender;shape:ReturnType<typeof bodyOptions>[number]["id"];label:string;svg:string}[]=[];
for(const gender of ["femenino","masculino"] as BodyGender[]){
 for(const b of bodyOptions(gender)){
  const svg=renderToStaticMarkup(<CharacterRig gender={gender} shape={b.id} skin={skins[gender==="femenino"?0:1]} hair="#422a35" hairStyle={null} clothes={false} weapon="ninguna" action="reposo" size={170}/>);
  cards.push({gender,shape:b.id,label:b.name,svg});
 }
}
const back=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="b" x2="0" y2="1"><stop stop-color="#1a2446"/><stop offset="1" stop-color="#090e20"/></linearGradient><radialGradient id="g"><stop stop-color="#f3c969" stop-opacity=".16"/><stop offset="1" stop-color="#f3c969" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#b)"/><ellipse cx="640" cy="370" rx="600" ry="400" fill="url(#g)"/><text x="56" y="63" fill="#ffe4a3" font-family="Arial" font-weight="800" font-size="30">AURELION · CUERPO BASE</text><text x="56" y="92" fill="#bdc8e7" font-family="Arial" font-size="15">8 siluetas de prueba · sin pelo · sin ropa · sin arma · maniquí chibi no explícito</text><text x="75" y="142" fill="#b8c7ff" font-family="Arial" font-weight="800" font-size="16" letter-spacing="2">FEMENINO · CUATRO VARIANTES</text><text x="675" y="142" fill="#b8c7ff" font-family="Arial" font-weight="800" font-size="16" letter-spacing="2">MASCULINO · CUATRO VARIANTES</text></svg>`);
const layers:any[]=[{input:await sharp(back).png().toBuffer(),left:0,top:0}];
for(let i=0;i<cards.length;i++){
 const c=cards[i],col=i%4,row=Math.floor(i/4),x=55+col*145+(row?600:0),y=174;
 const card=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="138" height="510"><rect x="2" y="2" width="134" height="500" rx="15" fill="#111a35" fill-opacity=".82" stroke="#f3c969" stroke-opacity=".28"/><text x="69" y="476" text-anchor="middle" fill="#f3e7c2" font-family="Arial" font-weight="700" font-size="13">${c.label}</text><text x="69" y="495" text-anchor="middle" fill="#929fca" font-family="Arial" font-size="10">${c.gender==="femenino"?"SILUETA BASE":"SILUETA BASE"}</text></svg>`);
 layers.push({input:await sharp(card).png().toBuffer(),left:x,top:y});
 const art=await sharp(Buffer.from(c.svg)).png().toBuffer();layers.push({input:art,left:x-16,top:y+112});
}
const footer=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="70"><text x="640" y="35" text-anchor="middle" fill="#e4d39f" font-family="Arial" font-size="13">Tamaños iguales de cabeza y altura; cambian hombros, cintura, cadera y extremidades. Controla cabello, ropa, arma y animaciones en el laboratorio interactivo.</text></svg>`);
layers.push({input:await sharp(footer).png().toBuffer(),left:0,top:690});
const out=path.join(dir,"cuerpo-base-8-siluetas.png");await sharp({create:{width:W,height:H,channels:4,background:"#0b1127"}}).composite(layers).png().toFile(out);console.log(out);
