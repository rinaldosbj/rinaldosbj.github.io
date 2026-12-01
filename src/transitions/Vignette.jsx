import { useEffect, useRef, useState } from 'react';

// Transição "vignette" (The Bridge): a tela começa preta e uma vinheta
// circular se abre do centro, como no começo de um capítulo. Simples e rápida.

export const VIGNETTE_ASSETS = [];

const HOLD = 140; // a tela fica preta um instante antes de abrir
const DURATION = 1150;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const easeOut = (t) => 1 - (1 - t) ** 3;

export default function VignetteTransition() {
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

    const cx = W / 2;
    const cy = H * 0.45;
    const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));

    let raf = 0;
    let start = null;
    const failsafe = setTimeout(() => setDone(true), HOLD + DURATION + 2500);

    const step = (now) => {
      if (start === null) start = now; // conta a partir do primeiro quadro desenhado
      const ms = Math.max(0, now - start);
      const t = clamp((ms - HOLD) / DURATION, 0, 1);
      const k = easeOut(t);

      ctx.clearRect(0, 0, W, H);
      // as bordas escuras somem no fim, deixando só a página
      ctx.globalAlpha = 1 - clamp((t - 0.7) / 0.3, 0, 1);
      const outer = Math.max(1, far * 1.35 * k);
      const g = ctx.createRadialGradient(cx, cy, outer * 0.5, cx, cy, outer);
      g.addColorStop(0, 'rgba(0, 0, 0, 0)');
      g.addColorStop(0.55, 'rgba(0, 0, 0, 0.55)');
      g.addColorStop(1, '#000');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      if (t < 1) raf = requestAnimationFrame(frame);
      else setDone(true);
    };
    const frame = (now) => {
      try {
        step(now);
      } catch (e) {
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
