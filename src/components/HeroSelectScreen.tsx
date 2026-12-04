import { useState } from "react";
import { CLASSES, SKILLS } from "../game/core";
import * as audio from "../game/audio";
import { divineWeaponBonus, EARTH_HEROES } from "../game/heroes13";
import { getCharacterSpriteSet } from "../assets/sprites";
import { IMG } from "./ui";
import "./HeroSelectScreen.css";

type Detail = "atributos" | "habilidad" | "historia";

export default function HeroSelectScreen({ onSelectHero, onReplayPrologue, onBackMenu }: {
  onSelectHero: (heroId: string) => void;
  onReplayPrologue: () => void;
  onBackMenu: () => void;
}) {
  const [selectedId, setSelectedId] = useState(EARTH_HEROES[0].id);
  const [detail, setDetail] = useState<Detail>("atributos");
  const hero = EARTH_HEROES.find((h) => h.id === selectedId) ?? EARTH_HEROES[0];
  const heroIndex = EARTH_HEROES.findIndex((h) => h.id === hero.id);
  const sprite = getCharacterSpriteSet(hero.look.spriteId);
  const cls = CLASSES[hero.cls];
  const weapon = hero.divineWeapon;
  const bonus = divineWeaponBonus(weapon, 1);
  const skill = SKILLS[weapon.skillId];
  const stats = [["PS", cls.base.hp + bonus.hp], ["ATQ", cls.base.atk + bonus.atk], ["DEF", cls.base.def + bonus.def], ["MAG", cls.base.mag + bonus.mag], ["VEL", cls.base.spd + bonus.spd]] as const;

  const select = (id: string) => {
    audio.unlock(); audio.sfx("click"); setSelectedId(id);
    document.querySelector<HTMLElement>(`[data-hero-id="${id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: audio.settings.motion ? "smooth" : "instant" });
  };
  const navigate = (delta: number) => select(EARTH_HEROES[(heroIndex + delta + EARTH_HEROES.length) % EARTH_HEROES.length].id);

  return (
    <main className="hero-select" data-motion={audio.settings.motion ? "normal" : "reducido"} style={{ backgroundImage: `url(${IMG.summonHall})` }}>
      <div className="hero-select-shade" />
      <header className="hero-select-header">
        <button className="hs-back" onClick={onBackMenu} aria-label="Volver al menú">← <span>Menú</span></button>
        <div className="hs-heading"><span>✦ LA GRAN CONVOCATORIA ✦</span><h1>Elige tu héroe</h1></div>
        <button className="hs-replay" onClick={onReplayPrologue}>↺ <span>Ver historia</span></button>
      </header>

      <section className="hs-main" aria-label="Héroe seleccionado">
        <div className="hs-stage">
          <div className="hs-stage-label"><span>✦</span> LOS TRECE AMIGOS <span>✦</span></div>
          <div className="hs-hero-aura" style={{ background: `radial-gradient(circle, ${hero.look.aura ?? "#e8c16e"}55, transparent 67%)` }} />
          <div className="hs-character" key={hero.id}>
            {sprite && <img src={sprite.idle} alt={hero.name} draggable={false} />}
          </div>
          <div className="hs-hero-caption"><span>{String(heroIndex + 1).padStart(2, "0")} / 13</span><strong>{hero.name.split(" ")[0]}</strong></div>
          <button className="hs-arrow hs-arrow-left" onClick={() => navigate(-1)} aria-label="Héroe anterior">‹</button>
          <button className="hs-arrow hs-arrow-right" onClick={() => navigate(1)} aria-label="Héroe siguiente">›</button>
        </div>

        <aside className="hs-card" aria-label={`Información de ${hero.name}`}>
          <div className="hs-card-top"><span>✦ HÉROE ELEGIDO</span><span>{String(heroIndex + 1).padStart(2, "0")} / 13</span></div>
          <h2>{hero.name}</h2>
          <p className="hs-subtitle">{cls.name} <span>·</span> {hero.age} años</p>
          <p className="hs-title">{hero.title}</p>
          <div className="hs-tabs" role="tablist" aria-label="Información del héroe">
            {([ ["atributos", "Atributos"], ["habilidad", "Habilidad"], ["historia", "Historia"] ] as const).map(([id, label]) => (
              <button key={id} role="tab" aria-selected={detail === id} onClick={() => setDetail(id)} className={detail === id ? "active" : ""}>{label}</button>
            ))}
          </div>
          <div className="hs-detail" role="tabpanel" aria-live="polite">
            {detail === "atributos" && <>
              <div className="hs-detail-label">ATRIBUTOS INICIALES</div>
              <div className="hs-stats">{stats.map(([name, value]) => <div key={name}><span>{name}</span><b>{value}</b></div>)}</div>
              <div className="hs-weapon"><span>ARMA DIVINA</span><strong>{weapon.name}</strong></div>
            </>}
            {detail === "habilidad" && <>
              <div className="hs-detail-label">TÉCNICA DIVINA <span>{skill?.mp} PM</span></div>
              <h3>{skill?.name}</h3><p>{skill?.desc}</p><div className="hs-weapon"><span>ARMA DIVINA</span><strong>{weapon.name}</strong></div>
            </>}
            {detail === "historia" && <><div className="hs-detail-label">ANTES DEL VIAJE</div><p>{hero.earthBio}</p></>}
          </div>
          <button className="hs-choose" onClick={() => { audio.unlock(); audio.sfx("holy"); onSelectHero(hero.id); }}>Elegir a {hero.name.split(" ")[0]} <span>→</span></button>
        </aside>
      </section>

      <nav className="hs-roster" aria-label="Los trece héroes">
        <div className="hs-roster-label"><span>ELIGE TU DESTINO</span><small>Desliza para ver a los 13</small></div>
        <div className="hs-roster-scroll">
          {EARTH_HEROES.map((h) => {
            const image = getCharacterSpriteSet(h.look.spriteId);
            return <button key={h.id} data-hero-id={h.id} className={`hs-portrait ${hero.id === h.id ? "selected" : ""}`} onClick={() => select(h.id)} aria-label={`Seleccionar a ${h.name}`} aria-pressed={hero.id === h.id}>
              <span className="hs-portrait-img">{image && <img src={image.idle} alt="" draggable={false} />}</span>
              <span className="hs-portrait-name">{h.name.split(" ")[0]}</span>
            </button>;
          })}
        </div>
      </nav>
    </main>
  );
}
