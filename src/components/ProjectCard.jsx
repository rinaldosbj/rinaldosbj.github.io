import { Link } from 'react-router-dom';
import { awardsFor } from '../content.js';
import { useLang } from '../i18n.jsx';
import Cover from './Cover.jsx';
import AppIcon from './AppIcon.jsx';

export function AwardCount({ n }) {
  const { t } = useLang();
  if (!n) return null;
  return (
    <span className="award-count">
      <span className="kind-glyph kind-glyph--winner" aria-hidden="true" />
      {n === 1 ? t('project.awardCount.one') : t('project.awardCount.many', { n })}
    </span>
  );
}

export default function ProjectCard({ project, wide = false }) {
  const { tr, t } = useLang();
  const n = awardsFor(project.id).length;
  return (
    <article className={`card${wide ? ' card--wide' : ''}`}>
      <Link to={`/projects/${project.id}`} className="card-link">
        <Cover project={project} className="card-cover" />
        <div className="card-body">
          <p className="meta-row">
            <span>{tr(project.role)}</span>
            {project.period && <span className="tnum">{project.period}</span>}
          </p>
          <div className="card-head">
            <AppIcon project={project} size={wide ? 56 : 44} />
            <div className="card-head-text">
              <h3 className="card-title">{project.title}</h3>
              <p className="card-tagline">{tr(project.tagline)}</p>
            </div>
          </div>
          {wide && <p className="card-summary">{tr(project.summary)}</p>}
          <div className="card-foot">
            {project.tags?.length > 0 && (
              <ul className="chips" aria-label={t('project.stack')}>
                {project.tags.map((tag) => <li key={tr(tag)}>{tr(tag)}</li>)}
              </ul>
            )}
            <AwardCount n={n} />
          </div>
          {project.draft && <span className="badge">{t('blog.draft')}</span>}
        </div>
      </Link>
    </article>
  );
}
