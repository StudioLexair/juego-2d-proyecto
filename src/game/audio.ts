// Música y SFX procedurales (WebAudio). Todo generado por código + preferencias persistentes.
type TrackName = "title" | "town" | "map" | "dungeon" | "battle" | "boss" | "victory" | "none";
interface Track { bpm: number; root: number; scale: number[]; prog: number[]; lead: OscillatorType; leadVol: number; pad: boolean; arp: boolean; drums: "none" | "soft" | "battle" | "boss"; dens: number; seed: number }
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], PHR = [0, 1, 3, 5, 7, 8, 10];
const TRACKS: Record<Exclude<TrackName, "none">, Track> = {
  title: { bpm: 84, root: 57, scale: MIN, prog: [0, 5, 2, 6, 0, 5, 3, 4], lead: "triangle", leadVol: 0.2, pad: true, arp: true, drums: "soft", dens: 0.7, seed: 11 },
  town: { bpm: 96, root: 60, scale: MAJ, prog: [0, 4, 5, 3, 0, 4, 1, 4], lead: "triangle", leadVol: 0.17, pad: true, arp: false, drums: "none", dens: 0.6, seed: 23 },
  map: { bpm: 78, root: 55, scale: DOR, prog: [0, 3, 6, 4, 0, 3, 1, 4], lead: "sine", leadVol: 0.22, pad: true, arp: true, drums: "none", dens: 0.5, seed: 37 },
  dungeon: { bpm: 70, root: 50, scale: PHR, prog: [0, 1, 0, 5, 0, 1, 4, 0], lead: "sine", leadVol: 0.16, pad: true, arp: true, drums: "soft", dens: 0.35, seed: 41 },
  battle: { bpm: 144, root: 57, scale: MIN, prog: [0, 5, 3, 4, 0, 5, 6, 4], lead: "square", leadVol: 0.085, pad: false, arp: true, drums: "battle", dens: 0.9, seed: 53 },
  boss: { bpm: 156, root: 52, scale: PHR, prog: [0, 1, 0, 6, 0, 1, 5, 4], lead: "sawtooth", leadVol: 0.07, pad: true, arp: true, drums: "boss", dens: 0.95, seed: 67 },
  victory: { bpm: 120, root: 60, scale: MAJ, prog: [0, 3, 4, 0], lead: "triangle", leadVol: 0.22, pad: true, arp: true, drums: "none", dens: 0.9, seed: 79 },
};
let ctx: AudioContext | null = null, master: GainNode, musicBus: GainNode, sfxBus: GainNode, delay: DelayNode, noiseBuf: AudioBuffer;
let current: TrackName = "none", timer: number | null = null, step = 0, nextT = 0, wantTrack: TrackName = "none";

const readNum = (k: string, def: number) => {
  const v = Number(localStorage.getItem(k));
  return Number.isFinite(v) && localStorage.getItem(k) !== null ? Math.max(0, Math.min(1, v)) : def;
};

export const settings = {
  music: localStorage.getItem("aur_music") !== "0",
  sfx: localStorage.getItem("aur_sfx") !== "0",
  musicVol: readNum("aur_music_vol", 0.75),
  sfxVol: readNum("aur_sfx_vol", 0.8),
  motion: localStorage.getItem("aur_motion") !== "0",
};

const cfgListeners = new Set<() => void>();
export function subscribeSettings(fn: () => void): () => void {
  cfgListeners.add(fn);
  return () => cfgListeners.delete(fn);
}
function emitCfg() { cfgListeners.forEach((f) => f()); }

function musicGainTarget() { return settings.music ? 0.8 * settings.musicVol : 0; }
function sfxGainTarget() { return settings.sfx ? 0.88 * settings.sfxVol : 0; }

