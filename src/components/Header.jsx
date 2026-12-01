import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { site } from '../content.js';
import { useLang } from '../i18n.jsx';
import { useTheme } from '../theme.js';
import { AutoIcon, CloseIcon, MenuIcon, MoonIcon, SunIcon, HomeIcon } from './Icons.jsx';

const NAV = [
  ['/projects', 'nav.projects'],
  ['/awards', 'nav.awards'],
  ['/blog', 'nav.blog'],
  ['/about', 'nav.about'],
  ['/contact', 'nav.contact'],
];

function LangSwitch() {
  const { lang, setLang, t } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label={t('lang.label')}>
      {['pt', 'en'].map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function ThemeButton() {
  const { theme, cycle } = useTheme();
  const { t } = useLang();
  const Icon = theme === 'light' ? SunIcon : theme === 'dark' ? MoonIcon : AutoIcon;
  return (
    <button type="button" className="icon-btn" onClick={cycle} aria-label={t(`theme.${theme}`)} title={t(`theme.${theme}`)}>
      <Icon />
    </button>
  );
}

export default function Header() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const links = NAV.map(([to, key]) => (
    <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}>
      {t(key)}
    </NavLink>
  ));

  return (
    <header className="site-header" data-open={open}>
      <div className="wrap header-inner">
        <Link to="/" className="brand" aria-label={`${site.name}, ${t('nav.home')}`}>
          <span className="brand-home" aria-hidden="true"><HomeIcon /></span>
          <span className="brand-name">{site.name}</span>
        </Link>
        <nav className="nav" aria-label="Principal">{links}</nav>
        <div className="header-tools">
          <LangSwitch />
          <ThemeButton />
          <button
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t('nav.close') : t('nav.menu')}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      <nav id="mobile-nav" className="mobile-nav" hidden={!open} aria-label="Menu">
        <div className="wrap mobile-nav-inner">{links}</div>
      </nav>
    </header>
  );
}
