import { awards } from '../content.js';
import { useLang } from '../i18n.jsx';
import { usePageMeta } from '../seo.js';
import AwardList from '../components/AwardList.jsx';

export default function Awards() {
  const { t } = useLang();
  usePageMeta(t('awards.title'));

  const years = [...new Set(awards.map((a) => a.year))];

  return (
    <div className="wrap page-top">
      <header className="page-head">
        <h1 className="page-title">{t('awards.title')}</h1>
        <p className="page-intro">{t('awards.intro')}</p>
      </header>

      <div className="year-groups">
        {years.map((y) => (
          <section key={y} className="year-group" aria-labelledby={`y-${y}`}>
            <h2 id={`y-${y}`} className="year-label tnum">{y}</h2>
            <AwardList items={awards.filter((a) => a.year === y)} showYear={false} showDescription />
          </section>
        ))}
      </div>
    </div>
  );
}
