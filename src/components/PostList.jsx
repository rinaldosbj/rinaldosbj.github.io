import { Link } from 'react-router-dom';
import { asset } from '../content.js';
import { useLang } from '../i18n.jsx';
import Coauthors from './Coauthors.jsx';

export default function PostList({ items }) {
  const { tr, t, fmtDate } = useLang();
  return (
    <ul className="posts">
      {items.map((p) => (
        <li key={p.slug}>
          <Link to={`/blog/${p.slug}`} className="post-row">
            <time className="post-date tnum" dateTime={p.date}>{fmtDate(p.date)}</time>
            <div className="post-main">
              <h3 className="post-title">
                {tr(p.title)}
                {p.draft && <span className="badge">{t('blog.draft')}</span>}
              </h3>
              {p.excerpt && <p className="post-excerpt">{tr(p.excerpt)}</p>}
              <p className="meta-row">
                <span>{t('blog.minRead', { n: p.minutes })}</span>
                {p.tags?.length > 0 && <span>{p.tags.map((x) => tr(x)).join(', ')}</span>}
                {p.coauthors?.length > 0 && <Coauthors people={p.coauthors} links={false} />}
              </p>
            </div>
            {p.cover && (
              <img
                className="post-thumb"
                src={asset(p.cover)}
                alt=""
                loading="lazy"
                decoding="async"
                style={p.coverFocus ? { objectPosition: p.coverFocus } : undefined}
              />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
