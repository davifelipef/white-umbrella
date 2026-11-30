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

### Índice de conteúdos

Além das categorias principais, o acervo possui uma organização temática que facilita a localização de conteúdos relacionados:

- **Franquias:** agrupamento de publicações por série de jogos.
- **Jogos:** conteúdos relacionados a títulos específicos.
- **Coleções:** conjuntos temáticos de documentos, arquivos e publicações.
- **Livros traduzidos:** livros, guias oficiais e novelizações organizados em páginas próprias.

Os índices são gerados dinamicamente a partir dos metadados das publicações e dos livros cadastrados.

### Livros traduzidos

Os livros traduzidos possuem uma estrutura própria de organização, independente das coleções temáticas convencionais.

Cada livro pode apresentar:

- Título original e título traduzido.
- Descrição e imagem de capa.
- Franquia e jogos relacionados.
- Sumário hierárquico.
- Links para os conteúdos traduzidos.
- Indicação de conteúdos ainda não traduzidos.
- Créditos de tradução e fontes originais.
- Navegação sequencial entre capítulos e retorno ao sumário.

Os capítulos permanecem disponíveis como publicações individuais, integrados ao sistema de busca e às respectivas categorias.

## Funcionalidades

- Geração estática de páginas (SSG).
- Design responsivo.
- Temas claro e escuro com persistência de preferência.
- Gerenciamento de conteúdo com Markdown e MDX.
- Coleções de conteúdo com validação de metadados.
- Gerenciamento editorial com Pages CMS.
- Publicações em destaque.
- Paginação com carregamento progressivo.
- Sistema de busca estática com Pagefind.
- Sugestões de resultados durante a busca.
- Índices dinâmicos de franquias, jogos e coleções.
- Páginas dedicadas a livros traduzidos.
- Sumários hierárquicos e navegação entre capítulos.
- Validação de integridade dos relacionamentos entre publicações e livros.
- Scripts de auditoria, normalização e migração de metadados.
- Testes automatizados com Vitest.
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
- [Zod](https://zod.dev/)
- [Pagefind](https://pagefind.app/)
- [Pages CMS](https://pagescms.org/)
- [Fontsource](https://fontsource.org/)
- [Vitest](https://vitest.dev/)
- [Python](https://www.python.org/)
- [PyYAML](https://pyyaml.org/)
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
├── scripts/
│   ├── audit_books.py
│   ├── audit_metadata.py
│   ├── enrich_metadata.py
│   ├── migrate_books.py
│   └── normalize_metadata.py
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
│   │   ├── books/
│   │   │   ├── BookCard.astro
│   │   │   ├── BookContents.astro
│   │   │   └── BookNavigation.astro
│   │   ├── taxonomy/
│   │   │   ├── TaxonomyArticleList.astro
│   │   │   ├── TaxonomyCard.astro
│   │   │   ├── TaxonomyGrid.astro
│   │   │   └── TaxonomySection.astro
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
│   │   ├── articles/
│   │   └── books/
│   ├── data/
│   │   ├── categories.ts
│   │   ├── collections.ts
│   │   ├── credits.ts
│   │   ├── franchises.ts
│   │   ├── games.ts
│   │   └── navigation.ts
│   ├── layouts/
│   │   ├── ArticleLayout.astro
│   │   ├── BaseLayout.astro
│   │   ├── BookLayout.astro
│   │   ├── CategoryLayout.astro
│   │   └── TaxonomyLayout.astro
│   ├── pages/
│   │   ├── [category]/
│   │   │   └── [...page].astro
│   │   ├── indice/
│   │   │   ├── colecoes/
│   │   │   ├── jogos/
│   │   │   ├── livros/
│   │   │   │   └── [book].astro
│   │   │   ├── [franchise].astro
│   │   │   ├── index.astro
│   │   │   └── outras-franquias.astro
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
│   │   ├── books.ts
│   │   ├── search.ts
│   │   ├── slug.ts
│   │   └── taxonomy.ts
│   ├── consts.ts
│   └── content.config.ts
├── tests/
│   └── utils/
├── .gitattributes
├── .gitignore
├── .pages.yml
├── astro.config.mjs
├── package.json
├── package-lock.json
├── requirements.txt
├── tsconfig.json
└── README.md
```

## Executando localmente

### Pré-requisitos

- Node.js 22.23.4 ou superior.
- npm.
- Git.
- Python 3 e pip (opcionais, necessários para os scripts de manutenção do acervo).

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

| Comando              | Descrição                                              |
| -------------------- | ------------------------------------------------------ |
| `npm ci`             | Instala as dependências                                |
| `npm run dev`        | Inicia o servidor de desenvolvimento                   |
| `npm run build`      | Gera a versão estática de produção e o índice de busca |
| `npm run preview`    | Visualiza a versão de produção                         |
| `npm test`           | Executa os testes automatizados                        |
| `npm run test:watch` | Executa os testes em modo de monitoramento             |
| `npx astro sync`     | Sincroniza os tipos e as coleções de conteúdo          |

### Sistema de busca

O sistema de busca utiliza o Pagefind, que gera um índice estático das publicações durante a compilação do projeto.

Para testar a busca localmente com o índice atualizado, execute:

```bash
npm run build
npm run preview
```

## Gerenciamento de conteúdo

As publicações e os livros são armazenados em coleções de conteúdo do Astro:

- `src/content/articles/`: publicações individuais em Markdown ou MDX.
- `src/content/books/`: definições dos livros traduzidos e seus respectivos sumários.

Os metadados são definidos e validados em `src/content.config.ts`.

O projeto também possui integração com o Pages CMS para gerenciamento editorial das publicações por meio de uma interface gráfica.

### Scripts de manutenção

Os scripts Python auxiliam na organização, auditoria e preservação do acervo histórico.

Para instalar suas dependências:

```bash
pip install -r requirements.txt
```

| Script                  | Finalidade                                      |
| ----------------------- | ----------------------------------------------- |
| `audit_metadata.py`     | Audita os metadados das publicações             |
| `normalize_metadata.py` | Normaliza os metadados existentes               |
| `enrich_metadata.py`    | Complementa os metadados das publicações        |
| `audit_books.py`        | Verifica as referências nos sumários dos livros |
| `migrate_books.py`      | Migra publicações de coleções para livros       |

Os scripts de normalização, enriquecimento e migração utilizam o modo de simulação por padrão, permitindo verificar as alterações antes de aplicá-las.

Exemplo de auditoria dos livros:

```bash
python scripts/audit_books.py
```

Simulação da migração de livros:

```bash
python scripts/migrate_books.py
```

Aplicação da migração:

```bash
python scripts/migrate_books.py --apply
```

### Validação e testes

O projeto utiliza testes automatizados para verificar o funcionamento das funções responsáveis pelo gerenciamento das publicações, dos livros e dos índices temáticos.

```bash
npm test
```

A compilação também realiza verificações de integridade, incluindo:

- Validação dos metadados das coleções de conteúdo.
- Detecção de identificadores inválidos ou conflitantes nos índices temáticos.
- Verificação da associação entre franquias, jogos e coleções.
- Validação das referências entre livros e publicações.
- Detecção de referências duplicadas ou ausentes nos sumários.
- Verificação da compatibilidade entre as franquias dos livros e de seus capítulos.

Essas verificações ajudam a evitar a implantação de versões inconsistentes do site.

## Implantação

O projeto foi configurado para hospedagem no GitHub Pages, com compilação e implantação automatizadas por meio do GitHub Actions.

A compilação inclui a geração das páginas estáticas, a validação das coleções de conteúdo e a criação do índice de busca do Pagefind.

## Roadmap

- [x] Reconstrução da identidade visual.
- [x] Desenvolvimento da estrutura principal.
- [x] Migração do acervo histórico.
- [x] Implementação dos temas claro e escuro.
- [x] Implementação das páginas institucionais.
- [x] Paginação com carregamento progressivo.
- [x] Otimização inicial de desempenho e SEO.
- [x] Sistema de busca.
- [x] Integração com Pages CMS para gerenciamento de publicações.
- [x] Auditoria, normalização e enriquecimento dos metadados.
- [x] Páginas de franquias, jogos e coleções.
- [x] Implementação da infraestrutura de livros traduzidos.
- [x] Sumários hierárquicos e navegação entre capítulos.
- [x] Migração do primeiro livro traduzido.
- [x] Implementação de testes automatizados.
- [ ] Migração dos demais livros traduzidos.
- [ ] Integração do gerenciamento de livros ao Pages CMS.
- [ ] Armazenamento local das imagens do acervo.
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
