// Confere a pasta /content antes de publicar. Roda sozinho no "npm run build"
// (e na Vercel), ou à mão com "npm run check".
// Erros (✖) impedem a publicação; avisos (⚠) só informam.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const C = path.join(root, 'content');
const PUBLIC = path.join(root, 'public');

const errors = [];
const warnings = [];
const rel = (p) => path.relative(root, p);
const err = (file, msg) => errors.push(`${rel(file)}: ${msg}`);
const warn = (file, msg) => warnings.push(`${rel(file)}: ${msg}`);

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') err(file, 'arquivo não encontrado');
    else err(file, `JSON inválido (${e.message}). Confira vírgulas, aspas e chaves.`);
    return null;
  }
}

const isBilingual = (v) => v && typeof v === 'object' && !Array.isArray(v);
function checkLangs(file, obj, field, label = field) {
  const v = obj?.[field];
  if (!isBilingual(v)) return;
  const empty = (x) => x == null || (Array.isArray(x) ? x.every((s) => !String(s).trim()) : !String(x).trim());
  if (empty(v.pt) && empty(v.en)) return;
  if (empty(v.pt)) warn(file, `"${label}" sem texto em português`);
  if (empty(v.en)) warn(file, `"${label}" sem texto em inglês`);
}

function checkImage(file, p, label) {
  if (!p || /^(https?:|data:)/.test(p)) return;
  if (!fs.existsSync(path.join(PUBLIC, p))) warn(file, `${label} não encontrada em public${p}${label === 'capa' ? ' (o site mostra a capa provisória)' : ''}`);
}

const LINK_TYPES = ['website', 'appstore', 'playstore', 'itch', 'steam', 'github', 'video', 'instagram', 'other'];
const STATUSES = ['released', 'in-development', 'prototype', 'jam'];
const KINDS = ['winner', 'finalist', 'recognition', 'selection'];
const TRANSITIONS = ['leaves', 'grau', 'rocket', 'wave', 'bats', 'vignette', 'soul', 'flame'];

// ---------- site ----------
const siteFile = path.join(C, 'site.json');
const site = readJson(siteFile);
const aboutFile = path.join(C, 'about.json');
const about = readJson(aboutFile);
if (site) {
  if (!site.name) err(siteFile, 'falta "name"');
  if (!site.email) warn(siteFile, 'falta "email"');
  checkLangs(siteFile, site, 'headline');
  checkLangs(siteFile, site, 'role');
  for (const lang of ['pt', 'en']) {
    const cv = site.cv?.[lang];
    if (cv && !fs.existsSync(path.join(PUBLIC, cv))) err(siteFile, `currículo (${lang}) não encontrado em public${cv}`);
  }
}
if (about?.photo) checkImage(aboutFile, about.photo, 'foto');
if (about?.avatar) checkImage(aboutFile, about.avatar, 'miniatura (avatar)');
(about?.gallery || []).forEach((g, i) => checkImage(aboutFile, g.src, `foto ${i + 1} da galeria`));

