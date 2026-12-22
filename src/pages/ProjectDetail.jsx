import { Link, useParams } from 'react-router-dom';
import { awardsFor, getProject, isJam, postsFor, projects } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import Cover from '../components/Cover.jsx';
import Gallery from '../components/Gallery.jsx';
import AppIcon, { ProjectThumb } from '../components/AppIcon.jsx';
import ProjectTransition from '../transitions/index.jsx';
import AwardList from '../components/AwardList.jsx';
import PostList from '../components/PostList.jsx';
import { BackIcon, ExternalIcon } from '../components/Icons.jsx';
import NotFound from './NotFound.jsx';

export default function ProjectDetail() {
  const { id } = useParams();
  const project = getProject(id);
  if (!project) return <NotFound />;
  return <ProjectView project={project} />;
}

function ProjectView({ project: p }) {
  const { t, tr } = useLang();
  usePageMeta(p.title, tr(p.summary));

  const projAwards = awardsFor(p.id);
  const projPosts = postsFor(p.id);
  const links = (p.links || []).filter((l) => l.url);
  const overview = tr(p.overview) || [];
  const contributions = (tr(p.contributions) || []).filter(Boolean);
  const pool = projects.filter((x) => isJam(x) === isJam(p)); // próximo projeto do mesmo tipo
  const idx = pool.findIndex((x) => x.id === p.id);
  const next = pool.length > 1 ? pool[(idx + 1) % pool.length] : null;

  const facts = [
    ['project.role', tr(p.role)],
    ['project.studio', p.studio],
    ['project.jam', p.jam?.name],
    ['project.theme', tr(p.jam?.theme)],
    ['project.duration', tr(p.jam?.duration)],
    ['project.result', tr(p.jam?.result)],
    ['project.period', p.period],
    ['project.status', p.status ? t(`status.${p.status}`) : ''],
    ['project.platforms', (p.platforms || []).join(', ')],
    ['project.stack', (p.stack || []).join(', ')],
  ].filter(([, v]) => v);

  return (
    <article className="wrap page-top project">
      <ProjectTransition name={p.transition} />
      <Link to="/projects" className="back-link"><BackIcon /> {t('project.back')}</Link>

      <header className="project-head">
        <div className="project-head-text">
          <AppIcon project={p} size={88} className="project-icon" />
          <div>
            <h1 className="page-title">{p.title}</h1>
            <p className="project-tagline">{tr(p.tagline)}</p>
          </div>
        </div>
        {p.metrics?.length > 0 && (
          <div className="project-metrics">
            {p.metrics.map((m) => (
              <div className="metric" key={m.value}>
                <strong className="tnum">{m.value}</strong>
                <span>{tr(m.label)}</span>
              </div>
            ))}
          </div>
        )}
      </header>

      <Cover project={p} eager className="project-cover" />

      <dl className="facts">
        {facts.map(([k, v]) => (
          <div key={k}>
            <dt>{t(k)}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <div className="project-layout">
        <div className="project-main">
          {overview.length > 0 && overview[0] && (
            <section>
              <h2 className="block-title">{t('project.overview')}</h2>
              <div className="prose">
                {overview.map((para, i) => <p key={i}>{para}</p>)}
              </div>
            </section>
          )}
          {(p.sections || []).map((sec, i) => {
            const body = (tr(sec.body) || []).filter(Boolean);
            if (!body.length) return null;
            return (
              <section key={i}>
                <h2 className="block-title">{tr(sec.title)}</h2>
                <div className="prose">
                  {body.map((para, j) => <p key={j}>{para}</p>)}
                </div>
              </section>
            );
          })}
          {contributions.length > 0 && (
            <section>
              <h2 className="block-title">{t('project.contributions')}</h2>
              <ul className="contrib">
                {contributions.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </section>
          )}
        </div>

        <aside className="project-aside">
          {links.length > 0 && (
            <section>
              <h2 className="block-title">{tr(p.linksTitle) || t('project.links')}</h2>
              <ul className="link-list">
                {links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-block">
                      {l.label ? tr(l.label) : t(`link.${l.type || 'other'}`)}
                      <ExternalIcon />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {p.tags?.length > 0 && (
            <ul className="chips">
              {p.tags.map((x) => <li key={tr(x)}>{tr(x)}</li>)}
            </ul>
          )}
        </aside>
      </div>

      {p.gallery?.some((g) => g.src) && (
        <section className="project-section">
          <h2 className="block-title">{t('project.gallery')}</h2>
          <Gallery items={p.gallery} />
        </section>
      )}

      {projAwards.length > 0 && (
        <section className="project-section">
          <h2 className="block-title">{tr(p.awardsTitle) || t('project.awards')}</h2>
          <AwardList items={projAwards} showDescription showProject={false} />
        </section>
      )}

      {projPosts.length > 0 && (
        <section className="project-section">
          <h2 className="block-title">{t('project.posts')}</h2>
          <PostList items={projPosts} />
        </section>
      )}

      {next && next.id !== p.id && (
        <Link to={`/projects/${next.id}`} className="next-project">
          <span className="next-label">{t('project.next')}</span>
          <span className="next-title">{next.title}</span>
          <ProjectThumb project={next} size={72} />
        </Link>
      )}
    </article>
  );
}
