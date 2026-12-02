import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ClassId, Look } from "./game/core";
import { newGame, type Game } from "./game/state";
import * as audio from "./game/audio";
import { initPwa } from "./game/pwa";
import BattleScreen from "./components/BattleScreen";
import Hub from "./components/Hub";
import LoadingScreen from "./components/LoadingScreen";
import { CreateScreen, TitleScreen, type SaveSummary } from "./components/Title";
import { GameCtx, IMG, Modal, type BattleCfg, type BattleResult } from "./components/ui";

const SAVE = "aurelion_save_v1";
type Screen =
  | { name: "loading" }
  | { name: "title" }
  | { name: "create" }
  | { name: "hub" }
  | { name: "battle"; id: number; cfg: BattleCfg; done: (r: BattleResult) => void };

const loadSave = (): Game | null => {
  try {
    const s = localStorage.getItem(SAVE);
    return s ? (JSON.parse(s) as Game) : null;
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
    if (screen.name === "loading") return;
    if (screen.name === "title" || screen.name === "create") audio.play("title");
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

  const start = (name: string, cls: ClassId, look: Look) => {
    const ng = newGame(name, cls, look);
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
        onNew={() => setScreen({ name: "create" })}
        onContinue={cont}
        onClearSave={clearSave}
      />
    );
  }

  if (screen.name === "create") return <CreateScreen onStart={start} onBack={() => setScreen({ name: "title" })} />;
  if (!g) return null;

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
            <div className="absolute inset-x-0 bottom-1 text-center font-title text-2xl gold-text" style={{ textShadow: "0 2px 10px #000" }}>Bienvenido a Aurelion</div>
          </div>
          <p className="text-sm opacity-90 mb-2">Has sido arrastrado a un mundo de veinticuatro regiones, reinos que se disputan el poder y gremios con sus propios secretos. En su cúspide, doce héroes —del rango <b>G</b> al <b>EX</b>— forjan su destino. Tú eres el decimotercero.</p>
          <ul className="text-xs opacity-85 list-disc ml-5 space-y-1 mb-3"><li>Acepta contratos en el <b>Tablón</b>, combate por turnos y sube de rango.</li><li>El <b>mundo sigue sin ti</b>: guerras, impuestos, mazmorras que se expanden. Revisa la <b>Crónica</b>.</li><li>Las tierras desconocidas se revelan con rumores, exploración y mapas (5 niveles de conocimiento).</li><li>Los enemigos inteligentes <b>aprenden</b> de tu estilo de combate.</li><li>En <b>Mazmorras</b> puedes <b>explorar</b> el mapa con niebla: cofres, trampas, fuentes, élites y jefe de piso.</li><li>El <b>Archivo</b> registra el bestiario y tus logros, con recompensas.</li></ul>
          <div className="text-center"><button className="btn btn-gold" onClick={() => setIntro(false)}>¡A la aventura!</button></div>
        </Modal>
      )}
    </GameCtx.Provider>
  );
}
