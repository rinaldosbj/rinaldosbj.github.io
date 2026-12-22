import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// Textos fixos da interface. O conteúdo (projetos, posts, prêmios) fica em /content.
const dict = {
  pt: {
    'skip': 'Pular para o conteúdo',
    'nav.home': 'Início',
    'nav.projects': 'Projetos',
    'nav.awards': 'Prêmios',
    'nav.blog': 'Blog',
    'nav.about': 'Sobre',
    'nav.contact': 'Contato',
    'nav.menu': 'Abrir menu',
    'nav.close': 'Fechar menu',
    'lang.label': 'Idioma',
    'theme.system': 'Tema: sistema',
    'theme.light': 'Tema: claro',
    'theme.dark': 'Tema: escuro',

    'hero.viewProjects': 'Ver projetos',
    'hero.contact': 'Fale comigo',
    'hero.featured': 'Projeto em destaque',
    'hero.cv': 'Baixar currículo',
    'hero.reel': 'Projetos em que trabalhei',
    'hero.pause': 'Pausar a passagem dos projetos',
    'hero.play': 'Continuar a passagem dos projetos',

    'home.more': 'Outros projetos',
    'home.aboutCta': 'Conheça minha trajetória',
    'home.moreQuotes': 'Ver todos',
    'home.allProjects': 'Todos os projetos',
    'home.awards': 'Prêmios e reconhecimentos',
    'home.allAwards': 'Ver todos os prêmios',
    'home.blog': 'Do blog',
    'home.allPosts': 'Ver todos os posts',
    'home.contactTitle': 'Tem uma vaga ou um projeto em mente?',
    'home.contactCta': 'Enviar mensagem',

    'project.view': 'Ver projeto',
    'project.role': 'Função',
    'project.studio': 'Estúdio',
    'project.period': 'Período',
    'project.status': 'Status',
    'project.platforms': 'Plataformas',
    'project.stack': 'Ferramentas',
    'project.overview': 'Sobre o projeto',
    'project.contributions': 'O que eu fiz',
    'project.gallery': 'Imagens',
    'project.awards': 'Prêmios deste projeto',
    'project.posts': 'Posts sobre o projeto',
    'project.links': 'Jogar e ver mais',
    'project.jam': 'Game jam',
    'project.theme': 'Tema',
    'project.duration': 'Duração',
    'project.result': 'Resultado',
    'project.back': 'Todos os projetos',
    'project.next': 'Próximo projeto',
    'project.awardCount.one': '1 prêmio',
    'project.awardCount.many': '{n} prêmios',
    'project.missingImage': 'Adicione a imagem em public{path}',

    'status.released': 'Lançado',
    'status.in-development': 'Em desenvolvimento',
    'status.prototype': 'Protótipo',
    'status.jam': 'Game jam',

    'link.website': 'Site oficial',
    'link.appstore': 'App Store',
    'link.playstore': 'Google Play',
    'link.itch': 'itch.io',
    'link.steam': 'Steam',
    'link.github': 'Código no GitHub',
    'link.video': 'Trailer',
    'link.instagram': 'Instagram',
    'link.other': 'Link',

    'projects.title': 'Projetos',
    'projects.intro': 'Jogos e apps que desenvolvi em estúdio, em programas de inovação e por conta própria.',
    'projects.all': 'Todos',
    'projects.filter': 'Filtrar por tipo',
    'projects.jams': 'Game jams',
    'projects.jamsIntro': 'Jogos feitos em poucos dias, com tema e prazo definidos pela jam.',

    'awards.title': 'Prêmios e reconhecimentos',
    'awards.intro': 'Competições, programas e prêmios, cada um ligado ao projeto que o conquistou.',
    'awards.project': 'Projeto',
    'kind.winner': 'Vencedor',
    'kind.finalist': 'Finalista',
    'kind.recognition': 'Reconhecimento',
    'kind.selection': 'Seleção',

    'blog.title': 'Blog',
    'blog.intro': 'Notas sobre projetos, pesquisas e o que aprendi fazendo jogos.',
    'blog.empty': 'Nenhum post publicado ainda. Textos sobre projetos e pesquisas vão aparecer aqui.',
    'blog.draft': 'Rascunho',
    'blog.minRead': '{n} min de leitura',
    'blog.back': 'Todos os posts',
    'blog.project': 'Projeto relacionado',
    'blog.original': 'Publicado originalmente no {site}.',
    'blog.with': 'Escrito com',
    'blog.originalLink': 'Ver a versão original',
    'blog.otherLang': 'Este post ainda não tem versão em português. Mostrando a versão em inglês.',
    'blog.allTags': 'Todos',

    'about.title': 'Sobre',
    'about.experience': 'Experiência',
    'about.education': 'Formação',
    'about.certs': 'Certificados',
    'about.talks': 'Palestras',
    'testimonials.title': 'O que dizem colegas',
    'testimonials.source': 'Ver as recomendações no LinkedIn',
    'testimonials.fromEn': 'Traduzido do inglês',
    'testimonials.fromPt': 'Traduzido do português',
    'about.skills': 'Habilidades',
    'about.languages': 'Idiomas',
    'about.cv': 'Baixar currículo (PDF)',
    'about.cvOther': 'Baixar currículo em inglês (PDF)',
    'about.present': 'atual',

    'contact.title': 'Contato',
    'contact.emailLabel': 'E-mail',
    'contact.copy': 'Copiar',
    'contact.copied': 'Copiado',
    'contact.based': 'Base',
    'contact.elsewhere': 'Em outros lugares',
    'form.name': 'Nome',
    'form.email': 'Seu e-mail',
    'form.company': 'Empresa ou estúdio (opcional)',
    'form.message': 'Mensagem',
    'form.send': 'Enviar mensagem',
    'form.sending': 'Enviando…',
    'form.sent': 'Mensagem enviada. Obrigado pelo contato!',
    'form.sendAnother': 'Enviar outra mensagem',
    'form.error': 'A mensagem não foi enviada. Confira sua conexão e tente de novo, ou escreva direto para o e-mail ao lado.',
    'form.mailto': 'Abrir no app de e-mail',
    'form.mailtoNote': 'O botão abre seu app de e-mail com a mensagem pronta para enviar.',
    'form.devHint': 'Para receber as mensagens direto no seu e-mail, crie um formulário grátis no Formspree e cole o endereço em contact.formEndpoint, no arquivo content/site.json.',
    'form.subject': 'Contato pelo portfólio',

    'footer.build': 'build {date}',
    'footer.rights': 'Todos os direitos reservados.',

    'notFound.title': 'Página não encontrada',
    'notFound.text': 'Essa página não existe ou mudou de endereço.',
    'notFound.back': 'Voltar ao início',
  },
  en: {
    'skip': 'Skip to content',
    'nav.home': 'Home',
    'nav.projects': 'Projects',
    'nav.awards': 'Awards',
    'nav.blog': 'Blog',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.menu': 'Open menu',
    'nav.close': 'Close menu',
    'lang.label': 'Language',
    'theme.system': 'Theme: system',
    'theme.light': 'Theme: light',
    'theme.dark': 'Theme: dark',

    'hero.viewProjects': 'View projects',
    'hero.contact': 'Get in touch',
    'hero.featured': 'Featured project',
    'hero.cv': 'Download CV',
    'hero.reel': 'Projects I worked on',
    'hero.pause': 'Pause the slideshow',
    'hero.play': 'Resume the slideshow',

    'home.more': 'Other projects',
    'home.aboutCta': 'Read my story',
    'home.moreQuotes': 'See all',
    'home.allProjects': 'All projects',
    'home.awards': 'Awards and recognition',
    'home.allAwards': 'See all awards',
    'home.blog': 'From the blog',
    'home.allPosts': 'See all posts',
    'home.contactTitle': 'Hiring, or have a project in mind?',
    'home.contactCta': 'Send a message',

    'project.view': 'View project',
    'project.role': 'Role',
    'project.studio': 'Studio',
    'project.period': 'Period',
    'project.status': 'Status',
    'project.platforms': 'Platforms',
    'project.stack': 'Built with',
    'project.overview': 'About the project',
    'project.contributions': 'What I did',
    'project.gallery': 'Images',
    'project.awards': 'Awards for this project',
    'project.posts': 'Posts about this project',
    'project.links': 'Play and learn more',
    'project.jam': 'Game jam',
    'project.theme': 'Theme',
    'project.duration': 'Duration',
    'project.result': 'Result',
    'project.back': 'All projects',
    'project.next': 'Next project',
    'project.awardCount.one': '1 award',
    'project.awardCount.many': '{n} awards',
    'project.missingImage': 'Add an image at public{path}',

    'status.released': 'Released',
    'status.in-development': 'In development',
    'status.prototype': 'Prototype',
    'status.jam': 'Game jam',

    'link.website': 'Official site',
    'link.appstore': 'App Store',
    'link.playstore': 'Google Play',
    'link.itch': 'itch.io',
    'link.steam': 'Steam',
    'link.github': 'Code on GitHub',
    'link.video': 'Trailer',
    'link.instagram': 'Instagram',
    'link.other': 'Link',

    'projects.title': 'Projects',
    'projects.intro': "Games and apps I've built at a studio, in innovation programs and on my own.",
    'projects.all': 'All',
    'projects.filter': 'Filter by type',
    'projects.jams': 'Game jams',
    'projects.jamsIntro': 'Games made in a few days, with a theme and deadline set by the jam.',

    'awards.title': 'Awards and recognition',
    'awards.intro': 'Competitions, programs and awards, each linked to the project behind it.',
    'awards.project': 'Project',
    'kind.winner': 'Winner',
    'kind.finalist': 'Finalist',
    'kind.recognition': 'Recognition',
    'kind.selection': 'Selection',

    'blog.title': 'Blog',
    'blog.intro': "Notes on projects, research and what I've learned making games.",
    'blog.empty': 'No posts yet. Write-ups on projects and research will appear here.',
    'blog.draft': 'Draft',
    'blog.minRead': '{n} min read',
    'blog.back': 'All posts',
    'blog.project': 'Related project',
    'blog.original': 'Originally published on {site}.',
    'blog.with': 'Written with',
    'blog.originalLink': 'See the original',
    'blog.otherLang': "This post isn't available in English yet. Showing the Portuguese version.",
    'blog.allTags': 'All',

    'about.title': 'About',
    'about.experience': 'Experience',
    'about.education': 'Education',
    'about.certs': 'Certificates',
    'about.talks': 'Talks',
    'testimonials.title': 'What colleagues say',
    'testimonials.source': 'See the recommendations on LinkedIn',
    'testimonials.fromEn': 'Translated from English',
    'testimonials.fromPt': 'Translated from Portuguese',
    'about.skills': 'Skills',
    'about.languages': 'Languages',
    'about.cv': 'Download CV (PDF)',
    'about.cvOther': 'Download CV in Portuguese (PDF)',
    'about.present': 'present',

    'contact.title': 'Contact',
    'contact.emailLabel': 'Email',
    'contact.copy': 'Copy',
    'contact.copied': 'Copied',
    'contact.based': 'Based in',
    'contact.elsewhere': 'Elsewhere',
    'form.name': 'Name',
    'form.email': 'Your email',
    'form.company': 'Company or studio (optional)',
    'form.message': 'Message',
    'form.send': 'Send message',
    'form.sending': 'Sending…',
    'form.sent': 'Message sent. Thanks for reaching out!',
    'form.sendAnother': 'Send another message',
    'form.error': "The message wasn't sent. Check your connection and try again, or email me directly.",
    'form.mailto': 'Open in your email app',
    'form.mailtoNote': 'This opens your email app with the message ready to send.',
    'form.devHint': 'To receive messages in your inbox, create a free Formspree form and paste its address into contact.formEndpoint in content/site.json.',
    'form.subject': 'Contact from portfolio',

    'footer.build': 'build {date}',
    'footer.rights': 'All rights reserved.',

    'notFound.title': 'Page not found',
    'notFound.text': "This page doesn't exist or has moved.",
    'notFound.back': 'Back to home',
  },
};

