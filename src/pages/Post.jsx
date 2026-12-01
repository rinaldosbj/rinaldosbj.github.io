import { Link, useParams } from 'react-router-dom';
import { getPost, getProject } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import Markdown from '../components/Markdown.jsx';
import { ProjectThumb } from '../components/AppIcon.jsx';
import { BackIcon } from '../components/Icons.jsx';
import Coauthors from '../components/Coauthors.jsx';
import NotFound from './NotFound.jsx';

export default function Post() {
  const { slug } = useParams();
  const post = getPost(slug);
  if (!post) return <NotFound />;
  return <PostView post={post} />;
}

function PostView({ post }) {
  const { lang, t, tr, fmtDate } = useLang();
  usePageMeta(tr(post.title), tr(post.excerpt));

  const other = lang === 'pt' ? 'en' : 'pt';
  const hasOwn = Boolean(post.body[lang]?.trim());
  const source = hasOwn ? post.body[lang] : post.body[other];
  const project = post.project ? getProject(post.project) : null;

  return (
    <article className="wrap page-top post">
      <Link to="/blog" className="back-link"><BackIcon /> {t('blog.back')}</Link>
      <header className="post-head">
        <p className="meta-row">
          <time className="tnum" dateTime={post.date}>{fmtDate(post.date)}</time>
          <span>{t('blog.minRead', { n: post.minutes })}</span>
          {post.coauthors?.length > 0 && <Coauthors people={post.coauthors} />}
          {post.draft && <span className="badge">{t('blog.draft')}</span>}
        </p>
        <h1 className="page-title post-title-lg">{tr(post.title)}</h1>
        {post.excerpt && <p className="page-intro">{tr(post.excerpt)}</p>}
      </header>

      {!hasOwn && source && <p className="notice">{t('blog.otherLang')}</p>}
      <Markdown source={source} />

      {post.original?.url && (
        <p className="post-original">
          {t('blog.original', { site: post.original.site || 'Medium' })}{' '}
          <a href={post.original.url} target="_blank" rel="noopener noreferrer">{t('blog.originalLink')}</a>
        </p>
      )}

      <footer className="post-foot">
        {post.tags?.length > 0 && (
          <ul className="chips">
            {post.tags.map((x) => <li key={tr(x)}>{tr(x)}</li>)}
          </ul>
        )}
        {project && (
          <Link to={`/projects/${project.id}`} className="post-project">
            <ProjectThumb project={project} size={40} />
            <span>
              <span className="award-project-label">{t('blog.project')}</span>
              <span className="award-project-name">{project.title}</span>
            </span>
          </Link>
        )}
      </footer>
    </article>
  );
}
