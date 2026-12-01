import { Link } from 'react-router-dom';
import { site } from '../content.js';
import { useLang } from '../i18n.jsx';

/* global __BUILD_DATE__ */
const BUILD = typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : '';

export default function Footer() {
  const { t } = useLang();
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-id">
          <Link to="/" className="brand">
            <span className="brand-name">{site.name}</span>
          </Link>
          <p className="footer-small">© {year} {site.name}. {t('footer.rights')}</p>
        </div>
        <ul className="footer-links">
          {site.links.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
            </li>
          ))}
          <li><span className="selectable">{site.email}</span></li>
        </ul>
        {BUILD && <p className="footer-build">{t('footer.build', { date: BUILD.replaceAll('-', '.') })}</p>}
      </div>
    </footer>
  );
}
