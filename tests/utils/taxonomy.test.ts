import { describe, expect, it } from "vitest";

import type { Article } from "../../src/utils/articles";
import type { Book } from "../../src/utils/books";

import {
    buildTaxonomy,
    getFeaturedFranchises,
    getOtherFranchises,
    getFranchiseBySlug,
    getGameBySlug,
    getCollectionBySlug,
    getGamesByFranchise,
    getCollectionsByFranchise,
    getArticlesByFranchise,
    getArticlesByGame,
    getArticlesByCollection,
} from "../../src/utils/taxonomy";

function createArticle(
    id: string,
    metadata: Partial<Article["data"]> = {}
): Article {
    return {
        id,
        collection: "articles",
        body: "Conteúdo de teste.",
        data: {
            title: `Publicação ${id}`,
            description: "Descrição de teste.",
            category: "Artigos",
            author: "Autor de teste",
            pubDate: new Date("2026-01-01"),
            heroImageAlt: "",
            featured: false,
            draft: false,
            language: "pt-BR",
            tags: [],
            legacyCategories: [],
            ...metadata,
        },
    };
}

function createBook(
    id: string,
    metadata: Partial<Book["data"]> = {}
): Book {
    return {
        id,
        collection: "books",
        body: "",
        data: {
            title: `Livro ${id}`,
            description: "Descrição de teste.",
            franchise: "Silent Hill",
            games: [],
            coverImageAlt: "",
            translationCredits: [],
            contents: [
                {
                    title: "Capítulo de teste",
                    article: "capitulo-teste",
                },
            ],
            draft: false,
            ...metadata,
        },
    };
}

const articles: Article[] = [
    createArticle("resident-evil-1", {
        franchise: "Resident Evil",
        game: "Resident Evil/Biohazard",
        collection: "Files Traduzidos (Resident Evil)",
    }),

    createArticle("resident-evil-2", {
        franchise: "Resident Evil",
        game: "Resident Evil 2",
        collection: "Files Traduzidos (Resident Evil)",
    }),

    createArticle("silent-hill-1", {
        franchise: "Silent Hill",
        game: "Silent Hill 2",
        collection: "Livro das Memórias Perdidas",
    }),

    createArticle("silent-hill-2", {
        franchise: "Silent Hill",
        game: "Silent Hill 2",
    }),

    createArticle("dino-crisis-1", {
        franchise: "Dino Crisis",
        game: "Dino Crisis 2",
        collection: "Dino Crisis Archives",
    }),

    createArticle("sem-classificacao"),

    createArticle("rascunho", {
        franchise: "Franquia de Rascunho",
        game: "Jogo de Rascunho",
        collection: "Coleção de Rascunho",
        draft: true,
    }),
];

describe("buildTaxonomy", () => {
    it("gera uma taxonomia vazia quando não existem publicações", () => {
        expect(buildTaxonomy([])).toEqual({
            franchises: [],
            games: [],
            collections: [],
            books: [],
        });
    });

    it("identifica todas as franquias publicadas", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(taxonomy.franchises).toHaveLength(3);
    });

    it("identifica todos os jogos sem duplicações", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(taxonomy.games).toHaveLength(4);
    });

    it("identifica todas as coleções sem duplicações", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(taxonomy.collections).toHaveLength(3);
    });

    it("gera automaticamente uma franquia não cadastrada", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(
            getFranchiseBySlug(taxonomy, "dino-crisis")
        ).toMatchObject({
            name: "Dino Crisis",
            featured: false,
        });
    });

    it("gera automaticamente um jogo não cadastrado", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(
            getGameBySlug(taxonomy, "dino-crisis-2")
        ).toMatchObject({
            name: "Dino Crisis 2",
            franchise: "Dino Crisis",
        });
    });

    it("gera automaticamente uma coleção não cadastrada", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(
            getCollectionBySlug(taxonomy, "dino-crisis-archives")
        ).toMatchObject({
            name: "Dino Crisis Archives",
            franchise: "Dino Crisis",
        });
    });

    it("preserva os slugs personalizados", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(
            getGameBySlug(taxonomy, "resident-evil")?.name
        ).toBe("Resident Evil/Biohazard");

        expect(
            getCollectionBySlug(
                taxonomy,
                "resident-evil-files-traduzidos"
            )?.name
        ).toBe("Files Traduzidos (Resident Evil)");
    });

    it("ignora publicações em rascunho", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(
            getFranchiseBySlug(taxonomy, "franquia-de-rascunho")
        ).toBeUndefined();

        expect(
            getGameBySlug(taxonomy, "jogo-de-rascunho")
        ).toBeUndefined();

        expect(
            getCollectionBySlug(taxonomy, "colecao-de-rascunho")
        ).toBeUndefined();
    });

    it("permite publicações sem classificação temática", () => {
        const taxonomy = buildTaxonomy([
            createArticle("sem-classificacao"),
        ]);

        expect(taxonomy).toEqual({
            franchises: [],
            games: [],
            collections: [],
            books: [],
        });
    });

    it("remove espaços excedentes dos metadados", () => {
        const taxonomy = buildTaxonomy([
            createArticle("espacos", {
                franchise: "  Resident Evil  ",
                game: "  Resident Evil 2  ",
                collection: "  Resident Evil Archives  ",
            }),
        ]);

        expect(taxonomy.franchises[0]?.name).toBe("Resident Evil");
        expect(taxonomy.games[0]?.name).toBe("Resident Evil 2");
        expect(taxonomy.collections[0]?.name).toBe(
            "Resident Evil Archives"
        );
    });

    it("ordena as franquias alfabeticamente", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(
            taxonomy.franchises.map((franchise) => franchise.name)
        ).toEqual([
            "Dino Crisis",
            "Resident Evil",
            "Silent Hill",
        ]);
    });

    it("ordena os jogos alfabeticamente", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(
            taxonomy.games.map((game) => game.name)
        ).toEqual([
            "Dino Crisis 2",
            "Resident Evil 2",
            "Resident Evil/Biohazard",
            "Silent Hill 2",
        ]);
    });

    it("ordena as coleções alfabeticamente", () => {
        const taxonomy = buildTaxonomy(articles);

        expect(
            taxonomy.collections.map((collection) => collection.name)
        ).toEqual([
            "Dino Crisis Archives",
            "Files Traduzidos (Resident Evil)",
            "Livro das Memórias Perdidas",
        ]);
    });
});

