import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { asset, getProject, site } from '../content.js';
import { useLang } from '../i18n.jsx';
import { DownloadIcon } from './Icons.jsx';

// Topo da página inicial, como a tela de um trailer: a capa de um jogo ocupa
// a faixa inteira, com nome, frase e botões por cima. Embaixo, uma fileira de
// miniaturas troca o jogo em destaque (clique, toque ou setas do teclado).
// Os jogos e as legendas vêm de "reel" em content/site.json.

export default function Trailer() {
  const { lang, t, tr } = useLang();
  const [sel, setSel] = useState(0);
  const tabs = useRef([]);

  const items = (site.reel || [])
    .map((r) => ({ ...r, p: getProject(r.project) }))
    .filter((x) => x.p?.cover);
  const cur = items[sel] || items[0];
  const cv = site.cv?.[lang] || site.cv?.pt || site.cv?.en;

  const go = (i) => {
    const n = (i + items.length) % items.length;
    setSel(n);
    tabs.current[n]?.focus();
  };
  const onKey = (e) => {
    const moves = { ArrowRight: sel + 1, ArrowLeft: sel - 1, Home: 0, End: items.length - 1 };
    if (e.key in moves) {
      e.preventDefault();
      go(moves[e.key]);
    }
  };

  return (
    <section className="trailer" aria-labelledby="trailer-name">
      <div className="trailer-stage" aria-hidden="true">
        {items.map((it, i) => (
          <img
            key={it.p.id}
            className={i === sel ? 'is-on' : undefined}
            src={asset(it.p.cover)}
            alt=""
            style={it.p.coverFocus ? { objectPosition: it.p.coverFocus } : undefined}
            loading={i === 0 ? 'eager' : 'lazy'}
            fetchpriority={i === 0 ? 'high' : undefined}
            decoding="async"
          />
        ))}
      </div>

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

        {cur && (
          <div className="trailer-reel">
            <div className="trailer-caption" id="trailer-panel" role="tabpanel" aria-labelledby={`trailer-tab-${sel}`}>
              <Link to={`/projects/${cur.p.id}`} className="trailer-title">{cur.p.title}</Link>
              {cur.caption && <p>{tr(cur.caption)}</p>}
            </div>
            {items.length > 1 && (
              <div className="trailer-thumbs" role="tablist" aria-label={t('hero.reel')} onKeyDown={onKey}>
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
                    onClick={() => setSel(i)}
                  >
                    <img src={asset(it.p.thumbnail || it.p.cover)} alt="" loading="lazy" decoding="async" />
                    <span className="sr-only">{it.p.title}</span>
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
