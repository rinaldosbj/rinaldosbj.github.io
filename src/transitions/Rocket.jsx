import { useEffect, useRef, useState } from 'react';

// Transição "rocket" (An Otter Time): a tela começa no azul-noite do jogo,
// com estrelas em pixel, e o foguete decola de baixo para cima soltando
// fumaça. A página aparece no caminho que ele abre. Tudo é desenhado em
// pixel art no próprio código, com as cores do foguete do jogo.

export const ROCKET_ASSETS = [];

const DURATION = 1600;
const IGNITION = 0.13; // parte inicial em que o foguete treme no chão

const C = {
  O: '#3f3f74', // contorno
  W: '#ffffff',
  G: '#9badb7', // sombra do casco
  R: '#d95763',
  r: '#ac3232',
  B: '#5b6ee1', // janela
  b: '#cbdbfc', // brilho da janela
  N: '#696a6a', // bocal
  Y: '#fbf236',
  F: '#df7126',
  w: '#fffbe0',
};

const ROCKET = [
  '.......O.......',
  '......ORO......',
  '.....ORRrO.....',
  '....ORRRRrO....',
  '....OWWWWGO....',
  '....OWbBBGO....',
  '....OWBBBGO....',
  '....OWWWWGO....',
  '....ORRRRrO....',
  '...OOWWWWGOO...',
  '..OROWWWWGORO..',
  '.ORROWWWWGORRO.',
  '.ORrOWWWWGOrRO.',
  '.OrrOONNNOOrrO.',
  '.OOO..ONO..OOO.',
];

const FLAMES = [
  ['......YwY......', '.....YFwFY.....', '......YFY......', '.......F.......', '...............'],
  ['.....YYwYY.....', '......FwF......', '......YFY......', '......F.F......', '.......Y.......'],
  ['......YwY......', '......FwF......', '.....YFYFY.....', '......YFY......', '.......F.......'],
];

const BG_TOP = '#222034';
const BG_BOTTOM = '#3f3f74';
const SMOKE = ['#ffffff', '#cbdbfc', '#9badb7'];

function sprite(rows) {
  const c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const x = c.getContext('2d');
  rows.forEach((row, j) => {
    [...row].forEach((ch, i) => {
      if (ch === '.') return;
      x.fillStyle = C[ch];
      x.fillRect(i, j, 1, 1);
    });
  });
  return c;
}

const rand = (a, b) => a + Math.random() * (b - a);
const easeIn = (t) => t ** 2.3;

