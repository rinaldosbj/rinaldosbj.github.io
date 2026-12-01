import { useEffect, useRef, useState } from 'react';
import { asset } from '../content.js';

// Transição "soul" (Abobrinha): a tela vira uma fase do jogo, com o céu de
// Halloween, o cenário ao fundo, uma plataforma e um cristal de alma
// flutuando. O Abobrinha entra correndo (com o walk cycle do jogo), pula e
// coleta o cristal (a mesma animação do jogo), o contador do canto passa de 0
// para 1 e um círculo em pixel se abre a partir do cristal, mostrando a página.
// Os sprites vêm do repositório do jogo.

const DIR = '/images/transitions/soul/';
export const SOUL_ASSETS = [`${DIR}spark.png`, `${DIR}background.png`, `${DIR}pumpkin.png`];

const IDLE = 780; // ms até o Abobrinha alcançar o cristal
const JUMP = 440; // ms do pulo
const DURATION = 1750; // ms do começo até a página aparecer inteira
const WAIT_FOR_IMAGES = 900; // ms máximos esperando os sprites carregarem

const SKY = '#4f5875'; // céu do jogo
const PALETTE = ['#fcedd8', '#f8d5a9', '#f3ae6b', '#d57d4d', '#263b54']; // cores do cristal
// plataforma do jogo: contorno, terra clara, terra escura, pedra e detalhe da pedra
const GROUND = { line: '#252252', top: '#e9b175', mid: '#c98156', stone: '#2b3a53', speck: '#524d64' };

