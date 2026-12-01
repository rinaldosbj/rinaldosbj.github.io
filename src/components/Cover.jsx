import { useMemo, useState } from 'react';
import { asset, SHOW_DRAFTS } from '../content.js';
import { useLang } from '../i18n.jsx';

// Gerador pseudoaleatório com semente: o mesmo projeto sempre gera o mesmo desenho.
function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COLS = 16;
const ROWS = 10;

// Enquanto não há imagem, cada projeto ganha uma "fase" de plataforma gerada
// a partir do seu id: chão em degraus, buracos, plataformas e moedas.
function useLevel(id) {
  return useMemo(() => {
    const rnd = seeded(id || 'level');
    const tiles = [];
    const coins = [];
    let h = 2 + Math.floor(rnd() * 2);
    const pitAt = 4 + Math.floor(rnd() * (COLS - 8));
    const pitLen = rnd() < 0.6 ? 1 + Math.floor(rnd() * 2) : 0;
    for (let x = 0; x < COLS; x++) {
      const r = rnd();
      if (r < 0.25) h = Math.max(2, h - 1);
      else if (r > 0.7) h = Math.min(5, h + 1);
      const pit = x >= pitAt && x < pitAt + pitLen;
      if (!pit) for (let y = 0; y < h; y++) tiles.push({ x, y: ROWS - 1 - y, top: y === h - 1 });
    }
    const platforms = 2 + Math.floor(rnd() * 2);
    for (let i = 0; i < platforms; i++) {
      const len = 2 + Math.floor(rnd() * 3);
      const px = Math.floor(rnd() * (COLS - len));
      const py = 2 + Math.floor(rnd() * 3);
      for (let x = px; x < px + len; x++) tiles.push({ x, y: py, top: true, floating: true });
      if (rnd() > 0.35) coins.push({ x: px + Math.floor(len / 2), y: py - 1 });
    }
    // moedas nunca dentro de um bloco
    const taken = new Set(tiles.map((t) => `${t.x},${t.y}`));
    return { tiles, coins: coins.filter((c) => !taken.has(`${c.x},${c.y}`)) };
  }, [id]);
}

function Level({ id }) {
  const { tiles, coins } = useLevel(id);
  return (
    <svg className="level" viewBox={`0 0 ${COLS * 10} ${ROWS * 10}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <pattern id={`grid-${id}`} width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" stroke="var(--grid)" strokeWidth="0.4" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#grid-${id})`} />
      {tiles.map((t, i) => (
        <rect
          key={i}
          x={t.x * 10 + 0.4}
          y={t.y * 10 + 0.4}
          width="9.2"
          height="9.2"
          rx="0.8"
          fill={t.top ? 'var(--tile-top)' : 'var(--tile)'}
        />
      ))}
      {coins.map((c, i) => (
        <circle key={`c${i}`} cx={c.x * 10 + 5} cy={c.y * 10 + 5} r="2.4" fill="var(--coin)" />
      ))}
    </svg>
  );
}

/**
 * Capa de projeto. Mostra a imagem de `project.cover`; se ela não existir
 * ainda, mostra a fase gerada com o nome do projeto.
 * variant: "full" (padrão) ou "thumb" (miniatura sem texto)
 */
export default function Cover({ project, variant = 'full', className = '', eager = false }) {
  const { t } = useLang();
  // Miniaturas usam "thumbnail" quando existe (uma imagem que fica nítida pequena).
  const src = asset(variant === 'thumb' && project.thumbnail ? project.thumbnail : project.cover);
  const [state, setState] = useState(src ? 'loading' : 'missing');

  return (
    <div className={`cover cover--${variant} ${className}`} data-state={state}>
      {state !== 'loaded' && (
        <div className="cover-placeholder">
          <Level id={project.id} />
          {variant === 'full' && (
            <>
              <span className="cover-title">{project.title}</span>
              {SHOW_DRAFTS && project.cover && state === 'missing' && (
                <span className="cover-note">{t('project.missingImage', { path: project.cover })}</span>
              )}
            </>
          )}
        </div>
      )}
      {src && state !== 'missing' && (
        <img
          src={src}
          alt=""
          style={project.coverFocus ? { objectPosition: project.coverFocus } : undefined}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('loaded')}
          onError={() => setState('missing')}
        />
      )}
    </div>
  );
}