function init() {
  if (ctx) return;
  const AC = window.AudioContext || (window as never as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
  musicBus = ctx.createGain(); musicBus.gain.value = musicGainTarget(); musicBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = sfxGainTarget(); sfxBus.connect(master);
  delay = ctx.createDelay(1); delay.delayTime.value = 0.28; const fb = ctx.createGain(); fb.gain.value = 0.3; const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2400;
  delay.connect(lp); lp.connect(fb); fb.connect(delay); lp.connect(musicBus);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
export function unlock() { init(); if (ctx!.state === "suspended") ctx!.resume(); if (wantTrack !== "none" && current !== wantTrack) play(wantTrack); }
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
function rng(seed: number) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

function note(t: number, midi: number, dur: number, type: OscillatorType, vol: number, dest: AudioNode, send = 0, attack = 0.01) {
  const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = type; o.frequency.value = mtof(midi);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(dest);
  if (send) { const s = ctx!.createGain(); s.gain.value = send; g.connect(s); s.connect(delay); } o.start(t); o.stop(t + dur + 0.05);
}
function pad(t: number, midi: number, dur: number, vol: number) {
  for (const det of [-7, 7]) { const o = ctx!.createOscillator(), g = ctx!.createGain(), f = ctx!.createBiquadFilter(); o.type = "sawtooth"; o.frequency.value = mtof(midi); o.detune.value = det; f.type = "lowpass"; f.frequency.value = 900;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.4); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(f); f.connect(g); g.connect(musicBus); o.start(t); o.stop(t + dur + 0.05); }
}
function noise(t: number, dur: number, vol: number, hp: number, dest: AudioNode, lpf = 0) {
  const s = ctx!.createBufferSource(), g = ctx!.createGain(), f = ctx!.createBiquadFilter(); s.buffer = noiseBuf; f.type = lpf ? "lowpass" : "highpass"; f.frequency.value = lpf || hp;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(dest); s.start(t); s.stop(t + dur + 0.02);
}
function kick(t: number, vol = 0.5) { const o = ctx!.createOscillator(), g = ctx!.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.25); }