describe("Validação da taxonomia", () => {
    it("rejeita um jogo sem franquia", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("invalido", {
                    game: "Resident Evil 2",
                }),
            ])
        ).toThrow(/sem franquia/);
    });

    it("rejeita uma coleção sem franquia", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("invalido", {
                    collection: "Resident Evil Archives",
                }),
            ])
        ).toThrow(/sem franquia/);
    });

    it("detecta colisões de slugs entre franquias", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("a", {
                    franchise: "Dino Crisis",
                }),
                createArticle("b", {
                    franchise: "Dino-Crisis",
                }),
            ])
        ).toThrow(/Colisão de slugs/);
    });

    it("detecta colisões de slugs entre jogos", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("a", {
                    franchise: "Resident Evil",
                    game: "Resident Evil/Biohazard",
                }),
                createArticle("b", {
                    franchise: "Resident Evil",
                    game: "Resident Evil",
                }),
            ])
        ).toThrow(/Colisão de slugs/);
    });

    it("detecta colisões de slugs entre coleções", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("a", {
                    franchise: "Dino Crisis",
                    collection: "Dino Crisis Archives",
                }),
                createArticle("b", {
                    franchise: "Dino Crisis",
                    collection: "Dino-Crisis Archives",
                }),
            ])
        ).toThrow(/Colisão de slugs/);
    });

    it("rejeita slugs inválidos", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("invalido", {
                    franchise: "!!!",
                }),
            ])
        ).toThrow(/Slug inválido/);
    });

    it.each([
        "Jogos",
        "Coleções",
        "Livros",
        "Outras Franquias",
    ])('rejeita o slug reservado de "%s"', (franchise) => {
        expect(() =>
            buildTaxonomy([
                createArticle("reservado", {
                    franchise,
                }),
            ])
        ).toThrow(/Slug reservado/);
    });

    it("rejeita um jogo associado a franquias diferentes", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("a", {
                    franchise: "Resident Evil",
                    game: "Resident Evil 2",
                }),
                createArticle("b", {
                    franchise: "Silent Hill",
                    game: "Resident Evil 2",
                }),
            ])
        ).toThrow(/Associação inconsistente/);
    });

    it("rejeita uma coleção associada a franquias diferentes", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("a", {
                    franchise: "Resident Evil",
                    collection: "Resident Evil Archives",
                }),
                createArticle("b", {
                    franchise: "Silent Hill",
                    collection: "Resident Evil Archives",
                }),
            ])
        ).toThrow(/Associação inconsistente/);
    });

    it("ignora metadados inválidos em rascunhos", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("rascunho-invalido", {
                    game: "Jogo sem franquia",
                    draft: true,
                }),
            ])
        ).not.toThrow();
    });
});