// ---------- projetos ----------
const projDir = path.join(C, 'projects');
const projects = new Map();
let emptyLinks = 0;
for (const name of fs.readdirSync(projDir).filter((f) => f.endsWith('.json')).sort()) {
  const file = path.join(projDir, name);
  const p = readJson(file);
  if (!p) continue;
  const stem = name.replace(/\.json$/, '');
  if (!p.id) { err(file, 'falta "id"'); continue; }
  if (p.id !== stem) err(file, `o "id" ("${p.id}") precisa ser igual ao nome do arquivo ("${stem}")`);
  if (projects.has(p.id)) err(file, `id repetido: "${p.id}"`);
  if (!p.title) err(file, 'falta "title"');
  if (p.category && !['main', 'jam'].includes(p.category)) warn(file, `"category" "${p.category}" desconhecida. Use "main" ou "jam"`);
  if (p.category === 'jam' && !p.jam?.name && !p.draft) warn(file, 'projeto de jam sem "jam.name" (nome da game jam)');
  if (p.status && !STATUSES.includes(p.status)) warn(file, `status "${p.status}" desconhecido. Use: ${STATUSES.join(', ')}`);
  ['tagline', 'summary', 'overview', 'contributions', 'role'].forEach((f) => checkLangs(file, p, f));
  checkImage(file, p.cover, 'capa');
  if (p.thumbnail) checkImage(file, p.thumbnail, 'miniatura');
  if (p.icon) checkImage(file, p.icon, 'ícone');
  if (p.transition && !TRANSITIONS.includes(p.transition)) warn(file, `transição "${p.transition}" não existe. Disponíveis: ${TRANSITIONS.join(', ')}`);
  (p.sections || []).forEach((sec, i) => { checkLangs(file, sec, 'title', `sections[${i}].title`); checkLangs(file, sec, 'body', `sections[${i}].body`); });
  (p.gallery || []).forEach((g, i) => {
    checkImage(file, g.src, `item ${i + 1} da galeria`);
    if (g.poster) checkImage(file, g.poster, `capa do vídeo ${i + 1} da galeria`);
  });
  for (const l of p.links || []) {
    if (l.type && !LINK_TYPES.includes(l.type)) warn(file, `link do tipo "${l.type}" desconhecido. Use: ${LINK_TYPES.join(', ')}`);
    if (!l.url) emptyLinks++;
  }
  projects.set(p.id, p);
}
if (site?.heroProject && !projects.has(site.heroProject)) {
  err(siteFile, `"heroProject" aponta para "${site.heroProject}", que não existe. Projetos: ${[...projects.keys()].join(', ')}`);
}
// "proofs": as linhas de destaque abaixo da frase, no topo da página inicial
for (const [i, x] of (site?.proofs || []).entries()) {
  if (!projects.has(x.project)) err(siteFile, `"proofs" item ${i + 1}: o projeto "${x.project}" não existe`);
  checkLangs(siteFile, x, 'text', `proofs[${i}].text`);
}
// "reel": os jogos do trailer no topo da página inicial
for (const [i, r] of (site?.reel || []).entries()) {
  const p = projects.get(r.project);
  if (!p) err(siteFile, `"reel" item ${i + 1}: o projeto "${r.project}" não existe`);
  else if (!p.cover) warn(siteFile, `"reel" item ${i + 1}: "${r.project}" não tem "cover"; ele não aparece no trailer`);
  checkLangs(siteFile, r, 'caption');
  for (const shot of r.shots || []) checkImage(siteFile, shot, `"reel" item ${i + 1}, imagem`);
}

// ---------- prêmios ----------
const awardsFile = path.join(C, 'awards.json');
// ---------- Depoimentos ----------
const testimonialsFile = path.join(C, 'testimonials.json');
if (fs.existsSync(testimonialsFile)) {
  const list = readJson(testimonialsFile);
  if (list && !Array.isArray(list)) err(testimonialsFile, 'precisa ser uma lista [ ... ]');
  (Array.isArray(list) ? list : []).forEach((x, i) => {
    const who = x?.name || `item ${i + 1}`;
    if (!x?.name) err(testimonialsFile, `depoimento ${i + 1} está sem "name"`);
    if (!x?.quote?.pt || !x?.quote?.en) err(testimonialsFile, `${who}: "quote" precisa ter o texto em "pt" e em "en"`);
    if (x?.lang && !['pt', 'en'].includes(x.lang)) warn(testimonialsFile, `${who}: "lang" deve ser "pt" ou "en"`);
  });
}

const awards = readJson(awardsFile);
if (awards && !Array.isArray(awards)) err(awardsFile, 'o arquivo precisa ser uma lista [ ... ]');
const awardIds = new Set();
for (const a of Array.isArray(awards) ? awards : []) {
  const where = `prêmio "${a.id || a.title?.pt || '?'}"`;
  if (!a.id) err(awardsFile, `${where}: falta "id"`);
  else if (awardIds.has(a.id)) err(awardsFile, `${where}: id repetido`);
  awardIds.add(a.id);
  if (!KINDS.includes(a.kind)) err(awardsFile, `${where}: "kind" precisa ser ${KINDS.join(', ')}`);
  if (typeof a.year !== 'number') err(awardsFile, `${where}: "year" precisa ser um número, ex.: 2026`);
  if (a.project && !projects.has(a.project)) {
    err(awardsFile, `${where}: "project" aponta para "${a.project}", que não existe. Projetos: ${[...projects.keys()].join(', ')}`);
  } else if (a.project && projects.get(a.project)?.draft) {
    warn(awardsFile, `${where}: o projeto "${a.project}" está como rascunho e não aparece no site`);
  }
  checkLangs(awardsFile, a, 'title', `${a.id}.title`);
  if (a.image) checkImage(awardsFile, a.image, `foto do prêmio "${a.id}"`);
  (a.images || []).forEach((img, i) => checkImage(awardsFile, img.src, `foto ${i + 1} do prêmio "${a.id}"`));
}

