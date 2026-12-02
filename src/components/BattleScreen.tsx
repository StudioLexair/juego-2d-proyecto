import { useEffect, useReducer, useRef, useState } from "react";
import { ITEMS, SKILLS, fmtMoney, type Skill } from "../game/core";
import { aiChoose, fighterFromMember, nextActor, newBattle, perform, type Action, type Battle, type Fighter, type FxEv } from "../game/combat";
import { addExp, lootMult, memberStats, pick, rnd } from "../game/state";
import * as audio from "../game/audio";
import { Chibi, Monster } from "./Sprites";
import { Icon } from "./Icons";
import { itemIcon, skillIcon } from "./iconMap";
import PORTRAITS from "../assets/portraits";
import { BIOME_BG, IMG, Bar, useG, type BattleCfg, type BattleResult } from "./ui";

type Menu = "main" | "skills" | "items" | "target";
interface Float { key: number; target: string; text: string; color: string }
interface Pop { key: number; target: string; icon: string; color: string }
const FX_ICON: Record<string, [string, string]> = { slash: ["⚔️", "#fff"], smash: ["💥", "#ffb347"], fire: ["🔥", "#ff7a3a"], bolt: ["⚡", "#ffe45a"], arrow: ["🏹", "#c8ff9a"], heal: ["💚", "#6fff9a"], holy: ["✨", "#fff2a0"], dark: ["🌑", "#b06aff"], poison: ["☠️", "#9aff6a"], buff: ["⬆️", "#7ad0ff"] };

