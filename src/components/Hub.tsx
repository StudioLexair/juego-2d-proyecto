import { GAME_NAME, RANKS, fmtMoney } from "../game/core";
import { REGION_BY_ID } from "../game/data";
import { playerLevel } from "../game/state";
import { GAME_VERSION } from "../game/version";
import * as audio from "../game/audio";
import { useState } from "react";
import { CityTab, PartyTab } from "./TabsCity";
import { DungeonTab, MapTab } from "./TabsWorld";
import { ChronicleTab, GuildsTab, HeroesTab, KingdomsTab } from "./TabsInfo";
import { IMG, RankBadge, useG } from "./ui";
import { Icon, type IconName } from "./Icons";
import { CodexTab, claimable } from "./Codex";
import { NewsModal, SettingsModal } from "./Modals";

const TABS: [string, IconName, string][] = [["city", "city", "Ciudad"], ["map", "map", "Mapa"], ["dungeons", "dungeon", "Mazmorras"], ["party", "party", "Escuadrón"], ["heroes", "heroes", "13 Héroes"], ["kingdoms", "kingdoms", "Reinos"], ["guilds", "guilds", "Gremios"], ["codex", "bestiary", "Archivo"], ["chronicle", "chronicle", "Crónica"]];

export default function Hub({ onQuit }: { onQuit: () => void }) {
  const { g, tab, setTab } = useG();
  const [openCfg, setOpenCfg] = useState(false);
  const [openNews, setOpenNews] = useState(false);

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: `linear-gradient(rgba(6,9,24,.88), rgba(6,9,24,.95)), url(${IMG.town}) center/cover` }}>
      <header className="panel rounded-none border-x-0 border-t-0 px-3 py-2 flex items-center gap-3 flex-wrap">
        <img src={IMG.logo} alt="" className="w-10 h-10 rounded-full border border-yellow-300/50 shadow" />
        <div className="leading-tight">
          <div className="font-title text-lg gold-text font-extrabold">{GAME_NAME}</div>
          <div className="text-[10px] opacity-65 -mt-0.5">Día {g.day} · v{GAME_VERSION}</div>
        </div>
        <div className="flex items-center gap-2 ml-2"><RankBadge idx={g.rankIdx} size={38} /><div className="leading-tight"><div className="font-bold text-sm">{g.name} <span className="opacity-60 text-xs">Nv {playerLevel(g)}</span></div><div className="text-[10px] opacity-70">{RANKS[g.rankIdx].name}</div></div></div>
        <div className="flex-1" />
        <div className="chip !text-sm !py-1"><Icon name="location" size={13} /> {REGION_BY_ID[g.loc].name}</div>
        <div className="chip !text-sm !py-1 text-yellow-200"><Icon name="coin" size={14} /> {fmtMoney(g.money)}</div>
        <button className="btn btn-sm" title="Novedades" onClick={() => { audio.unlock(); audio.sfx("click"); setOpenNews(true); }}>
          <Icon name="bell" size={15} />
        </button>
        <button className="btn btn-sm" title="Configuración" onClick={() => { audio.unlock(); audio.sfx("click"); setOpenCfg(true); }}>
          <Icon name="gear" size={15} />
        </button>
        <button className="btn btn-sm" onClick={onQuit}><Icon name="save" size={15} /> Salir</button>
      </header>
      <nav className="flex gap-1 p-2 overflow-x-auto panel rounded-none border-x-0 border-t-0">{TABS.map(([id, ic, l]) => <button key={id} className={`tab ${tab === id ? "on" : ""}`} onClick={() => { audio.sfx("click"); setTab(id); }}><Icon name={ic} size={18} className={tab === id ? "text-yellow-200" : "opacity-70"} />{l}{id === "codex" && claimable(g) > 0 && <span className="rounded-full bg-yellow-400 text-black text-[10px] px-1.5 font-black">{claimable(g)}</span>}{id === "chronicle" && g.unread > 0 && <span className="rounded-full bg-red-500 text-white text-[10px] px-1.5 font-black">{g.unread > 99 ? "99+" : g.unread}</span>}</button>)}</nav>
      <main className="flex-1 overflow-y-auto p-2 sm:p-4"><div className="max-w-7xl mx-auto screen-in" key={tab}>
        {tab === "city" && <CityTab />}{tab === "map" && <MapTab />}{tab === "dungeons" && <DungeonTab />}{tab === "party" && <PartyTab />}{tab === "heroes" && <HeroesTab />}{tab === "kingdoms" && <KingdomsTab />}{tab === "guilds" && <GuildsTab />}{tab === "codex" && <CodexTab />}{tab === "chronicle" && <ChronicleTab />}
      </div></main>

      {openNews && <NewsModal onClose={() => setOpenNews(false)} />}
      {openCfg && <SettingsModal onClose={() => setOpenCfg(false)} />}
    </div>
  );
}