function degreeToMidi(tr: Track, deg: number) { const n = tr.scale.length; const oct = Math.floor(deg / n); const idx = ((deg % n) + n) % n; return tr.root + tr.scale[idx] + oct * 12; }
function scheduleStep(tr: Track, s: number, t: number) {
  const spb = 60 / tr.bpm; const bar = Math.floor(s / 16) % tr.prog.length; const pos = s % 16; const chord = tr.prog[bar]; const r = rng(tr.seed * 131 + bar * 17 + Math.floor(s / (16 * tr.prog.length)) % 2 * 7);
  if (pos === 0 && tr.pad) [0, 2, 4].forEach((o) => pad(t, degreeToMidi(tr, chord + o) - 12, spb * 4 * 0.98, 0.028));
  if (pos % 4 === 0 && (tr.drums === "battle" || tr.drums === "boss" || pos % 8 === 0)) note(t, degreeToMidi(tr, chord) - 24, spb * (tr.drums === "battle" || tr.drums === "boss" ? 0.5 : 1.6), "triangle", 0.2, musicBus);
  if ((tr.drums === "battle" || tr.drums === "boss") && pos % 4 === 2) note(t, degreeToMidi(tr, chord + (pos % 8 === 2 ? 0 : 4)) - 12, spb * 0.25, "triangle", 0.12, musicBus);
  if (tr.arp && pos % 2 === 0) { const arpDeg = [0, 2, 4, 7, 4, 2, 0, 2][(pos / 2) % 8]; note(t, degreeToMidi(tr, chord + arpDeg) + 12, spb * 0.4, "sine", 0.05, musicBus, 0.25); }
  const eighth = pos % 2 === 0; if (eighth) { const probs = r(); void probs; }
  const seq: (number | null)[] = []; const rr = rng(tr.seed * 977 + bar * 31 + (Math.floor(s / (16 * tr.prog.length)) % 2) * 5);
  let cur = chord + 7; for (let i = 0; i < 8; i++) { if (rr() < tr.dens) { const mv = [-2, -1, 0, 1, 2, 2, -3, 4][Math.floor(rr() * 8)]; const chordTones = [0, 2, 4]; cur = (i % 4 === 0) ? chord + 7 + chordTones[Math.floor(rr() * 3)] : cur + mv; cur = Math.max(chord + 2, Math.min(chord + 14, cur)); seq.push(cur); } else seq.push(null); }
  if (eighth) { const d = seq[pos / 2]; if (d !== null) note(t, degreeToMidi(tr, d), spb * (tr.bpm > 120 ? 0.35 : 0.9), tr.lead, tr.leadVol, musicBus, 0.3, 0.015); }
  if (tr.drums !== "none") {
    const fast = tr.drums === "battle" || tr.drums === "boss";
    if (pos % 8 === 0 || (fast && pos % 8 === 6 && tr.drums === "boss")) kick(t, fast ? 0.55 : 0.3);
    if (fast && pos % 8 === 4) noise(t, 0.12, 0.25, 1500, musicBus);
    if (pos % 2 === 0 && fast) noise(t, 0.04, 0.07, 7000, musicBus);
    if (!fast && pos % 8 === 4) noise(t, 0.2, 0.05, 0, musicBus, 600);
  }
}
function scheduler() {
  if (!ctx || current === "none") return; const tr = TRACKS[current as Exclude<TrackName, "none">]; const sp16 = 60 / tr.bpm / 4;
  while (nextT < ctx.currentTime + 0.25) { scheduleStep(tr, step, nextT); step++; nextT += sp16; if (current === "victory" && step >= 16 * tr.prog.length) { play(wantTrackAfterVictory); return; } }
}
let wantTrackAfterVictory: TrackName = "town";
export function play(name: TrackName, after?: TrackName) {
  wantTrack = name; if (after) wantTrackAfterVictory = after;
  if (!ctx) return; if (current === name) return;
  current = name; step = 0; nextT = ctx.currentTime + 0.08;
  if (timer) clearInterval(timer); if (name === "none") return; timer = window.setInterval(scheduler, 60);
}
export function setMusic(on: boolean) {
  settings.music = on;
  localStorage.setItem("aur_music", on ? "1" : "0");
  if (ctx) musicBus.gain.setTargetAtTime(musicGainTarget(), ctx.currentTime, 0.05);
  emitCfg();
}
export function setSfx(on: boolean) {
  settings.sfx = on;
  localStorage.setItem("aur_sfx", on ? "1" : "0");
  if (ctx) sfxBus.gain.setTargetAtTime(sfxGainTarget(), ctx.currentTime, 0.05);
  emitCfg();
}
export function setMusicVol(v: number) {
  settings.musicVol = Math.max(0, Math.min(1, v));
  localStorage.setItem("aur_music_vol", String(settings.musicVol));
  if (settings.musicVol > 0 && !settings.music) { settings.music = true; localStorage.setItem("aur_music", "1"); }
  if (ctx) musicBus.gain.setTargetAtTime(musicGainTarget(), ctx.currentTime, 0.04);
  emitCfg();
}
export function setSfxVol(v: number) {
  settings.sfxVol = Math.max(0, Math.min(1, v));
  localStorage.setItem("aur_sfx_vol", String(settings.sfxVol));
  if (settings.sfxVol > 0 && !settings.sfx) { settings.sfx = true; localStorage.setItem("aur_sfx", "1"); }
  if (ctx) sfxBus.gain.setTargetAtTime(sfxGainTarget(), ctx.currentTime, 0.04);
  emitCfg();
}
export function setMotion(on: boolean) {
  settings.motion = on;
  localStorage.setItem("aur_motion", on ? "1" : "0");
  emitCfg();
}

