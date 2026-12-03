import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { newGame, type Game } from "./game/state";
import * as audio from "./game/audio";
import { initPwa } from "./game/pwa";
import { EARTH_HERO_BY_ID } from "./game/heroes13";
import BattleScreen from "./components/BattleScreen";
import HeroSelectScreen from "./components/HeroSelectScreen";
import Hub from "./components/Hub";
import LoadingScreen from "./components/LoadingScreen";
import PrologueScreen from "./components/PrologueScreen";
import { TitleScreen, type SaveSummary } from "./components/Title";
import { GameCtx, IMG, Modal, type BattleCfg, type BattleResult } from "./components/ui";

const SAVE = "aurelion_save_v2";
type Screen =
  | { name: "loading" }
  | { name: "title" }
  | { name: "prologue" }
  | { name: "select" }
  | { name: "hub" }
  | { name: "battle"; id: number; cfg: BattleCfg; done: (r: BattleResult) => void };

const loadSave = (): Game | null => {
  try {
    const s = localStorage.getItem(SAVE);
    if (!s) return null;
    const parsed = JSON.parse(s) as Game;
    return parsed && parsed.v === 2 && EARTH_HERO_BY_ID[parsed.heroId] ? parsed : null;
  } catch {
    return null;
  }
};

const readSaveSummary = (): SaveSummary | null => {
  const s = loadSave();
  return s ? { name: s.name, day: s.day, rankIdx: s.rankIdx } : null;
};

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "loading" });
  const [g, setG] = useState<Game | null>(null);
  const gRef = useRef<Game | null>(null);
  const [tab, setTab] = useState("city");
  const [toasts, setToasts] = useState<{ id: number; t: string }[]>([]);
  const [modalNode, setModal] = useState<ReactNode>(null);
  const [intro, setIntro] = useState(false);
  const [saveInfo, setSaveInfo] = useState<SaveSummary | null>(() => readSaveSummary());
  const saveT = useRef<number | null>(null);

  useEffect(() => {
    initPwa();
    const u = () => audio.unlock();
    window.addEventListener("pointerdown", u);
    window.addEventListener("keydown", u);
    return () => {
      window.removeEventListener("pointerdown", u);
      window.removeEventListener("keydown", u);
    };
  }, []);

  useEffect(() => {
    if (screen.name === "loading" || screen.name === "prologue") return;
    if (screen.name === "title" || screen.name === "select") audio.play("title");
    else if (screen.name === "hub") audio.play(tab === "dungeons" ? "dungeon" : tab === "map" ? "map" : "town");
  }, [screen.name, tab]);

  const toast = useCallback((t: string) => {
    const id = Math.random();
    setToasts((x) => [...x.slice(-3), { id, t }]);
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 4200);
  }, []);

  const save = (game: Game) => {
    if (saveT.current) clearTimeout(saveT.current);
    saveT.current = window.setTimeout(() => {
      try {
        localStorage.setItem(SAVE, JSON.stringify(game));
        setSaveInfo({ name: game.name, day: game.day, rankIdx: game.rankIdx });
      } catch {
        /* almacenamiento lleno */
      }
    }, 300);
  };

  const set = useCallback((fn: (g: Game) => void) => {
    const n = structuredClone(gRef.current!);
    fn(n);
    gRef.current = n;
    setG(n);
    save(n);
  }, []);

  const fight = useCallback((cfg: BattleCfg, done: (r: BattleResult) => void) => {
    setScreen({ name: "battle", id: Math.random(), cfg, done });
  }, []);

  const start = (heroId: string) => {
    const ng = newGame(heroId);
    gRef.current = ng;
    setG(ng);
    save(ng);
    setSaveInfo({ name: ng.name, day: ng.day, rankIdx: ng.rankIdx });
    setTab("city");
    setScreen({ name: "hub" });
    setIntro(true);
  };

  const cont = () => {
    const s = loadSave();
    if (!s) return;
    gRef.current = s;
    setG(s);
    setTab("city");
    setScreen({ name: "hub" });
  };

  const quit = () => {
    if (gRef.current) {
      localStorage.setItem(SAVE, JSON.stringify(gRef.current));
      setSaveInfo({ name: gRef.current.name, day: gRef.current.day, rankIdx: gRef.current.rankIdx });
    }
    setScreen({ name: "title" });
  };

  const clearSave = () => {
    try {
      localStorage.removeItem(SAVE);
    } catch {
      /* ignorar */
    }
    gRef.current = null;
    setG(null);
    setSaveInfo(null);
  };

  if (screen.name === "loading") {
    return <LoadingScreen onComplete={() => setScreen({ name: "title" })} />;
  }

  if (screen.name === "title") {
    return (
      <TitleScreen
        hasSave={saveInfo !== null}
        saveInfo={saveInfo}
        onNew={() => setScreen({ name: "prologue" })}
        onContinue={cont}
        onClearSave={clearSave}
      />
    );
  }

  if (screen.name === "prologue") {
    return (
      <PrologueScreen
        onFinish={() => setScreen({ name: "select" })}
        onBack={() => setScreen({ name: "title" })}
      />
    );
  }

  if (screen.name === "select") {
    return (
      <HeroSelectScreen
        onSelectHero={start}
        onReplayPrologue={() => setScreen({ name: "prologue" })}
        onBackMenu={() => setScreen({ name: "title" })}
      />
    );
  }

  if (!g) return null;
  const chosenHero = EARTH_HERO_BY_ID[g.heroId] ?? EARTH_HERO_BY_ID.ren;

  const ctx = { g, set, toast, tab, setTab, fight, modal: setModal, quit };
  return (
    <GameCtx.Provider value={ctx}>
      {screen.name === "battle" ? (
        <BattleScreen key={screen.id} cfg={screen.cfg} onExit={(r) => { const d = screen.done; setScreen({ name: "hub" }); d(r); }} />
      ) : <Hub onQuit={quit} />}
      <div className="fixed top-3 left-1/2 -translate-x-1/2 z-[200] flex flex-col gap-2 items-center pointer-events-none w-[92vw] max-w-md">{toasts.map((t) => <div key={t.id} className="panel px-4 py-2 text-sm font-bold screen-in text-center" style={{ borderColor: "#f3c969" }}>{t.t}</div>)}</div>
      {modalNode && <Modal onClose={() => setModal(null)}>{modalNode}</Modal>}
      {intro && screen.name === "hub" && (
        <Modal>
          <div className="relative -m-4 mb-3 rounded-t-[14px] overflow-hidden" style={{ height: 132, backgroundImage: `linear-gradient(to top, rgba(12,17,38,.98), rgba(12,17,38,.25) 60%, rgba(12,17,38,.55)), url(${IMG.portal})`, backgroundSize: "cover", backgroundPosition: "center 38%" }}>
            <div className="absolute inset-x-0 bottom-1 text-center font-title text-2xl gold-text" style={{ textShadow: "0 2px 10px #000" }}>La Marcha desde el Reino Central</div>
          </div>
          <p className="text-sm opacity-90 mb-2">
            Como <b>{chosenHero.name}</b>, portas el Arma Divina <b>«{chosenHero.divineWeapon.name}»</b> y lideras a los <b>{chosenHero.companions.length} compañeros</b> juramentados que te asignó <b>{chosenHero.sponsorRuler}</b> en Aurelia.
          </p>
          <ul className="text-xs opacity-85 list-disc ml-5 space-y-1 mb-3">
            <li><b>Escuadrón completo:</b> tus {g.party.length} integrantes combaten juntos en pantalla al mismo tiempo.</li>
            <li><b>Arma Divina evolutiva:</b> tu arma bendita crece automáticamente de etapa al ganar experiencia.</li>
            <li><b>Tus otros 12 amigos:</b> avanzan por reinos y gremios propios; sigue sus pasos o reencuéntrate con ellos en la pestaña <b>13 Héroes</b>.</li>
            <li><b>Mundo vivo:</b> acepta contratos en el <b>Tablón</b>, explora <b>Mazmorras</b> y asciende del rango <b>G</b> al <b>EX</b>.</li>
          </ul>
          <div className="text-center"><button className="btn btn-gold" onClick={() => setIntro(false)}>¡Comenzar nuestra historia!</button></div>
        </Modal>
      )}
    </GameCtx.Provider>
  );
}
