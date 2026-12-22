import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { asset, getProject, site } from '../content.js';
import { useLang } from '../i18n.jsx';
import { DownloadIcon, PauseIcon, PlayIcon } from './Icons.jsx';

// Topo da página inicial, como a tela de um trailer.
// No computador, a imagem do jogo em destaque ocupa a faixa inteira, com nome,
// frase e botões por cima; no celular, ela vira um quadro entre o texto e as
// miniaturas. O trailer passa sozinho: mostra as imagens de cada jogo ("shots"
// em "reel", no content/site.json; sem elas, só a capa) e segue para o próximo.
// A barra na miniatura mostra quanto falta. A passagem pausa pelo botão, com o
// foco do teclado nas miniaturas, fora da tela e com a aba escondida. O mouse
// por cima não pausa: parecia que o trailer tinha travado. Quem prefere menos movimento vê só as capas, paradas.
// Clicar na imagem, no nome do jogo ou em "Ver projeto" abre a página dele.

const SHOT_MS = 4200; // tempo de cada imagem
const MIN_MS = 6500; // tempo mínimo de cada jogo
const MAX_STEP_MS = 1000; // quanto o relógio pode andar entre dois quadros

const isVideo = (src) => /\.(mp4|webm)$/i.test(src);

export function reelProjects() {
  return (site.reel || [])
    .map((r) => {
      const p = getProject(r.project);
      const shots = (r.shots?.length ? r.shots : [p?.cover]).filter(Boolean);
      return { ...r, p, shots, total: Math.max(MIN_MS, shots.length * SHOT_MS) };
    })
    .filter((x) => x.p?.cover);
}

