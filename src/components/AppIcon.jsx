import { asset } from '../content.js';
import Cover from './Cover.jsx';

// Ícone do projeto, no formato arredondado de ícone de app.
export default function AppIcon({ project, size = 48, className = '' }) {
  if (!project?.icon) return null;
  return (
    <img
      className={`app-icon ${className}`}
      src={asset(project.icon)}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      style={{ '--s': `${size}px` }}
    />
  );
}

// Miniatura do projeto em listas: o ícone quando existe, senão um recorte da capa.
export function ProjectThumb({ project, size = 40 }) {
  return project.icon ? <AppIcon project={project} size={size} /> : <Cover project={project} variant="thumb" />;
}
