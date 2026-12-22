import { useState } from 'react';
import { Link } from 'react-router-dom';
import { asset, awards, getProject } from '../content.js';
import { useLang } from '../i18n.jsx';

// Faixa de prêmios da página inicial: uma foto e uma lista curta. A foto
// acompanha a linha em que o mouse ou o foco do teclado está. Entram os
// prêmios com "highlight": true no content/awards.json, primeiros lugares na frente.

const isWin = (a) => a.kind === 'winner';
const featured = awards
  .filter((a) => a.highlight && a.images?.[0]?.src && getProject(a.project))
  .sort((a, b) => isWin(b) - isWin(a));

export default function AwardStrip() {
  const { t, tr } = useLang();
  const [active, setActive] = useState(0);
  if (!featured.length) return null;

  return (
    <section className="section" aria-labelledby="home-awards">
      <div className="wrap">
        <div className="section-head">
          <h2 className="section-title" id="home-awards">{t('home.awards')}</h2>
          <Link to="/awards" className="text-link">{t('home.allAwards')}</Link>
        </div>
        <div className="award-strip">
          <div className="award-strip-photo" aria-hidden="true">
            {featured.map((a, i) => (
              <img key={a.id} src={asset(a.images[0].src)} alt="" data-active={i === active} loading="lazy" decoding="async" />
            ))}
          </div>
          <ul className="award-strip-list">
            {featured.map((a, i) => (
              <li key={a.id} data-active={i === active}>
                <Link to={`/projects/${a.project}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}>
                  <span className="award-strip-title">{tr(a.title)}</span>
                  <span className="award-strip-org">{a.org}</span>
                  <span className="award-strip-project">{getProject(a.project).title}, {a.year}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
