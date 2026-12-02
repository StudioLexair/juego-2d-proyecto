import { useState } from "react";
import { CLASSES, GAME_NAME, GAME_SUB, type ClassId, type Look } from "../game/core";
import * as audio from "../game/audio";
import { Chibi } from "./Sprites";
import { Icon } from "./Icons";
import { GIcon } from "./GameIcons";
import { IMG, Motes } from "./ui";

export function TitleScreen({ hasSave, onNew, onContinue }: { hasSave: boolean; onNew: () => void; onContinue: () => void }) {
  const [m, setM] = useState(audio.settings.music);
  return (
    <div className="fixed inset-0 overflow-hidden screen-in">
      <img src={IMG.title} alt="" className="absolute inset-0 w-full h-full object-cover kb" />
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 30% 40%, rgba(5,8,25,.2), rgba(5,8,25,.85))" }} />
      <Motes n={26} />
      <div className="relative h-full flex flex-col lg:flex-row items-center justify-center gap-6 p-6">
        <div className="text-center lg:text-left max-w-xl">
          <img src={IMG.logo} alt="Emblema" className="w-28 h-28 sm:w-36 sm:h-36 mx-auto lg:mx-0 rounded-3xl shadow-2xl mb-3" style={{ boxShadow: "0 0 50px rgba(243,201,105,.55)" }} />
          <h1 className="font-title text-6xl sm:text-8xl font-extrabold gold-text leading-none" style={{ filter: "drop-shadow(0 4px 0 rgba(0,0,0,.7)) drop-shadow(0 0 24px rgba(243,201,105,.5))" }}>{GAME_NAME}</h1>
          <div className="font-title text-lg sm:text-2xl text-sky-100 mt-2 tracking-widest" style={{ textShadow: "0 2px 6px #000" }}>{GAME_SUB}</div>
          <p className="mt-3 text-sm sm:text-base text-blue-100/90 max-w-md mx-auto lg:mx-0" style={{ textShadow: "0 2px 6px #000" }}>RPG isekai por turnos. Eres el decimotercer héroe de un mundo vivo: doce rangos, veinticuatro regiones, gremios, reinos, mazmorras y destinos que siguen sin ti.</p>
          <div className="flex flex-wrap gap-2 mt-4 justify-center lg:justify-start">{([["compass", "Mazmorras explorables"], ["monsterhead", "Bestiario de 65 criaturas"], ["trophy", "Logros"]] as const).map(([n, l]) => <span key={n} className="chip !text-xs !py-1 !px-2.5" style={{ background: "rgba(8,12,30,.6)" }}><GIcon name={n} size={16} />{l}</span>)}</div>
          <div className="flex flex-col gap-3 mt-6 max-w-xs mx-auto lg:mx-0">
            <button className="btn btn-gold !py-3 !text-lg" onClick={() => { audio.unlock(); audio.sfx("click"); onNew(); }}><GIcon name="star" size={20} className="mr-1" /> Nueva partida</button>
            <button className="btn !py-3" disabled={!hasSave} onClick={() => { audio.unlock(); audio.sfx("click"); onContinue(); }}><GIcon name="scroll" size={20} className="mr-1" /> Continuar</button>
            <button className="btn btn-sm" onClick={() => { audio.unlock(); audio.setMusic(!m); audio.setSfx(!m); setM(!m); }}><Icon name={m ? "soundOn" : "soundOff"} size={15} /> {m ? "Sonido activado" : "Sonido desactivado"}</button>
          </div>
        </div>
        <div className="hidden md:block w-72 lg:w-96 panel p-2 rotate-2 hover:rotate-0 transition"><img src={IMG.party} alt="Héroes" className="rounded-xl w-full" /><div className="text-center font-title text-sm gold-text py-1">Héroes del Gremio</div></div>
      </div>
      <div className="absolute bottom-2 inset-x-0 text-center text-[11px] text-white/50">AURELION © Arte, música y código originales</div>
    </div>
  );
}

