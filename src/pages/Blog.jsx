import { useMemo, useState } from 'react';
import { posts } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import PostList from '../components/PostList.jsx';

export default function Blog() {
  const { t, tr } = useLang();
  usePageMeta(t('blog.title'), t('blog.intro'));
  const [tag, setTag] = useState(null);

  const tags = useMemo(() => {
    // Só os temas que aparecem em mais de um post, para o filtro não virar uma lista enorme.
    const count = new Map();
    posts.forEach((p) => new Set((p.tags || []).map((x) => tr(x))).forEach((x) => count.set(x, (count.get(x) || 0) + 1)));
    return [...count].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).map(([x]) => x);
  }, [tr]);

  const showFilter = posts.length >= 6 && tags.length > 1;
  const list = tag ? posts.filter((p) => (p.tags || []).some((x) => tr(x) === tag)) : posts;

  return (
    <div className="wrap page-top">
      <header className="page-head">
        <h1 className="page-title">{t('blog.title')}</h1>
        <p className="page-intro">{t('blog.intro')}</p>
      </header>

      {showFilter && (
        <div className="filter" role="group">
          <button type="button" aria-pressed={!tag} onClick={() => setTag(null)}>{t('blog.allTags')}</button>
          {tags.map((x) => (
            <button key={x} type="button" aria-pressed={tag === x} onClick={() => setTag(x)}>{x}</button>
          ))}
        </div>
      )}

      {list.length > 0 ? <PostList items={list} /> : <p className="empty">{t('blog.empty')}</p>}
    </div>
  );
}
