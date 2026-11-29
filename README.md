# White Umbrella

![Astro](https://img.shields.io/badge/Astro-FF5D01?style=flat&logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-222222?style=flat&logo=github&logoColor=white)
![Desde 2010](https://img.shields.io/badge/Desde-2010-981f2b)

O **White Umbrella** é um projeto independente dedicado ao universo dos jogos de survival horror, com foco na produção de artigos, notícias, entrevistas, traduções e na preservação de materiais relacionados ao gênero.

🌐 **[Acesse o White Umbrella](https://davifelipef.github.io/white-umbrella/)**

## História

Fundado em 15 de abril de 2010 por Davi Felipe (Davi Redfield) e Allan Fernandes (Volsung), o White Umbrella nasceu como uma comunidade dedicada principalmente às séries Resident Evil e Silent Hill.

Em 2011, o projeto expandiu sua atuação para outros jogos de terror, passando por diferentes plataformas ao longo dos anos, desde seu fórum original até o blog hospedado no WordPress.

Em 2026, o White Umbrella foi reconstruído utilizando tecnologias modernas de desenvolvimento web, preservando seu acervo histórico de 366 publicações e estabelecendo uma nova base para a continuidade do projeto.

Esta reconstrução é também uma homenagem à memória de Allan, cofundador do White Umbrella.

## Acervo

O conteúdo está organizado em cinco categorias principais:

- **Notícias:** anúncios, novidades e atualizações.
- **Artigos:** análises, opiniões, teorias e curiosidades.
- **Arquivos:** documentos e registros encontrados nos universos dos jogos.
- **Entrevistas:** conversas com profissionais envolvidos na criação dos jogos.
- **Traduções:** livros, guias oficiais e outros materiais traduzidos.

As publicações preservam suas datas, autoria e classificações históricas, mantendo viva a memória do projeto e de seus colaboradores.

## Funcionalidades

- Geração estática de páginas (SSG).
- Design responsivo.
- Temas claro e escuro com persistência de preferência.
- Gerenciamento de conteúdo com Markdown e MDX.
- Coleções de conteúdo com validação de metadados.
- Publicações em destaque.
- Paginação com carregamento progressivo.
- Otimização de imagens e fontes.
- Incorporação de vídeos do YouTube sob demanda.
- Metadados para SEO e compartilhamento em redes sociais.
- Sitemap XML e feed RSS.
- Implantação automatizada com GitHub Actions.

## Tecnologias

- [Astro](https://astro.build/)
- [TypeScript](https://www.typescriptlang.org/)
- JavaScript
- HTML5
- CSS3
- Markdown e MDX
- Pagefind
- [Fontsource](https://fontsource.org/)
- GitHub Actions
- GitHub Pages

## Estrutura do projeto

```text
white-umbrella/
├── .github/
│   └── workflows/
│       └── deploy.yml
├── public/
│   ├── favicon.ico
│   ├── favicon-32x32.png
│   ├── favicon-192x192.png
│   └── apple-touch-icon.png
├── src/
│   ├── assets/
│   │   ├── articles/
│   │   ├── branding/
│   │   │   ├── logo.png
│   │   │   ├── symbol.png
│   │   │   └── original-banner.jpg
│   │   └── textures/
│   │       ├── light-background.webp
│   │       └── dark-background.webp
│   ├── components/
│   │   ├── ArticleCard.astro
│   │   ├── ArticleGrid.astro
│   │   ├── ArticleImage.astro
│   │   ├── ArticleMeta.astro
│   │   ├── BackToTop.astro
│   │   ├── BaseHead.astro
│   │   ├── FeaturedArticle.astro
│   │   ├── Footer.astro
│   │   ├── FormattedDate.astro
│   │   ├── Header.astro
│   │   ├── HeaderLink.astro
│   │   ├── LoadMore.astro
│   │   ├── MobileMenu.astro
│   │   ├── Search.astro
│   │   ├── ThemeToggle.astro
│   │   └── YouTubeEmbed.astro
│   ├── content/
│   │   └── articles/
│   ├── data/
│   │   ├── categories.ts
│   │   ├── credits.ts
│   │   └── navigation.ts
│   ├── layouts/
│   │   ├── ArticleLayout.astro
│   │   ├── BaseLayout.astro
│   │   └── CategoryLayout.astro
│   ├── pages/
│   │   ├── [category]/
│   │   │   └── [...page].astro
│   │   ├── pagina/
│   │   │   └── [page].astro
│   │   ├── publicacoes/
│   │   │   └── [...slug].astro
│   │   ├── busca.astro
│   │   ├── creditos.astro
│   │   ├── index.astro
│   │   ├── rss.xml.js
│   │   └── sobre.astro
│   ├── styles/
│   │   ├── global.css
│   │   └── search.css
│   ├── utils/
│   │   ├── articles.ts
│   │   └── search.ts
│   ├── consts.ts
│   └── content.config.ts
├── .gitattributes
├── .gitignore
├── astro.config.mjs
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Executando localmente

### Pré-requisitos

- Node.js 22.23.4 ou superior.
- npm.
- Git.

### Instalação

Clone o repositório:

```bash
git clone https://github.com/davifelipef/white-umbrella.git
cd white-umbrella
```

Instale as dependências:

```bash
npm ci
```

Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

Acesse:

```text
http://localhost:4321/white-umbrella/
```

### Comandos disponíveis

| Comando           | Descrição                                     |
| ----------------- | --------------------------------------------- |
| `npm ci`          | Instala as dependências                       |
| `npm run dev`     | Inicia o servidor de desenvolvimento          |
| `npm run build`   | Gera a versão estática de produção            |
| `npm run preview` | Visualiza a versão de produção                |
| `npx astro sync`  | Sincroniza os tipos e as coleções de conteúdo |

## Implantação

O projeto foi configurado para hospedagem no GitHub Pages, com compilação e implantação automatizadas por meio do GitHub Actions.

## Roadmap

- [x] Reconstrução da identidade visual.
- [x] Desenvolvimento da estrutura principal.
- [x] Migração do acervo histórico.
- [x] Implementação dos temas claro e escuro.
- [x] Implementação das páginas institucionais.
- [x] Paginação com carregamento progressivo.
- [x] Otimização inicial de desempenho e SEO.
- [ ] Armazenamento local das imagens do acervo.
- [ ] Páginas de franquias, jogos e coleções.
- [x] Sistema de busca.
- [ ] Integração com ferramentas de analytics.
- [ ] Revisão e validação final do acervo.

## Preservação histórica

As plataformas anteriores permanecem como registros da trajetória do White Umbrella:

- [Fórum original](https://whiteumbrella.forumeiros.com/)
- [White Umbrella Files — WordPress](https://whiteumbrellafiles.wordpress.com/)

## Créditos

O White Umbrella é resultado do trabalho de diversas pessoas que contribuíram com artigos, traduções, pesquisas, entrevistas e outros materiais ao longo de sua história.

A relação completa dos colaboradores está disponível na [página de créditos](https://davifelipef.github.io/white-umbrella/creditos/).

## Direitos autorais

O White Umbrella é um projeto independente, produzido por fãs e sem afiliação oficial com as empresas responsáveis pelos jogos abordados.

As marcas, personagens, imagens e demais propriedades intelectuais pertencem aos seus respectivos titulares.

---

**White Umbrella — Desde 2010.**

_In memoriam Allan Fernandes._
