import { useEffect } from 'react';
import { site } from './content.js';
import { useLang } from './i18n.jsx';

// Atualiza o título da aba e a descrição da página.
export function usePageMeta(title, description) {
  const { tr } = useLang();
  const full = title ? `${title} | ${site.name}` : `${site.name} | ${tr(site.role)}`;
  const desc = description || tr(site.seo?.description);

  useEffect(() => {
    document.title = full;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }
    meta.content = desc;
  }, [full, desc]);
}
