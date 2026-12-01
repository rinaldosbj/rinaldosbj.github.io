import { useEffect, useRef, useState } from 'react';
import { asset } from '../content.js';

// Transição "grau" (El Hero): a tela começa no roxo da arte "Chama no Grau"
// e o personagem passa empinando a bike, da direita para a esquerda, com
// rastro e linhas de velocidade. A página aparece no caminho que ele deixa.

export const GRAU_ASSETS = ['/images/transitions/grau/rider.webp'];

const DURATION = 1450;
const WAIT_FOR_IMAGES = 900;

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

// Roxo que cobre a página à esquerda do ponto `front`, esfumando para a direita.
function drawVeil(ctx, w, h, front, feather) {
  const solidEnd = front - feather * 0.3;
  const clearAt = front + feather * 0.7;
  if (clearAt <= 0) return;
  const g = ctx.createRadialGradient(w * 0.42, h * 0.55, 0, w * 0.42, h * 0.55, Math.hypot(w, h) * 0.62);
  g.addColorStop(0, '#3b1766');
  g.addColorStop(0.5, '#220c40');
  g.addColorStop(1, '#0d0519');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, Math.min(w, clearAt), h);
  if (clearAt > 0 && solidEnd < w) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const fade = ctx.createLinearGradient(solidEnd, 0, clearAt, 0);
    fade.addColorStop(0, 'rgba(0,0,0,0)');
    fade.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = fade;
    ctx.fillRect(solidEnd, 0, clearAt - solidEnd, h);
    ctx.restore();
  }
}

export default function GrauTransition() {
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
    drawVeil(ctx, W, H, W * 3, W * 0.4); // cobre a página enquanto a imagem carrega

    let raf = 0;
    let cancelled = false;
    // Se algo der errado, a tela nunca fica coberta: some depois do tempo máximo.
    const failsafe = setTimeout(() => setDone(true), WAIT_FOR_IMAGES + DURATION + 2500);

    load(GRAU_ASSETS, WAIT_FOR_IMAGES).then((imgs) => {
      if (cancelled) return;
      if (!imgs) {
        canvas.style.transition = 'opacity 0.35s ease';
        canvas.style.opacity = '0';
        setTimeout(() => !cancelled && setDone(true), 380);
        return;
      }
      const [rider] = imgs;
      const rh = Math.min(H * 0.7, 760, W * 1.05); // altura do personagem na tela
      const rw = (rider.width / rider.height) * rh;
      const ground = Math.min(H * 0.9, H * 0.5 + rh * 0.55); // onde a roda de trás toca
      const feather = Math.max(220, W * 0.38);
      const startX = W + rw * 0.2;
      const endX = -Math.max(rw * 1.1, rw * 0.75 + feather * 0.7 + 10);

      // Linhas de velocidade
      const lines = Array.from({ length: Math.round(H / 26) }, () => ({
        y: rand(0.08, 0.95) * H,
        len: rand(80, 360),
        speed: rand(1.4, 2.6),
        offset: rand(0, W),
        alpha: rand(0.12, 0.5),
        width: rand(1, 2.5),
      }));

      let start = null;
      const step = (now) => {
        if (start === null) start = now;
        const ms = Math.max(0, now - start);
        const t = Math.min(1, ms / DURATION);
        const s = ms / 1000;
        const x = startX + (endX - startX) * easeInOut(t); // canto esquerdo do sprite
        const front = x + rw * 0.75;
        ctx.clearRect(0, 0, W, H);
        drawVeil(ctx, W, H, front, feather);

        // linhas de velocidade: correm para a esquerda, mais rápidas que a bike
        ctx.save();
        ctx.lineCap = 'round';
        for (const l of lines) {
          const lx = ((l.offset - s * W * l.speed) % (W + l.len * 2) + (W + l.len * 2)) % (W + l.len * 2) - l.len;
          if (lx > front + 40) continue; // só onde ainda há roxo
          ctx.strokeStyle = `rgba(206, 170, 255, ${l.alpha})`;
          ctx.lineWidth = l.width;
          ctx.beginPath();
          ctx.moveTo(lx, l.y);
          ctx.lineTo(lx + l.len, l.y);
          ctx.stroke();
        }
        ctx.restore();

        // brilho no chão, sob a roda de trás
        ctx.save();
        ctx.translate(x + rw * 0.62, ground);
        ctx.scale(1, 0.22);
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, rw * 0.9);
        glow.addColorStop(0, 'rgba(178, 120, 255, 0.4)');
        glow.addColorStop(1, 'rgba(178, 120, 255, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, rw * 0.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // o grau: balança em torno da roda de trás
        const angle = -0.05 - 0.045 * Math.sin(s * Math.PI * 2 * 1.4);
        const drawRider = (dx, alpha) => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(x + dx + rw * 0.62, ground);
          ctx.rotate(angle);
          ctx.drawImage(rider, -rw * 0.62, -rh, rw, rh);
          ctx.restore();
        };
        // rastro (fica para trás, à direita)
        for (let i = 4; i >= 1; i--) drawRider(i * rw * 0.16, 0.16 / i);
        drawRider(0, 1);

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
