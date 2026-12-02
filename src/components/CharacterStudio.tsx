import { useState } from "react";
import "./CharacterStudio.css";
import { CharacterRig, bodyOptions, type BodyGender, type BodyShape, type PreviewAction, type WeaponKind } from "./CharacterRig";

const SKIN=["#ffe2ce","#f2c9a0","#d99d74","#a86d4e"];
const HAIR=["#422a35","#a94736","#e0b849","#583a9c","#4a89be","#f1e6d5"];
const HAIRSTYLES:[string,number|null][]=[["Sin pelo",null],["Corto",0],["Largo",1],["Coleta",2],["Ondulado",3],["Picos",4],["Bob",5]];
const ACTIONS:{id:PreviewAction;label:string;icon:string;note:string}[]=[
  {id:"reposo",label:"Reposo",icon:"◉",note:"Respiración e idle"},
  {id:"ataque",label:"Atacar",icon:"⚔",note:"Brazo, mano y arma giran juntos"},
  {id:"objeto",label:"Usar objeto",icon:"🧪",note:"La mano acerca una poción"},
  {id:"defensa",label:"Defender",icon:"🛡",note:"Escudo por delante del torso"},
  {id:"impacto",label:"Recibir golpe",icon:"✦",note:"Reacción y retroceso"},
];
const SHAPENAMES:Record<BodyShape,string>={delgado:"Delgado",estandar:"Estándar",atletico:"Atlético",curvilineo:"Curvilínea",robusto:"Robusto"};

export default function CharacterStudio(){
  const [gender,setGender]=useState<BodyGender>("femenino");
  const [shape,setShape]=useState<BodyShape>("estandar");
  const [skin,setSkin]=useState(SKIN[1]);
  const [hair,setHair]=useState(HAIR[0]);
  const [hairStyle,setHairStyle]=useState<number|null>(null);
  const [clothes,setClothes]=useState(false);
  const [weapon,setWeapon]=useState<WeaponKind>("ninguna");
  const [action,setAction]=useState<PreviewAction>("reposo");
  const [playKey,setPlayKey]=useState(0);
  const [anchors,setAnchors]=useState(false);
  const resetPose=(next:PreviewAction)=>{setAction(next);setPlayKey(x=>x+1);};
  const options=bodyOptions(gender);
  return <main className="studio-screen">
    <header className="studio-head"><div><div className="studio-kicker">AURELION · TALLER DE PERSONAJES</div><h1>Prototipo del cuerpo base</h1><p>Primero revisamos la silueta y el rig. Los retratos e iconos del juego no se cambian.</p></div><a href="/" className="studio-exit">← Volver al juego</a></header>
    <div className="studio-grid">
      <section className="studio-preview panel">
        <div className="studio-preview-top"><span>VISTA DE PRUEBA · 3/4 FRONTAL</span><button className="studio-anchor" onClick={()=>setAnchors(!anchors)}>{anchors?"Ocultar":"Ver"} puntos de anclaje</button></div>
        <div className={`rig-stage ${action!=="reposo"?`stage-${action}`:""}`}>
          <div className="stage-glow"/><div className="stage-grid"/>
          <div className="rig-ground"/>
          <CharacterRig key={`${playKey}`} gender={gender} shape={shape} skin={skin} hair={hair} hairStyle={hairStyle} clothes={clothes} weapon={weapon} action={action} size={390} className="base-rig" showAnchors={anchors}/>
          {anchors&&<div className="anchor-note"><i/> Hombro / giro del brazo <b>·</b> mano / agarre de arma</div>}
          <div className="rig-stage-label">{gender==="femenino"?"CUERPO FEMENINO":"CUERPO MASCULINO"} · {SHAPENAMES[shape].toUpperCase()}</div>
        </div>
        <div className="animation-panel"><div className="animation-heading"><div><b>Animaciones de prueba</b><small>Botones manuales · puedes volver a pulsarlos</small></div><span className="pose-indicator"><i/>{ACTIONS.find(a=>a.id===action)?.note}</span></div>
          <div className="animation-buttons">{ACTIONS.map(a=><button key={a.id} className={`anim-button ${action===a.id?"selected":""}`} onClick={()=>resetPose(a.id)}><span>{a.icon}</span>{a.label}</button>)}</div>
        </div>
      </section>
      <aside className="studio-controls panel">
        <div className="studio-section"><label>1 · Tipo de cuerpo</label><div className="segmented"><button className={gender==="femenino"?"active":""} onClick={()=>{setGender("femenino");setShape("estandar")}}>♀ Femenino</button><button className={gender==="masculino"?"active":""} onClick={()=>{setGender("masculino");setShape("estandar")}}>♂ Masculino</button></div>
          <div className="body-types">{options.map(o=><button key={o.id} onClick={()=>setShape(o.id)} className={`body-type ${shape===o.id?"active":""}`}><span className={`type-silhouette ${gender} ${o.id}`}/><b>{o.name}</b></button>)}</div>
          <small className="studio-hint">Cuatro siluetas diferenciadas por cada género; ninguna cambia la estatura chibi.</small>
        </div>
        <div className="studio-section"><label>2 · Base del avatar</label><div className="toggle-row"><button className={!clothes?"active":""} onClick={()=>setClothes(false)}>Sin ropa / maniquí</button><button className={clothes?"active":""} onClick={()=>setClothes(true)}>Túnica de prueba</button></div><small className="studio-hint">La vista sin ropa es un maniquí estilizado sin detalles explícitos.</small></div>
        <div className="studio-section"><label>3 · Pelo</label><div className="hair-options">{HAIRSTYLES.map(([name,id])=><button key={name} className={hairStyle===id?"active":""} onClick={()=>setHairStyle(id)}>{name}</button>)}</div><div className="swatches">{HAIR.map(c=><button key={c} aria-label={`Color de pelo ${c}`} className={hair===c?"chosen":""} style={{background:c}} onClick={()=>setHair(c)}/>)}</div></div>
        <div className="studio-section"><label>4 · Tono de piel</label><div className="swatches">{SKIN.map(c=><button key={c} aria-label={`Tono de piel ${c}`} className={skin===c?"chosen":""} style={{background:c}} onClick={()=>setSkin(c)}/>)}</div></div>
        <div className="studio-section"><label>5 · Arma / objeto en mano</label><div className="hair-options">{(["ninguna","espada","baston","arco","daga"] as WeaponKind[]).map((w,i)=><button key={w} className={weapon===w?"active":""} onClick={()=>setWeapon(w)}>{["Sin arma","Espada","Bastón","Arco","Daga"][i]}</button>)}</div><small className="studio-hint">El arma va en el slot delantero y sigue el punto de agarre de la mano.</small></div>
        <div className="studio-note"><b>Orden de capas del prototipo</b><span>Cabello trasero → brazo lejano → torso/cabeza → brazo cercano + arma + mano.</span><span className="note-gold">El arma se dibuja encima del cuerpo; la mano se superpone al mango.</span></div>
      </aside>
    </div>
    <footer className="studio-footer">Prototipo visual aislado: no modifica la creación actual del héroe hasta que revises y apruebes estas bases.</footer>
  </main>;
}