// ---------- SFX ----------
function sweep(t: number, f0: number, f1: number, dur: number, type: OscillatorType, vol: number) {
  const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + dur + 0.03);
}
export function sfx(name: string) {
  if (!ctx || !settings.sfx || settings.sfxVol <= 0) return; const t = ctx.currentTime;
  switch (name) {
    case "click": sweep(t, 700, 1000, 0.07, "square", 0.08); break;
    case "back": sweep(t, 500, 300, 0.08, "square", 0.07); break;
    case "slash": noise(t, 0.14, 0.35, 2500, sfxBus); sweep(t, 900, 200, 0.12, "sawtooth", 0.1); break;
    case "smash": noise(t, 0.25, 0.5, 0, sfxBus, 900); sweep(t, 160, 40, 0.25, "sine", 0.5); break;
    case "arrow": sweep(t, 1600, 600, 0.15, "triangle", 0.12); noise(t, 0.08, 0.15, 4000, sfxBus); break;
    case "fire": noise(t, 0.5, 0.35, 0, sfxBus, 1400); sweep(t, 300, 80, 0.4, "sawtooth", 0.12); break;
    case "bolt": noise(t, 0.2, 0.4, 3000, sfxBus); sweep(t, 2000, 100, 0.25, "square", 0.12); break;
    case "heal": [72, 76, 79, 84].forEach((m, i) => { const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = "sine"; o.frequency.value = mtof(m); const tt = t + i * 0.07; g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.15, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.35); o.connect(g); g.connect(sfxBus); o.start(tt); o.stop(tt + 0.4); }); break;
    case "holy": [76, 83, 88].forEach((m, i) => { const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = "triangle"; o.frequency.value = mtof(m); const tt = t + i * 0.06; g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.14, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.5); o.connect(g); g.connect(sfxBus); o.start(tt); o.stop(tt + 0.55); }); break;
    case "buff": sweep(t, 400, 900, 0.3, "triangle", 0.14); break;
    case "dark": sweep(t, 400, 60, 0.45, "sawtooth", 0.12); noise(t, 0.35, 0.15, 0, sfxBus, 500); break;
    case "poison": sweep(t, 300, 150, 0.3, "sine", 0.18); noise(t, 0.3, 0.1, 0, sfxBus, 800); break;
    case "miss": noise(t, 0.12, 0.12, 5000, sfxBus); break;
    case "crit": sweep(t, 1200, 300, 0.2, "square", 0.15); noise(t, 0.2, 0.45, 0, sfxBus, 1800); break;
    case "coin": sweep(t, 988, 1319, 0.12, "square", 0.08); setTimeout(() => ctx && sweep(ctx.currentTime, 1319, 1319, 0.2, "square", 0.08), 80); break;
    case "levelup": [60, 64, 67, 72, 76, 79].forEach((m, i) => { const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = "square"; o.frequency.value = mtof(m); const tt = t + i * 0.09; g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.1, tt + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.3); o.connect(g); g.connect(sfxBus); o.start(tt); o.stop(tt + 0.35); }); break;
    case "lose": [64, 62, 60, 55].forEach((m, i) => { const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = "triangle"; o.frequency.value = mtof(m - 12); const tt = t + i * 0.25; g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.2, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.6); o.connect(g); g.connect(sfxBus); o.start(tt); o.stop(tt + 0.65); }); break;
    case "disintegrate":
      noise(t, 0.28, 0.12, 5500, sfxBus);
      [96, 91, 102, 94].forEach((m, i) => sweep(t + i * 0.045, mtof(m), mtof(m) * 0.7, 0.2, "sine", 0.055));
      break;
    case "ice": [88, 93, 98].forEach((m, i) => sweep(t + i * 0.04, mtof(m), mtof(m) * 0.8, 0.22, "triangle", 0.09)); noise(t, 0.18, 0.2, 5500, sfxBus); break;
    case "step": noise(t, 0.05, 0.12, 0, sfxBus, 700); sweep(t, 140, 90, 0.06, "sine", 0.1); break;
    case "chest": sweep(t, 300, 500, 0.12, "square", 0.08); setTimeout(() => { if (!ctx) return; const n = ctx.currentTime; [84, 88, 91, 96].forEach((m, i) => sweep(n + i * 0.06, mtof(m), mtof(m), 0.14, "triangle", 0.09)); }, 120); break;
    case "trap": noise(t, 0.2, 0.5, 2000, sfxBus); sweep(t, 600, 120, 0.2, "sawtooth", 0.14); break;
    case "stairs": [67, 62, 57, 52].forEach((m, i) => sweep(t + i * 0.1, mtof(m), mtof(m), 0.14, "triangle", 0.1)); break;
    case "alert": sweep(t, 500, 800, 0.1, "square", 0.1); sweep(t + 0.12, 500, 800, 0.1, "square", 0.1); break;
    case "hit": default: noise(t, 0.12, 0.35, 0, sfxBus, 1500); sweep(t, 300, 80, 0.12, "square", 0.15);
  }
}
