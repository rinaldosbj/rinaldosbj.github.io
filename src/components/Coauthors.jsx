import { useLang } from '../i18n.jsx';

// "Escrito com Ana e Bia": crédito para quem escreveu o post junto com você.
// No post.json: "coauthors": [{ "name": "Ana", "url": "https://..." }]
export default function Coauthors({ people, links = true }) {
  const { t, lang } = useLang();
  if (!people?.length) return null;
  const and = lang === 'pt' ? ' e ' : ' and ';
  const items = people.map((p, i) => {
    const sep = i === 0 ? '' : i === people.length - 1 ? and : ', ';
    const name = links && p.url ? (
      <a href={p.url} target="_blank" rel="noopener noreferrer">{p.name}</a>
    ) : (
      p.name
    );
    return <span key={p.name}>{sep}{name}</span>;
  });
  return <span className="coauthors">{t('blog.with')} {items}</span>;
}
