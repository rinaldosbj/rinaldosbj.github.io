import { useEffect, useRef, useState } from 'react';

// Transição "bats" (Crônicas de Liro): a tela vira o papel branco de um
// folheto de cordel, e uma revoada de morcegos em xilogravura atravessa a
// tela, no roxo do chapéu do Liro, com contorno preto e talhos brancos.
// Por onde a revoada passa, o papel é cortado e a página aparece.
// Tudo é desenhado no próprio código.

export const BATS_ASSETS = [];

const DURATION = 1500;
const PAPER = '#ffffff';
const INK = '#000000';
const BAT = '#994f84'; // roxo do chapéu do Liro

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;

// Silhueta do morcego (asas, corpo, cabeça e orelhas) no caminho atual.
function silhouette(ctx, fy) {
  for (const side of [1, -1]) {
    const P = (px, py) => [px * side, py];
    const tip = P(1, -0.3 + fy);
    const f1 = P(0.7, 0.06 + fy * 0.6);
    const f2 = P(0.42, 0.12 + fy * 0.3);
    const root = P(0.1, 0.2);
    ctx.moveTo(...P(0.08, -0.12));
    ctx.quadraticCurveTo(...P(0.45, -0.5 + fy * 0.7), ...tip);
    // borda de baixo recortada em arcos, como a membrana da asa
    const scallop = (a, b) => {
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2 - 0.13;
      ctx.quadraticCurveTo(mx, my, b[0], b[1]);
    };
    scallop(tip, f1);
    scallop(f1, f2);
    scallop(f2, root);
    ctx.closePath();
  }
  ctx.moveTo(0.13, 0.06);
  ctx.ellipse(0, 0.06, 0.13, 0.24, 0, 0, Math.PI * 2);
  ctx.moveTo(0.11, -0.17);
  ctx.arc(0, -0.17, 0.11, 0, Math.PI * 2);
  ctx.moveTo(-0.1, -0.2);
  ctx.lineTo(-0.08, -0.4);
  ctx.lineTo(-0.01, -0.25);
  ctx.closePath();
  ctx.moveTo(0.1, -0.2);
  ctx.lineTo(0.08, -0.4);
  ctx.lineTo(0.01, -0.25);
  ctx.closePath();
}

// Um morcego de frente, asas abertas. S = meia envergadura; f = batida da asa (-1 a 1).
function drawBat(ctx, x, y, S, f, tilt) {
  const fy = f * 0.32; // a ponta da asa sobe e desce
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(S, S);

  // contorno preto por fora e o roxo por dentro
  ctx.beginPath();
  silhouette(ctx, fy);
  ctx.lineJoin = 'round';
  ctx.lineWidth = clamp(2.6 / S, 0.06, 0.16);
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.fillStyle = BAT;
  ctx.fill();

  // talhos brancos da xilogravura: dedos da asa e peito; olhos pretos
  if (S < 15) {
    ctx.restore();
    return;
  }
  ctx.strokeStyle = PAPER;
  ctx.lineCap = 'round';
  ctx.lineWidth = 0.035;
  ctx.beginPath();
  for (const side of [1, -1]) {
    ctx.moveTo(0.16 * side, -0.1);
    ctx.lineTo(0.86 * side, -0.24 + fy * 0.95);
    ctx.moveTo(0.16 * side, -0.06);
    ctx.lineTo(0.62 * side, 0.0 + fy * 0.6);
    ctx.moveTo(0.16 * side, -0.02);
    ctx.lineTo(0.38 * side, 0.06 + fy * 0.3);
  }
  for (let k = 0; k < 3; k++) {
    const yy = 0.0 + k * 0.08;
    ctx.moveTo(-0.06, yy);
    ctx.quadraticCurveTo(0, yy + 0.04, 0.06, yy);
  }
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-0.045, -0.18, 0.03, 0, Math.PI * 2);
  ctx.moveTo(0.075, -0.18);
  ctx.arc(0.045, -0.18, 0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export default function BatsTransition() {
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

    const scale = clamp(Math.min(W, H) / 700, 0.6, 1.4);

    // A revoada avança em velocidade constante (u = tempo / duração). O corte
    // no papel vem logo atrás da frente da revoada, inclinado e lascado,
    // como um talho de goiva.
    const front = (u) => lerp(-0.05 * W, 1.5 * W, u);
    const slant = (y) => (0.5 - y / H) * 0.22 * W;
    const SEG = 16;
    const chips = Array.from({ length: Math.ceil(H / SEG) + 2 }, () => rand(-14, 14));
    const edgeAt = (u, y) => front(u) - 0.12 * W + slant(y);

    const count = Math.round(clamp((W * H) / 16000, 40, 90));
    const bats = Array.from({ length: count }, () => {
      const S = (16 + 44 * Math.random() ** 1.6) * scale; // muitos pequenos, alguns grandes
      return {
        S,
        dx: rand(-0.55, 0.15) * W,
        y: rand(0.04, 0.96) * H,
        lift: rand(0.02, 0.14) * H, // sobe um pouco enquanto voa
        extra: rand(0, 0.2) * W,
        speed: rand(16, 24), // batidas de asa
        phase: rand(0, Math.PI * 2),
        tilt: rand(-0.25, 0.15),
      };
    }).sort((a, b) => a.S - b.S); // os pequenos ficam atrás

    let raf = 0;
    let start = null;
    const failsafe = setTimeout(() => setDone(true), DURATION + 2500);

    const step = (now) => {
      if (start === null) start = now; // conta a partir do primeiro quadro desenhado
      const ms = Math.max(0, now - start);
      const u = ms / DURATION; // passa de 1 enquanto os últimos morcegos saem
      const t = Math.min(1, u);
      const s = ms / 1000;

      ctx.clearRect(0, 0, W, H);

      // papel à direita do corte; à esquerda, a página
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(W + 2, -2);
      for (let i = 0; i < chips.length; i++) {
        const y = i * SEG - SEG;
        ctx.lineTo(edgeAt(u, y) + chips[i], y);
      }
      ctx.lineTo(W + 2, H + 2);
      ctx.closePath();
      ctx.clip();
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      // o fio de tinta que marca o corte
      ctx.strokeStyle = INK;
      ctx.lineWidth = 5;
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      for (let i = 0; i < chips.length; i++) {
        const y = i * SEG - SEG;
        const x = edgeAt(u, y) + chips[i];
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();

      // a revoada acompanha o corte
      let visible = false;
      for (const b of bats) {
        const y = b.y - b.lift * u + Math.sin(s * 6 + b.phase) * b.S * 0.25;
        const x = front(u) + slant(y) + b.dx + b.extra * u;
        if (x < -b.S * 1.2 || x > W + b.S * 1.2) continue;
        visible = true;
        drawBat(ctx, x, y, b.S, Math.sin(s * b.speed + b.phase), b.tilt);
      }

      if ((t < 1 || visible) && u < 1.8) raf = requestAnimationFrame(frame);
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
