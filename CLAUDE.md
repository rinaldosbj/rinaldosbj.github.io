# Portfólio do Rinaldo Júnior

Site pessoal de portfólio de jogos, no ar em https://rinaldosbj.github.io.
O guia completo de como editar o conteúdo está no `README.md` (em português); este arquivo
resume o contexto e as decisões para quem continuar o trabalho.

## Quem é o dono

Rinaldo Júnior, programador de jogos em Recife (Ciência da Computação na UFPE). Trabalhou na
Moonite Games em El Hero (battle royale mobile, mais de 1 milhão de downloads), onde programou os
veículos (moto com grau usando IK, carro com multiplayer no servidor), as animações do
multiplayer e a vida com reviver em equipe. Venceu o Swift Student Challenge 2024 com An Otter
Time (and Again). Está buscando vaga em estúdio, de preferência com pagamento em dólar.

## Como ele quer o site

- Ele é programador antes de tudo. Acessibilidade é uma das áreas dele, não tudo o que ele faz;
  não dar peso demais a ela. Música não é especialidade dele.
- Pedir aprovação antes de qualquer mudança baseada em dados do LinkedIn.
- Não adicionar Libras nem o voluntariado. Wave Pong não tem estúdio.
- Ordem de prioridade: El Hero, Cris e Bento e, logo abaixo, Pavio (no trailer e em Projetos).
- The Bridge fica com a menor prioridade entre os projetos.
- Crônicas de Liro: feito na Zun Games, ele como Desenvolvedor Unity, finalista do Campus Mobile.
  Hacker Green: ele também como Desenvolvedor Unity.
- Visual de alto nível, sem cara de template ou de site gerado por IA. Mostrar conceitos e esperar
  a aprovação dele antes de implementar mudanças grandes de layout.

## Como o site funciona

- Vite + React 18 + react-router. Todo o texto é bilíngue: `{ "pt": "...", "en": "..." }`.
- Conteúdo em JSON, em `content/`: `site.json`, `about.json`, `awards.json`,
  `testimonials.json`, `projects/*.json` e `posts/<slug>/` (post.json, pt.md, en.md).
  Imagens em `public/images/`.
- `npm run dev` para rodar; `npm run check` confere o conteúdo (roda sozinho antes do build);
  `npm run build` gera o site em `dist/`.
- Depois do build, `scripts/pages.mjs` grava um HTML por endereço (e o `404.html`), com título,
  descrição e imagem próprios. Página fixa nova em `src/App.jsx` precisa entrar na lista de lá.
- Deploy: cada push na `main` publica no GitHub Pages pelo workflow
  `.github/workflows/deploy.yml` (job de build e job de deploy separados, de propósito).

## Página inicial

- O topo é o **trailer** (`src/components/Trailer.jsx`, estilos em `src/styles/pages.css`): a
  imagem do jogo em destaque ocupa a faixa, avança sozinha pelas imagens de cada jogo e segue para
  o próximo. Barra de progresso na miniatura, botão de pausa, pausa com o foco do teclado nas
  miniaturas, fora da tela e com a aba escondida; parado para quem prefere menos movimento.
  Clicar na imagem ou no nome do jogo abre a página do projeto. No celular a imagem vira um quadro
  entre o texto e as miniaturas.
- Os jogos do trailer, as legendas e as imagens de cada um ficam em `reel` no `content/site.json`
  (`shots` aceita imagens e vídeo .mp4). Só imagens horizontais funcionam como fundo,
  e sem letreiro ou menu à esquerda, onde fica o nome dele.
- Abaixo da frase do topo, `proofs` no `content/site.json`: linhas curtas de destaque (El Hero e
  Swift Student Challenge), cada uma com link para o projeto.
- Abaixo: "Outros projetos" (só os que não estão no trailer), a faixa de prêmios
  (`AwardStrip.jsx`, os prêmios com `"highlight": true`), depoimentos com efeito de digitação, blog, o convite "Prazer, Rinaldo" para o Sobre (`AboutTeaser.jsx`) e contato.
- Cada projeto pode ter uma transição própria ao abrir a página (`src/transitions/`): leaves,
  grau, rocket, wave, bats, vignette, soul, flame.

## Currículos

- PDFs em `public/cv/rinaldo-junior-cv-pt.pdf` e `-en.pdf`, ligados em `site.json` (`cv`).
- Os textos editáveis estão em dois documentos do Claude Docs (PT e EN). Na versão atual o
  Abobrinha aparece no lugar de Crônicas de Liro, por mostrar mais habilidade de programação.
- Quando ele mandar uma vaga, gerar um currículo adaptado a ela: reordenar, usar as palavras-chave
  da vaga, sem inventar nada, no idioma da vaga.

## Pendências

1. A capa do El Hero tem só 843 px de largura e fica um pouco borrada em tela grande; trocar
   quando ele mandar uma maior.
