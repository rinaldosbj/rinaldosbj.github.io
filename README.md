# Portfólio de Rinaldo Júnior

Site pessoal em React + Vite. Todo o conteúdo (projetos, prêmios, posts, textos) fica em arquivos JSON e Markdown na pasta `content/`. Você edita no VS Code, faz `git push` e a Vercel publica sozinha.

O site tem duas línguas (PT/EN, com botão no topo), tema claro/escuro, página de projeto com estudo de caso, prêmios ligados aos projetos, blog e formulário de contato.

---

## 1. Rodar no seu computador

Precisa do [Node.js](https://nodejs.org) 18 ou mais novo.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer (normalmente http://localhost:5173). Cada arquivo salvo atualiza a página na hora.

No seu computador, os **rascunhos** (`"draft": true`) aparecem com uma etiqueta "Rascunho", e as capas que faltam mostram onde colocar a imagem. Nada disso vai para o ar.

---

## 2. Onde fica cada coisa

```
content/
  site.json            nome, frase de apresentação, e-mail, links, projeto do topo
  about.json           página Sobre: bio, experiência, formação, habilidades
  awards.json          prêmios e reconhecimentos
  projects/
    el-hero.json       um arquivo por projeto
    cris-e-bento.json
  posts/
    cena-spritekit-no-swiftui/    uma pasta por post: post.json + pt.md + en.md
  _templates/          modelos usados pelo "npm run new"
public/
  images/projects/<id>/cover.jpg   capas dos projetos
  images/posts/                    imagens dos posts
  cv/                              currículo em PDF
src/                   código do site (não precisa mexer para trocar conteúdo)
src/styles/tokens.css  cores e fontes
```

Textos com duas línguas sempre têm este formato:

```json
"tagline": { "pt": "Em busca do coração do Brasil", "en": "In search of the heart of Brazil" }
```

Se faltar uma das línguas, o site usa a outra.

---

## 3. Projetos

### Criar um projeto

```bash
npm run new -- projeto "Wave Pong"
```

Isso cria `content/projects/wave-pong.json` (como rascunho) e a pasta `public/images/projects/wave-pong/` para a capa.

### Campos

| Campo | O que é |
|---|---|
| `id` | Igual ao nome do arquivo. Vira o endereço: `/projects/wave-pong` |
| `order` | Ordem na galeria (1 aparece primeiro) |
| `featured` | `true` deixa o primeiro projeto da galeria em formato largo |
| `draft` | `true` esconde do site publicado |
| `title`, `tagline` | Nome e frase curta |
| `summary` | 1 ou 2 frases para o card |
| `overview` | Parágrafos do estudo de caso (lista de textos), na seção "Sobre o projeto" |
| `sections` | Opcional. Seções extras com título, ex.: "O problema", "Como se joga": `[{ "title": { "pt": "...", "en": "..." }, "body": { "pt": ["parágrafo"], "en": ["paragraph"] } }]` |
| `contributions` | O que você fez, em itens curtos |
| `role`, `studio`, `period` | Sua função, o estúdio e o período (ex.: `"2024 – 2026"`) |
| `status` | `released`, `in-development`, `prototype` ou `jam` |
| `platforms`, `stack`, `tags` | Listas de texto. As tags viram filtro quando houver 4+ projetos |
| `metrics` | Números de destaque: `{ "value": "1M+", "label": { "pt": "downloads", "en": "downloads" } }` |
| `cover` | Caminho da capa, ex.: `/images/projects/wave-pong/cover.jpg` |
| `icon` | Opcional. Ícone do jogo ou app, quadrado (ex.: 512 × 512 px, PNG). Aparece ao lado do título na página do projeto, nos cards, no destaque do início e nas listas de prêmios. Os cantos são arredondados pelo site, então envie o ícone quadrado, sem cantos |
| `thumbnail` | Opcional. Usada nas listas quando o projeto não tem `icon`: uma imagem que fique legível pequena |
| `transition` | Opcional. Animação que toca ao entrar na página do projeto. Disponíveis: `"leaves"` (onda de folhas do Cris e Bento), `"grau"` (bike empinando do El Hero), `"rocket"` (foguete em pixel art decolando, do An Otter Time), `"wave"` (quadra do Wave Pong com a onda neon no alto: a bola passa pela raquete e tudo sobe), `"bats"` (revoada de morcegos em xilogravura, do Crônicas de Liro) `"vignette"` (vinheta preta simples, do The Bridge), `"soul"` (cristal de alma sendo coletado, do Abobrinha, com os sprites do próprio jogo) e `"flame"` (a chama do Pavio acende e abre a página). Quem prefere menos movimento no sistema não vê a animação |
| `coverFocus` | Opcional. Qual parte da capa fica visível quando ela é cortada, ex.: `"35% 50%"` (mais à esquerda). O padrão é o centro |
| `linksTitle` | Opcional. Troca o título da seção de links só neste projeto, ex.: `{ "pt": "Experimentar", "en": "Try it" }`. Sem ele, fica "Jogar e ver mais" |
| `awardsTitle` | Opcional. Troca o título da seção de prêmios só neste projeto, ex.: `{ "pt": "Prêmios e incubações", "en": "Awards and incubation programs" }`. Sem ele, fica "Prêmios deste projeto" |
| `gallery` | Fotos e prints na página do projeto: `{ "src": "/images/projects/wave-pong/1.jpg", "alt": { "pt": "...", "en": "..." }, "caption": { "pt": "...", "en": "..." } }` |
| | A galeria também aceita vídeos curtos `.mp4`, que tocam em loop, sem som, quando aparecem na tela. Use `"poster"` para a imagem mostrada antes de carregar. Para um loop leve, corte só o trecho que importa (5 a 10 s) e tire o áudio |
| `links` | Botões: `{ "type": "appstore", "url": "https://..." }` |

Tipos de link: `website`, `appstore`, `playstore`, `itch`, `steam`, `github`, `video`, `instagram`, `other`. Links sem `url` ficam escondidos, então pode deixá-los vazios até ter o endereço. Para um texto próprio no botão, adicione `"label": { "pt": "...", "en": "..." }`.

### Imagens

- Capa: JPG ou WebP, **1600 × 1000 px** (proporção 16:10), até ~400 KB.
- Enquanto não houver capa, o site desenha uma "fase" de plataforma única para cada projeto, gerada a partir do id.
- Um GIF ou screenshot com o jogo rodando chama mais atenção do que arte promocional.

### Projeto do topo

O projeto grande do início da página é o `heroProject` em `content/site.json` (hoje `el-hero`). Os outros aparecem na galeria "Mais projetos", em ordem de `order`.

---

### Game jams

Jogos de game jam ficam numa seção própria no fim da página de projetos, sem aparecer no início. Para criar um:

```bash
npm run new -- jam "Nome do jogo"
```

O arquivo tem `"category": "jam"` e um bloco `jam` com nome da jam, tema, duração e resultado:

```json
"jam": {
  "name": "Global Game Jam 2025",
  "theme": { "pt": "Ondas", "en": "Waves" },
  "duration": "48h",
  "result": { "pt": "2º lugar", "en": "2nd place" }
}
```

A duração pode ser um texto só (`"48h"`) ou ter as duas línguas (`{ "pt": "Menos de uma semana", "en": "Under a week" }`). Campo vazio fica escondido. Veja `the-treasure-hunt.json` e `hacker-green.json` como exemplo.

## 4. Prêmios

Ficam todos em `content/awards.json`. Para criar um:

```bash
npm run new -- premio "Vencedor da Global Game Jam"
```

| Campo | O que é |
|---|---|
| `kind` | `winner` (vencedor), `finalist`, `recognition` ou `selection` |
| `year` | Número, ex.: `2026`. A página agrupa por ano |
| `title`, `org`, `description` | O prêmio, quem deu e uma frase sobre ele |
| `project` | **id do projeto** ligado ao prêmio (ex.: `"cris-e-bento"`). O prêmio aparece na página do projeto e o card mostra quantos prêmios ele tem |
| `projectLabel` | Nome de um projeto que não está no site (aparece sem link) |
| `images` | Fotos do prêmio, opcional: `[{ "src": "/images/awards/foto.jpg", "alt": { "pt": "...", "en": "..." } }]`. Uma foto aparece sozinha; duas ou mais ficam lado a lado. Aparecem na página de prêmios e na página do projeto |
| `link` | Página oficial do prêmio, opcional |

Se o `project` apontar para um id que não existe, o `npm run check` avisa e a publicação para, para nenhum link quebrado ir ao ar.

---

## 5. Blog

```bash
npm run new -- post "Como otimizei um battle royale para celulares"
```

Isso cria `content/posts/como-otimizei-um-battle-royale-para-celulares/` com:

- `post.json`: data, título, resumo, tags, `project` (id do projeto relacionado, opcional) e `draft`
- `pt.md` e `en.md`: o texto em Markdown

Markdown aceita títulos (`## Título`), listas, **negrito**, links, citações (`>`), código (```` ```csharp ````) e imagens:

```md
![Descrição da imagem](/images/posts/minha-imagem.jpg)
```

No lugar de GIFs, use vídeos curtos `.mp4` (bem mais leves). Eles tocam em loop, sem som:

```md
<video src="/images/posts/meu-post/demo.mp4" poster="/images/posts/meu-post/demo.jpg" autoplay muted loop playsinline aria-label="O que aparece no vídeo"></video>
```

Outros campos opcionais do `post.json`:

| Campo | Para que serve |
|---|---|
| `original` | Para posts que saíram antes em outro lugar: `{ "site": "Medium", "url": "https://..." }`. Aparece no fim do post como "Publicado originalmente no Medium", com o link |
| `cover` | A imagem que representa o post na lista do blog e no início. Prefira uma imagem horizontal, com o assunto no centro |
| `coverFocus` | Qual parte da imagem aparece quando ela é cortada (no celular a miniatura é quadrada), ex.: `"25% 50%"` |
| `coauthors` | Quem escreveu o post com você: `[{ "name": "Ryan Lucas", "url": "https://..." }]`. Aparece como "Escrito com …" no post e na lista |
| `order` | Empurra o post para o fim da lista. Sem ele, os posts ficam do mais recente para o mais antigo. Ex.: `"order": 99` deixa o post por último |

O post começa como rascunho. Mude `"draft": false` para publicar. Se escrever só em uma língua, o site mostra essa versão com um aviso para quem estiver na outra.

Os modelos usados pelo comando ficam em `content/_templates/post/`.

---

## 6. Sobre e currículo

- `content/about.json`: bio, experiência, formação, certificados, habilidades e idiomas.
  O bloco `teaser` é o convite "Prazer, Rinaldo" no fim da página inicial, que leva para o Sobre: `title`, `text` e alguns `facts` (`label` e `value`), todos em pt e en. Sem `teaser`, o bloco não aparece.
- `photo`: seu retrato na página Sobre (proporção 4:5, ex.: 960 × 1200 px).
- `avatar`: a miniatura redonda da faixa de contato no início (quadrada, 320 × 320 px).
- `talks`: palestras e mesas, com data, título, evento, local, formato, descrição e fotos (`images`).
- `gallery`: as fotos de "Em eventos", no mesmo formato da galeria de projeto. `galleryTitle` muda o título da seção.

As fotos podem ter qualquer proporção: cada fileira se ajusta para que todas fiquem com a mesma altura, sem cortes. No celular, a galeria vira uma faixa que rola para o lado.

**Dica:** antes de subir uma foto do celular, reduza para no máximo 1600 px no lado maior. Fotos com 4 MB deixam o site lento.
- Currículo: o PDF em português já está em `public/cv/`. Para ter a versão em inglês, coloque o arquivo lá e preencha `cv.en` em `site.json`. Quem estiver com o site em inglês baixa a versão em inglês.

---

### Depoimentos

Os trechos de recomendações ficam em `content/testimonials.json`. Cada um tem `name`, `role` e `context` (em pt e en), `lang` (o idioma original: `"pt"` ou `"en"`) e `quote` com o texto nos dois idiomas. Quando o visitante lê na outra língua, o site avisa que é uma tradução. Os que têm `"highlight": true` (até 2) aparecem também no início do site; todos aparecem na página Sobre.

## 7. Formulário de contato

Sem configuração, o botão do formulário abre o app de e-mail do visitante com a mensagem pronta. Para receber as mensagens direto no seu e-mail:

1. Crie uma conta grátis em [formspree.io](https://formspree.io) e um formulário novo.
2. Copie o endereço do formulário (algo como `https://formspree.io/f/abcdwxyz`).
3. Cole em `content/site.json` → `contact.formEndpoint`.

O formulário já tem proteção contra robôs (campo `_gotcha`).

---

## 8. Publicar na Vercel

1. Crie um repositório no GitHub (ex.: `portfolio`) e envie o projeto:
   ```bash
   git init
   git add .
   git commit -m "Primeira versão do portfólio"
   git branch -M main
   git remote add origin https://github.com/rinaldosbj/portfolio.git
   git push -u origin main
   ```
2. Entre em [vercel.com](https://vercel.com) com sua conta do GitHub.
3. **Add New → Project**, escolha o repositório e clique em **Deploy**. A Vercel reconhece o Vite sozinha (build `npm run build`, pasta `dist`).
4. Pronto: o site fica em `seu-projeto.vercel.app`.

Daqui pra frente, **todo `git push` publica uma nova versão**. Se algum conteúdo tiver erro (JSON quebrado, prêmio ligado a projeto que não existe), a Vercel não publica e o site anterior continua no ar. O erro aparece no log do deploy.

**Domínio próprio:** em Project → Settings → Domains, adicione `rinaldojunior.dev` (ou outro) e siga as instruções de DNS. Depois preencha `seo.siteUrl` em `site.json`.

**Outras opções:** a Netlify também funciona sem mudanças (o arquivo `public/_redirects` já está pronto).

### Publicar no GitHub Pages (rinaldosbj.github.io)

O projeto já vem com o workflow `.github/workflows/deploy.yml`, que confere o conteúdo, gera o site e publica a cada `git push` na branch `main`.

1. No GitHub, crie um repositório **público** com o nome exato `rinaldosbj.github.io`, sem README.
2. Envie o projeto para ele (na pasta do projeto):
   ```bash
   git init
   git add .
   git commit -m "Primeira versão do portfólio"
   git branch -M main
   git remote add origin https://github.com/rinaldosbj/rinaldosbj.github.io.git
   git push -u origin main
   ```
3. No repositório, abra **Settings → Pages** e, em **Build and deployment → Source**, escolha **GitHub Actions**.
4. Abra a aba **Actions**: o workflow "Publicar no GitHub Pages" roda em 1 ou 2 minutos (se ele rodou antes do passo 3 e falhou, clique em **Re-run all jobs**).
5. O site fica em `https://rinaldosbj.github.io/`. Preencha `seo.siteUrl` em `site.json` com esse endereço.

Com outro nome de repositório (ex.: `portfolio`), o site fica em `https://rinaldosbj.github.io/portfolio/`; o workflow ajusta o endereço base sozinho. Endereços como `/projects/el-hero` abrem direto porque o build grava um arquivo HTML para cada página (`scripts/pages.mjs`), com título, descrição e imagem próprios para o Google e para a prévia de links.

---

## 9. Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o site no seu computador, com rascunhos |
| `npm run check` | Confere o conteúdo e lista erros e avisos |
| `npm run build` | Confere e gera a versão final em `dist/` |
| `npm run preview` | Mostra a versão final no seu computador |
| `npm run new -- projeto "Nome"` | Cria um projeto |
| `npm run new -- post "Título"` | Cria um post |
| `npm run new -- premio "Nome"` | Cria um prêmio |

---

## 10. Mudar o visual

Cores, fontes e tamanhos ficam em `src/styles/tokens.css`. O tema escuro tem seus próprios valores logo abaixo do claro. A fonte é a Archivo (variável, já inclusa no projeto), usada em larguras diferentes: expandida nos títulos e normal no texto.

---

## Checklist antes de divulgar

- [x] Capas e ícones de El Hero e Cris e Bento
- [ ] Ícone do El Hero em resolução maior (o atual tem 240 px)
- [ ] Print do El Hero em resolução maior (o atual tem 843 px de largura)
- [ ] Links das lojas, site e trailers preenchidos nos projetos
- [ ] Mais 4 a 6 projetos (Wave Pong, The Bridge, Abobrinha…)
- [ ] Formspree configurado
- [ ] Currículo em inglês
- [x] Primeiro post publicado
- [ ] Link do site no LinkedIn, na bio do GitHub e no currículo