describe("Consultas da taxonomia", () => {
    const taxonomy = buildTaxonomy(articles);

    it("retorna as franquias de destaque", () => {
        expect(
            getFeaturedFranchises(taxonomy).map(
                (franchise) => franchise.name
            )
        ).toEqual([
            "Resident Evil",
            "Silent Hill",
        ]);
    });

    it("retorna as demais franquias", () => {
        expect(
            getOtherFranchises(taxonomy).map(
                (franchise) => franchise.name
            )
        ).toEqual(["Dino Crisis"]);
    });

    it("localiza uma franquia pelo slug", () => {
        expect(
            getFranchiseBySlug(taxonomy, "resident-evil")?.name
        ).toBe("Resident Evil");
    });

    it("localiza um jogo pelo slug", () => {
        expect(
            getGameBySlug(taxonomy, "silent-hill-2")?.name
        ).toBe("Silent Hill 2");
    });

    it("localiza uma coleção pelo slug", () => {
        expect(
            getCollectionBySlug(
                taxonomy,
                "livro-das-memorias-perdidas"
            )?.name
        ).toBe("Livro das Memórias Perdidas");
    });

    it("retorna undefined para slugs inexistentes", () => {
        expect(
            getFranchiseBySlug(taxonomy, "inexistente")
        ).toBeUndefined();

        expect(
            getGameBySlug(taxonomy, "inexistente")
        ).toBeUndefined();

        expect(
            getCollectionBySlug(taxonomy, "inexistente")
        ).toBeUndefined();
    });

    it("retorna os jogos de uma franquia", () => {
        expect(
            getGamesByFranchise(taxonomy, "Resident Evil")
        ).toHaveLength(2);
    });

    it("retorna as coleções de uma franquia", () => {
        expect(
            getCollectionsByFranchise(taxonomy, "Resident Evil")
        ).toHaveLength(1);
    });

    it("retorna as publicações de uma franquia", () => {
        expect(
            getArticlesByFranchise(articles, "Resident Evil")
        ).toHaveLength(2);
    });

    it("retorna as publicações de um jogo", () => {
        expect(
            getArticlesByGame(articles, "Silent Hill 2")
        ).toHaveLength(2);
    });

    it("retorna as publicações de uma coleção", () => {
        expect(
            getArticlesByCollection(
                articles,
                "Files Traduzidos (Resident Evil)"
            )
        ).toHaveLength(2);
    });

    it("exclui rascunhos das consultas de publicações", () => {
        expect(
            getArticlesByFranchise(
                articles,
                "Franquia de Rascunho"
            )
        ).toEqual([]);

        expect(
            getArticlesByGame(
                articles,
                "Jogo de Rascunho"
            )
        ).toEqual([]);

        expect(
            getArticlesByCollection(
                articles,
                "Coleção de Rascunho"
            )
        ).toEqual([]);
    });

    it("retorna listas vazias para classificações inexistentes", () => {
        expect(
            getGamesByFranchise(taxonomy, "Inexistente")
        ).toEqual([]);

        expect(
            getCollectionsByFranchise(taxonomy, "Inexistente")
        ).toEqual([]);

        expect(
            getArticlesByFranchise(articles, "Inexistente")
        ).toEqual([]);

        expect(
            getArticlesByGame(articles, "Inexistente")
        ).toEqual([]);

        expect(
            getArticlesByCollection(articles, "Inexistente")
        ).toEqual([]);
    });

    it("considera metadados com espaços excedentes nas consultas", () => {
        const entries = [
            createArticle("espacos", {
                franchise: " Resident Evil ",
                game: " Resident Evil 2 ",
                collection: " Resident Evil Archives ",
            }),
        ];

        expect(
            getArticlesByFranchise(entries, "Resident Evil")
        ).toHaveLength(1);

        expect(
            getArticlesByGame(entries, "Resident Evil 2")
        ).toHaveLength(1);

        expect(
            getArticlesByCollection(
                entries,
                "Resident Evil Archives"
            )
        ).toHaveLength(1);
    });
});