const LangContext = createContext(null);

function readStored(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}
function writeStored(key, value) {
  try { window.localStorage.setItem(key, value); } catch { /* armazenamento indisponível */ }
}

function initialLang() {
  const stored = readStored('lang');
  if (stored === 'pt' || stored === 'en') return stored;
  const nav = (typeof navigator !== 'undefined' && navigator.language) || 'en';
  return nav.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(initialLang);

  const setLang = useCallback((next) => {
    setLangState(next);
    writeStored('lang', next);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang }), [lang, setLang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang() {
  const { lang, setLang } = useContext(LangContext);
  const locale = lang === 'pt' ? 'pt-BR' : 'en-US';

  // t('chave', { n: 2 }) → texto fixo da interface
  const t = (key, vars) => {
    let s = dict[lang][key] ?? dict.pt[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
    return s;
  };

  // tr(campo) → escolhe o idioma num campo { pt, en } vindo do conteúdo
  const tr = (field) => {
    if (field == null) return '';
    if (typeof field === 'string' || typeof field === 'number' || Array.isArray(field)) return field;
    return field[lang] ?? field.pt ?? field.en ?? '';
  };

  const parseDate = (iso) => {
    const [y, m = 1, d = 1] = String(iso).split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const fmtDate = (iso) =>
    new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).format(parseDate(iso));
  const fmtMonth = (iso) => {
    const parts = new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).formatToParts(parseDate(iso));
    const month = parts.find((p) => p.type === 'month')?.value.replace('.', '') ?? '';
    const year = parts.find((p) => p.type === 'year')?.value ?? '';
    return `${month} ${year}`;
  };

  return { lang, setLang, t, tr, fmtDate, fmtMonth };
}
