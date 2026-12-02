import { useEffect, useMemo, useRef } from "react";
import { MONSTERS, fmtMoney } from "../game/core";
import { memberStats } from "../game/state";
import { defeatPenalty } from "../game/actions";
import { bossGroup, crawlVictory, enemyGroup, litSet, logc, pathTo, reveal, buildFloor, resolveCell, type Cell, type Crawl, type Outcome } from "../game/crawl";
import * as audio from "../game/audio";
import { Chibi, Monster } from "./Sprites";
import { Icon } from "./Icons";
import { GIcon } from "./GameIcons";
import { Bar, Section, useG } from "./ui";

const at = (cr: Crawl, x: number, y: number) => y * cr.w + x;

function CellView({ c, lit, near, here, look, onClick }: { c: Cell; lit: boolean; near: boolean; here: boolean; look: Parameters<typeof Chibi>[0]["look"]; onClick: () => void }) {
  if (!c.seen) return <div className="cc cc-fog" />;
  const cls = c.k === "wall" ? "cc cc-wall" : "cc cc-floor";
  const mon = c.k === "enemy" && !c.done ? MONSTERS.find((m) => m.id === c.m) : null;
  const glyph = c.done && c.k !== "exit" ? null : ({ chest: "chest", trap: "trap", spring: "fountain", altar: "altar", stairs: "stairs", boss: "bosshead", exit: "door" } as Record<string, string>)[c.k];
  return (
    <button type="button" onClick={onClick} className={`${cls} ${lit ? "" : "cc-dim"} ${near && c.k !== "wall" ? "cc-near" : ""} ${c.k === "boss" && !c.done ? "cc-boss" : ""} ${c.elite && !c.done ? "cc-elite" : ""}`} aria-label={c.k}>
      {mon && <Monster art={mon.art} color={mon.color} size={40} className="w-[92%] h-[92%] cc-mon" />}
      {glyph && <GIcon name={glyph} size={32} className={`w-[72%] h-[72%] ${c.k === "chest" || c.k === "stairs" || c.k === "exit" ? "cc-pulse" : ""}`} />}
      {here && <div className="cc-hero"><span className="cc-ring" /><Chibi look={look} size={44} className="w-[120%] h-[120%]" /></div>}
    </button>
  );
}