const prefersStill = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export default function Trailer() {
  const { lang, t, tr } = useLang();
  const [items] = useState(reelProjects);
  const [sel, setSel] = useState(0);
  const [shot, setShot] = useState(0);
  const [still, setStill] = useState(prefersStill);
  const [userPaused, setUserPaused] = useState(false);

  const root = useRef(null);
  const tabs = useRef([]);
  const bars = useRef([]);
  const clock = useRef({ sel: 0, shot: 0, elapsed: 0 });
  const holds = useRef({ focus: false, hidden: false, away: false });
  const userPausedRef = useRef(false);
  userPausedRef.current = userPaused;

  const cur = items[sel] || items[0];
  const shots = still ? [cur?.shots.find((s) => !isVideo(s)) || cur?.p.cover] : cur?.shots || [];
  const frameSrc = shots[Math.min(shot, shots.length - 1)];
  const cv = site.cv?.[lang] || site.cv?.pt || site.cv?.en;
  const href = cur ? `/projects/${cur.p.id}` : '/projects';
  const auto = !still && items.length > 1;

  // as duas últimas imagens ficam montadas, para a nova surgir por cima da anterior
  const [frames, setFrames] = useState(() => (frameSrc ? [{ key: `${sel}-0`, src: frameSrc }] : []));
  useEffect(() => {
    if (!frameSrc) return;
    const key = `${sel}-${shot}-${frameSrc}`;
    setFrames((f) => (f[f.length - 1]?.key === key ? f : [...f.slice(-1), { key, src: frameSrc }]));
  }, [sel, shot, frameSrc]);

  // pede a próxima imagem antes da hora, para a troca não piscar
  useEffect(() => {
    if (!auto || !cur) return;
    const next = shot + 1 < cur.shots.length ? cur.shots[shot + 1] : items[(sel + 1) % items.length].shots[0];
    if (next && !isVideo(next)) new Image().src = asset(next);
  }, [auto, cur, items, sel, shot]);

  // acompanha a preferência de movimento
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const on = () => setStill(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);

  // pausa fora da tela e com a aba escondida
  useEffect(() => {
    const el = root.current;
    const vis = () => { holds.current.hidden = document.hidden; };
    document.addEventListener('visibilitychange', vis);
    let io;
    if (el && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => { holds.current.away = !e.isIntersecting; }, { threshold: 0.3 });
      io.observe(el);
    }
    return () => {
      document.removeEventListener('visibilitychange', vis);
      io?.disconnect();
    };
  }, []);

  // o relógio do trailer
  useEffect(() => {
    if (!auto) return undefined;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(now - last, MAX_STEP_MS);
      last = now;
      const c = clock.current;
      const h = holds.current;
      if (!(h.focus || h.hidden || h.away || userPausedRef.current)) c.elapsed += dt;
      const it = items[c.sel];
      const per = it.total / it.shots.length;
      if (c.elapsed >= it.total) {
        c.sel = (c.sel + 1) % items.length;
        c.shot = 0;
        c.elapsed = 0;
        setSel(c.sel);
        setShot(0);
      } else {
        const s = Math.min(it.shots.length - 1, Math.floor(c.elapsed / per));
        if (s !== c.shot) {
          c.shot = s;
          setShot(s);
        }
      }
      bars.current.forEach((b, i) => {
        if (b) b.style.transform = `scaleX(${i === c.sel ? Math.min(1, c.elapsed / items[c.sel].total) : 0})`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [auto, items]);

  const pick = (i) => {
    const n = (i + items.length) % items.length;
    clock.current = { sel: n, shot: 0, elapsed: 0 };
    setSel(n);
    setShot(0);
    return n;
  };
  const onKey = (e) => {
    const moves = { ArrowRight: sel + 1, ArrowLeft: sel - 1, Home: 0, End: items.length - 1 };
    if (e.key in moves) {
      e.preventDefault();
      tabs.current[pick(moves[e.key])]?.focus();
    }
  };
  // só o foco do teclado pausa; o clique do mouse também foca a miniatura, mas não pausa
  const onFocus = (e) => { holds.current.focus = e.target.matches(':focus-visible'); };
  const onBlur = () => { holds.current.focus = false; };

  const perShot = cur ? cur.total / cur.shots.length : SHOT_MS;

  return (
    <section
      className="trailer"
      aria-labelledby="trailer-name"
      ref={root}
    >
      <div className="wrap trailer-inner">
        <div className="trailer-copy">
          {site.status?.show && (
            <p className="status">
              <span className="status-dot" aria-hidden="true" />
              {tr(site.status)}
            </p>
          )}
          <h1 className="trailer-name" id="trailer-name">{site.name}</h1>
          <p className="trailer-lede">{tr(site.headline)}</p>
          {site.proofs?.length > 0 && (
            <ul className="trailer-proofs">
              {site.proofs.map((x) => (
                <li key={x.project}><Link to={`/projects/${x.project}`}>{tr(x.text)}</Link></li>
              ))}
            </ul>
          )}
          <div className="actions">
            <Link to="/projects" className="btn btn-primary">{t('hero.viewProjects')}</Link>
            {cv ? (
              <a className="btn btn-ghost" href={asset(cv)} download>
                <DownloadIcon /> {t('hero.cv')}
              </a>
            ) : (
              <Link to="/contact" className="btn btn-ghost">{t('hero.contact')}</Link>
            )}
          </div>
        </div>

        {/* a imagem: fundo da faixa no computador, quadro no celular */}
        <div className="trailer-stage" style={{ '--shot': `${perShot + 1200}ms` }}>
          {frames.map((f, i) => {
            const top = i === frames.length - 1;
            const cls = `trailer-frame${top ? ' is-top' : ''}`;
            return isVideo(f.src) ? (
              <video key={f.key} className={cls} src={asset(f.src)} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
            ) : (
              <img
                key={f.key}
                className={cls}
                src={asset(f.src)}
                alt=""
                style={f.src === cur?.p.cover && cur?.p.coverFocus ? { objectPosition: cur.p.coverFocus } : undefined}
                fetchpriority={f.key.startsWith('0-0') ? 'high' : undefined}
                decoding="async"
              />
            );
          })}
          {/* a imagem inteira leva ao projeto; pelo teclado, o caminho é o nome do jogo */}
          <Link to={href} className="trailer-stage-link" tabIndex={-1} aria-hidden="true" />
        </div>

        {cur && (
          <div className="trailer-reel">
            <div className="trailer-bar">
              <div className="trailer-caption" id="trailer-panel" role="tabpanel" aria-labelledby={`trailer-tab-${sel}`} key={sel}>
                <h2 className="trailer-title">
                  <Link to={href}>{cur.p.title}</Link>
                </h2>
                {cur.caption && <p>{tr(cur.caption)}</p>}
              </div>
              <div className="trailer-controls">
                <Link to={href} className="trailer-open" aria-hidden="true" tabIndex={-1}>
                  {t('project.view')}
                </Link>
                {auto && (
                  <button
                    type="button"
                    className="trailer-toggle"
                    onClick={() => setUserPaused((v) => !v)}
                    aria-label={userPaused ? t('hero.play') : t('hero.pause')}
                    title={userPaused ? t('hero.play') : t('hero.pause')}
                  >
                    {userPaused ? <PlayIcon /> : <PauseIcon />}
                  </button>
                )}
              </div>
            </div>
            {items.length > 1 && (
              <div className="trailer-thumbs" role="tablist" aria-label={t('hero.reel')} onKeyDown={onKey} onFocus={onFocus} onBlur={onBlur}>
                {items.map((it, i) => (
                  <button
                    key={it.p.id}
                    ref={(el) => { tabs.current[i] = el; }}
                    type="button"
                    role="tab"
                    id={`trailer-tab-${i}`}
                    aria-selected={i === sel}
                    aria-controls="trailer-panel"
                    tabIndex={i === sel ? 0 : -1}
                    className="trailer-thumb"
                    onClick={() => pick(i)}
                  >
                    <span className="trailer-thumb-pic">
                      <img src={asset(it.p.thumbnail || it.p.cover)} alt="" loading="lazy" decoding="async" />
                      {auto && (
                        <span className="trailer-thumb-bar" aria-hidden="true">
                          <span ref={(el) => { bars.current[i] = el; }} />
                        </span>
                      )}
                    </span>
                    <span className="trailer-thumb-name">{it.p.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
