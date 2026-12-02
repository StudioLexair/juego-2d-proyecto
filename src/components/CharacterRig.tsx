import React from "react";

export type BodyGender="femenino"|"masculino";
export type BodyShape="delgado"|"estandar"|"atletico"|"curvilineo"|"robusto";
export type PreviewAction="reposo"|"ataque"|"objeto"|"defensa"|"impacto";
export type WeaponKind="ninguna"|"espada"|"baston"|"arco"|"daga";

const SHAPES:Record<BodyGender,{id:BodyShape;name:string;shoulder:number;waist:number;hip:number;arm:number;thigh:number;neck:number}[]>={
  femenino:[
    {id:"delgado",name:"Delgado",shoulder:15,waist:9,hip:16,arm:4.4,thigh:6.8,neck:5.2},
    {id:"estandar",name:"Estándar",shoulder:17,waist:11,hip:23,arm:5.6,thigh:9.3,neck:5.5},
    {id:"atletico",name:"Atlético",shoulder:23,waist:13,hip:22,arm:7.3,thigh:10.8,neck:6.1},
    {id:"curvilineo",name:"Curvilínea",shoulder:18,waist:17,hip:29,arm:6.5,thigh:14.4,neck:5.8},
  ],
  masculino:[
    {id:"delgado",name:"Delgado",shoulder:18,waist:15,hip:16,arm:5,thigh:7.4,neck:5.7},
    {id:"estandar",name:"Estándar",shoulder:24,waist:18,hip:21,arm:6.8,thigh:9.7,neck:6.2},
    {id:"atletico",name:"Atlético",shoulder:29,waist:16,hip:23,arm:8.5,thigh:11,neck:6.8},
    {id:"robusto",name:"Robusto",shoulder:32,waist:24,hip:30,arm:10,thigh:15,neck:7},
  ],
};
export const bodyOptions=(gender:BodyGender)=>SHAPES[gender];

