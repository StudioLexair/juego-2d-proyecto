import { useEffect, useRef, type ReactNode } from "react";
import { sfx } from "../game/audio";

/** Fragmentos de luz construidos a partir de la silueta de guardia, sin imágenes externas. */
export function MonsterDissolve({ children, reducedMotion = false }: { children: ReactNode; reducedMotion?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => sfx("disintegrate"), 220);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const element = root.current, surface = canvas.current;
    if (!element || !surface || reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const width = element.clientWidth, height = element.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const padding = 0.65;
    surface.width = Math.ceil(width * (1 + 2 * padding) * scale);
    surface.height = Math.ceil(height * (1 + 2 * padding) * scale);
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    ctx.scale(scale, scale);

    // Se toma el alfa del sprite ya descargado. Los jefes vectoriales usan una silueta de reserva.
    const sample = document.createElement("canvas");
    const grid = 22;
    sample.width = sample.height = grid;
    const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
    const image = element.querySelector<HTMLImageElement>("img[data-sprite-active]");
    let alpha: Uint8ClampedArray | undefined;
    try {
      if (image && image.complete && image.naturalWidth && sampleCtx) {
        sampleCtx.drawImage(image, 0, 0, grid, grid);
        alpha = sampleCtx.getImageData(0, 0, grid, grid).data;
      }
    } catch { /* Si la imagen no se puede leer, se usa la reserva. */ }
    const random = (n: number) => { const x = Math.sin(n * 91.37 + 8.3) * 43758.5453; return x - Math.floor(x); };
    const side = Math.min(width, height);
    const insetX = (width - side) / 2, insetY = (height - side) / 2;
    const particles: { x: number; y: number; dx: number; dy: number; size: number; rotate: number; delay: number; color: string }[] = [];
    const colors = ["#d8fbff", "#9cecff", "#54cfff", "#45a8f5", "#b1efff"];
    for (let y = 0; y < grid; y++) for (let x = 0; x < grid; x++) {
      const seed = y * grid + x;
      const occupied = alpha ? alpha[seed * 4 + 3] > 35 : ((x - grid / 2) ** 2 / 65 + (y - grid / 2) ** 2 / 90 < 1);
      if (!occupied || random(seed + 4) < 0.22) continue;
      const px = (x + 0.5) / grid, py = (y + 0.5) / grid;
      particles.push({
        x: width * padding + insetX + px * side, y: height * padding + insetY + py * side,
        dx: ((px - .5) * .55 + (random(seed + 10) - .5) * .62) * width,
        dy: ((py - .5) * .34 - .24 - random(seed + 30) * .38) * height,
        size: Math.max(2, side / grid * (0.55 + random(seed + 60) * .9)),
        rotate: (random(seed + 17) - .5) * 3.2,
        delay: random(seed + 21) * .13, color: colors[seed % colors.length],
      });
    }
    let frame = 0;
    let start: number | undefined;
    const animate = (now: number) => {
      start ??= now;
      const progress = (now - start - 220) / 1100;
      ctx.clearRect(0, 0, surface.width / scale, surface.height / scale);
      if (progress >= 0 && progress < 1) {
        for (const p of particles) {
          const t = Math.max(0, Math.min(1, (progress - p.delay) / (1 - p.delay)));
          const ease = 1 - (1 - t) ** 2;
          ctx.save();
          ctx.globalAlpha = Math.min(1, progress * 8) * (1 - t) ** .8;
          ctx.translate(p.x + p.dx * ease, p.y + p.dy * ease);
          ctx.rotate(p.rotate * ease);
          ctx.fillStyle = p.color;
          ctx.shadowColor = "#54d8ff";
          ctx.shadowBlur = Math.max(2, side * .025);
          const s = p.size * (1 - .55 * t);
          ctx.fillRect(-s / 2, -s / 2, s, s);
          ctx.restore();
        }
      }
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  return <div ref={root} className={`monster-dissolve ${reducedMotion ? "monster-dissolve-reduced" : ""}`} data-monster-dissolve="true">
    <div className="monster-dissolve-body">{children}</div>
    <canvas ref={canvas} className="monster-dissolve-particles" aria-hidden="true" />
  </div>;
}