// ---------- posts ----------
const postsDir = path.join(C, 'posts');
let publishedPosts = 0;
if (fs.existsSync(postsDir)) {
  for (const slug of fs.readdirSync(postsDir).sort()) {
    const dir = path.join(postsDir, slug);
    if (!fs.statSync(dir).isDirectory()) continue;
    const file = path.join(dir, 'post.json');
    const post = readJson(file);
    if (!post) continue;
    if (!/^[a-z0-9-]+$/.test(slug)) warn(dir, 'use só letras minúsculas, números e hífens no nome da pasta (ele vira o endereço do post)');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.date || '')) err(file, '"date" precisa estar no formato AAAA-MM-DD');
    if (!post.title) err(file, 'falta "title"');
    checkLangs(file, post, 'title');
    const pt = fs.existsSync(path.join(dir, 'pt.md')) ? fs.readFileSync(path.join(dir, 'pt.md'), 'utf8').trim() : '';
    const en = fs.existsSync(path.join(dir, 'en.md')) ? fs.readFileSync(path.join(dir, 'en.md'), 'utf8').trim() : '';
    if (!pt && !en) err(dir, 'o post não tem texto: crie pt.md e/ou en.md');
    else if (!post.draft && (!pt || !en)) warn(dir, `sem versão em ${pt ? 'inglês (en.md)' : 'português (pt.md)'}; o site mostra a outra língua com um aviso`);
    if (post.project && !projects.has(post.project)) err(file, `"project" aponta para "${post.project}", que não existe`);
    checkImage(file, post.cover, 'capa');
    // imagens e vídeos citados no texto
    for (const [lang, text] of [['pt.md', pt], ['en.md', en]]) {
      const refs = [...text.matchAll(/(?:\]\(|src="|poster=")(\/[^")\s]+)/g)].map((m) => m[1]);
      for (const ref of new Set(refs)) checkImage(path.join(dir, lang), ref, 'imagem do texto');
    }
    if (post.original && !/^https?:\/\//.test(post.original.url || '')) warn(file, '"original.url" precisa começar com http:// ou https://');
    if (post.coauthors !== undefined) {
      if (!Array.isArray(post.coauthors)) err(file, '"coauthors" precisa ser uma lista: [{ "name": "...", "url": "..." }]');
      else post.coauthors.forEach((c, i) => { if (!c?.name) err(file, `coautor ${i + 1} está sem "name"`); });
    }
    if (!post.cover && !post.draft) warn(file, 'sem "cover": o post aparece sem imagem na lista do blog');
    if (!post.draft) publishedPosts++;
  }
}

// ---------- resultado ----------
const drafts = [...projects.values()].filter((p) => p.draft).length;
console.log(`\nConteúdo: ${projects.size} projeto(s)${drafts ? ` (${drafts} rascunho)` : ''}, ${awardIds.size} prêmio(s), ${publishedPosts} post(s) publicado(s).`);
if (emptyLinks) console.log(`ℹ ${emptyLinks} link(s) de projeto sem URL ficam escondidos até você preencher.`);
for (const w of warnings) console.log(`⚠ ${w}`);
for (const e of errors) console.log(`✖ ${e}`);
if (errors.length) {
  console.log(`\n${errors.length} erro(s). Corrija antes de publicar.\n`);
  process.exit(1);
}
console.log(warnings.length ? '\nTudo certo para publicar (com avisos).\n' : '\nTudo certo para publicar.\n');
