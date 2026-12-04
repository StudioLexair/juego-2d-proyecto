import { useState } from "react";
import { getCharacterSpriteSet } from "../assets/sprites";
import * as audio from "../game/audio";
import type { EarthHeroDef } from "../game/heroes13";
import { IMG } from "./ui";
import "./ArrivalScene.css";

/** Presenta a los compañeros después de confirmar al héroe, no durante la elección. */
export default function ArrivalScene({ hero, onFinish }: { hero: EarthHeroDef; onFinish: () => void }) {
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState(false);
  const companion = step > 0 ? hero.companions[step - 1] : undefined;
  const sprite = getCharacterSpriteSet(companion?.look.spriteId);
  const next = () => { audio.unlock(); audio.sfx("click"); setDetails(false); if (step < hero.companions.length) setStep(step + 1); else onFinish(); };
  return <main className="arrival" data-motion={audio.settings.motion ? "normal" : "reducido"} style={{ backgroundImage: `url(${IMG.summonHall})` }}>
    <div className="arrival-shade" />
    <header className="arrival-header"><span>✦ LA CONVOCATORIA</span><button onClick={onFinish}>Saltar presentación →</button></header>
    <div className="arrival-stage">
      {companion && sprite ? <img key={companion.id} src={sprite.idle} alt={companion.name} /> : <div className="arrival-intro-mark">✧<small>UN NUEVO COMIENZO</small></div>}
    </div>
    <section className="arrival-dialog" aria-live="polite">
      <div className="arrival-dialog-head"><div><span>{companion ? "TU COMPAÑERO" : "NARRADOR"}</span><h1>{companion?.name ?? "El comienzo de tu viaje"}</h1></div><small>{step + 1} / {hero.companions.length + 1}</small></div>
      <p>{companion ? companion.quote : `En el Gran Salón, ${hero.name} encuentra a quienes caminarán a su lado. Dos nuevos aliados están a punto de presentarse.`}</p>
      {companion && <><button className="arrival-info-toggle" aria-expanded={details} onClick={() => setDetails(!details)}>{details ? "− Ocultar información" : "+ Conocer más"}</button>{details && <div className="arrival-info"><strong>{companion.trinityRole} · {companion.age} años · {companion.roleTitle}</strong><p>{companion.bio}</p></div>}</>}
      <div className="arrival-actions"><button className="arrival-prev" disabled={step === 0} onClick={() => { setDetails(false); setStep(step - 1); }}>← Anterior</button><button className="arrival-next" onClick={next}>{step === hero.companions.length ? "Comenzar aventura" : "Continuar"} →</button></div>
    </section>
  </main>;
}
