import { Link } from 'react-router-dom';
import { asset, getProject } from '../content.js';
import { useLang } from '../i18n.jsx';
import { ProjectThumb } from './AppIcon.jsx';
import Gallery from './Gallery.jsx';

export function KindTag({ kind }) {
  const { t } = useLang();
  return (
    <span className={`kind kind--${kind}`}>
      <span className={`kind-glyph kind-glyph--${kind}`} aria-hidden="true" />
      {t(`kind.${kind}`)}
    </span>
  );
}

function AwardProject({ award }) {
  const { t } = useLang();
  const project = award.project ? getProject(award.project) : null;
  if (project) {
    return (
      <Link to={`/projects/${project.id}`} className="award-project">
        <ProjectThumb project={project} size={40} />
        <span>
          <span className="award-project-label">{t('awards.project')}</span>
          <span className="award-project-name">{project.title}</span>
        </span>
      </Link>
    );
  }
  if (award.projectLabel) {
    return (
      <span className="award-project award-project--plain">
        <span>
          <span className="award-project-label">{t('awards.project')}</span>
          <span className="award-project-name">{award.projectLabel}</span>
        </span>
      </span>
    );
  }
  return <span className="award-project award-project--empty" />;
}

// Fotos do prêmio: uma foto aparece sozinha; duas ou mais ficam lado a lado.
function AwardPhotos({ award }) {
  const { tr } = useLang();
  const imgs = (award.images?.length ? award.images : award.image ? [{ src: award.image, alt: award.imageAlt }] : [])
    .filter((i) => i.src);
  if (!imgs.length) return null;
  if (imgs.length > 1) return <div className="award-photos"><Gallery items={imgs} /></div>;
  return (
    <figure className="award-photo">
      <img src={asset(imgs[0].src)} alt={tr(imgs[0].alt)} loading="lazy" decoding="async" />
    </figure>
  );
}

/**
 * Lista de prêmios.
 * showYear: mostra a coluna do ano (na home). Na página de prêmios o ano vira título do grupo.
 * showProject: esconda quando a lista já está dentro da página do projeto.
 */
export default function AwardList({ items, showYear = true, showDescription = false, showProject = true }) {
  const { tr } = useLang();
  return (
    <ul className={`awards${showYear ? ' awards--years' : ''}${showProject ? '' : ' awards--noproject'}`}>
      {items.map((a) => (
        <li key={a.id} className="award">
          {showYear && <span className="award-year tnum">{a.year}</span>}
          <div className="award-main">
            <KindTag kind={a.kind} />
            <h3 className="award-title">
              {a.link ? <a href={a.link} target="_blank" rel="noopener noreferrer">{tr(a.title)}</a> : tr(a.title)}
            </h3>
            <p className="award-org">{a.org}</p>
            {showDescription && a.description && <p className="award-desc">{tr(a.description)}</p>}
            {showDescription && <AwardPhotos award={a} />}
          </div>
          {showProject && <AwardProject award={a} />}
        </li>
      ))}
    </ul>
  );
}
