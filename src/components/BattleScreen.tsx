import { useEffect, useReducer, useRef, useState } from "react";
import { ITEMS, SKILLS, fmtMoney, type Skill } from "../game/core";
import { aiChoose, fighterFromMember, nextActor, newBattle, perform, type Action, type Battle, type Fighter, type FxEv } from "../game/combat";
import { addExp, lootMult, memberStats, rnd } from "../game/state";
import * as audio from "../game/audio";
import { Chibi, Monster } from "./Sprites";
import { MonsterDissolve } from "./MonsterDissolve";
import { getCharacterSpriteSet, MONSTER_SPRITES, type HeroSpriteSet } from "../assets/sprites";
import { Icon } from "./Icons";
import { GIcon, IconTile, fxTone } from "./GameIcons";
import { Ambient, Confetti, FLASH_COLOR, FX_COLOR, FxBurst, PROJECTILE_FX, Projectile, type Proj } from "./BattleFx";
import { itemIcon, itemTone, skillIcon } from "./iconMap";
import { allyFormation } from "../game/formation";
import { BIOME_BG, IMG, Bar, useG, type BattleCfg, type BattleResult } from "./ui";

type Menu = "main" | "skills" | "items" | "target";
interface Float { key: number; target: string; text: string; color: string; kind: "dmg" | "crit" | "heal" | "text"; status?: string }
interface Pop { key: number; target: string; fx: string }

