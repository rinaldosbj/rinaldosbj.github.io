import { useEffect, useRef, useState } from 'react';
import { asset } from '../content.js';

// Transição "folhas" (Cris e Bento): a tela começa coberta pelo verde da
// floresta e uma onda de folhas atravessa da esquerda para a direita,
// revelando a página por trás dela.

const DIR = '/images/transitions/leaves/';
export const LEAF_ASSETS = [1, 2, 3, 4, 5, 6, 7].map((n) => `${DIR}leaf-${n}.webp`).concat(`${DIR}clump.webp`);

const DURATION = 1500; // ms que a onda leva para cruzar a tela
const WAIT_FOR_IMAGES = 900; // ms máximos esperando as folhas carregarem

function load(urls, timeout) {
  const all = Promise.all(
    urls.map(
      (u) =>
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => (img.decode ? img.decode().catch(() => {}).then(() => resolve(img)) : resolve(img));
          img.onerror = reject;
          img.src = asset(u);
        }),
    ),
  );
  const limit = new Promise((resolve) => setTimeout(() => resolve(null), timeout));
  return Promise.race([all, limit]).catch(() => null);
}

const rand = (a, b) => a + Math.random() * (b - a);
const easeInOut = (t) => 0.5 - Math.cos(Math.PI * t) / 2;

// Fundo verde que cobre a página à direita da onda. A borda é esfumada,
// para não aparecer uma linha reta entre as folhas.
function drawVeil(ctx, w, h, front, feather = 0) {
  const start = front - feather * 0.7;
  if (start >= w) return;
  const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.hypot(w, h) * 0.6);
  g.addColorStop(0, '#6f9a3c');
  g.addColorStop(0.55, '#3f6b2c');
  g.addColorStop(1, '#23401f');
  ctx.fillStyle = g;
  ctx.fillRect(Math.max(0, start), 0, w - Math.max(0, start), h);
  if (feather > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const fade = ctx.createLinearGradient(start, 0, start + feather, 0);
    fade.addColorStop(0, 'rgba(0,0,0,1)');
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(start, 0, feather, h);
    ctx.restore();
  }
}

export default function LeavesTransition() {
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
    drawVeil(ctx, W, H, -W); // cobre a página enquanto as folhas carregam

    let raf = 0;
    let cancelled = false;
    // Se algo der errado, a tela nunca fica coberta: some depois do tempo máximo.
    const failsafe = setTimeout(() => setDone(true), WAIT_FOR_IMAGES + DURATION + 2500);

    load(LEAF_ASSETS, WAIT_FOR_IMAGES).then((imgs) => {
      if (cancelled) return;
      if (!imgs) {
        // As folhas não carregaram a tempo: só some com o verde, sem a onda.
        canvas.style.transition = 'opacity 0.35s ease';
        canvas.style.opacity = '0';
        setTimeout(() => !cancelled && setDone(true), 380);
        return;
      }
      const leafImgs = imgs.slice(0, -1);
      const clump = imgs[imgs.length - 1];

      const band = Math.max(280, W * 0.34); // largura da onda
      const base = Math.min(120, Math.max(64, H * 0.12)); // tamanho de uma folha
      const count = Math.min(230, Math.max(70, Math.round((band * H * 1.16 * 2) / (base * base * 0.45))));

      const parts = [];
      for (let i = 0; i < Math.max(3, Math.round(H / 260)); i++) {
        parts.push({ img: clump, size: base * rand(2.1, 2.9), dx: rand(-band * 0.25, band * 0.2), y: rand(0, H), extra: rand(-40, 60), rot: rand(-0.6, 0.6), spin: rand(-0.8, 0.8), amp: rand(6, 18), freq: rand(1.5, 3), phase: rand(0, 6.28), flip: Math.random() < 0.5, z: 0 });
      }
      for (let i = 0; i < count; i++) {
        const scale = rand(0.55, 1.45);
        parts.push({ img: leafImgs[i % leafImgs.length], size: base * scale, dx: rand(-band / 2, band / 2), y: rand(-H * 0.08, H * 1.08), extra: rand(-80, 220), rot: rand(0, 6.28), spin: rand(-6, 6), amp: rand(10, 42), freq: rand(2, 5), phase: rand(0, 6.28), flip: Math.random() < 0.5, z: scale });
      }
      parts.sort((a, b) => a.z - b.z); // folhas maiores por cima

      let start = null;
      const from = -band * 0.6;
      const to = W + band * 0.75;

      const step = (now) => {
        if (start === null) start = now;
        const ms = Math.max(0, now - start);
        const t = Math.min(1, ms / DURATION);
        const s = ms / 1000;
        const front = from + (to - from) * easeInOut(t);
        ctx.clearRect(0, 0, W, H);
        drawVeil(ctx, W, H, front, band * 0.5);
        for (const p of parts) {
          const x = front + p.dx + p.extra * s;
          if (x < -p.size || x > W + p.size) continue;
          const y = p.y + Math.sin(p.phase + s * p.freq) * p.amp - s * 40;
          const iw = p.img.width;
          const ih = p.img.height;
          const k = p.size / Math.max(iw, ih);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.rot + p.spin * s);
          if (p.flip) ctx.scale(-1, 1);
          ctx.drawImage(p.img, (-iw * k) / 2, (-ih * k) / 2, iw * k, ih * k);
          ctx.restore();
        }
        if (t < 1) raf = requestAnimationFrame(frame);
        else setDone(true);
      };
      const frame = (now) => {
        try {
          step(now);
        } catch (e) {
          setDone(true);
        }
      };
      raf = requestAnimationFrame(frame);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      clearTimeout(failsafe);
    };
  }, []);

  if (done) return null;
  return <canvas ref={ref} className="transition-canvas" aria-hidden="true" />;
}
