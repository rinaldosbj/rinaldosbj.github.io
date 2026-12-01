import { site } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import ContactForm from '../components/ContactForm.jsx';
import CopyEmail from '../components/CopyEmail.jsx';

export default function Contact() {
  const { t, tr } = useLang();
  usePageMeta(t('contact.title'));

  return (
    <div className="wrap page-top">
      <div className="contact-layout">
        <div className="contact-info">
          <h1 className="page-title">{t('contact.title')}</h1>
          <p className="page-intro">{tr(site.contact?.intro)}</p>
          <dl className="contact-list">
            <div>
              <dt>{t('contact.emailLabel')}</dt>
              <dd><CopyEmail /></dd>
            </div>
            <div>
              <dt>{t('contact.based')}</dt>
              <dd>{tr(site.location)} <span className="muted">({site.timezone})</span></dd>
            </div>
            <div>
              <dt>{t('contact.elsewhere')}</dt>
              <dd>
                <ul className="inline-links">
                  {site.links.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-link">{l.label}</a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
