import { Link } from 'react-router-dom';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';

export default function NotFound() {
  const { t } = useLang();
  usePageMeta(t('notFound.title'));
  return (
    <div className="wrap page-top not-found">
      <p className="not-found-code tnum">404</p>
      <h1 className="page-title">{t('notFound.title')}</h1>
      <p className="page-intro">{t('notFound.text')}</p>
      <Link to="/" className="btn btn-primary">{t('notFound.back')}</Link>
    </div>
  );
}