describe("Integração dos livros à taxonomia", () => {
    const books: Book[] = [
        createBook("livro-das-memorias-perdidas", {
            title: "Livro das Memórias Perdidas",
            franchise: "Silent Hill",
            games: [
                "Silent Hill",
                "Silent Hill 2",
                "Silent Hill 3",
            ],
        }),

        createBook("resident-evil-archives", {
            title: "Resident Evil Archives",
            franchise: "Resident Evil",
            games: [
                "Resident Evil/Biohazard",
                "Resident Evil 2",
            ],
        }),

        createBook("livro-rascunho", {
            title: "Livro em Rascunho",
            franchise: "Franquia de Rascunho",
            games: ["Jogo de Rascunho"],
            draft: true,
        }),
    ];

    it("inclui os livros publicados na taxonomia", () => {
        const taxonomy = buildTaxonomy(articles, books);

        expect(taxonomy.books).toHaveLength(2);
    });

    it("ordena os livros alfabeticamente", () => {
        const taxonomy = buildTaxonomy(
            articles,
            [...books].reverse()
        );

        expect(
            taxonomy.books.map((book) => book.data.title)
        ).toEqual([
            "Livro das Memórias Perdidas",
            "Resident Evil Archives",
        ]);
    });

    it("ignora livros em rascunho", () => {
        const taxonomy = buildTaxonomy(articles, books);

        expect(
            taxonomy.books.some(
                (book) => book.id === "livro-rascunho"
            )
        ).toBe(false);

        expect(
            getFranchiseBySlug(
                taxonomy,
                "franquia-de-rascunho"
            )
        ).toBeUndefined();

        expect(
            getGameBySlug(
                taxonomy,
                "jogo-de-rascunho"
            )
        ).toBeUndefined();
    });

    it("registra jogos associados exclusivamente a livros", () => {
        const taxonomy = buildTaxonomy(articles, books);

        expect(
            getGameBySlug(taxonomy, "silent-hill")
        ).toMatchObject({
            name: "Silent Hill",
            franchise: "Silent Hill",
        });

        expect(
            getGameBySlug(taxonomy, "silent-hill-3")
        ).toMatchObject({
            name: "Silent Hill 3",
            franchise: "Silent Hill",
        });
    });

    it("não duplica jogos associados a livros e publicações", () => {
        const taxonomy = buildTaxonomy(articles, books);

        expect(
            taxonomy.games.filter(
                (game) => game.name === "Silent Hill 2"
            )
        ).toHaveLength(1);

        expect(taxonomy.games).toHaveLength(6);
    });

    it("registra franquias associadas exclusivamente a livros", () => {
        const taxonomy = buildTaxonomy([], [
            createBook("livro-dino-crisis", {
                franchise: "Dino Crisis",
                games: ["Dino Crisis 2"],
            }),
        ]);

        expect(
            getFranchiseBySlug(taxonomy, "dino-crisis")
        ).toMatchObject({
            name: "Dino Crisis",
        });

        expect(
            getGameBySlug(taxonomy, "dino-crisis-2")
        ).toMatchObject({
            name: "Dino Crisis 2",
            franchise: "Dino Crisis",
        });
    });

    it("não registra livros como coleções", () => {
        const taxonomy = buildTaxonomy([], books);

        expect(taxonomy.collections).toEqual([]);
        expect(taxonomy.books).toHaveLength(2);
    });

    it("preserva as coleções convencionais", () => {
        const taxonomy = buildTaxonomy(articles, books);

        expect(taxonomy.collections).toHaveLength(3);
    });

    it("remove espaços excedentes dos metadados dos livros", () => {
        const taxonomy = buildTaxonomy([], [
            createBook("espacos", {
                franchise: " Silent Hill ",
                games: [" Silent Hill 3 "],
            }),
        ]);

        expect(taxonomy.franchises[0]?.name).toBe(
            "Silent Hill"
        );

        expect(taxonomy.games[0]?.name).toBe(
            "Silent Hill 3"
        );
    });

    it("rejeita livros sem franquia", () => {
        expect(() =>
            buildTaxonomy([], [
                createBook("invalido", {
                    franchise: "",
                }),
            ])
        ).toThrow(/Livro sem franquia/);
    });

    it("rejeita jogos inválidos associados a livros", () => {
        expect(() =>
            buildTaxonomy([], [
                createBook("invalido", {
                    games: [" "],
                }),
            ])
        ).toThrow(/Jogo inválido/);
    });

    it("rejeita publicações associadas a livros sem franquia", () => {
        expect(() =>
            buildTaxonomy([
                createArticle("invalido", {
                    book: "livro-teste",
                }),
            ])
        ).toThrow(/sem franquia/);
    });

    it("detecta conflitos entre jogos de livros e publicações", () => {
        expect(() =>
            buildTaxonomy(articles, [
                createBook("invalido", {
                    franchise: "Silent Hill",
                    games: ["Resident Evil 2"],
                }),
            ])
        ).toThrow(/Associação inconsistente/);
    });

    it("detecta colisões de slugs entre jogos de livros e publicações", () => {
        expect(() =>
            buildTaxonomy(articles, [
                createBook("invalido", {
                    franchise: "Resident Evil",
                    games: ["Resident Evil"],
                }),
            ])
        ).toThrow(/Colisão de slugs/);
    });

    it("rejeita franquias de livros com slugs reservados", () => {
        expect(() =>
            buildTaxonomy([], [
                createBook("invalido", {
                    franchise: "Livros",
                }),
            ])
        ).toThrow(/Slug reservado/);
    });

    it("ignora metadados inválidos em livros em rascunho", () => {
        expect(() =>
            buildTaxonomy([], [
                createBook("rascunho-invalido", {
                    franchise: "",
                    games: [""],
                    draft: true,
                }),
            ])
        ).not.toThrow();
    });
});