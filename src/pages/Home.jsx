import { Link } from 'react-router-dom';
import { about, asset, posts, projects, site, testimonials } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import ProjectCard from '../components/ProjectCard.jsx';
import PostList from '../components/PostList.jsx';
import CopyEmail from '../components/CopyEmail.jsx';
import Testimonials from '../components/Testimonials.jsx';
import AboutTeaser from '../components/AboutTeaser.jsx';
import AwardStrip from '../components/AwardStrip.jsx';
import Trailer, { reelProjects } from '../components/Trailer.jsx';

function SectionHead({ title, to, linkText }) {
  return (
    <div className="section-head">
      <h2 className="section-title">{title}</h2>
      {to && <Link to={to} className="text-link">{linkText}</Link>}
    </div>
  );
}

export default function Home() {
  const { t, tr } = useLang();
  usePageMeta(null);

  // o trailer já mostra os jogos principais; aqui entram os que ficaram de fora dele
  const inReel = new Set(reelProjects().map((x) => x.p.id));
  const others = projects.filter((p) => !inReel.has(p.id)).slice(0, 3);
  const latestPosts = posts.slice(0, 3);
  const quotes = testimonials.filter((x) => x.highlight).slice(0, 2);

  return (
    <>
      <Trailer />

      {others.length > 0 && (
        <section className="section" aria-labelledby="more-projects">
          <div className="wrap">
            <SectionHead title={<span id="more-projects">{t('home.more')}</span>} to="/projects" linkText={t('home.allProjects')} />
            <div className="gallery">
              {others.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <AwardStrip />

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
