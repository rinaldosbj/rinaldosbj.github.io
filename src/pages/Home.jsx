import { Link } from 'react-router-dom';
import { about, asset, heroProject, mainProjects, posts, site, testimonials } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import Cover from '../components/Cover.jsx';
import AppIcon from '../components/AppIcon.jsx';
import TiltPanel from '../components/TiltPanel.jsx';
import ProjectCard from '../components/ProjectCard.jsx';
import PostList from '../components/PostList.jsx';
import CopyEmail from '../components/CopyEmail.jsx';
import Testimonials from '../components/Testimonials.jsx';
import AboutTeaser from '../components/AboutTeaser.jsx';

function SectionHead({ title, to, linkText }) {
  return (
    <div className="section-head">
      <h2 className="section-title">{title}</h2>
      {to && <Link to={to} className="text-link">{linkText}</Link>}
    </div>
  );
}

function Hero() {
  const { t, tr } = useLang();
  const hp = heroProject;
  const metric = hp?.metrics?.[0];
  const words = site.name.split(' ');

  return (
    <section className="hero" data-tilt-zone>
      <div className="wrap hero-grid">
        <div className="hero-copy">
          {site.status?.show && (
            <p className="status">
              <span className="status-dot" aria-hidden="true" />
              {tr(site.status)}
            </p>
          )}
          <h1 className="hero-name">
            {words.map((w, i) => (
              <span className="line" key={w}>
                <span style={{ '--i': i }}>{w}</span>
              </span>
            ))}
          </h1>
          <p className="hero-role">{tr(site.role)}</p>
          <p className="hero-lede">{tr(site.headline)}</p>
          <div className="actions">
            <Link to="/projects" className="btn btn-primary">{t('hero.viewProjects')}</Link>
            <Link to="/contact" className="btn btn-ghost">{t('hero.contact')}</Link>
          </div>
          <ul className="hero-facts">
            <li className="tnum">{tr(site.location)} <span className="muted">({site.timezone})</span></li>
            {site.links.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-link">{l.label}</a>
              </li>
            ))}
          </ul>
        </div>

        {hp && (
          <figure className="hero-panel">
            <TiltPanel>
              <Link to={`/projects/${hp.id}`} className="hero-cover-link" aria-label={`${t('project.view')}: ${hp.title}`}>
                <Cover project={hp} eager className="hero-cover" />
              </Link>
            </TiltPanel>
            <figcaption className="hero-caption">
              <div className="hero-caption-id">
              <AppIcon project={hp} size={52} />
              <div className="hero-caption-main">
                <span className="hero-caption-label">{t('hero.featured')}</span>
                <Link to={`/projects/${hp.id}`} className="hero-caption-title">{hp.title}</Link>
                <span className="hero-caption-sub">
                  {[hp.studio, hp.period].filter(Boolean).join(', ')}
                </span>
              </div>
              </div>
              {metric && (
                <div className="metric">
                  <strong className="tnum">{metric.value}</strong>
                  <span>{tr(metric.label)}</span>
                </div>
              )}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

export default function Home() {
  const { t, tr } = useLang();
  usePageMeta(null);

  const others = mainProjects.filter((p) => p.id !== heroProject?.id).slice(0, 6);
  const latestPosts = posts.slice(0, 3);
  const quotes = testimonials.filter((x) => x.highlight).slice(0, 2);

  return (
    <>
      <Hero />

      {others.length > 0 && (
        <section className="section" aria-labelledby="more-projects">
          <div className="wrap">
            <SectionHead title={<span id="more-projects">{t('home.more')}</span>} to="/projects" linkText={t('home.allProjects')} />
            <div className="gallery">
              {others.map((p, i) => (
                <ProjectCard key={p.id} project={p} wide={i === 0 && p.featured} />
              ))}
            </div>
          </div>
        </section>
      )}

      {quotes.length > 0 && (
        <section className="section" aria-labelledby="home-quotes">
          <div className="wrap">
            <SectionHead title={<span id="home-quotes">{t('testimonials.title')}</span>} to="/about" linkText={t('home.moreQuotes')} />
            <Testimonials items={quotes} showSource={false} />
          </div>
        </section>
      )}

      {latestPosts.length > 0 && (
        <section className="section" aria-labelledby="home-blog">
          <div className="wrap">
            <SectionHead title={<span id="home-blog">{t('home.blog')}</span>} to="/blog" linkText={t('home.allPosts')} />
            <PostList items={latestPosts} />
          </div>
        </section>
      )}

      <AboutTeaser />

      <section className="contact-band">
        <div className="wrap contact-band-inner">
          <h2 className="contact-band-title">{t('home.contactTitle')}</h2>
          <div className="contact-band-side">
            <div className="contact-band-person">
              {about.avatar && (
                <img className="avatar" src={asset(about.avatar)} alt={site.name} width="64" height="64" loading="lazy" />
              )}
              <p className="contact-band-intro">{tr(site.contact?.intro)}</p>
            </div>
            <CopyEmail large />
            <Link to="/contact" className="btn btn-primary">{t('home.contactCta')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