export default function RocketTransition() {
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
    ctx.imageSmoothingEnabled = false;

    const body = sprite(ROCKET);
    const flames = FLAMES.map(sprite);

    // tamanho do "pixel" da arte: o foguete ocupa uns 30% da altura da tela
    const P = Math.max(6, Math.round(Math.min(H * 0.34, 340, W * 0.5) / ROCKET.length));
    const rw = body.width * P;
    const rh = body.height * P;
    const fh = flames[0].height * P;
    const cx = Math.round(W / 2 - rw / 2);
    const groundY = Math.round(H * 0.88); // onde o bocal começa, no chão
    const startTop = groundY - rh;
    const endTop = -rh - fh - P * 8;

    // céu em blocos: cada coluna termina num degrau diferente, como pixel art
    const cols = Math.ceil(W / P) + 1;
    const jag = [];
    let v = 0;
    for (let i = 0; i < cols; i++) {
      v = Math.max(-3, Math.min(3, v + Math.round(rand(-1.4, 1.4))));
      jag.push(v);
    }
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, BG_TOP);
    sky.addColorStop(1, BG_BOTTOM);

    const stars = Array.from({ length: Math.round((W * H) / 9000) }, () => ({
      x: Math.floor(rand(0, W) / P) * P,
      y: Math.floor(rand(0, H) / P) * P,
      s: Math.random() < 0.25 ? P : Math.max(2, Math.round(P / 2)),
      phase: rand(0, Math.PI * 2),
      speed: rand(4, 9),
    }));

    const puffs = [];
    let lastSpawn = 0;

    const drawSky = (edge, s) => {
      if (edge <= 0) return;
      ctx.fillStyle = sky;
      for (let i = 0; i < cols; i++) {
        const bottom = Math.min(H, Math.round(edge + jag[i] * P));
        if (bottom > 0) ctx.fillRect(i * P, 0, P, bottom);
        // borda pontilhada logo abaixo de cada coluna
        if ((i + Math.floor(s * 12)) % 2 === 0 && bottom + P > 0) ctx.fillRect(i * P, bottom, P, P);
      }
      for (const st of stars) {
        if (st.y + st.s > edge - 3 * P) continue;
        const a = 0.35 + 0.65 * Math.max(0, Math.sin(st.phase + s * st.speed));
        ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(2)})`;
        ctx.fillRect(st.x, st.y, st.s, st.s);
      }
    };

    let raf = 0;
    let start = null;
    // Se algo der errado, a tela nunca fica coberta: some depois do tempo máximo.
    const failsafe = setTimeout(() => setDone(true), DURATION + 2500);
    const step = (now) => {
      if (start === null) start = now; // conta a partir do primeiro quadro desenhado
      const ms = Math.max(0, now - start);
      const t = Math.min(1, ms / DURATION);
      const s = ms / 1000;
      const lift = t < IGNITION ? 0 : easeIn((t - IGNITION) / (1 - IGNITION));
      const top = Math.round(startTop + (endTop - startTop) * lift);
      const shake = t < IGNITION + 0.08 ? Math.round(rand(-1, 1)) * Math.round(P / 3) : 0;
      const x = cx + shake;
      const nozzle = top + rh;

      ctx.clearRect(0, 0, W, H);
      // o céu cobre tudo acima da chama; abaixo dela a página já aparece
      drawSky(lift === 0 ? H + 4 * P : nozzle + fh, s);

      // fumaça: sai do bocal; no chão ela se espalha para os lados
      if (t < 0.62 && ms - lastSpawn > 16) {
        lastSpawn = ms;
        const onGround = lift < 0.05;
        for (let k = 0; k < (onGround ? 4 : 2); k++) {
          const dir = Math.random() < 0.5 ? -1 : 1;
          puffs.push({
            x: x + rw / 2 + rand(-P, P),
            y: nozzle + fh * 0.6,
            vx: onGround ? dir * rand(120, 420) : rand(-40, 40),
            vy: onGround ? rand(-90, 0) : rand(20, 80),
            size: rand(2, 3.5),
            grow: rand(2, 4),
            life: rand(520, 820),
            born: ms,
            color: SMOKE[Math.floor(rand(0, SMOKE.length))],
          });
        }
      }
      for (let i = puffs.length - 1; i >= 0; i--) {
        const p = puffs[i];
        const age = (ms - p.born) / p.life;
        if (age >= 1) {
          puffs.splice(i, 1);
          continue;
        }
        const dt = (ms - p.born) / 1000;
        const px = p.x + p.vx * dt * (1 - age * 0.5);
        const py = p.y + p.vy * dt;
        // cresce rápido e depois encolhe até sumir: blocos sólidos, sem transparência
        const k = age < 0.3 ? age / 0.3 : 1 - (age - 0.3) / 0.7;
        const size = Math.round((p.size + p.grow) * k) * P;
        if (size <= 0) continue;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round((px - size / 2) / P) * P, Math.round((py - size / 2) / P) * P, size, size);
      }
      // chama piscando e o foguete
      const flame = flames[Math.abs(Math.floor(s * 18)) % flames.length];
      const stretch = 1 + lift * 1.6;
      ctx.drawImage(flame, x, nozzle - P, rw, Math.round(fh * stretch));
      ctx.drawImage(body, x, top, rw, rh);

      if (t < 1 || puffs.length) raf = requestAnimationFrame(frame);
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
