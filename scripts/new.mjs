// Cria conteúdo novo a partir dos modelos em content/_templates.
//
//   npm run new -- projeto "Wave Pong"
//   npm run new -- post "Como otimizei El Hero para celulares fracos"
//   npm run new -- premio "Vencedor da Game Jam X"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = path.join(root, 'content');
const T = path.join(C, '_templates');

const [kindArg, ...rest] = process.argv.slice(2);
const title = rest.join(' ').trim();
const kind = (kindArg || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const slugify = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const today = new Date().toISOString().slice(0, 10);
const fill = (s, id) => s.replaceAll('__ID__', id).replaceAll('__TITLE__', title.replaceAll('"', '\\"')).replaceAll('__DATE__', today);
const done = (lines) => { console.log(`\n${lines.join('\n')}\n`); };

if (!title || !['projeto', 'project', 'jam', 'post', 'premio', 'award'].includes(kind)) {
  console.log(`
Uso:
  npm run new -- projeto "Nome do projeto"
  npm run new -- jam "Nome do jogo da jam"
  npm run new -- post "Título do post"
  npm run new -- premio "Nome do prêmio"
`);
  process.exit(1);
}

const id = slugify(title);

if (kind === 'projeto' || kind === 'project' || kind === 'jam') {
  const file = path.join(C, 'projects', `${id}.json`);
  if (fs.existsSync(file)) { console.error(`Já existe: ${path.relative(root, file)}`); process.exit(1); }
  fs.writeFileSync(file, fill(fs.readFileSync(path.join(T, kind === 'jam' ? 'jam.json' : 'project.json'), 'utf8'), id));
  const imgDir = path.join(root, 'public', 'images', 'projects', id);
  fs.mkdirSync(imgDir, { recursive: true });
  fs.writeFileSync(path.join(imgDir, '.gitkeep'), '');
  done([
    `Projeto criado: content/projects/${id}.json`,
    `Coloque a capa em: public/images/projects/${id}/cover.jpg`,
    'Ele começa como rascunho ("draft": true). Quando estiver pronto, mude para false.',
  ]);
} else if (kind === 'post') {
  const dir = path.join(C, 'posts', id);
  if (fs.existsSync(dir)) { console.error(`Já existe: ${path.relative(root, dir)}`); process.exit(1); }
  fs.mkdirSync(dir, { recursive: true });
  for (const f of ['post.json', 'pt.md', 'en.md']) {
    fs.writeFileSync(path.join(dir, f), fill(fs.readFileSync(path.join(T, 'post', f), 'utf8'), id));
  }
  done([
    `Post criado em: content/posts/${id}/`,
    'Escreva em pt.md e en.md. Ele começa como rascunho ("draft": true) em post.json.',
    `Endereço no site: /blog/${id}`,
  ]);
} else {
  const file = path.join(C, 'awards.json');
  const list = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (list.some((a) => a.id === id)) { console.error(`Já existe um prêmio com id "${id}"`); process.exit(1); }
  list.unshift({
    id,
    highlight: false,
    kind: 'winner',
    year: new Date().getFullYear(),
    title: { pt: title, en: title },
    org: '',
    project: '',
    projectLabel: '',
    description: { pt: '', en: '' },
    images: [],
    link: '',
  });
  fs.writeFileSync(file, `${JSON.stringify(list, null, 2)}\n`);
  done([
    `Prêmio "${id}" adicionado no topo de content/awards.json.`,
    'Preencha "org", a tradução do título e, para ligar a um projeto, o "project" com o id dele (ex.: "cris-e-bento").',
  ]);
}
