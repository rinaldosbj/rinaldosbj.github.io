import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { jamProjects, mainProjects } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import ProjectCard from '../components/ProjectCard.jsx';
import { ProjectThumb } from '../components/AppIcon.jsx';

function JamList({ items }) {
  const { t, tr } = useLang();
  return (
    <ul className="jam-list">
      {items.map((p) => (
        <li key={p.id}>
          <Link to={`/projects/${p.id}`} className="jam-row">
            <ProjectThumb project={p} size={56} />
            <div className="jam-main">
              <h3 className="jam-title">
                {p.title}
                {p.draft && <span className="badge">{t('blog.draft')}</span>}
              </h3>
              <p className="jam-sub">{[p.jam?.name, p.period].filter(Boolean).join(', ')}</p>
            </div>
            <dl className="jam-meta">
              {tr(p.jam?.theme) && (
                <div><dt>{t('project.theme')}</dt><dd>{tr(p.jam.theme)}</dd></div>
              )}
              {tr(p.jam?.duration) && (
                <div><dt>{t('project.duration')}</dt><dd>{tr(p.jam.duration)}</dd></div>
              )}
            </dl>
            {tr(p.jam?.result) ? <span className="jam-result">{tr(p.jam.result)}</span> : <span />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Projects() {
  const { t, tr } = useLang();
  usePageMeta(t('projects.title'));
  const [tag, setTag] = useState(null);

  const tags = useMemo(() => {
    // Só os temas que aparecem em mais de um projeto, para o filtro não virar uma lista enorme.
    const count = new Map();
    mainProjects.forEach((p) => new Set((p.tags || []).map((x) => tr(x))).forEach((x) => count.set(x, (count.get(x) || 0) + 1)));
    return [...count].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([x]) => x);
  }, [tr]);

  // O filtro só aparece quando há projetos suficientes para fazer sentido.
  const showFilter = mainProjects.length >= 6 && tags.length > 1;
  const list = tag ? mainProjects.filter((p) => (p.tags || []).some((x) => tr(x) === tag)) : mainProjects;

  return (
    <div className="wrap page-top">
      <header className="page-head">
        <h1 className="page-title">{t('projects.title')}</h1>
        <p className="page-intro">{t('projects.intro')}</p>
      </header>

      {showFilter && (
        <div className="filter" role="group" aria-label={t('projects.filter')}>
          <button type="button" aria-pressed={!tag} onClick={() => setTag(null)}>{t('projects.all')}</button>
          {tags.map((x) => (
            <button key={x} type="button" aria-pressed={tag === x} onClick={() => setTag(x)}>{x}</button>
          ))}
        </div>
      )}

      <div className="gallery">
        {list.map((p, i) => (
          <ProjectCard key={p.id} project={p} wide={!tag && i === 0} />
        ))}
      </div>

      {jamProjects.length > 0 && (
        <section className="jams" id="game-jams" aria-labelledby="jams-title">
          <div className="section-head">
            <h2 id="jams-title" className="section-title">{t('projects.jams')}</h2>
          </div>
          <p className="jams-intro">{t('projects.jamsIntro')}</p>
          <JamList items={jamProjects} />
        </section>
      )}
    </div>
  );
}
