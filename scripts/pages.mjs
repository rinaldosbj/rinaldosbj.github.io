// Roda depois do "vite build": grava um arquivo HTML para cada endereço do site.
// Sem isso, o GitHub Pages responde 404 nos links diretos (/projects/pavio), e o
// Google e as prévias de link (LinkedIn, WhatsApp) não reconhecem a página.
// O conteúdo continua sendo montado pelo React; aqui mudam só título, descrição e imagem.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(root, 'content');
const DIST = path.join(root, 'dist');
const SHOW_DRAFTS = process.env.VITE_SHOW_DRAFTS === 'true';

const readJson = (...parts) => JSON.parse(fs.readFileSync(path.join(CONTENT, ...parts), 'utf8'));
const published = (x) => SHOW_DRAFTS || !x.draft;
const pt = (v) => (v && typeof v === 'object' ? v.pt || v.en : v) || '';
const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const site = readJson('site.json');
const siteUrl = (site.seo?.siteUrl || '').replace(/\/$/, '');
const projects = fs
  .readdirSync(path.join(CONTENT, 'projects'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => readJson('projects', f))
  .filter(published);
const posts = fs
  .readdirSync(path.join(CONTENT, 'posts'), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => ({ ...readJson('posts', d.name, 'post.json'), slug: d.name }))
  .filter(published);

const siteDescription = pt(site.seo?.description);
const siteImage = projects.find((p) => p.id === site.heroProject)?.cover;

// Páginas fixas: os mesmos endereços de src/App.jsx.
const sections = [
  { route: '/projects', title: 'Projetos', isFolder: true },
  { route: '/awards', title: 'Prêmios e reconhecimentos' },
  { route: '/blog', title: 'Blog', isFolder: true },
  { route: '/about', title: 'Sobre' },
  { route: '/contact', title: 'Contato' },
];
const pages = [
  ...sections,
  ...projects.map((p) => ({
    route: `/projects/${p.id}`,
    title: p.title,
    description: pt(p.summary),
    image: p.cover,
  })),
  ...posts.map((p) => ({
    route: `/blog/${p.slug}`,
    title: pt(p.title),
    description: pt(p.excerpt),
    image: p.cover,
  })),
];

const absolute = (p) => (/^https?:/.test(p) ? p : siteUrl + p);

// Troca um trecho do modelo e para o build se ele não existir mais no index.html.
function swap(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error(`scripts/pages.mjs: trecho não encontrado no index.html: ${pattern}`);
  return html.replace(pattern, () => replacement);
}

const metaTag = (attr, name, content) => `<meta ${attr}="${name}" content="${escapeHtml(content)}" />`;

function addPreview(html, { route, image }) {
  if (!siteUrl) return html;
  const tags = [
    metaTag('property', 'og:url', siteUrl + route),
    image && metaTag('property', 'og:image', absolute(image)),
    image && metaTag('name', 'twitter:card', 'summary_large_image'),
  ].filter(Boolean);
  return swap(html, /<\/head>/, `  ${tags.join('\n    ')}\n  </head>`);
}

function renderPage(template, page) {
  const title = `${page.title} | ${site.name}`;
  const description = page.description || siteDescription;
  const withText = [
    [/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`],
    [/<meta name="description"[^>]*>/, metaTag('name', 'description', description)],
    [/<meta property="og:title"[^>]*>/, metaTag('property', 'og:title', title)],
    [/<meta property="og:description"[^>]*>/, metaTag('property', 'og:description', description)],
  ].reduce((html, [pattern, tag]) => swap(html, pattern, tag), template);
  return addPreview(withText, { route: page.route, image: page.image || siteImage });
}

function write(file, html) {
  const target = path.join(DIST, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html);
}

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
for (const page of pages) {
  const html = renderPage(template, page);
  write(`${page.route}.html`, html);
  // /projects e /blog também são pastas: o servidor pode procurar o index.html dentro delas
  if (page.isFolder) write(`${page.route}/index.html`, html);
}
// O workflow de publicação recopia o index.html como 404.html; aqui ele serve aos outros servidores.
write('404.html', template);
write('index.html', addPreview(template, { route: '/', image: siteImage }));
console.log(`✓ ${pages.length + 1} páginas com endereço próprio`);