// Algarismos 3 x 5 em pixel, para o contador do canto.
const DIGITS = {
  0: ['111', '101', '101', '101', '111'],
  1: ['010', '110', '010', '010', '111'],
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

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

export default function SoulTransition() {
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
    ctx.fillStyle = SKY; // cobre a página enquanto os sprites carregam
    ctx.fillRect(0, 0, W, H);

    let raf = 0;
    let cancelled = false;
    // Se algo der errado, a tela nunca fica coberta: some depois do tempo máximo.
    const failsafe = setTimeout(() => setDone(true), WAIT_FOR_IMAGES + DURATION + 2500);

    load(SOUL_ASSETS, WAIT_FOR_IMAGES).then((imgs) => {
      if (cancelled) return;
      if (!imgs) {
        canvas.style.transition = 'opacity 0.35s ease';
        canvas.style.opacity = '0';
        setTimeout(() => !cancelled && setDone(true), 380);
        return;
      }
      const [spark, scenery, pumpkin] = imgs;

      // tamanho de um "pixel" do jogo na tela: o cristal (16 px) ocupa ~22% da tela
      const k = clamp(Math.round((Math.min(W, H) * 0.22) / 16), 4, 16);
      // o chão fica a ~70% da altura; o cristal flutua um pulo acima dele
      const gy = Math.round((H * 0.7) / k) * k;
      const cx = Math.round(W / 2);
      const cy = gy - 24 * k;
      const lift = gy - 11 * k - cy; // altura do pulo: o centro do Abobrinha chega no cristal
      const runFrom = -12 * k;
      const speed = (cx - runFrom) / IDLE; // px por ms

      // céu + cenário desenhados uma vez só
      const veil = document.createElement('canvas');
      veil.width = canvas.width;
      veil.height = canvas.height;
      const v = veil.getContext('2d');
      v.setTransform(dpr, 0, 0, dpr, 0, 0);
      v.fillStyle = SKY;
      v.fillRect(0, 0, W, H);
      const sh = Math.max(H * 0.36, 160);
      const sw = (scenery.width / scenery.height) * sh;
      v.globalAlpha = 0.6;
      v.imageSmoothingEnabled = false;
      for (let x = -((sw - W) / 2) % sw - sw; x < W; x += sw) v.drawImage(scenery, x, gy + 4 * k - sh, sw, sh);
      v.globalAlpha = 1;
      // plataforma: contorno, terra clara, terra escura, contorno e pedra até o fim da tela
      const band = (row, rows, color) => {
        v.fillStyle = color;
        v.fillRect(0, gy + row * k, W, rows * k);
      };
      band(0, 1, GROUND.line);
      band(1, 3, GROUND.top);
      band(4, 3, GROUND.mid);
      band(7, 1, GROUND.line);
      v.fillStyle = GROUND.stone;
      v.fillRect(0, gy + 8 * k, W, H - gy);
      for (let y = gy + 9 * k; y < H; y += 2 * k) {
        for (let x = ((y / k) % 4) * k; x < W; x += 6 * k) {
          v.fillStyle = (x / k + y / k) % 3 ? GROUND.line : GROUND.speck;
          v.fillRect(x, y, 2 * k, k);
        }
      }

      // máscara em baixa resolução: o círculo que se abre sai em degraus de pixel
      const lowW = Math.ceil(W / k) + 1;
      const lowH = Math.ceil(H / k) + 1;
      const mask = document.createElement('canvas');
      mask.width = lowW;
      mask.height = lowH;
      const m = mask.getContext('2d');
      const far = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) / k + 3;

      // contador do canto, como o do jogo
      const hk = Math.max(2, Math.round(k * 0.45));
      const pad = Math.max(20, W * 0.03);
      const hudY = Math.round(pad);
      const digitCell = hk * 2;
      const hudX = Math.round(W - pad - 16 * hk - hk * 2 - 3 * digitCell);

      // fagulhas que saem do cristal quando ele é coletado
      const sparks = Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2 + rand(-0.15, 0.15);
        const sp = rand(0.35, 0.95) * Math.min(W, H) * 0.55;
        return { a, sp, color: PALETTE[i % 4], size: k * (Math.random() < 0.3 ? 2 : 1) };
      });

      const frameAt = (i) => [i * 16, 0, 16, 16];
      const drawSprite = (i, x, y, scale) => {
        const [sx, sy, sw2, sh2] = frameAt(i);
        ctx.drawImage(spark, sx, sy, sw2, sh2, Math.round(x - 8 * scale), Math.round(y - 8 * scale), 16 * scale, 16 * scale);
      };
      const drawPumpkin = (i, x, feet) => {
        ctx.drawImage(pumpkin, i * 16, 0, 16, 22, Math.round(x - 8 * k), Math.round(feet - 22 * k), 16 * k, 22 * k);
      };
      const drawDigit = (n, x, y, cell) => {
        ctx.fillStyle = PALETTE[0];
        DIGITS[n].forEach((row, r) =>
          [...row].forEach((c, col) => {
            if (c === '1') ctx.fillRect(x + col * cell, y + r * cell, cell, cell);
          }),
        );
      };

      let start = null;
      const step = (now) => {
        if (start === null) start = now; // conta a partir do primeiro quadro desenhado
        const ms = Math.max(0, now - start);
        const t = Math.min(1, ms / DURATION);
        const collected = ms >= IDLE;

        ctx.clearRect(0, 0, W, H);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(veil, 0, 0, W, H);

        // o Abobrinha corre da esquerda, pula no cristal e segue correndo
        const px = runFrom + speed * ms;
        const u = (ms - (IDLE - JUMP / 2)) / JUMP; // 0 a 1 durante o pulo
        if (px < W + 12 * k) {
          if (u > 0 && u < 1) drawPumpkin(u < 0.5 ? 4 : 5, px, gy - lift * 4 * u * (1 - u));
          else drawPumpkin(Math.floor(ms / 90) % 4, px, gy);
        }

        // cristal flutuando, com a animação de brilho do jogo, até ser coletado
        if (!collected) {
          const bob = Math.round(Math.sin((ms / 1000) * Math.PI * 2 * 1.4)) * k;
          drawSprite(Math.floor(ms / 120) % 4, cx, cy + bob, k);
        }

        // círculo que se abre a partir do cristal, com uma borda clara em pixel
        const open = clamp((ms - IDLE - 60) / (DURATION - IDLE - 60), 0, 1);
        if (open > 0) {
          const r = easeInOut(open) * far;
          m.clearRect(0, 0, lowW, lowH);
          m.fillStyle = '#000';
          m.beginPath();
          m.arc(cx / k, cy / k, r, 0, Math.PI * 2);
          m.fill();
          ctx.save();
          ctx.globalCompositeOperation = 'destination-out';
          ctx.drawImage(mask, 0, 0, lowW * k, lowH * k);
          ctx.restore();
          if (r < far - 1) {
            m.clearRect(0, 0, lowW, lowH);
            m.fillStyle = PALETTE[0];
            m.beginPath();
            m.arc(cx / k, cy / k, r + 1.4, 0, Math.PI * 2);
            m.arc(cx / k, cy / k, r, 0, Math.PI * 2, true);
            m.fill();
            ctx.drawImage(mask, 0, 0, lowW * k, lowH * k);
          }
        }

        // contador: 0 antes da coleta, 1 depois, com um pulinho; some quando a tela abre
        const hudAlpha = 1 - clamp((ms - IDLE - 250) / 350, 0, 1);
        if (hudAlpha > 0) {
          ctx.globalAlpha = hudAlpha;
          const pop = collected ? Math.max(0, 1 - (ms - IDLE) / 160) : 0;
          const hop = Math.round(pop * hk * 3);
          drawSprite(0, hudX + 8 * hk, hudY + 8 * hk, hk);
          drawDigit(collected ? 1 : 0, hudX + 16 * hk + hk * 2, hudY + 3 * hk - hop, digitCell);
          ctx.globalAlpha = 1;
        }

        if (collected) {
          // coleta: a animação de explosão do jogo e as fagulhas
          const e = ms - IDLE;
          const f = Math.floor(e / 95);
          if (f < 3) drawSprite(4 + f, cx, cy, k);
          const p = clamp(e / 700, 0, 1);
          const d = 1 - (1 - p) ** 3;
          ctx.globalAlpha = 1 - p;
          for (const s of sparks) {
            const x = Math.round((cx + Math.cos(s.a) * s.sp * d) / k) * k;
            const y = Math.round((cy + Math.sin(s.a) * s.sp * d) / k) * k;
            ctx.fillStyle = s.color;
            ctx.fillRect(x, y, s.size, s.size);
          }
          ctx.globalAlpha = 1;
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