export default function BattleScreen({ cfg, onExit }: { cfg: BattleCfg; onExit: (r: BattleResult) => void }) {
  const { g, set } = useG(); const gRef = useRef(g); gRef.current = g;
  const [, force] = useReducer((x: number) => x + 1, 0);
  const B = useRef<Battle | null>(null); const timers = useRef<number[]>([]);
  const [wave, setWave] = useState(0); const [active, setActive] = useState<string | null>(null); const [menu, setMenu] = useState<Menu>("main");
  const [pending, setPending] = useState<{ kind: "skill" | "item"; id: string; target: Skill["target"] | "ally" } | null>(null);
  const [floats, setFloats] = useState<Float[]>([]); const [pops, setPops] = useState<Pop[]>([]); const [anim, setAnim] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null); const [phase, setPhase] = useState<"fight" | "clear" | "win" | "lose" | "fled">("fight");
  const res = useRef<BattleResult>({ won: false, fled: false, waves: 0, exp: 0, copper: 0, items: [], levels: [] }); const keyN = useRef(1); const waveRef = useRef(0);
  const [note, setNote] = useState<string>("");

  const later = (fn: () => void, ms: number) => { const id = window.setTimeout(fn, ms); timers.current.push(id); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const startWave = (i: number) => {
    const enemies = cfg.waves[i].map((f) => structuredClone(f)); const allies = gRef.current.party.map((m) => fighterFromMember(gRef.current, m));
    const boss = enemies.some((e) => e.boss);
    B.current = newBattle(allies, enemies, gRef.current.patterns, cfg.noFlee || boss); waveRef.current = i; setWave(i); setPhase("fight"); setMenu("main"); setActive(null);
    audio.play(boss ? "boss" : "battle");
    setBanner(boss ? `¡${enemies[0].name}!` : cfg.mode === "dungeon" ? `Piso ${i + 1}` : "¡Combate!"); later(() => setBanner(null), 1400); later(step, 1500);
  };
  useEffect(() => { startWave(0); /* eslint-disable-next-line */ }, []);

  const showEvents = (evs: FxEv[], actor?: Fighter, skill?: Skill) => {
    const b = B.current!;
    if (actor && skill && (skill.kind === "phys" || skill.kind === "mag") && skill.target !== "self") { const cls = actor.team === "ally" ? "atk-r" : "atk-l"; setAnim((a) => ({ ...a, [actor.id]: cls })); later(() => setAnim((a) => ({ ...a, [actor.id]: "" })), 560); }
    let delay = 0;
    evs.forEach((e) => {
      later(() => {
        const key = keyN.current++;
        if (e.kind === "dmg") { setFloats((f) => [...f, { key, target: e.target, text: `${e.value}${e.crit ? "!" : ""}`, color: e.crit ? "#ffd23a" : e.fx === "poison" ? "#9aff6a" : "#ff6a6a" }]); setAnim((a) => ({ ...a, [e.target]: "hit" })); later(() => setAnim((a) => ({ ...a, [e.target]: "" })), 460); audio.sfx(e.crit ? "crit" : e.fx ?? "hit"); }
        else if (e.kind === "heal") { setFloats((f) => [...f, { key, target: e.target, text: `+${e.value}`, color: "#6fff9a" }]); audio.sfx("heal"); }
        else if (e.kind === "miss") { setFloats((f) => [...f, { key, target: e.target, text: "¡Falla!", color: "#cfd8ff" }]); audio.sfx("miss"); }
        else if (e.kind === "text") { setFloats((f) => [...f, { key, target: e.target, text: e.text ?? "", color: "#fff1b0" }]); if (/Aturd|Veneno|Lento|Ataque|Protegido|Provoca|Evasi|Contra/.test(e.text ?? "")) audio.sfx("buff"); }
        if (e.fx && FX_ICON[e.fx] && (e.kind === "dmg" || e.kind === "heal")) { const [icon, color] = FX_ICON[e.fx]; setPops((p) => [...p, { key: key + 100000, target: e.target, icon, color }]); later(() => setPops((p) => p.filter((x) => x.key !== key + 100000)), 750); }
        later(() => setFloats((f) => f.filter((x) => x.key !== key)), 1150); force();
      }, delay);
      if (e.kind === "dmg" || e.kind === "heal") delay += 110;
    });
    void b;
  };

  const syncParty = () => { const b = B.current!; set((gg) => { b.fighters.filter((f) => f.team === "ally").forEach((f) => { const m = gg.party.find((p) => p.id === f.memberId); if (m) { m.hp = f.hp; m.mp = f.mp; } }); gg.patterns = { ...b.patterns }; }); };

  const finishWave = () => {
    const b = B.current!; const foes = b.fighters.filter((f) => f.team === "enemy");
    let exp = 0, copper = 0; const items: string[] = [];
    foes.forEach((f) => { exp += Math.round((8 + f.level * 7) * (f.boss ? 5 : 1)); if (!cfg.noMoney) copper += Math.round(10 * Math.pow(1.18, f.level) * (f.boss ? 6 : 1) * rnd(0.8, 1.2)); if (f.drop && Math.random() < 0.7) items.push(f.drop.name); });
    let lv: string[] = [];
    set((gg) => { gg.patterns = { ...b.patterns }; gg.stats.kills += foes.length; lv = addExp(gg, exp); const c = Math.round(copper * lootMult(gg)); gg.money += c; copper = c; items.forEach((n) => (gg.mats[n] = (gg.mats[n] ?? 0) + 1)); });
    syncParty();
    res.current.exp += exp; res.current.copper += copper; res.current.items.push(...items); res.current.levels.push(...lv); res.current.waves++;
    if (lv.length) audio.sfx("levelup");
    if (waveRef.current + 1 >= cfg.waves.length) { res.current.won = true; setPhase("win"); audio.play("victory", "town"); }
    else if (cfg.mode === "dungeon") { setPhase("clear"); audio.sfx("coin"); }
    else { later(() => startWave(waveRef.current + 1), 600); }
  };

  const step = () => {
    const b = B.current; if (!b) return;
    const { actor, events } = nextActor(b); if (events.length) showEvents(events); force();
    if (!actor) {
      if (b.over === "win") later(finishWave, 700);
      else if (b.over === "lose") { syncParty(); setPhase("lose"); audio.sfx("lose"); audio.play("none"); }
      else if (b.over === "fled") { syncParty(); res.current.fled = true; setPhase("fled"); }
      return;
    }
    setActive(actor.id); force();
    if (actor.team === "ally") { setMenu("main"); setPending(null); setNote(""); return; }
    // IA enemiga
    later(() => {
      const { action, note: n } = aiChoose(b, actor); if (n) { setNote(n); later(() => setNote(""), 2600); }
      doAction(actor, action, 0);
    }, 750);
  };

  const doAction = (actor: Fighter, action: Action, delay: number) => {
    const b = B.current!; setActive(null);
    const sk = action.kind === "skill" ? SKILLS[action.skill] : undefined;
    if (sk) audio.sfx(sk.fx === "buff" ? "buff" : sk.fx);
    const evs = perform(b, actor, action, undefined, gRef.current.party[0].level);
    showEvents(evs, actor, sk); force();
    if (actor.team === "ally") syncParty();
    later(() => { if (b.over === "fled") { syncParty(); res.current.fled = true; setPhase("fled"); return; } if (b.over) step(); else step(); }, 950 + delay + evs.length * 110);
  };

  const b = B.current; const actor = b && active ? b.fighters.find((f) => f.id === active) : undefined;
  const pickAction = (a: Action) => { if (!actor) return; setMenu("main"); setPending(null); if (a.kind === "defend") audio.sfx("buff"); doAction(actor, a, 0); };
  const useItem = (id: string) => {
    const it = ITEMS[id]; if (!actor || (gRef.current.inv[id] ?? 0) <= 0) return;
    if (it.bomb) { set((gg) => { gg.inv[id]--; }); pickAction({ kind: "item", item: id }); }
    else { setPending({ kind: "item", id, target: "ally" }); setMenu("target"); }
  };
  const chooseSkill = (s: Skill) => {
    if (!actor || actor.mp < s.mp) return;
    if (s.target === "enemy" || s.target === "ally" || s.target === "deadAlly") { setPending({ kind: "skill", id: s.id, target: s.target }); setMenu("target"); }
    else pickAction({ kind: "skill", skill: s.id });
  };
  const clickTarget = (f: Fighter) => {
    if (!pending || menu !== "target" || !actor) return;
    if (pending.kind === "skill") { const s = SKILLS[pending.id]; if (s.target === "enemy" && f.team !== "enemy") return; if (s.target === "ally" && (f.team !== "ally" || f.hp <= 0)) return; if (s.target === "deadAlly" && (f.team !== "ally" || f.hp > 0)) return; if (f.hp <= 0 && s.target === "enemy") return; pickAction({ kind: "skill", skill: pending.id, target: f.id }); }
    else { const it = ITEMS[pending.id]; if (f.team !== "ally") return; if (it.revive ? f.hp > 0 : f.hp <= 0) return; set((gg) => { gg.inv[pending.id]--; }); pickAction({ kind: "item", item: pending.id, target: f.id }); }
  };
  const targetable = (f: Fighter) => {
    if (menu !== "target" || !pending) return false;
    if (pending.kind === "skill") { const s = SKILLS[pending.id]; return (s.target === "enemy" && f.team === "enemy" && f.hp > 0) || (s.target === "ally" && f.team === "ally" && f.hp > 0) || (s.target === "deadAlly" && f.team === "ally" && f.hp <= 0); }
    const it = ITEMS[pending.id]; return f.team === "ally" && (it.revive ? f.hp <= 0 : f.hp > 0);
  };

  const unit = typeof window !== "undefined" ? Math.min(1.15, Math.max(0.62, window.innerWidth / 900)) : 1;
  const renderF = (f: Fighter, i: number, n: number) => {
    const isA = f.team === "ally"; const dead = f.hp <= 0; const sz = (isA ? 118 : 118 * f.scale) * unit;
    const style: React.CSSProperties = isA ? { left: `${6 + i * 11}%`, bottom: `${8 + (i % 2) * 11 - (n > 3 ? 0 : 0)}%` } : { right: `${8 + i * (f.boss ? 0 : 12)}%`, bottom: `${10 + (i % 2) * 12}%` };
    const mine = floats.filter((x) => x.target === f.id); const my = pops.filter((x) => x.target === f.id);
    return (
      <div key={f.id} className={`absolute flex flex-col items-center ${targetable(f) ? "cursor-pointer" : ""}`} style={{ ...style, width: sz }} onClick={() => clickTarget(f)}>
        {active === f.id && !dead && <div className="turn-arrow">▼</div>}
        {targetable(f) && <div className="absolute -inset-2 rounded-full border-2 border-yellow-300 animate-pulse" style={{ boxShadow: "0 0 18px #ffe27a" }} />}
        {mine.map((x) => <div key={x.key} className="float-num" style={{ left: "50%", top: 0, color: x.color }}>{x.text}</div>)}
        {my.map((x) => <div key={x.key} className="fx-pop" style={{ left: "50%", top: "50%", color: x.color }}>{x.icon}</div>)}
        <div className={`${dead ? "dead" : "sprite-idle"} ${anim[f.id] ?? ""}`} style={{ animationDelay: `${i * 0.3}s`, filter: f.auraColor && !dead ? `drop-shadow(0 0 14px ${f.auraColor})` : undefined }}>
          {f.hero && f.memberId && PORTRAITS[f.memberId] ? (
            <div className="relative" style={{ width: sz, height: sz }}>
              <img src={PORTRAITS[f.memberId]} alt={f.name} draggable={false}
                className="w-full h-full object-cover object-top rounded-2xl border-2"
                style={{ borderColor: f.auraColor ?? "#f3c969", boxShadow: `0 8px 24px rgba(0,0,0,.55)${f.auraColor ? `, 0 0 26px ${f.auraColor}` : ""}` }} />
              <div className="absolute inset-x-0 bottom-0 h-1/3 rounded-b-2xl" style={{ background: "linear-gradient(to top, rgba(5,8,22,.85), transparent)" }} />
            </div>
          ) : f.look ? <Chibi look={f.look} size={sz} flip={!isA} /> : <Monster art={f.art!} color={f.color} size={sz} />}
        </div>
        <div className="w-full -mt-1 px-1" style={{ opacity: dead ? 0.4 : 1 }}>
          <div className="text-[11px] font-black text-center truncate" style={{ textShadow: "0 1px 3px #000, 0 0 6px #000" }}>{f.boss && "👑 "}{f.name} <span className="opacity-70">Nv{f.level}</span></div>
          <Bar v={f.hp} max={f.maxHp} color={isA ? "#4ade80" : "#f87171"} h={7} />
          {isA && <Bar v={f.mp} max={f.maxMp} color="#60a5fa" h={4} />}
          <div className="flex justify-center gap-1 text-[10px] h-3">{f.st.poison > 0 && "☠️"}{f.st.stun > 0 && "💫"}{f.st.atkUp > 0 && "⬆️"}{f.st.barrier > 0 && "🛡️"}{f.st.slow > 0 && "🐌"}{f.st.taunt > 0 && "😤"}{f.st.dodge && "🌬️"}{f.st.ward > 0 && "🔮"}{f.st.guard && "🔰"}</div>
        </div>
      </div>
    );
  };

  const allies = b?.fighters.filter((f) => f.team === "ally") ?? []; const enemies = b?.fighters.filter((f) => f.team === "enemy") ?? [];
  const inv = Object.entries(g.inv).filter(([, n]) => n > 0);
  const order = b ? b.queue.map((id) => b.fighters.find((f) => f.id === id)!).filter((f) => f && f.hp > 0) : [];

  return (
    <div className="fixed inset-0 flex flex-col bg-black screen-in">
      <div className="relative flex-1 min-h-0 overflow-hidden">
        <div className="absolute inset-0 bg-cover-img" style={{ backgroundImage: `url(${BIOME_BG[cfg.biome]})` }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35), transparent 30%, transparent 60%, rgba(0,0,0,.5))" }} />
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2 z-20">
          <div className="panel px-3 py-1 text-sm font-extrabold">⚔️ {cfg.title}{cfg.mode === "dungeon" ? ` · Piso ${wave + 1}/${cfg.waves.length}` : ""}</div>
          <div className="panel px-2 py-1 flex items-center gap-1 text-xs"><span className="opacity-70 mr-1">Turnos</span>{order.slice(0, 7).map((f, i) => <div key={f.id + i} className="w-7 h-7 rounded-full overflow-hidden border-2 flex items-center justify-center bg-slate-800 text-sm" style={{ borderColor: f.team === "ally" ? "#6fff9a" : "#ff7a7a" }}>{f.hero && f.memberId && PORTRAITS[f.memberId] ? <img src={PORTRAITS[f.memberId]} alt="" className="w-full h-full object-cover object-top" /> : f.look ? <Chibi look={f.look} size={44} style={{ marginTop: 2 }} /> : <Monster art={f.art!} color={f.color} size={34} />}</div>)}</div>
        </div>
        {banner && <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none"><div className="font-title text-4xl sm:text-6xl font-extrabold gold-text screen-in" style={{ textShadow: "0 0 30px #000", filter: "drop-shadow(0 4px 0 #000)" }}>{banner}</div></div>}
        {note && <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 panel px-4 py-2 text-sm font-bold text-yellow-200 screen-in max-w-[90%] text-center">🧠 {note}</div>}
        {allies.map((f, i) => renderF(f, i, allies.length))}
        {enemies.map((f, i) => renderF(f, i, enemies.length))}

        {phase === "clear" && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-3"><div className="panel p-5 max-w-md w-full text-center screen-in">
            <div className="font-title text-2xl gold-text font-extrabold mb-1">¡Piso {wave + 1} superado!</div>
            <div className="text-sm opacity-80 mb-3">Botín acumulado: {fmtMoney(res.current.copper)} · EXP {res.current.exp}{res.current.items.length ? ` · ${res.current.items.length} materiales` : ""}</div>
            {res.current.levels.slice(-3).map((l, i) => <div key={i} className="text-green-300 text-sm font-bold">⭐ {l}</div>)}
            <div className="grid grid-cols-3 gap-1 my-3">{g.party.map((m) => { const s = memberStats(g, m); return (<div key={m.id} className="panel-soft p-1 text-[11px]"><div className="font-bold truncate">{m.name}</div><Bar v={m.hp} max={s.hp} h={6} /><Bar v={m.mp} max={s.mp} color="#60a5fa" h={4} /></div>); })}</div>
            <div className="flex flex-wrap gap-2 justify-center mb-3">{inv.filter(([id]) => ITEMS[id].heal || ITEMS[id].mp).map(([id, n]) => (<button key={id} className="btn btn-sm" onClick={() => { const it = ITEMS[id]; set((gg) => { gg.inv[id]--; const m = [...gg.party].filter((x) => x.hp > 0).sort((a, c) => a.hp / memberStats(gg, a).hp - c.hp / memberStats(gg, c).hp)[0]; if (m) { const s = memberStats(gg, m); if (it.heal) m.hp = Math.min(s.hp, m.hp + it.heal); if (it.mp) m.mp = Math.min(s.mp, m.mp + it.mp); } }); audio.sfx("heal"); }}><Icon name={itemIcon(id)} size={15} className="inline mr-1 -mt-0.5" />{ITEMS[id].name} ×{n}</button>))}</div>
            <div className="flex gap-2 justify-center"><button className="btn btn-gold" onClick={() => { audio.sfx("click"); startWave(wave + 1); }}>⬇ Descender al piso {wave + 2}</button><button className="btn" onClick={() => { audio.sfx("back"); onExit({ ...res.current, won: false, fled: true }); }}>🚪 Salir</button></div>
          </div></div>
        )}
        {phase === "win" && (
          <div className="absolute inset-0 z-40 flex items-center justify-center p-3" style={{ backgroundImage: `linear-gradient(rgba(8,10,24,.62), rgba(8,10,24,.78)), url(${IMG.victory})`, backgroundSize: "cover", backgroundPosition: "center" }}><div className="panel p-5 max-w-md w-full text-center screen-in">
            <div className="font-title text-4xl gold-text font-extrabold mb-1">¡VICTORIA!</div>
            <div className="text-sm space-y-1 mb-3"><div>EXP ganada: <b className="text-green-300">{res.current.exp}</b></div><div>Botín: <b className="text-yellow-300">{fmtMoney(res.current.copper)}</b></div>{res.current.items.length > 0 && <div className="opacity-90">Materiales: {Object.entries(res.current.items.reduce((a: Record<string, number>, n) => ((a[n] = (a[n] ?? 0) + 1), a), {})).map(([n, c]) => `${n} ×${c}`).join(", ")}</div>}{res.current.levels.map((l, i) => <div key={i} className="text-green-300 font-bold">⭐ {l}</div>)}</div>
            <button className="btn btn-gold" onClick={() => { audio.sfx("click"); onExit(res.current); }}>Continuar</button>
          </div></div>
        )}
        {phase === "lose" && (
          <div className="absolute inset-0 z-40 flex items-center justify-center p-3" style={{ backgroundImage: `linear-gradient(rgba(4,6,16,.55), rgba(4,6,16,.82)), url(${IMG.defeat})`, backgroundSize: "cover", backgroundPosition: "center" }}><div className="panel p-5 max-w-md w-full text-center screen-in">
            <div className="font-title text-4xl text-red-400 font-extrabold mb-1">DERROTA</div><div className="text-sm opacity-80 mb-3">Tu equipo cae… Te rescatan y despiertas en la posada, con menos dinero.</div>
            <button className="btn btn-red" onClick={() => onExit({ ...res.current, won: false })}>Despertar</button>
          </div></div>
        )}
        {phase === "fled" && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-3"><div className="panel p-5 text-center screen-in"><div className="font-title text-2xl mb-3">🏃 Escapaste</div><button className="btn" onClick={() => onExit({ ...res.current, fled: true })}>Volver</button></div></div>
        )}
      </div>

      {/* Panel de comandos */}
      <div className="panel rounded-none border-x-0 border-b-0 p-2 sm:p-3" style={{ minHeight: 168 }}>
        <div className="flex gap-3 flex-col sm:flex-row">
          <div className="sm:w-64 shrink-0 flex sm:flex-col gap-2">
            {actor && actor.team === "ally" ? (<div className="panel-soft p-2 flex-1"><div className="font-black text-sm">{actor.name} <span className="opacity-60 text-xs">Nv{actor.level}</span></div><div className="text-[11px] flex justify-between"><span>PS {actor.hp}/{actor.maxHp}</span><span className="text-blue-300">PM {actor.mp}/{actor.maxMp}</span></div><Bar v={actor.hp} max={actor.maxHp} /><div className="h-1" /><Bar v={actor.mp} max={actor.maxMp} color="#60a5fa" h={5} /></div>) : (<div className="panel-soft p-2 flex-1 text-sm opacity-80">{phase === "fight" ? "Turno enemigo…" : "—"}</div>)}
            <div className="text-[10px] opacity-60 hidden sm:block h-12 overflow-hidden leading-tight">{b?.log.slice(0, 3).map((l, i) => <div key={i} style={{ opacity: 1 - i * 0.3 }}>{l}</div>)}</div>
          </div>
          <div className="flex-1 min-w-0">
            {actor && actor.team === "ally" && phase === "fight" ? (
              menu === "main" ? (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <button className="btn btn-gold" onClick={() => { audio.sfx("click"); chooseSkill(SKILLS.atk); }}>⚔️ Atacar</button>
                  <button className="btn" onClick={() => { audio.sfx("click"); setMenu("skills"); }}>✨ Habilidad</button>
                  <button className="btn" onClick={() => { audio.sfx("click"); setMenu("items"); }}>🎒 Objeto</button>
                  <button className="btn" onClick={() => pickAction({ kind: "defend" })}>🛡️ Defender</button>
                  <button className="btn btn-red" disabled={b?.noFlee} onClick={() => pickAction({ kind: "flee" })}>🏃 Huir</button>
                </div>
              ) : menu === "skills" ? (
                <div><div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 scroll-y">{actor.skills.filter((s) => s !== "atk").map((id) => { const s = SKILLS[id]; const ok = actor.mp >= s.mp; return (<button key={id} disabled={!ok} className="btn text-left justify-start !py-1.5" onClick={() => { audio.sfx("click"); chooseSkill(s); }}><span className="text-yellow-200/90 shrink-0"><Icon name={skillIcon(s)} size={20} /></span><span className="flex-1 min-w-0"><div className="leading-tight">{s.name}</div><div className="text-[10px] opacity-70 font-semibold leading-tight truncate">{s.desc}</div></span><span className="chip">{s.mp} PM</span></button>); })}</div><button className="btn btn-sm mt-1.5" onClick={() => setMenu("main")}>← Volver</button></div>
              ) : menu === "items" ? (
                <div><div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 scroll-y">{inv.length === 0 && <div className="opacity-70 text-sm">No tienes objetos.</div>}{inv.filter(([id]) => ITEMS[id]).map(([id, n]) => (<button key={id} className="btn text-left justify-start !py-1.5" onClick={() => { audio.sfx("click"); useItem(id); }}><span className="text-yellow-200/90 shrink-0"><Icon name={itemIcon(id)} size={19} /></span><span className="flex-1"><div className="leading-tight text-xs">{ITEMS[id].name}</div><div className="text-[10px] opacity-70">{ITEMS[id].desc}</div></span><span className="chip">×{n}</span></button>))}</div><button className="btn btn-sm mt-1.5" onClick={() => setMenu("main")}>← Volver</button></div>
              ) : (
                <div className="flex items-center gap-3"><div className="text-sm font-bold text-yellow-200">🎯 Elige un objetivo (haz clic en el sprite)</div><button className="btn btn-sm" onClick={() => { setMenu("main"); setPending(null); }}>Cancelar</button></div>
              )
            ) : <div className="text-sm opacity-60 pt-3">{phase === "fight" ? "Observa el combate…" : ""}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
export const _unused = pick;