export default function DungeonCrawl() {
  const { g, set, toast, fight } = useG(); const cr = g.crawl!;
  const walking = useRef(false); const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const lit = useMemo(() => litSet(cr), [cr]);
  const cellAt = (x: number, y: number) => cr.cells[at(cr, x, y)];
  const here = cellAt(cr.pos[0], cr.pos[1]);

  /** Mueve al grupo a (nx,ny). Devuelve true si debe detenerse (evento o combate). */
  const moveTo = (nx: number, ny: number): boolean => {
    let out = { moved: false } as Outcome; let cfgFight = undefined as { boss: boolean; x: number; y: number } | undefined; let snapshot = null as Crawl | null;
    set((gg) => {
      const c = gg.crawl; if (!c) return; const [x, y] = c.pos; const cell = c.cells[at(c, nx, ny)];
      if (!cell || cell.k === "wall" || Math.abs(nx - x) + Math.abs(ny - y) !== 1) return;
      c.prev = [x, y]; c.pos = [nx, ny]; c.steps++; gg.stats.steps = (gg.stats.steps ?? 0) + 1; reveal(c);
      out = resolveCell(gg, c, nx, ny); cfgFight = out.fight; snapshot = JSON.parse(JSON.stringify(c)) as Crawl;
    });
    if (!out.moved) return true;
    audio.sfx(out.sfx ?? "step"); if (out.msg) toast(out.msg);
    if (cfgFight && snapshot) startFight(snapshot, cfgFight);
    return !!cfgFight || !!out.sfx;
  };

  const startFight = (c: Crawl, f: { boss: boolean; x: number; y: number }) => {
    const cell = c.cells[at(c, f.x, f.y)]; const waves = [f.boss ? bossGroup(c) : enemyGroup(c, cell)];
    fight({ title: f.boss ? `${c.boss} · ${c.name}` : cell.elite ? "Criatura de élite" : `Emboscada en ${c.name}`, biome: c.biome, mode: "auto", waves }, (res) => {
      if (res.won) {
        let msg = "";
        set((gg) => {
          const k = gg.crawl; if (!k) return; const cc = k.cells[at(k, f.x, f.y)]; k.found.kills++;
          if (f.boss) {
            cc.k = "exit"; cc.done = false;
            if (!k.rewarded) { k.rewarded = true; const r = crawlVictory(gg, k); msg = `¡${k.boss} derrotado! +${r.rep} reputación`; logc(k, `¡${k.boss} cae! La salida se abre.`); }
          } else { cc.done = true; logc(k, cell.elite ? "Derrotas a la criatura de élite." : "Derrotas a los enemigos."); }
        });
        if (msg) toast(msg);
      } else if (res.fled) {
        set((gg) => { const k = gg.crawl; if (!k) return; k.pos = [...k.prev] as [number, number]; reveal(k); logc(k, "Huyes y retrocedes unos pasos."); });
      } else { set((gg) => { defeatPenalty(gg); gg.crawl = null; }); }
    });
  };

  const walk = (path: [number, number][]) => {
    if (!alive.current || !path.length) { walking.current = false; return; }
    walking.current = true; const [x, y] = path[0]; const stop = moveTo(x, y);
    if (stop) { walking.current = false; return; }
    window.setTimeout(() => walk(path.slice(1)), 105);
  };
  const clickCell = (x: number, y: number) => {
    if (walking.current) return; const c = cellAt(x, y); if (!c.seen || c.k === "wall") return;
    if (x === cr.pos[0] && y === cr.pos[1]) return;
    const p = pathTo(cr, x, y); if (p.length) walk(p);
  };
  const dir = (dx: number, dy: number) => { if (walking.current) return; moveTo(cr.pos[0] + dx, cr.pos[1] + dy); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const m: Record<string, [number, number]> = { ArrowUp: [0, -1], w: [0, -1], W: [0, -1], ArrowDown: [0, 1], s: [0, 1], S: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], A: [-1, 0], ArrowRight: [1, 0], d: [1, 0], D: [1, 0] };
      const v = m[e.key]; if (!v) return; e.preventDefault(); dir(v[0], v[1]);
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  });

  const descend = () => {
    audio.sfx("stairs");
    set((gg) => { const c = gg.crawl; if (!c) return; c.floor++; buildFloor(c); logc(c, `Desciendes al piso ${c.floor + 1}${c.floor >= c.floors - 1 ? ": aquí habita el jefe" : ""}.`); });
  };
  const leave = (done: boolean) => {
    audio.sfx("back");
    set((gg) => { const c = gg.crawl; if (!c) return; const d = gg.world.dungeons[c.id]; d.maxFloor = Math.max(d.maxFloor, c.floor + (done ? 1 : 0)); gg.crawl = null; });
    toast(done ? `Sales de «${cr.name}» con ${fmtMoney(cr.found.copper)} en cofres.` : "Abandonas la mazmorra.");
  };
  const useTorch = () => { if ((g.inv.torch ?? 0) <= 0) return toast("No tienes antorchas. Cómpralas en la tienda."); if (cr.torch > 0) return toast("Ya llevas una antorcha encendida en este piso."); audio.sfx("buff"); set((gg) => { gg.inv.torch--; const c = gg.crawl!; c.torch = 1; reveal(c); logc(c, "Enciendes una antorcha: ves más lejos."); }); };
  const useRation = () => { if ((g.inv.ration ?? 0) <= 0) return toast("No tienes raciones de viaje."); audio.sfx("heal"); set((gg) => { gg.inv.ration--; gg.party.forEach((m) => { if (m.hp <= 0) return; const s = memberStats(gg, m); m.hp = Math.min(s.hp, m.hp + Math.round(s.hp * 0.3)); }); logc(gg.crawl!, "Descansáis y coméis una ración de viaje."); }); };

  const lastFloor = cr.floor >= cr.floors - 1;
  const onStairs = here.k === "stairs"; const onExit = here.k === "exit";
  const dirBtn = "btn !p-0 w-11 h-11";

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="panel p-3">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
          <div className="flex items-center gap-2"><GIcon name="cave" size={30} /><div className="leading-tight"><div className="font-title font-extrabold gold-text text-lg">{cr.name}</div><div className="text-[11px] opacity-70">Piso {cr.floor + 1} de {cr.floors} · {cr.steps} pasos</div></div></div>
          <div className="flex gap-1.5 flex-wrap"><span className="chip"><GIcon name="coins" size={14} /> {fmtMoney(cr.found.copper)}</span><span className="chip"><GIcon name="chest" size={14} /> {cr.found.chests}</span><span className={`chip ${lastFloor ? "text-red-300" : ""}`}><GIcon name="bosshead" size={14} /> {lastFloor ? cr.boss : "Jefe en el último piso"}</span></div>
        </div>
        <div className="crawl-board mx-auto" style={{ gridTemplateColumns: `repeat(${cr.w}, 1fr)`, maxWidth: "min(100%, 66vh, 640px)" }}>
          {cr.cells.map((c, i) => { const x = i % cr.w, y = Math.floor(i / cr.w); const isHere = x === cr.pos[0] && y === cr.pos[1]; const near = Math.abs(x - cr.pos[0]) + Math.abs(y - cr.pos[1]) === 1;
            return <CellView key={i} c={c} lit={lit.has(i)} near={near} here={isHere} look={g.party[0].look} onClick={() => clickCell(x, y)} />; })}
        </div>
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-[11px] opacity-80 justify-center">
          {([["chest", "Cofre"], ["trap", "Trampa"], ["fountain", "Fuente"], ["altar", "Altar"], ["stairs", "Escaleras"], ["bosshead", "Jefe"]] as const).map(([n, l]) => <span key={n} className="flex items-center gap-1"><GIcon name={n} size={16} />{l}</span>)}
        </div>
        <div className="text-[11px] opacity-60 text-center mt-1">Haz clic en una casilla descubierta para caminar hasta ella, o usa las flechas / WASD.</div>
      </div>

      <div className="space-y-3">
        <Section title="Equipo" icon="party">
          <div className="space-y-2">{g.party.map((m) => { const s = memberStats(g, m); return (
            <div key={m.id} className="panel-soft p-2 flex items-center gap-2" style={{ opacity: m.hp <= 0 ? 0.55 : 1 }}>
              <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0" style={{ background: "radial-gradient(circle at 50% 30%, rgba(243,201,105,.3), transparent 70%)" }}><Chibi look={m.look} size={56} style={{ marginTop: -2, marginLeft: -6 }} /></div>
              <div className="flex-1 min-w-0 text-[11px]"><div className="flex justify-between"><b className="truncate">{m.name}</b><span className="opacity-70">Nv {m.level}</span></div><Bar v={m.hp} max={s.hp} h={6} /><div className="h-0.5" /><Bar v={m.mp} max={s.mp} color="#60a5fa" h={4} /></div>
            </div>); })}</div>
          <div className="flex gap-2 mt-3">
            <button className="btn btn-sm flex-1" onClick={useTorch}><GIcon name="torch" size={18} /> Antorcha ×{g.inv.torch ?? 0}</button>
            <button className="btn btn-sm flex-1" onClick={useRation}><GIcon name="ration" size={18} /> Ración ×{g.inv.ration ?? 0}</button>
          </div>
        </Section>
        <Section title="Acciones" icon="compass">
          <div className="grid grid-cols-3 gap-1.5 w-fit mx-auto">
            <span /><button className={dirBtn} onClick={() => dir(0, -1)} aria-label="Arriba"><Icon name="up" size={20} /></button><span />
            <button className={dirBtn} onClick={() => dir(-1, 0)} aria-label="Izquierda"><Icon name="left" size={20} /></button>
            <button className={dirBtn} onClick={() => dir(0, 1)} aria-label="Abajo"><Icon name="down" size={20} /></button>
            <button className={dirBtn} onClick={() => dir(1, 0)} aria-label="Derecha"><Icon name="right" size={20} /></button>
          </div>
          <div className="mt-3 space-y-2">
            {onStairs && <button className="btn btn-gold w-full" onClick={descend}><GIcon name="stairs" size={20} /> Descender al piso {cr.floor + 2}</button>}
            {onExit && <button className="btn btn-green w-full" onClick={() => leave(true)}><GIcon name="door" size={20} /> Salir de la mazmorra</button>}
            <button className="btn btn-sm w-full" onClick={() => leave(false)}><Icon name="back" size={14} /> {cr.rewarded ? "Salir ahora" : "Abandonar mazmorra"}</button>
          </div>
        </Section>
        <Section title="Diario" icon="scroll"><div className="space-y-1 max-h-40 scroll-y">{cr.log.map((l, i) => <div key={i} className="text-[11px] panel-soft p-1.5" style={{ opacity: 1 - Math.min(0.6, i * 0.1) }}>{l}</div>)}</div></Section>
      </div>
    </div>
  );
}
