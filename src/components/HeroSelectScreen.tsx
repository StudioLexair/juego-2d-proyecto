import { useState } from "react";
import { CLASSES, SKILLS } from "../game/core";
import { GUILD_BY_ID } from "../game/data";
import * as audio from "../game/audio";
import { divineWeaponBonus, EARTH_HEROES, heroTrinityRole, type EarthHeroDef, type TrinityRole } from "../game/heroes13";
import { GIcon, IconTile, fxTone } from "./GameIcons";
import { Icon } from "./Icons";
import { Chibi } from "./Sprites";
import { skillIcon } from "./iconMap";
import { IMG } from "./ui";

export default function HeroSelectScreen({
  onSelectHero,
  onReplayPrologue,
  onBackMenu,
}: {
  onSelectHero: (heroId: string) => void;
  onReplayPrologue: () => void;
  onBackMenu: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "M" | "F">("all");
  const [selectedId, setSelectedId] = useState<string>(EARTH_HEROES[0].id);

  const visible = EARTH_HEROES.filter((h) => filter === "all" || h.gender === filter);
  const hero: EarthHeroDef =
    EARTH_HEROES.find((h) => h.id === selectedId) ?? visible[0] ?? EARTH_HEROES[0];

  const clsDef = CLASSES[hero.cls];
  const dw = hero.divineWeapon;
  const dwLv1 = divineWeaponBonus(dw, 1);
  const dwSkill = SKILLS[dw.skillId];
  const sponsorGuild = GUILD_BY_ID[hero.sponsorGuild];

  return (
    <div
      className="fixed inset-0 overflow-y-auto screen-in"
      style={{
        background: `linear-gradient(rgba(5,8,24,.84), rgba(5,8,24,.95)), url(${IMG.guild}) center/cover`,
      }}
    >
      <div className="max-w-6xl mx-auto p-3 sm:p-5 space-y-3.5">
        {/* Encabezado de la Gran Convocatoria */}
        <div className="panel p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-[11px] uppercase tracking-widest text-amber-200/80 font-bold">
              Gran Salón de Aurelia · Reino Central
            </div>
            <h1 className="font-title text-xl sm:text-2xl gold-text font-extrabold">
              Elige a tu Protagonista entre los Trece Amigos
            </h1>
            <p className="text-xs text-blue-100/80 mt-0.5">
              Los 13 están disponibles desde el inicio. Los otros 12 partirán con sus propios escuadrones por el mundo vivo.
            </p>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {([
              ["all", "Todos (13)"],
              ["M", "Chicos (7)"],
              ["F", "Chicas (6)"],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                className={`tab !py-1.5 !px-3 ${filter === id ? "on" : ""}`}
                onClick={() => {
                  audio.sfx("click");
                  setFilter(id);
                  const nextList = EARTH_HEROES.filter((h) => id === "all" || h.gender === id);
                  if (!nextList.some((h) => h.id === selectedId) && nextList[0]) {
                    setSelectedId(nextList[0].id);
                  }
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Selector de los 13 amigos */}
        <div className="panel p-2.5">
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-13 gap-1.5">
            {visible.map((h) => {
              const active = h.id === hero.id;
              return (
                <button
                  key={h.id}
                  onClick={() => {
                    audio.sfx("click");
                    setSelectedId(h.id);
                  }}
                  className={`rounded-xl p-1.5 text-center transition border cursor-pointer flex flex-col items-center ${
                    active
                      ? "bg-yellow-400/20 border-yellow-300 ring-2 ring-yellow-300/70 scale-[1.03]"
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  }`}
                >
                  <div
                    className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center"
                    style={{
                      background: `radial-gradient(circle at 50% 35%, ${h.look.aura ?? "#f3c969"}44, #0a0f22)`,
                    }}
                  >
                    <Chibi look={h.look} size={54} className="mt-1.5" />
                  </div>
                  <div className="text-[11px] font-extrabold leading-tight mt-1 truncate w-full">
                    {h.name.split(" ")[0]}
                  </div>
                  <div className="text-[9px] text-amber-200/80">
                    {h.age}a · +{h.companions.length}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Ficha completa del héroe elegido + Arma Divina + Escuadrón asignado */}
        <div className="grid gap-3.5 lg:grid-cols-[330px_1fr]">
          {/* Columna izquierda: Héroe */}
          <div className="panel p-4 flex flex-col items-center text-center">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="chip !bg-amber-300/20 !border-amber-300/50 text-amber-100">
                {hero.gender === "M" ? "Chico" : "Chica"} · {hero.age} años
              </span>
              <span className="chip">
                <GIcon name={clsDef.icon} size={14} /> {clsDef.name}
              </span>
            </div>

            <div
              className="w-52 h-52 flex items-center justify-center my-1 rounded-full"
              style={{
                background: `radial-gradient(circle, ${hero.look.aura ?? "#f3c969"}48 0%, transparent 68%)`,
              }}
            >
              <Chibi look={hero.look} size={215} className="sprite-idle" />
            </div>

            <h2 className="font-title text-2xl gold-text font-extrabold leading-tight">
              {hero.name}
            </h2>
            <div className="text-xs text-amber-200/90 font-bold mt-0.5">{hero.title}</div>
            <div className="text-[11px] text-sky-200/80 mt-1">{hero.earthRole}</div>

            <p className="text-xs text-blue-100/85 leading-relaxed mt-2.5 panel-soft p-2.5 text-left">
              {hero.earthBio}
            </p>

            {/* Atributos iniciales con su Arma Divina */}
            <div className="w-full grid grid-cols-5 gap-1 mt-3 text-[11px]">
              {([
                ["PS", clsDef.base.hp + dwLv1.hp],
                ["ATQ", clsDef.base.atk + dwLv1.atk],
                ["DEF", clsDef.base.def + dwLv1.def],
                ["MAG", clsDef.base.mag + dwLv1.mag],
                ["VEL", clsDef.base.spd + dwLv1.spd],
              ] as const).map(([k, v]) => (
                <div key={k} className="panel-soft py-1.5">
                  <div className="opacity-60 text-[10px]">{k}</div>
                  <div className="font-black text-amber-100">{v}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Columna derecha: Arma Divina + Reino/Gremio + Escuadrón de 3 a 6 compañeros */}
          <div className="space-y-3.5">
            {/* Arma Divina */}
            <div className="panel p-4 border-yellow-300/50">
              <div className="flex items-start gap-3">
                <IconTile name={dw.icon} size={48} tone="gold" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="font-title text-lg gold-text font-extrabold leading-tight">
                      {dw.name}
                    </div>
                    <span className="chip !bg-yellow-400/20 !border-yellow-300/55 text-yellow-200">
                      {dw.typeLabel}
                    </span>
                  </div>
                  <p className="text-xs text-blue-100/85 mt-1">{dw.desc}</p>

                  {dwSkill && (
                    <div className="mt-2.5 panel-soft p-2.5 flex items-center gap-2.5 text-xs">
                      <IconTile name={skillIcon(dwSkill)} size={34} tone={fxTone(dwSkill.fx)} />
                      <div className="flex-1 min-w-0">
                        <div className="font-extrabold text-amber-200">
                          Técnica Divina inicial: {dwSkill.name}
                        </div>
                        <div className="opacity-80 text-[11px]">{dwSkill.desc}</div>
                      </div>
                      <span className="chip shrink-0">{dwSkill.mp} PM</span>
                    </div>
                  )}

                  <div className="text-[11px] text-amber-200/80 mt-2">
                    ✦ <b>Ley de Resonancia:</b> las Armas Divinas exigen gran experiencia para despertar y anulan su crecimiento si dos de los 13 amigos combaten juntos. Por eso lucharás con el escuadrón asignado a continuación.
                  </div>
                </div>
              </div>
            </div>

            {/* Padrinazgo en la Capital Central y Grupo Táctico de 5 (1 Héroe + 4 Compañeros) */}
            <div className="panel p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-sky-200/80 font-bold">
                    Reclutado en el Reino Central por
                  </div>
                  <div className="font-title text-base sm:text-lg text-amber-100 font-extrabold">
                    {hero.sponsorRuler} · {hero.sponsorRealm}
                  </div>
                </div>
                <span className="chip !py-1 !px-2.5 text-xs text-emerald-200 !border-emerald-300/40">
                  Respaldo: {sponsorGuild?.name ?? "Gremio de Aventureros"}
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
                  <div className="font-title text-sm sm:text-base gold-text font-extrabold">
                    Tu Trío Juramentado ({hero.companions.length} compañeros únicos + tú · Rol tuyo: {heroTrinityRole(hero.cls)})
                  </div>
                  <span className="text-[11px] text-amber-200/85 font-semibold">
                    1 Tanque · 1 Sanador · 1 DPS
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {hero.companions.map((c) => {
                    const cc = CLASSES[c.cls];
                    const roleBadge: Record<TrinityRole, string> = {
                      Tanque: "bg-sky-500/20 border-sky-300/45 text-sky-200",
                      Sanador: "bg-emerald-500/20 border-emerald-300/45 text-emerald-200",
                      DPS: "bg-rose-500/20 border-rose-300/45 text-rose-200",
                    };
                    return (
                      <div key={c.id} className="panel-soft p-2.5 flex flex-col gap-2">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-14 h-14 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
                            style={{ background: "radial-gradient(circle at 50% 35%, rgba(243,201,105,.22), #0b1024)" }}
                          >
                            <Chibi look={c.look} size={58} className="mt-1" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <div className="font-extrabold text-xs sm:text-sm truncate">{c.name}</div>
                              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${roleBadge[c.trinityRole]}`}>
                                {c.trinityRole}
                              </span>
                            </div>
                            <div className="text-[10px] text-amber-200/90 truncate">
                              {c.age} años · {c.roleTitle}
                            </div>
                            <div className="text-[10px] opacity-75 flex items-center gap-1 mt-0.5">
                              <GIcon name={cc.icon} size={12} /> {cc.name}
                            </div>
                          </div>
                        </div>
                        <div className="text-[11px] text-blue-100/85 leading-snug">{c.bio}</div>
                        <div className="text-[10px] italic text-amber-100/80 border-l-2 border-amber-300/40 pl-2">
                          {c.quote}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Acciones inferiores */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
              <div className="flex gap-2">
                <button
                  className="btn"
                  onClick={() => {
                    audio.sfx("back");
                    onBackMenu();
                  }}
                >
                  <Icon name="back" size={15} /> Menú
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    audio.sfx("click");
                    onReplayPrologue();
                  }}
                >
                  <GIcon name="scroll" size={16} /> Ver prólogo
                </button>
              </div>

              <button
                className="btn btn-gold !py-3 !px-6 !text-base shadow-xl"
                onClick={() => {
                  audio.sfx("levelup");
                  onSelectHero(hero.id);
                }}
              >
                Comenzar como {hero.name.split(" ")[0]} ({hero.companions.length + 1} en grupo){" "}
                <Icon name="next" size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
