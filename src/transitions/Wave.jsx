import { useEffect, useRef, useState } from 'react';

// Transição "wave" (Wave Pong): a tela vira a quadra retrowave do jogo, com
// a onda neon no alto, como na tela do jogo. A bola laranja sai da onda e
// desce, a raquete roxa corre para pegar e erra por pouco, e então a quadra
// inteira sobe junto com a onda, mostrando a página por baixo.
// Tudo é desenhado no próprio código, com as cores do jogo.

export const WAVE_ASSETS = [];

const DURATION = 1850;
const MISS = 0.44; // momento em que a bola passa pela raquete
const RISE = 0.5; // a partir daqui a quadra sobe e sai da tela

const FIELD = '#07051a';
const GRID = 'rgba(123, 77, 255, 0.35)';
const BALL = '#ffb21a';
const PADDLE = '#8a6cf7'; // roxo claro da raquete
const PADDLE_GLOW = '#7b4dff';
const WAVE_TOP = '#d43bd6';
const WAVE_MID = '#ff4fa8';
const WAVE_EDGE = '#ffb21a';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

// retângulo de cantos levemente arredondados (sem depender de ctx.roundRect,
// que falta em navegadores antigos)
function block(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function WaveTransition() {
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

    const unit = Math.min(W, H);
    const r = clamp(unit * 0.032, 10, 24); // raio da bola
    const pw = clamp(W * 0.2, 110, 240); // largura da raquete
    const ph = Math.round(pw * 0.21); // raquete alta, como no jogo
    const paddleY = H * 0.84;
    const cell = clamp(unit / 9, 48, 96); // grade da quadra

    // onda no alto da tela: faixa em degradê com a borda de baixo ondulada
    const amp = clamp(H * 0.025, 10, 26);
    const crestBase = H * 0.2;
    const STEP = 8;
    const crest = (base, s) => {
      const pts = [];
      for (let x = -STEP; x <= W + STEP; x += STEP) {
        const y = base + amp * Math.sin(x / (W * 0.16) + s * 5) + amp * 0.45 * Math.sin(x / (W * 0.07) - s * 7.5);
        pts.push([x, y]);
      }
      return pts;
    };

    // a bola sai da onda e desce em diagonal; a raquete chega atrasada, pela esquerda
    const ballFrom = { x: W * 0.3, y: crestBase };
    const ballTo = { x: W * 0.66, y: H + r * 2 };
    const crossX = lerp(ballFrom.x, ballTo.x, (paddleY - ballFrom.y) / (ballTo.y - ballFrom.y));
    const padFrom = W * 0.2;
    const padTo = Math.min(crossX - pw / 2 - r * 1.6, W - pw / 2 - 8);

    const fade = H * 0.18; // a borda de baixo da quadra se dissolve ao subir

    let raf = 0;
    let start = null;
    const failsafe = setTimeout(() => setDone(true), DURATION + 2500);

    const step = (now) => {
      if (start === null) start = now; // conta a partir do primeiro quadro desenhado
      const ms = Math.max(0, now - start);
      const t = Math.min(1, ms / DURATION);
      const s = ms / 1000;
      // a onda desce um pouquinho enquanto a bola cai, depois tudo sobe
      const swell = easeOut(clamp(t / RISE, 0, 1)) * amp * 1.5;
      const lift = t < RISE ? 0 : easeInOut((t - RISE) / (1 - RISE)) * (H + fade);
      const top = crest(crestBase + swell, s);

      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.translate(0, -lift);

      // quadra com a grade
      ctx.fillStyle = FIELD;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = GRID;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const drift = (s * cell * 0.5) % cell;
      for (let x = (W / 2) % cell; x < W; x += cell) {
        ctx.moveTo(Math.round(x) + 0.5, 0);
        ctx.lineTo(Math.round(x) + 0.5, H);
      }
      for (let y = drift - cell; y < H; y += cell) {
        ctx.moveTo(0, Math.round(y) + 0.5);
        ctx.lineTo(W, Math.round(y) + 0.5);
      }
      ctx.stroke();

      // raquete roxa
      const pk = easeOut(clamp((t - 0.04) / (MISS - 0.04), 0, 1));
      const px = lerp(padFrom, padTo, pk);
      ctx.save();
      ctx.shadowColor = PADDLE_GLOW;
      ctx.shadowBlur = ph * 0.9;
      ctx.fillStyle = PADDLE;
      block(ctx, px - pw / 2, paddleY - ph / 2, pw, ph, Math.min(5, ph * 0.12));
      ctx.fill();
      ctx.fill(); // segunda passada deixa o brilho mais forte

      // bola: acelera um pouco ao cair e passa reto pela raquete
      const bk = clamp(t / (MISS + 0.13), 0, 1) ** 1.25;
      if (bk < 1) {
        ctx.shadowColor = BALL;
        ctx.shadowBlur = r * 1.4;
        ctx.fillStyle = BALL;
        ctx.beginPath();
        ctx.arc(lerp(ballFrom.x, ballTo.x, bk), lerp(ballFrom.y, ballTo.y, bk), r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // onda neon no alto (desenhada por cima, então a bola nasce de dentro dela)
      const grad = ctx.createLinearGradient(0, 0, 0, crestBase + swell + amp);
      grad.addColorStop(0, WAVE_TOP);
      grad.addColorStop(0.55, WAVE_MID);
      grad.addColorStop(1, WAVE_EDGE);
      ctx.beginPath();
      ctx.moveTo(-STEP, -2);
      ctx.lineTo(W + STEP, -2);
      for (let i = top.length - 1; i >= 0; i--) ctx.lineTo(top[i][0], top[i][1]);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.save();
      ctx.shadowColor = WAVE_EDGE;
      ctx.shadowBlur = 16;
      ctx.strokeStyle = '#ffe3a3';
      ctx.lineWidth = 3;
      ctx.beginPath();
      top.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
      ctx.restore();
      ctx.restore();

      // ao subir, a borda de baixo da quadra se dissolve na página
      if (lift > 0) {
        const edge = H - lift; // fim da quadra na tela
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        const g = ctx.createLinearGradient(0, edge - fade, 0, edge);
        g.addColorStop(0, 'rgba(0, 0, 0, 0)');
        g.addColorStop(1, 'rgba(0, 0, 0, 1)');
        ctx.fillStyle = g;
        ctx.fillRect(0, edge - fade, W, fade);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, edge, W, H);
        ctx.restore();
      }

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
