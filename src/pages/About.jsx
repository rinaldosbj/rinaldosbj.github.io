import { about, asset, site, testimonials } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import { DownloadIcon } from '../components/Icons.jsx';
import Gallery from '../components/Gallery.jsx';
import Testimonials from '../components/Testimonials.jsx';

export default function About() {
  const { lang, t, tr, fmtMonth, fmtDate } = useLang();
  usePageMeta(t('about.title'));

  const cvOwn = site.cv?.[lang];
  const cvOther = site.cv?.[lang === 'pt' ? 'en' : 'pt'];
  const cv = cvOwn || cvOther;
  const range = (e) => `${fmtMonth(e.start)} – ${e.end ? fmtMonth(e.end) : t('about.present')}`;
  const gallery = (about.gallery || []).filter((g) => g.src);

  return (
    <div className="wrap page-top about">
      <header className="page-head">
        <h1 className="page-title">{t('about.title')}</h1>
      </header>

      <div className={`about-layout${about.photo ? ' has-photo' : ''}`}>
        {about.photo && (
          <figure className="about-portrait">
            <img src={asset(about.photo)} alt={site.name} decoding="async" />
          </figure>
        )}

        <div className="prose about-bio">
          {(tr(about.bio) || []).map((p, i) => <p key={i}>{p}</p>)}
          {cv && (
            <p>
              <a className="btn btn-ghost" href={asset(cv)} download>
                <DownloadIcon /> {cvOwn ? t('about.cv') : t('about.cvOther')}
              </a>
            </p>
          )}
        </div>

        <aside className="about-aside">
          <section>
            <h2 className="block-title">{t('about.skills')}</h2>
            <div className="skill-groups">
              {about.skills.map((g) => (
                <div key={tr(g.group)}>
                  <h3 className="skill-group-title">{tr(g.group)}</h3>
                  <ul className="chips">
                    {g.items.map((s) => <li key={tr(s)}>{tr(s)}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </section>
          <section>
            <h2 className="block-title">{t('about.languages')}</h2>
            <dl className="pairs">
              {about.languages.map((l) => (
                <div key={tr(l.name)}>
                  <dt>{tr(l.name)}</dt>
                  <dd>{tr(l.level)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </aside>
      </div>

      {/* Formação logo depois da apresentação */}
      <section className="about-section">
        <h2 className="block-title">{t('about.education')}</h2>
        <ol className="timeline">
          {about.education.map((e) => (
            <li key={tr(e.course)} className="timeline-item">
              <span className="timeline-when tnum">{tr(e.period)}</span>
              <div>
                <h3 className="timeline-title">{tr(e.course)}</h3>
                <p className="timeline-org">{e.org}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {about.certifications?.length > 0 && (
        <section className="about-section">
          <h2 className="block-title">{t('about.certs')}</h2>
          <dl className="pairs pairs--wide">
            {about.certifications.map((c) => (
              <div key={c.name}>
                <dt>{tr(c.name)}</dt>
                <dd>{c.org}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="about-section">
          <h2 className="block-title">{tr(about.galleryTitle) || t('project.gallery')}</h2>
          <Gallery items={gallery} />
        </section>
      )}

      <section className="about-section">
        <h2 className="block-title">{t('about.experience')}</h2>
        <ol className="timeline">
          {about.experience.map((e) => (
            <li key={`${e.org}-${e.start}`} className="timeline-item">
              <span className="timeline-when tnum">{range(e)}</span>
              <div>
                <h3 className="timeline-title">{tr(e.role)}</h3>
                <p className="timeline-org">{e.org}</p>
                <p className="timeline-desc">{tr(e.description)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {testimonials.length > 0 && (
        <section className="about-section">
          <h2 className="block-title">{t('testimonials.title')}</h2>
          <Testimonials items={testimonials} />
        </section>
      )}

      {about.talks?.length > 0 && (
        <section className="about-section">
          <h2 className="block-title">{t('about.talks')}</h2>
          <ol className="timeline">
            {about.talks.map((tk) => (
              <li key={`${tk.date}-${tr(tk.title)}`} className="timeline-item">
                <span className="timeline-when tnum">{tk.date?.length === 7 ? fmtMonth(tk.date) : fmtDate(tk.date)}</span>
                <div>
                  {tk.format && <p className="talk-format">{tr(tk.format)}</p>}
                  <h3 className="timeline-title">
                    {tk.link ? <a href={tk.link} target="_blank" rel="noopener noreferrer">{tr(tk.title)}</a> : tr(tk.title)}
                  </h3>
                  <p className="timeline-org">{[tk.event, tr(tk.place)].filter(Boolean).join(', ')}</p>
                  {tk.description && <p className="timeline-desc">{tr(tk.description)}</p>}
                  {tk.images?.length > 0 && (
                    <div className="talk-photos"><Gallery items={tk.images} targetHeight={260} /></div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

    </div>
  );
}