const HAIR = ["#ff7fb0", "#38c8f0", "#8fe07a", "#f0c040", "#6a4fd0", "#22273a", "#7a4a2a", "#f6f2ff", "#b8402a"];
const EYES = ["#ff5a9a", "#3a7ae0", "#2fa84f", "#ffd23a", "#b04fff", "#e03a3a", "#5ac8ff"];
const COLS = ["#d0556f", "#4f6fe0", "#4fbf6f", "#e0b53a", "#8a5be0", "#2a3f6a", "#e07a3a"];
export function CreateScreen({ onStart, onBack }: { onStart: (name: string, cls: ClassId, look: Look) => void; onBack: () => void }) {
  const [name, setName] = useState("Kaito"); const [cls, setCls] = useState<ClassId>("blade");
  const [hair, setHair] = useState(HAIR[1]); const [hs, setHs] = useState(0); const [eyes, setEyes] = useState(EYES[1]); const [c1, setC1] = useState(COLS[1]); const [skin, setSkin] = useState("#ffe0c8");
  const look: Look = { skin, hair, hairStyle: hs, eyes, c1, c2: "#ffe9a8", outfit: cls === "mage" ? "robe" : cls === "archer" ? "leather" : cls === "rogue" ? "coat" : "armor", weapon: cls === "mage" ? "staff" : cls === "archer" ? "bow" : cls === "rogue" ? "dagger" : "sword", acc: cls === "mage" ? "hat" : cls === "rogue" ? "headband" : cls === "archer" ? "ribbon" : "none" };
  const Sw = ({ cols, v, set: s }: { cols: string[]; v: string; set: (c: string) => void }) => <div className="flex gap-1.5 flex-wrap">{cols.map((c) => <button key={c} onClick={() => { audio.sfx("click"); s(c); }} className="w-7 h-7 rounded-full border-2" style={{ background: c, borderColor: v === c ? "#fff" : "rgba(255,255,255,.25)", transform: v === c ? "scale(1.2)" : undefined }} />)}</div>;
  return (
    <div className="fixed inset-0 overflow-y-auto screen-in" style={{ background: `linear-gradient(rgba(5,8,25,.8), rgba(5,8,25,.92)), url(${IMG.guild}) center/cover` }}>
      <div className="max-w-5xl mx-auto p-4 grid gap-4 md:grid-cols-[320px_1fr]">
        <div className="panel p-4 text-center md:sticky md:top-4 self-start"><div className="font-title text-xl gold-text mb-1">Tu héroe</div><div style={{ background: "radial-gradient(ellipse at center, rgba(243,201,105,.3), transparent 65%)" }}><Chibi look={look} size={260} className="sprite-idle mx-auto" /></div><div className="font-title text-2xl mt-1">{name || "Sin nombre"}</div><div className="text-xs opacity-75"><GIcon name={CLASSES[cls].icon} size={18} className="inline -mt-0.5 mr-1" />{CLASSES[cls].name} · Rango G</div></div>
        <div className="panel p-4 space-y-4">
          <div><div className="font-title gold-text mb-1">Nombre</div><input value={name} maxLength={14} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg px-3 py-2 bg-black/40 border border-yellow-400/40 outline-none font-bold" /></div>
          <div><div className="font-title gold-text mb-1">Clase</div><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{(["blade", "mage", "archer", "rogue"] as ClassId[]).map((c) => <button key={c} onClick={() => { audio.sfx("click"); setCls(c); }} className={`panel-soft p-2 text-left ${cls === c ? "ring-2 ring-yellow-300 bg-yellow-300/10" : ""}`}><GIcon name={CLASSES[c].icon} size={34} /><div className="font-bold text-sm">{CLASSES[c].name}</div><div className="text-[10px] opacity-70 leading-tight">{CLASSES[c].desc}</div></button>)}</div></div>
          <div className="grid sm:grid-cols-2 gap-3"><div><div className="font-title gold-text mb-1">Cabello</div><Sw cols={HAIR} v={hair} set={setHair} /><div className="flex gap-1.5 mt-2">{[0, 1, 2, 3, 4, 5].map((s) => <button key={s} className={`btn btn-sm ${hs === s ? "btn-gold" : ""}`} onClick={() => { audio.sfx("click"); setHs(s); }}>{s + 1}</button>)}</div></div>
            <div><div className="font-title gold-text mb-1">Ojos</div><Sw cols={EYES} v={eyes} set={setEyes} /><div className="font-title gold-text mb-1 mt-2">Atuendo</div><Sw cols={COLS} v={c1} set={setC1} /><div className="font-title gold-text mb-1 mt-2">Piel</div><Sw cols={["#ffe8d8", "#ffe0c8", "#f4d2b0", "#e6b890", "#c58c5e"]} v={skin} set={setSkin} /></div></div>
          <div className="text-xs opacity-75 panel-soft p-2">Te acompañarán <b>Lyra</b> (sanadora) y <b>Bram</b> (guardián). Todos crecen contigo.</div>
          <div className="flex justify-between"><button className="btn" onClick={onBack}><Icon name="back" size={15} className="" /> Volver</button><button className="btn btn-gold !px-6" disabled={!name.trim()} onClick={() => { audio.sfx("levelup"); onStart(name.trim(), cls, look); }}>Comenzar la aventura <Icon name="next" size={15} className="" /></button></div>
        </div>
      </div>
    </div>
  );
}