export default function BattleScreen({ cfg, onExit }: { cfg: BattleCfg; onExit: (r: BattleResult) => void }) {
  const { g, set } = useG(); const gRef = useRef(g); gRef.current = g;
  const [, force] = useReducer((x: number) => x + 1, 0);
  const B = useRef<Battle | null>(null); const timers = useRef<number[]>([]); const field = useRef<HTMLDivElement | null>(null);
  const [wave, setWave] = useState(0); const [active, setActive] = useState<string | null>(null); const [menu, setMenu] = useState<Menu>("main");
  const [pending, setPending] = useState<{ kind: "skill" | "item"; id: string; target: Skill["target"] | "ally" } | null>(null);
  const [floats, setFloats] = useState<Float[]>([]); const [pops, setPops] = useState<Pop[]>([]); const [anim, setAnim] = useState<Record<string, string>>({});
  const [projs, setProjs] = useState<Proj[]>([]); const [casting, setCasting] = useState<Record<string, string>>({});
  const [shake, setShake] = useState(""); const [flash, setFlash] = useState<{ key: number; color: string } | null>(null);
  const [banner, setBanner] = useState<string | null>(null); const [phase, setPhase] = useState<"fight" | "clear" | "win" | "lose" | "fled">("fight");
  const res = useRef<BattleResult>({ won: false, fled: false, waves: 0, exp: 0, copper: 0, items: [], levels: [] }); const keyN = useRef(1); const waveRef = useRef(0);
  const [note, setNote] = useState<string>("");
  const [preparing, setPreparing] = useState(true);
  const [battleLoadError, setBattleLoadError] = useState("");
  const prepSequence = useRef(0);
  const combatImages = useRef<HTMLImageElement[]>([]);

  const later = (fn: () => void, ms: number) => { const id = window.setTimeout(fn, ms); timers.current.push(id); };
  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const startWave = async (i: number) => {
    const sequence = ++prepSequence.current;
    waveRef.current = i;
    setPreparing(true); setBattleLoadError("");
    const enemies = cfg.waves[i].map((f) => structuredClone(f));
    const allies = gRef.current.party.map((m) => fighterFromMember(gRef.current, m));
    const urls = new Set<string>();
    for (const fighter of [...allies, ...enemies]) {
      const sprites: HeroSpriteSet | undefined = fighter.look?.spriteId ? getCharacterSpriteSet(fighter.look.spriteId) : fighter.art ? MONSTER_SPRITES[fighter.art.split("+")[0]] : undefined;
      if (sprites) for (const src of [sprites.idle, sprites.attack, sprites.ko]) if (src) urls.add(src);
    }
    try {
      const loaded = await Promise.all([...urls].map(async (url) => {
        const image = new Image(); image.src = url;
        await image.decode();
        if (!image.naturalWidth) throw new Error("Imagen vacía");
        return image;
      }));
      if (sequence !== prepSequence.current) return;
      combatImages.current = loaded;
    } catch {
      if (sequence !== prepSequence.current) return;
      setBattleLoadError("No se pudieron preparar todas las posturas de este combate. Comprueba la conexión y vuelve a intentarlo.");
      return;
    }
    const boss = enemies.some((e) => e.boss);
    B.current = newBattle(allies, enemies, gRef.current.patterns, cfg.noFlee || boss); waveRef.current = i; setWave(i); setPhase("fight"); setMenu("main"); setActive(null); setPreparing(false);
    audio.play(boss ? "boss" : "battle"); if (boss) audio.sfx("alert");
    setBanner(boss ? `¡${enemies[0].name}!` : cfg.mode === "dungeon" ? `Piso ${i + 1}` : "¡Combate!"); later(() => setBanner(null), 1500); later(step, 1600);
  };
  useEffect(() => { void startWave(0); return () => { prepSequence.current++; combatImages.current = []; }; /* eslint-disable-next-line */ }, []);

  const center = (id: string) => {
    const f = field.current; const el = f?.querySelector(`[data-fid="${id}"]`) as HTMLElement | null; if (!f || !el) return null;
    const a = f.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height * 0.45 };
  };
  const clearAnim = (id: string, ms: number) => later(() => setAnim((a) => ({ ...a, [id]: "" })), ms);

  const showEvents = (evs: FxEv[], actor?: Fighter, skill?: Skill) => {
    let lead = 0; const area = skill?.target === "allEnemies";
    if (actor && skill) {
      const mover = (skill.kind === "phys" || skill.kind === "mag") && skill.target !== "self";
      const castPose = skill.cat === "magic" || skill.cat === "ranged" || skill.cat === "support" || !mover;
      const side = actor.team === "ally" ? "r" : "l";
      setAnim((a) => ({ ...a, [actor.id]: castPose ? `cast-${side}` : `atk-${side}` })); clearAnim(actor.id, 640);
      const col = FX_COLOR[skill.fx] ?? "#fff"; setCasting((c) => ({ ...c, [actor.id]: col })); later(() => setCasting((c) => { const n = { ...c }; delete n[actor.id]; return n; }), 700);
      if (mover && castPose && PROJECTILE_FX.has(skill.fx)) {
        const from = center(actor.id); const targets = [...new Set(evs.filter((e) => e.kind === "dmg" || e.kind === "miss").map((e) => e.target))];
        if (from) targets.forEach((t, i) => { const to = center(t); if (!to) return; const key = keyN.current++; later(() => { setProjs((p) => [...p, { key, fx: skill.fx, x0: from.x, y0: from.y - 10, x1: to.x, y1: to.y, dur: 330 }]); later(() => setProjs((p) => p.filter((x) => x.key !== key)), 380); }, 140 + i * 70); });
        lead = 140 + 330 + Math.max(0, targets.length - 1) * 70;
      } else if (mover && !castPose) lead = 290; else if (mover) lead = 320; else lead = 200;
    }
    let delay = lead;
    evs.forEach((e) => {
      const d = e.kind === "text" && e.actor ? 0 : delay;
      later(() => {
        const key = keyN.current++;
        if (e.kind === "dmg") {
          const big = !!e.crit || e.fx === "smash" || e.fx === "fire" || e.fx === "dark";
          setFloats((f) => [...f, { key, target: e.target, text: `${e.value}${e.crit ? "!" : ""}`, color: e.crit ? "#ffd23a" : e.fx === "poison" ? "#9aff6a" : "#ff6a6a", kind: e.crit ? "crit" : "dmg" }]);
          setAnim((a) => ({ ...a, [e.target]: "hit" })); clearAnim(e.target, 460); audio.sfx(e.crit ? "crit" : e.fx ?? "hit");
          setShake(big ? "shake-b" : "shake-s"); later(() => setShake(""), 420);
          if (e.crit || area || (e.fx && big && cfg.mode === "dungeon" && skill && skill.power >= 2.8)) { const c = e.crit ? FLASH_COLOR.crit : FLASH_COLOR[e.fx ?? ""]; if (c) { setFlash({ key, color: c }); later(() => setFlash((f) => (f && f.key === key ? null : f)), 320); } }
        } else if (e.kind === "heal") { setFloats((f) => [...f, { key, target: e.target, text: `+${e.value}`, color: "#6fff9a", kind: "heal" }]); audio.sfx("heal"); }
        else if (e.kind === "miss") { setFloats((f) => [...f, { key, target: e.target, text: "¡Falla!", color: "#cfd8ff", kind: "text" }]); audio.sfx("miss"); }
        else if (e.kind === "text") { setFloats((f) => [...f, { key, target: e.target, text: e.text ?? "", color: "#fff1b0", kind: "text", status: e.status }]); if (e.status || /Aturd|Veneno|Lento|Ataque|Protegido|Provoca|Evasi|Contra/.test(e.text ?? "")) audio.sfx("buff"); }
        if (e.fx && FX_COLOR[e.fx] && (e.kind === "dmg" || e.kind === "heal")) { const pk = key + 100000; setPops((p) => [...p, { key: pk, target: e.target, fx: e.fx! }]); later(() => setPops((p) => p.filter((x) => x.key !== pk)), 900); }
        later(() => setFloats((f) => f.filter((x) => x.key !== key)), 1250); force();
      }, d);
      if (e.kind === "dmg" || e.kind === "heal") delay += 110;
    });
  };

  const syncParty = () => { const b = B.current!; set((gg) => { b.fighters.filter((f) => f.team === "ally").forEach((f) => { const m = gg.party.find((p) => p.id === f.memberId); if (m) { m.hp = f.hp; m.mp = f.mp; } }); gg.patterns = { ...b.patterns }; }); };

  const finishWave = () => {
    const b = B.current!; const foes = b.fighters.filter((f) => f.team === "enemy");
    let exp = 0, copper = 0; const items: string[] = [];
    foes.forEach((f) => { exp += Math.round((8 + f.level * 7) * (f.boss ? 5 : 1)); if (!cfg.noMoney) copper += Math.round(10 * Math.pow(1.18, f.level) * (f.boss ? 6 : 1) * rnd(0.8, 1.2)); if (f.drop && Math.random() < 0.7) items.push(f.drop.name); });
    let lv: string[] = [];
    set((gg) => {
      gg.patterns = { ...b.patterns }; gg.stats.kills += foes.length; lv = addExp(gg, exp); const c = Math.round(copper * lootMult(gg)); gg.money += c; copper = c; items.forEach((n) => (gg.mats[n] = (gg.mats[n] ?? 0) + 1));
      gg.bestiary = gg.bestiary ?? {}; foes.forEach((f) => { if (f.tpl) gg.bestiary![f.tpl] = (gg.bestiary![f.tpl] ?? 0) + 1; });
    });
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
      if (b.over === "win") later(finishWave, 1500);
      else if (b.over === "lose") { syncParty(); setPhase("lose"); audio.sfx("lose"); audio.play("none"); }
      else if (b.over === "fled") { syncParty(); res.current.fled = true; setPhase("fled"); }
      return;
    }
    setActive(actor.id); force();
    if (actor.team === "ally") { setMenu("main"); setPending(null); setNote(""); return; }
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
    later(() => { if (b.over === "fled") { syncParty(); res.current.fled = true; setPhase("fled"); return; } step(); }, 1000 + delay + evs.length * 110 + (sk && PROJECTILE_FX.has(sk.fx) ? 300 : 0));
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

  const unit = typeof window !== "undefined" ? Math.min(1.12, Math.max(0.58, window.innerWidth / 920)) : 1;
  const formation = allyFormation(b?.fighters.filter((f) => f.team === "ally") ?? []);
  const renderF = (f: Fighter, i: number, n: number) => {
    const isA = f.team === "ally"; const dead = f.hp <= 0;
    const allyBase = n >= 6 ? 92 : n >= 5 ? 100 : 110;
    const sz = (isA ? (i === 0 ? allyBase * 1.08 : allyBase) : 114 * f.scale) * unit;
    let style: React.CSSProperties;
    if (isA) {
      style = formation.get(f.id) ?? { left: "14%", bottom: "20%" };
    } else {
      const foeLeft = n === 1 && f.boss ? 12 : 5 + (i % 2) * 13;
      const foeRow = Math.floor(i / 2);
      const foeRows = Math.max(1, Math.ceil(n / 2));
      const foeBottom = n === 1 ? 18 : 8 + foeRow * (foeRows > 1 ? 30 / (foeRows - 1) : 0) + (i % 2) * 5;
      style = { right: `${foeLeft}%`, bottom: `${Math.round(foeBottom)}%` };
    }
    const mine = floats.filter((x) => x.target === f.id); const my = pops.filter((x) => x.target === f.id);
    const sts: [boolean, string, string][] = [[f.st.poison > 0, "poison", "Veneno"], [f.st.stun > 0, "stun", "Aturdido"], [f.st.atkUp > 0, "atkup", "Ataque+"], [f.st.barrier > 0, "hexshield", "Barrera"], [f.st.slow > 0, "hourglass", "Lento"], [f.st.taunt > 0, "angry", "Provoca"], [!!f.st.dodge, "wind", "Evasión"], [f.st.ward > 0, "ward", "Contramagia"], [!!f.st.guard, "wall", "Guardia"]];
    const zOrder = dead ? 1 : 20 - Math.round(Number(String(style.bottom).replace("%", "")) / 4);
    return (
      <div key={`${wave}-${f.id}`} className={`absolute flex flex-col items-center ${isA ? "enter-ally" : "enter-foe"} ${targetable(f) ? "cursor-pointer" : ""}`} style={{ ...style, width: sz, animationDelay: `${i * 0.09}s`, zIndex: zOrder }} onClick={() => clickTarget(f)}>
        {active === f.id && !dead && <div className="turn-gem"><svg width="24" height="20" viewBox="0 0 24 20"><path d="M3 3 H21 L12 18Z" fill="#ffd23a" stroke="#1b1230" strokeWidth="2.2" strokeLinejoin="round" /><path d="M7 5.5 H13" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" /></svg></div>}
        {active === f.id && !dead && <div className="turn-ring" style={{ width: sz * 0.9 }} />}
        {casting[f.id] && <div className="cast-ring" style={{ color: casting[f.id], width: sz * 0.9, height: sz * 0.9 }} />}
        {targetable(f) && <div className="absolute -inset-2 rounded-full border-2 border-yellow-300 animate-pulse" style={{ boxShadow: "0 0 18px #ffe27a" }} />}
        {mine.map((x) => <div key={x.key} className={`float-num float-${x.kind}`} style={{ left: "50%", top: 0, color: x.color }}>{x.status && <GIcon name={x.status} size={20} className="inline mr-1 -mt-1" />}{x.text}</div>)}
        {my.map((x) => <div key={x.key} className="absolute z-40 pointer-events-none" style={{ left: "50%", top: sz * 0.45 }}><FxBurst kind={x.fx} /></div>)}
        {(() => {
          const curAnim = anim[f.id] ?? "";
          const isAtk = curAnim.startsWith("atk-") || curAnim.startsWith("cast-");
          const pose: "idle" | "attack" | "ko" = dead ? "ko" : isAtk ? "attack" : "idle";
          // Los personajes mantienen su postura de caída; solo los monstruos se fragmentan.
          const isDefeatedMonster = dead && !isA && !f.look;
          const hasKoSprite = !!(f.look?.spriteId && getCharacterSpriteSet(f.look.spriteId)?.ko);
          const deadCls = dead
            ? isDefeatedMonster ? "" : hasKoSprite
              ? "opacity-90 saturate-75 transition-opacity duration-500"
              : isA ? "dead" : "dead-foe"
            : "sprite-idle";
          return (
            <div
              data-fid={f.id}
              className={`${deadCls} ${isDefeatedMonster ? "" : curAnim}`}
              style={{
                animationDelay: `${i * 0.3}s`,
                filter: f.auraColor && !dead ? `drop-shadow(0 0 14px ${f.auraColor})` : undefined,
              }}
            >
              {f.look ? (
                <Chibi look={f.look} size={sz} flip={!isA} pose={pose} />
              ) : isDefeatedMonster ? (
                <MonsterDissolve reducedMotion={!audio.settings.motion}>
                  <Monster art={f.art!} color={f.color} size={sz} pose="idle" />
                </MonsterDissolve>
              ) : (
                <Monster art={f.art!} color={f.color} size={sz} pose="idle" />
              )}
            </div>
          );
        })()}
        <div className="w-full -mt-1 px-1" style={{ opacity: dead ? 0 : 1, transition: "opacity .5s" }}>
          <div className="text-[11px] font-black text-center truncate" style={{ textShadow: "0 1px 3px #000, 0 0 6px #000" }}>{f.boss && <GIcon name="crown" size={13} className="inline mr-0.5 -mt-0.5" />}{f.name} <span className="opacity-70">Nv{f.level}</span></div>
          <Bar v={f.hp} max={f.maxHp} color={isA ? "#4ade80" : "#f87171"} h={7} />
          {isA && <Bar v={f.mp} max={f.maxMp} color="#60a5fa" h={4} />}
          <div className="flex justify-center gap-0.5 h-4 mt-0.5">{sts.filter((s) => s[0]).map(([, gn, t]) => <span key={gn} title={t} className="status-pop"><GIcon name={gn} size={15} /></span>)}</div>
        </div>
      </div>
    );
  };

  const allies = b?.fighters.filter((f) => f.team === "ally") ?? []; const enemies = b?.fighters.filter((f) => f.team === "enemy") ?? [];
  const inv = Object.entries(g.inv).filter(([id, n]) => n > 0 && ITEMS[id] && !ITEMS[id].field);
  const order = b ? b.queue.map((id) => b.fighters.find((f) => f.id === id)!).filter((f) => f && f.hp > 0) : [];

  return (
    <div className="fixed inset-0 flex flex-col bg-black screen-in">
      <div ref={field} className={`relative flex-1 min-h-0 overflow-hidden ${audio.settings.motion ? shake : ""}`}>
        {preparing && <div className="absolute inset-0 z-[70] flex items-center justify-center bg-slate-950/95 p-4" role="status"><div className="panel p-5 max-w-md text-center"><p className="font-bold">{battleLoadError || "Preparando las posturas de combate…"}</p>{battleLoadError && <div className="flex gap-2 justify-center mt-4"><button className="btn btn-gold" onClick={() => void startWave(waveRef.current)}>Reintentar</button><button className="btn" onClick={() => onExit({ ...res.current, won: false, fled: true })}>Salir</button></div>}</div></div>}
        <div className={`absolute inset-0 bg-cover-img ${audio.settings.motion ? "kb" : ""}`} style={{ backgroundImage: `url(${BIOME_BG[cfg.biome]})` }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(0,0,0,.35), transparent 30%, transparent 60%, rgba(0,0,0,.5))" }} />
        <Ambient biome={cfg.biome} />
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2 z-20">
          <div className="panel px-3 py-1 text-sm font-extrabold flex items-center gap-1.5"><GIcon name="war" size={20} />{cfg.title}{cfg.mode === "dungeon" ? ` · Piso ${wave + 1}/${cfg.waves.length}` : ""}</div>
          <div className="panel px-2 py-1 flex items-center gap-1 text-xs"><span className="opacity-70 mr-1">Turnos</span>{order.slice(0, 7).map((f, i) => <div key={f.id + i} className={`w-7 h-7 rounded-full overflow-hidden border-2 flex items-center justify-center bg-slate-800 text-sm ${i === 0 ? "ring-2 ring-yellow-300" : ""}`} style={{ borderColor: f.team === "ally" ? "#6fff9a" : "#ff7a7a" }}>{f.look ? <Chibi look={f.look} size={44} style={{ marginTop: 2 }} /> : <Monster art={f.art!} color={f.color} size={34} />}</div>)}</div>
        </div>
        {banner && <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none"><div className="banner-sweep font-title text-4xl sm:text-6xl font-extrabold gold-text" style={{ filter: "drop-shadow(0 4px 0 #000) drop-shadow(0 0 24px rgba(0,0,0,.8))" }}>{banner}</div></div>}
        {note && <div className="absolute top-14 left-1/2 -translate-x-1/2 z-30 panel px-4 py-2 text-sm font-bold text-yellow-200 screen-in max-w-[90%] text-center flex items-center gap-2"><GIcon name="brain" size={20} />{note}</div>}
        {allies.map((f, i) => renderF(f, i, allies.length))}
        {enemies.map((f, i) => renderF(f, i, enemies.length))}
        {projs.map((p) => <Projectile key={p.key} p={p} />)}
        {flash && <div key={flash.key} className="absolute inset-0 z-[35] pointer-events-none screen-flash" style={{ background: `radial-gradient(circle at 60% 50%, ${flash.color}, transparent 75%)` }} />}

        {phase === "clear" && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-3"><div className="panel p-5 max-w-md w-full text-center screen-in">
            <div className="font-title text-2xl gold-text font-extrabold mb-1">¡Piso {wave + 1} superado!</div>
            <div className="text-sm opacity-80 mb-3">Botín acumulado: {fmtMoney(res.current.copper)} · EXP {res.current.exp}{res.current.items.length ? ` · ${res.current.items.length} materiales` : ""}</div>
            {res.current.levels.slice(-3).map((l, i) => <div key={i} className="text-green-300 text-sm font-bold flex items-center justify-center gap-1"><GIcon name="star" size={16} />{l}</div>)}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 my-3">{g.party.map((m) => { const s = memberStats(g, m); return (<div key={m.id} className="panel-soft p-1 text-[11px]"><div className="font-bold truncate">{m.name}</div><Bar v={m.hp} max={s.hp} h={6} /><Bar v={m.mp} max={s.mp} color="#60a5fa" h={4} /></div>); })}</div>
            <div className="flex flex-wrap gap-2 justify-center mb-3">{inv.filter(([id]) => ITEMS[id].heal || ITEMS[id].mp).map(([id, n]) => (<button key={id} className="btn btn-sm" onClick={() => { const it = ITEMS[id]; set((gg) => { gg.inv[id]--; const m = [...gg.party].filter((x) => x.hp > 0).sort((a, c) => a.hp / memberStats(gg, a).hp - c.hp / memberStats(gg, c).hp)[0]; if (m) { const s = memberStats(gg, m); if (it.heal) m.hp = Math.min(s.hp, m.hp + it.heal); if (it.mp) m.mp = Math.min(s.mp, m.mp + it.mp); } }); audio.sfx("heal"); }}><GIcon name={itemIcon(id)} size={20} />{ITEMS[id].name} ×{n}</button>))}</div>
            <div className="flex gap-2 justify-center"><button className="btn btn-gold" onClick={() => { audio.sfx("stairs"); void startWave(wave + 1); }}><Icon name="down" size={16} /> Descender al piso {wave + 2}</button><button className="btn" onClick={() => { audio.sfx("back"); onExit({ ...res.current, won: false, fled: true }); }}><Icon name="door" size={16} /> Salir</button></div>
          </div></div>
        )}
        {phase === "win" && (
          <div className="absolute inset-0 z-40 flex items-center justify-center p-3" style={{ backgroundImage: `linear-gradient(rgba(8,10,24,.62), rgba(8,10,24,.78)), url(${IMG.victory})`, backgroundSize: "cover", backgroundPosition: "center" }}><Confetti /><div className="panel p-5 max-w-md w-full text-center screen-in relative">
            <div className="font-title text-4xl gold-text font-extrabold mb-1 victory-title">¡VICTORIA!</div>
            <div className="text-sm space-y-1 mb-3"><div>EXP ganada: <b className="text-green-300">{res.current.exp}</b></div><div className="flex items-center justify-center gap-1">Botín: <GIcon name="coins" size={20} /><b className="text-yellow-300">{fmtMoney(res.current.copper)}</b></div>{res.current.items.length > 0 && <div className="opacity-90">Materiales: {Object.entries(res.current.items.reduce((a: Record<string, number>, n) => ((a[n] = (a[n] ?? 0) + 1), a), {})).map(([n, c]) => `${n} ×${c}`).join(", ")}</div>}{res.current.levels.map((l, i) => <div key={i} className="text-green-300 font-bold flex items-center justify-center gap-1 levelup-line" style={{ animationDelay: `${i * 0.2}s` }}><GIcon name="star" size={18} />{l}</div>)}</div>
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
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-3"><div className="panel p-5 text-center screen-in"><div className="font-title text-2xl mb-3 flex items-center justify-center gap-2"><Icon name="run" size={24} /> Escapaste</div><button className="btn" onClick={() => onExit({ ...res.current, fled: true })}>Volver</button></div></div>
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
                  <button className="btn btn-gold" onClick={() => { audio.sfx("click"); chooseSkill(SKILLS.atk); }}><GIcon name="sword" size={22} /> Atacar</button>
                  <button className="btn" onClick={() => { audio.sfx("click"); setMenu("skills"); }}><GIcon name="star" size={22} /> Habilidad</button>
                  <button className="btn" onClick={() => { audio.sfx("click"); setMenu("items"); }}><GIcon name="bag" size={22} /> Objeto</button>
                  <button className="btn" onClick={() => pickAction({ kind: "defend" })}><GIcon name="shield" size={22} /> Defender</button>
                  <button className="btn btn-red" disabled={b?.noFlee} onClick={() => pickAction({ kind: "flee" })}><Icon name="run" size={18} /> Huir</button>
                </div>
              ) : menu === "skills" ? (
                <div><div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 scroll-y">{actor.skills.filter((s) => s !== "atk").map((id) => { const s = SKILLS[id]; const ok = actor.mp >= s.mp; return (<button key={id} disabled={!ok} className="btn text-left justify-start !py-1.5" onClick={() => { audio.sfx("click"); chooseSkill(s); }}><IconTile name={skillIcon(s)} size={32} tone={fxTone(s.fx)} /><span className="flex-1 min-w-0"><div className="leading-tight">{s.name}</div><div className="text-[10px] opacity-70 font-semibold leading-tight truncate">{s.desc}</div></span><span className="chip">{s.mp} PM</span></button>); })}</div><button className="btn btn-sm mt-1.5" onClick={() => setMenu("main")}><Icon name="back" size={14} /> Volver</button></div>
              ) : menu === "items" ? (
                <div><div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-36 scroll-y">{inv.length === 0 && <div className="opacity-70 text-sm">No tienes objetos.</div>}{inv.map(([id, n]) => (<button key={id} className="btn text-left justify-start !py-1.5" onClick={() => { audio.sfx("click"); useItem(id); }}><IconTile name={itemIcon(id)} size={30} tone={itemTone(id)} /><span className="flex-1"><div className="leading-tight text-xs">{ITEMS[id].name}</div><div className="text-[10px] opacity-70">{ITEMS[id].desc}</div></span><span className="chip">×{n}</span></button>))}</div><button className="btn btn-sm mt-1.5" onClick={() => setMenu("main")}><Icon name="back" size={14} /> Volver</button></div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs sm:text-sm font-bold text-yellow-200 flex items-center gap-1.5">
                      <GIcon name="target" size={18} /> Elige un objetivo (toca en pantalla o aquí abajo):
                    </div>
                    <button className="btn btn-sm" onClick={() => { setMenu("main"); setPending(null); }}>Cancelar</button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-24 scroll-y">
                    {(b?.fighters ?? []).filter(targetable).map((f) => (
                      <button key={f.id} className="btn btn-sm !py-1 !px-2.5" onClick={() => clickTarget(f)}>
                        <span className={f.team === "ally" ? "text-emerald-300" : "text-rose-300"}>{f.name}</span>
                        <span className="text-[10px] opacity-75">PS {f.hp}/{f.maxHp}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            ) : <div className="text-sm opacity-60 pt-3">{phase === "fight" ? "Observa el combate…" : ""}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
