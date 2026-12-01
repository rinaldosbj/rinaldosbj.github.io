// Lê tudo da pasta /content. Você não precisa editar este arquivo:
// para mudar o site, edite os JSON e Markdown em /content.
import site from '../content/site.json';
import about from '../content/about.json';
import awardsRaw from '../content/awards.json';
import testimonialsRaw from '../content/testimonials.json';

const projectFiles = import.meta.glob('../content/projects/*.json', { eager: true, import: 'default' });
const postFiles = import.meta.glob('../content/posts/*/post.json', { eager: true, import: 'default' });
const postBodies = import.meta.glob('../content/posts/*/*.md', { eager: true, query: '?raw', import: 'default' });

// Rascunhos ("draft": true) aparecem só no seu computador (npm run dev).
export const SHOW_DRAFTS = import.meta.env.DEV || import.meta.env.VITE_SHOW_DRAFTS === 'true';

export const projects = Object.values(projectFiles)
  .filter((p) => SHOW_DRAFTS || !p.draft)
  .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

// Mais recentes primeiro; dentro do mesmo ano, mantém a ordem do arquivo.
export const awards = awardsRaw
  .map((a, i) => ({ ...a, _i: i }))
  .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a._i - b._i);

export const posts = Object.entries(postFiles)
  .map(([path, meta]) => {
    const dir = path.replace(/\/post\.json$/, '');
    const slug = dir.split('/').pop();
    const body = { pt: postBodies[`${dir}/pt.md`] ?? '', en: postBodies[`${dir}/en.md`] ?? '' };
    const words = (body.pt || body.en).trim().split(/\s+/).filter(Boolean).length;
    return { ...meta, slug, body, minutes: Math.max(1, Math.round(words / 200)) };
  })
  .filter((p) => SHOW_DRAFTS || !p.draft)
  // Mais recentes primeiro. "order" (opcional) empurra um post para baixo: quanto maior, mais para o fim.
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || String(b.date).localeCompare(String(a.date)));

export const getProject = (id) => projects.find((p) => p.id === id);
export const getPost = (slug) => posts.find((p) => p.slug === slug);
export const awardsFor = (id) => awards.filter((a) => a.project === id);
export const postsFor = (id) => posts.filter((p) => p.project === id);
// Projetos com "category": "jam" ficam na seção de game jams, fora do início.
export const isJam = (p) => p.category === 'jam';
export const mainProjects = projects.filter((p) => !isJam(p));
export const jamProjects = projects.filter(isJam);
export const heroProject = getProject(site.heroProject) ?? mainProjects[0];

// Caminhos de imagem: "/images/x.jpg" vira o caminho certo mesmo se o site
// for publicado numa subpasta (GitHub Pages).
export function asset(path) {
  if (!path) return '';
  if (/^(https?:|data:)/.test(path)) return path;
  return import.meta.env.BASE_URL.replace(/\/$/, '') + path;
}

export { site, about };

// Depoimentos de colegas (content/testimonials.json). "highlight": true aparece também no início.
export const testimonials = testimonialsRaw;
