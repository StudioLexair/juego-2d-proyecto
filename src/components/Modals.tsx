import { useEffect, useState } from "react";
import * as audio from "../game/audio";
import { canInstallPwa, isOfflineReady, subscribePwa, triggerInstallPwa } from "../game/pwa";
import { GAME_VERSION, markNewsSeen, RELEASES } from "../game/version";
import { GIcon } from "./GameIcons";
import { Icon } from "./Icons";
import { Modal } from "./ui";

export function NewsModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    markNewsSeen();
  }, []);

  return (
    <Modal onClose={onClose}>
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-yellow-300/20">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl flex items-center justify-center bg-yellow-400/15 border border-yellow-300/40">
            <GIcon name="star" size={22} />
          </span>
          <div>
            <h2 className="font-title text-xl gold-text font-extrabold leading-tight">Novedades</h2>
            <div className="text-xs text-blue-100/70">Versión actual {GAME_VERSION}</div>
          </div>
        </div>
        <button className="btn btn-sm" onClick={() => { audio.sfx("back"); onClose(); }}>
          <Icon name="close" size={15} />
        </button>
      </div>

      <div className="space-y-3">
        {RELEASES.map((rel, idx) => (
          <div
            key={rel.version}
            className={`rounded-xl p-3 border ${
              idx === 0
                ? "bg-gradient-to-b from-yellow-400/12 to-amber-500/5 border-yellow-300/45"
                : "panel-soft"
            }`}
          >
            <div className="flex items-center justify-between gap-2 flex-wrap mb-1.5">
              <div className="font-title font-extrabold text-sm sm:text-base text-amber-100 flex items-center gap-2">
                <span className="chip !bg-yellow-400/20 !border-yellow-300/50 text-yellow-200">
                  v{rel.version}
                </span>
                <span>{rel.title}</span>
              </div>
              {rel.badge && (
                <span className="text-[10px] uppercase tracking-wider font-black px-2 py-0.5 rounded-full bg-amber-300 text-slate-950">
                  {rel.badge}
                </span>
              )}
            </div>
            <ul className="space-y-1 text-xs sm:text-sm text-blue-50/90 pl-1">
              {rel.items.map((item, i) => (
                <li key={i} className="flex items-start gap-2 leading-snug">
                  <span className="text-yellow-300 mt-0.5 shrink-0">✦</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 text-right">
        <button className="btn btn-gold" onClick={() => { audio.sfx("click"); onClose(); }}>
          Entendido
        </button>
      </div>
    </Modal>
  );
}

export function SettingsModal({
  onClose,
  hasSave,
  onClearSave,
}: {
  onClose: () => void;
  hasSave?: boolean;
  onClearSave?: () => void;
}) {
  const [, force] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isFs, setIsFs] = useState<boolean>(!!document.fullscreenElement);

  useEffect(() => {
    const unsub1 = audio.subscribeSettings(() => force((x) => x + 1));
    const unsub2 = subscribePwa(() => force((x) => x + 1));
    const onFs = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      unsub1();
      unsub2();
      document.removeEventListener("fullscreenchange", onFs);
    };
  }, []);

  const toggleFullscreen = async () => {
    audio.unlock();
    audio.sfx("click");
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      /* no permitido por el contenedor */
    }
  };

  const installable = canInstallPwa();
  const offlineOk = isOfflineReady();

  return (
    <Modal onClose={onClose}>
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-yellow-300/20">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl flex items-center justify-center bg-sky-400/15 border border-sky-300/35 text-sky-200">
            <Icon name="gear" size={20} />
          </span>
          <div>
            <h2 className="font-title text-xl gold-text font-extrabold leading-tight">Configuración</h2>
            <div className="text-xs text-blue-100/70">Sonido, cámara y datos del juego</div>
          </div>
        </div>
        <button className="btn btn-sm" onClick={() => { audio.sfx("back"); onClose(); }}>
          <Icon name="close" size={15} />
        </button>
      </div>

      <div className="space-y-3 text-sm">
        {/* Música */}
        <div className="panel-soft p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-bold flex items-center gap-2">
              <Icon name={audio.settings.music ? "soundOn" : "soundOff"} size={17} className="text-yellow-200" />
              Música ambiental
            </div>
            <button
              className={`btn btn-sm ${audio.settings.music ? "btn-gold" : ""}`}
              onClick={() => {
                audio.unlock();
                audio.setMusic(!audio.settings.music);
                audio.sfx("click");
              }}
            >
              {audio.settings.music ? "Activada" : "Silenciada"}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={audio.settings.music ? Math.round(audio.settings.musicVol * 100) : 0}
              onChange={(e) => {
                audio.unlock();
                const v = Number(e.target.value) / 100;
                audio.setMusicVol(v);
                if (v === 0) audio.setMusic(false);
              }}
              className="w-full accent-amber-300 cursor-pointer"
            />
            <span className="text-xs font-bold w-10 text-right tabular-nums opacity-80">
              {audio.settings.music ? Math.round(audio.settings.musicVol * 100) : 0}%
            </span>
          </div>
        </div>

        {/* Efectos de sonido */}
        <div className="panel-soft p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="font-bold flex items-center gap-2">
              <Icon name={audio.settings.sfx ? "soundOn" : "soundOff"} size={17} className="text-sky-200" />
              Efectos de sonido
            </div>
            <button
              className={`btn btn-sm ${audio.settings.sfx ? "btn-gold" : ""}`}
              onClick={() => {
                audio.unlock();
                const next = !audio.settings.sfx;
                audio.setSfx(next);
                if (next) audio.sfx("click");
              }}
            >
              {audio.settings.sfx ? "Activados" : "Silenciados"}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={audio.settings.sfx ? Math.round(audio.settings.sfxVol * 100) : 0}
              onChange={(e) => {
                audio.unlock();
                const v = Number(e.target.value) / 100;
                audio.setSfxVol(v);
                if (v === 0) audio.setSfx(false);
              }}
              onMouseUp={() => audio.sfx("coin")}
              onTouchEnd={() => audio.sfx("coin")}
              className="w-full accent-amber-300 cursor-pointer"
            />
            <span className="text-xs font-bold w-10 text-right tabular-nums opacity-80">
              {audio.settings.sfx ? Math.round(audio.settings.sfxVol * 100) : 0}%
            </span>
          </div>
        </div>

        {/* Cámara y pantalla */}
        <div className="panel-soft p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="font-bold">Efectos de cámara</div>
              <div className="text-xs opacity-70">Movimiento suave de fondo y vibración en combate</div>
            </div>
            <button
              className={`btn btn-sm ${audio.settings.motion ? "btn-gold" : ""}`}
              onClick={() => {
                audio.unlock();
                audio.setMotion(!audio.settings.motion);
                audio.sfx("click");
              }}
            >
              {audio.settings.motion ? "Sí" : "Reducido"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
            <div>
              <div className="font-bold">Pantalla completa</div>
              <div className="text-xs opacity-70">Aprovecha todo el espacio de tu pantalla</div>
            </div>
            <button className="btn btn-sm" onClick={toggleFullscreen}>
              {isFs ? "Salir" : "Activar"}
            </button>
          </div>
        </div>

        {/* Estado sin conexión / Instalar */}
        <div className="panel-soft p-3 flex items-center justify-between gap-3">
          <div>
            <div className="font-bold flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${offlineOk ? "bg-emerald-400" : "bg-amber-300"}`} />
              Modo sin conexión
            </div>
            <div className="text-xs opacity-75">
              {offlineOk
                ? "Juego guardado en tu dispositivo para entrar sin recargar."
                : "Listo para jugar y guardar tu partida en este dispositivo."}
            </div>
          </div>
          {installable && (
            <button
              className="btn btn-gold btn-sm shrink-0"
              onClick={() => {
                audio.sfx("click");
                triggerInstallPwa();
              }}
            >
              Instalar juego
            </button>
          )}
        </div>

        {/* Borrar partida guardada (opcional desde menú) */}
        {hasSave && onClearSave && (
          <div className="panel-soft p-3 flex items-center justify-between gap-2 border-red-400/25">
            <div>
              <div className="font-bold text-red-200">Datos guardados</div>
              <div className="text-xs opacity-70">Elimina la partida actual de este dispositivo</div>
            </div>
            {!confirmDelete ? (
              <button className="btn btn-red btn-sm" onClick={() => { audio.sfx("alert"); setConfirmDelete(true); }}>
                Borrar partida
              </button>
            ) : (
              <div className="flex gap-1.5">
                <button className="btn btn-sm" onClick={() => setConfirmDelete(false)}>Cancelar</button>
                <button
                  className="btn btn-red btn-sm"
                  onClick={() => {
                    audio.sfx("lose");
                    onClearSave();
                    setConfirmDelete(false);
                  }}
                >
                  Confirmar
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 pt-2.5 border-t border-white/10 flex items-center justify-between text-xs opacity-75">
        <span>AURELION · Versión {GAME_VERSION}</span>
        <button className="btn btn-gold btn-sm" onClick={() => { audio.sfx("click"); onClose(); }}>
          Cerrar
        </button>
      </div>
    </Modal>
  );
}