export function CharacterRig({gender="femenino",shape="estandar",skin="#f2c9a0",hair="#7a4a2a",hairStyle=null,clothes=false,weapon="ninguna",action="reposo",size=360,className="",showAnchors=false}:{gender?:BodyGender;shape?:BodyShape;skin?:string;hair?:string;hairStyle:number|null;clothes:boolean;weapon:WeaponKind;action:PreviewAction;size?:number;className?:string;showAnchors?:boolean}){
  const cfg=SHAPES[gender].find(x=>x.id===shape)??SHAPES[gender][1];
  const uid=React.useId().replace(/:/g,"");
  const sx=64,shoulderL=sx-cfg.shoulder,shoulderR=sx+cfg.shoulder,hipL=sx-cfg.hip,hipR=sx+cfg.hip;
  const hairShape=hairStyle===0?"M36 43 Q29 9 62 9 Q97 7 92 43 Q83 30 69 27 Q55 39 36 43Z":hairStyle===1?"M34 43 Q30 8 63 8 Q99 8 94 46 Q89 77 97 92 Q79 78 80 45 Q60 31 34 43Z":hairStyle===2?"M33 42 Q29 8 63 9 Q98 7 96 45 Q115 61 99 76 Q91 57 82 48 Q59 31 33 42Z":hairStyle===3?"M34 43 Q26 11 58 9 Q91 4 96 34 Q88 25 78 28 Q69 44 54 36 Q43 34 34 43Z":hairStyle===4?"M36 43 Q25 11 58 8 Q88 4 95 30 L88 28 L90 41 L80 34 L75 45 L65 35 L56 45 L48 35 L40 44Z":"M37 43 Q27 9 63 9 Q94 9 92 43 Q78 31 67 27 Q54 38 37 43Z";
  const torso=`M${shoulderL} 64 Q${sx} 59 ${shoulderR} 64 L${sx+cfg.waist+2} 83 Q${sx+cfg.hip} 91 ${hipR} 96 L${hipL} 96 Q${sx-cfg.hip} 91 ${sx-cfg.waist-2} 83Z`;
  const armBack=`M${shoulderL+3} 66 Q${shoulderL-cfg.arm} 69 ${shoulderL-cfg.arm} 81 L${shoulderL-cfg.arm*.8} 92 Q${shoulderL-cfg.arm*.45} 97 ${shoulderL+2} 94 L${shoulderL+cfg.arm*.8} 82 Q${shoulderL+cfg.arm*1.5} 74 ${shoulderL+cfg.arm*1.5} 69Z`;
  const armFront=`M${shoulderR-8} 66 Q${shoulderR+cfg.arm*1.25} 68 88 75 L86 82 Q88 87 84 91 Q80 92 78 88 L77 81 Q77 74 ${shoulderR-10} 70Z`;
  const hairFront=hairStyle===0?"M36 42 Q34 20 50 17 L48 37 L58 29 L62 40 L70 29 L74 39 L84 24 Q94 30 92 43 Q78 33 66 31 Q52 42 36 42Z":hairStyle===4?"M35 43 Q32 21 49 16 L53 25 L60 17 L65 31 L72 17 L78 28 L87 21 Q96 29 92 44 Q82 35 72 34 Q55 43 35 43Z":"M35 43 Q31 16 62 15 Q94 14 93 43 Q82 34 71 29 Q56 40 35 43Z";
  return <svg viewBox="0 0 128 132" width={size} height={size*132/128} className={className} role="img" aria-label={`Base chibi ${gender}, cuerpo ${cfg.name}`}>
    <defs>
      <radialGradient id={`skin${uid}`} cx="35%" cy="25%"><stop stopColor="#fff" stopOpacity=".36"/><stop offset=".55" stopColor={skin}/><stop offset="1" stopColor="#8d5849" stopOpacity=".4"/></radialGradient>
      <linearGradient id={`cloth${uid}`} x2="0" y2="1"><stop stopColor="#80b9ff"/><stop offset="1" stopColor="#334c94"/></linearGradient>
      <linearGradient id={`hair${uid}`} x2="0" y2="1"><stop stopColor="#fff" stopOpacity=".4"/><stop offset=".25" stopColor={hair}/><stop offset="1" stopColor="#171426" stopOpacity=".5"/></linearGradient>
      <radialGradient id={`iris${uid}`}><stop stopColor="#fff"/><stop offset=".25" stopColor="#70dcff"/><stop offset="1" stopColor="#2457bd"/></radialGradient>
      <filter id={`shadow${uid}`} x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="2.2"/></filter>
    </defs>
    <ellipse cx="64" cy="124" rx="28" ry="4" fill="#000" opacity=".35" filter={`url(#shadow${uid})`}/>
    {/* cabello trasero: separado del cráneo para cambiar peinado */}
    {hairStyle!==null&&<path d={hairShape} fill={`url(#hair${uid})`} stroke="#33213c" strokeWidth="2.2" strokeLinejoin="round"/>}
    {/* piernas/maniquí base */}
    <path d={`M${hipL+1} 92 Q${sx-cfg.thigh*.45} 93 ${sx-cfg.thigh*.62} 100 L${sx-cfg.thigh*.78} 116 Q${sx-cfg.thigh*1.05} 122 ${sx-cfg.thigh*1.78} 122 Q${sx-cfg.thigh*2.45} 121 ${sx-cfg.thigh*2.05} 116 L${sx-cfg.thigh*1.85} 99Z`} fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="1.8"/>
    <path d={`M${sx+cfg.thigh*.62} 100 Q${sx+cfg.thigh*.45} 93 ${hipR-1} 92 L${sx+cfg.thigh*1.85} 99 L${sx+cfg.thigh*2.05} 116 Q${sx+cfg.thigh*2.45} 121 ${sx+cfg.thigh*1.78} 122 Q${sx+cfg.thigh*1.05} 122 ${sx+cfg.thigh*.78} 116Z`} fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="1.8"/>
    {!clothes&&<g fill="none" stroke="#fff1df" opacity=".6" strokeWidth="1.2"><path d="M47 101 Q49 107 47 115"/><path d="M81 101 Q79 107 81 115"/></g>}
    {/* brazo lejano atrás del torso */}<path d={armBack} fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="1.8"/>
    {/* torso base: silueta parametrizada, sin desnudez explícita */}<path d={torso} fill={clothes?`url(#cloth${uid})`:`url(#skin${uid})`} stroke={clothes?"#25365f":"#4b3545"} strokeWidth="2"/>
    {gender==="femenino"&&!clothes&&<path d={`M${sx-8} 69 Q${sx-12} 74 ${sx-7} 79 M${sx+8} 69 Q${sx+12} 74 ${sx+7} 79`} fill="none" stroke="#a96360" strokeOpacity=".28" strokeWidth="1.4"/>}
    {clothes&&<g><path d={`M${sx-9} 64 L${sx} 73 L${sx+9} 64`} fill="none" stroke="#e8d28c" strokeWidth="2"/><path d={`M${sx-cfg.waist} 84 Q${sx} 87 ${sx+cfg.waist} 84`} fill="none" stroke="#f3c969" strokeWidth="2.4"/><rect x="60" y="83" width="8" height="6" rx="1" fill="#f3c969" stroke="#47351b" strokeWidth="1"/></g>}
    {/* cuello y cabeza */}<path d={`M${sx-cfg.neck} 61 L${sx-cfg.neck} 69 Q${sx} 74 ${sx+cfg.neck} 69 L${sx+cfg.neck} 61Z`} fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="1.4"/>
    <path d={gender==="femenino"?"M39 40 Q39 16 64 15 Q89 16 89 40 L86 54 Q82 63 64 65 Q46 63 42 54Z":"M37 40 Q37 15 64 15 Q91 15 91 40 L87 54 Q82 64 64 65 Q45 64 40 54Z"} fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="2"/>
    <ellipse cx="42" cy="42" rx="4" ry="7" fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="1.4"/><ellipse cx="86" cy="42" rx="4" ry="7" fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="1.4"/>
    <g className="rig-eyes"><g><ellipse cx="54" cy="43" rx="6.2" ry="8.4" fill="#fff" stroke="#33213c" strokeWidth="1.1"/><ellipse cx="54" cy="44" rx="4.9" ry="6.9" fill={`url(#iris${uid})`}/><ellipse cx="54.4" cy="45" rx="2.2" ry="4" fill="#19162c"/><circle cx="52" cy="40" r="2" fill="#fff"/><path d="M48 38 Q54 34 60 38" fill="none" stroke="#33213c" strokeWidth="1.7" strokeLinecap="round"/></g><g><ellipse cx="74" cy="43" rx="6.2" ry="8.4" fill="#fff" stroke="#33213c" strokeWidth="1.1"/><ellipse cx="74" cy="44" rx="4.9" ry="6.9" fill={`url(#iris${uid})`}/><ellipse cx="73.6" cy="45" rx="2.2" ry="4" fill="#19162c"/><circle cx="72" cy="40" r="2" fill="#fff"/><path d="M68 38 Q74 34 80 38" fill="none" stroke="#33213c" strokeWidth="1.7" strokeLinecap="round"/></g></g>
    <ellipse cx="48" cy="52" rx="3.4" ry="1.7" fill="#ff8295" opacity=".48"/><ellipse cx="80" cy="52" rx="3.4" ry="1.7" fill="#ff8295" opacity=".48"/><path d="M62 52 Q64 54 66 52" fill="none" stroke="#563342" strokeWidth="1.4" strokeLinecap="round"/>
    {/* flequillo encima de la cara */}{hairStyle!==null&&<g><path d={hairFront} fill={`url(#hair${uid})`} stroke="#33213c" strokeWidth="2" strokeLinejoin="round"/><path d="M43 24 Q52 17 61 18" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round"/></g>}
    {/* brazo delantero y mano articulada: todo gira desde el hombro. El arma se dibuja DESPUÉS del cuerpo y delante. */}
    <g className={`rig-front-arm rig-${action}`}>
      <path d={armFront} fill={clothes?`url(#cloth${uid})`:`url(#skin${uid})`} stroke={clothes?"#25365f":"#4b3545"} strokeWidth="2"/>
      {action==="defensa"?<g><path d="M83 68 Q96 63 104 71 L102 91 Q94 100 84 92Z" fill="#d7c178" stroke="#382b39" strokeWidth="2"/><path d="M88 71 L98 70 L97 88 L93 92 L88 88Z" fill="#4964b4" stroke="#fff0b5" strokeWidth="1.2"/><path d="M93 72 v17 M88 80 h10" stroke="#f3d778" strokeWidth="1.4"/></g>:null}
      {action==="objeto"?<g className="rig-potion"><rect x="77" y="76" width="12" height="15" rx="3" fill="#ff587b" stroke="#542c4a" strokeWidth="1.5"/><rect x="80" y="72" width="6" height="5" rx="1" fill="#d8c181" stroke="#542c4a" strokeWidth="1"/><path d="M79 83 Q83 80 87 83" fill="none" stroke="#ffd6df" strokeWidth="1.2"/></g>:<g className="rig-weapon">
        {weapon==="espada"&&<g><path d="M82 87 L92 50 Q94 47 97 49 L89 89Z" fill="#dceaff" stroke="#2b2138" strokeWidth="1.6"/><path d="M89 85 L95 54" stroke="#fff" strokeWidth="1.8"/><path d="M78 84 L90 88" stroke="#f3c969" strokeWidth="3.5" strokeLinecap="round"/><path d="M82 87 L79 94" stroke="#704a36" strokeWidth="3.2" strokeLinecap="round"/></g>}
        {weapon==="daga"&&<g><path d="M81 86 L89 67 L93 69 L86 89Z" fill="#e8f2ff" stroke="#2b2138" strokeWidth="1.5"/><path d="M78 84 L87 88" stroke="#e3bd59" strokeWidth="2.8"/><path d="M82 87 L80 93" stroke="#704a36" strokeWidth="3"/></g>}
        {weapon==="baston"&&<g><path d="M79 94 L93 38" stroke="#704a36" strokeWidth="4.5" strokeLinecap="round"/><path d="M79 94 L93 38" stroke="#e6c188" strokeWidth="1.1"/><circle cx="95" cy="34" r="9" fill="#9b7dff" opacity=".25"/><path d="M89 35 Q89 25 97 26 Q104 28 101 36 Q99 43 91 40Z" fill="#8c6aff" stroke="#35224e" strokeWidth="1.8"/><circle cx="94" cy="31" r="2.2" fill="#fff"/></g>}
        {weapon==="arco"&&<g><path d="M82 58 Q105 76 82 96" fill="none" stroke="#7a5137" strokeWidth="4"/><path d="M82 58 Q105 76 82 96" fill="none" stroke="#f3ddb6" strokeWidth=".8"/><path d="M82 58 L82 96" stroke="#fff3dc" strokeWidth="1.2"/><path d="M78 78 L101 74" stroke="#e4eaf5" strokeWidth="1.5"/></g>}
      </g>}
      {/* mano siempre encima del arma; dedos visibles y el agarre permanece alineado al mover el brazo */}
      <path d="M77 82 Q79 78 83 80 L87 84 Q88 88 84 90 Q80 91 77 87Z" fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="1.6"/>
      <path d="M79 83 l2 3 M82 82 l2 4 M85 84 l1 3" stroke="#8d5849" strokeWidth=".8" strokeLinecap="round"/>
    </g>
    {/* dedos de la mano lejana */}<path d={`M${shoulderL-7} 91 Q${shoulderL-5} 88 ${shoulderL-2} 90 L${shoulderL+1} 94 Q${shoulderL} 98 ${shoulderL-4} 97 L${shoulderL-7} 95Z`} fill={`url(#skin${uid})`} stroke="#4b3545" strokeWidth="1.4"/>
    {clothes&&<g fill="#f3c969" stroke="#46351b" strokeWidth=".8"><circle cx="60" cy="73" r="1.5"/><circle cx="60" cy="78" r="1.5"/></g>}
    {showAnchors&&<g className="rig-anchors"><circle cx={shoulderR} cy="68" r="3" fill="#ff5b7f" stroke="#fff" strokeWidth="1.2"/><circle cx="82" cy="86" r="3" fill="#63e7c2" stroke="#fff" strokeWidth="1.2"/><path d={`M${shoulderR} 68 L82 86`} stroke="#fff" strokeDasharray="2 2" strokeWidth=".8" opacity=".75"/></g>}
  </svg>;
}
