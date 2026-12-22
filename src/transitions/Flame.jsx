import { useEffect, useRef, useState } from 'react';

// Transição "flame" (Pavio): a tela começa na noite do app, só com o pavio.
// A chama acende, a luz dela cresce e abre a página. O desenho da chama é o
// mesmo do app.

export const FLAME_ASSETS = [];

const WAIT = 120; // o pavio aparece apagado por um instante
const LIGHT = 480; // a chama acende
const HOLD = 200; // fica acesa antes de abrir
const OPEN = 800; // a luz abre a página
const DURATION = WAIT + LIGHT + HOLD + OPEN;

const COLORS = { night: '#192419', flame: '#e0a04a', core: '#f5e2b8', wick: '#edeadb' };
const GLOW = '224, 160, 74';

// desenho numa área de 100 x 100; a base da chama fica em (50, 86)
const FLAME = 'M50 8 C58 22 74 36 74 58 C74 74 63 86 50 86 C37 86 26 74 26 58 C26 46 33 38 39 30 C40 40 44 46 50 48 C48 36 46 22 50 8 Z';
const CORE = 'M50 52 C55 59 59 64 59 71 C59 78 55 83 50 83 C45 83 41 78 41 71 C41 64 45 59 50 52 Z';
const BASE = { x: 50, y: 86 };
const CENTER_Y = 58; // altura do centro da chama no desenho

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const progress = (ms, from, length) => clamp((ms - from) / length, 0, 1);
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeIn = (t) => t ** 3;

function drawGlow(ctx, { cx, cy, size }, lit) {
  const radius = size * 1.6;
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
  g.addColorStop(0, `rgba(${GLOW}, ${0.3 * lit})`);
  g.addColorStop(1, `rgba(${GLOW}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
}

function drawCandle(ctx, { cx, cy, size }, shapes, lit, ms) {
  const k = size / 100;
  ctx.save();
  ctx.translate(cx - 50 * k, cy - CENTER_Y * k);
  ctx.scale(k, k);
  if (lit > 0) {
    const sway = Math.sin(ms / 90) * 0.025 * lit;
    ctx.save();
    ctx.translate(BASE.x, BASE.y);
    ctx.transform(1, 0, sway, 1, 0, 0);
    ctx.scale(0.4 + 0.6 * lit, lit);
    ctx.translate(-BASE.x, -BASE.y);
    ctx.fillStyle = COLORS.flame;
    ctx.fill(shapes.flame);
    ctx.fillStyle = COLORS.core;
    ctx.fill(shapes.core);
    ctx.restore();
  }
  ctx.strokeStyle = COLORS.wick;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(50, 70);
  ctx.lineTo(50, 94);
  ctx.stroke();
  ctx.restore();
}

// recorta um círculo de borda macia, por onde a página aparece
function openPage(ctx, { cx, cy, far, W, H }, t) {
  if (t <= 0) return;
  const radius = Math.max(1, far * 1.5 * easeIn(t));
  const g = ctx.createRadialGradient(cx, cy, radius * 0.66, cx, cy, radius);
  g.addColorStop(0, '#000');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';
}

export default function FlameTransition() {
  const ref = useRef(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDone(true);
      return undefined;
    }
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth;
    const H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = COLORS.night; // cobre a página já no primeiro quadro
    ctx.fillRect(0, 0, W, H);

    const cx = W / 2;
    const cy = H * 0.46;
    const stage = { W, H, cx, cy, size: clamp(Math.min(W, H) * 0.34, 150, 300), far: Math.hypot(cx, H - cy) };
    const shapes = { flame: new Path2D(FLAME), core: new Path2D(CORE) };

    let raf = 0;
    let start = null;
    const failsafe = setTimeout(() => setDone(true), DURATION + 2500);

    const step = (now) => {
      if (start === null) start = now; // conta a partir do primeiro quadro desenhado
      const ms = Math.max(0, now - start);
      const lit = easeOut(progress(ms, WAIT, LIGHT));

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = COLORS.night;
      ctx.fillRect(0, 0, W, H);
      drawGlow(ctx, stage, lit);
      drawCandle(ctx, stage, shapes, lit, ms);
      openPage(ctx, stage, progress(ms, WAIT + LIGHT + HOLD, OPEN));

      if (ms < DURATION) raf = requestAnimationFrame(frame);
      else setDone(true);
    };
    const frame = (now) => {
      try {
        step(now);
      } catch (e) {
        console.error('Transição "flame" interrompida:', e);
        setDone(true); // um erro na animação nunca pode travar a página
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(failsafe);
    };
  }, []);

  if (done) return null;
  return <canvas ref={ref} className="transition-canvas" aria-hidden="true" />;
}
