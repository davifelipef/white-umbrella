import { describe, expect, it, vi } from "vitest";

import { getCollection } from "astro:content";

import type { Article } from "../../src/utils/articles";

import {
    type Book,
    getPublishedBooks,
    getBookById,
    getBookUrl,
    getBooksByFranchise,
    getBooksByGame,
    getBookArticleIds,
    getBookArticles,
    getBookNavigation,
    validateBooks,
} from "../../src/utils/books";

vi.mock("astro:content", () => ({
    getCollection: vi.fn(),
}));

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
            category: "Traduções",
            author: "Autor de teste",
            pubDate: new Date("2026-01-01"),
            heroImageAlt: "",
            featured: false,
            draft: false,
            language: "pt-BR",
            franchise: "Silent Hill",
            book: "livro-teste",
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
                    title: "Capítulo 1",
                    article: "capitulo-1",
                },
            ],
            draft: false,
            ...metadata,
        },
    };
}

const book = createBook("livro-teste", {
    title: "Livro de Teste",
    games: [
        "Silent Hill",
        "Silent Hill 2",
        "Silent Hill 3",
    ],
    contents: [
        {
            title: "Prólogo",
            article: "prologo",
        },
        {
            title: "Primeira parte",
            article: "parte-1",
            items: [
                {
                    title: "Capítulo 1",
                    article: "capitulo-1",
                },
                {
                    title: "Capítulo não traduzido",
                },
                {
                    title: "Subseção",
                    items: [
                        {
                            title: "Capítulo 2",
                            article: "capitulo-2",
                        },
                    ],
                },
            ],
        },
        {
            title: "Epílogo",
            article: "epilogo",
        },
    ],
});

const anotherBook = createBook("outro-livro", {
    title: "Outro Livro",
    franchise: "Resident Evil",
    games: ["Resident Evil 2"],
});

const draftBook = createBook("livro-rascunho", {
    title: "Livro em Rascunho",
    draft: true,
    games: ["Jogo de Rascunho"],
});

const books = [
    book,
    anotherBook,
    draftBook,
];

const articles = [
    createArticle("capitulo-2"),
    createArticle("epilogo"),
    createArticle("prologo"),
    createArticle("capitulo-1"),
    createArticle("parte-1"),
];

describe("getPublishedBooks", () => {
    it("retorna somente livros publicados em ordem alfabética", async () => {
        const mockGetCollection = vi.mocked(getCollection);

        mockGetCollection.mockImplementationOnce(
            async (
                _collection: string,
                filter?: (entry: Book) => boolean
            ) => {
                const entries = [
                    anotherBook,
                    draftBook,
                    book,
                ];

                return entries.filter(
                    (entry) => !filter || filter(entry)
                );
            }
        );

        expect(await getPublishedBooks()).toEqual([
            book,
            anotherBook,
        ]);

        expect(getCollection).toHaveBeenCalledWith(
            "books",
            expect.any(Function)
        );
    });

    it("retorna uma lista vazia quando não existem livros", async () => {
        vi.mocked(getCollection).mockResolvedValueOnce([]);

        expect(await getPublishedBooks()).toEqual([]);
    });
});

describe("Consultas de livros", () => {
    it("localiza um livro pelo identificador", () => {
        expect(
            getBookById(books, "livro-teste")
        ).toBe(book);
    });

    it("retorna undefined para um livro inexistente", () => {
        expect(
            getBookById(books, "inexistente")
        ).toBeUndefined();
    });

    it("ignora livros em rascunho", () => {
        expect(
            getBookById(books, "livro-rascunho")
        ).toBeUndefined();
    });

    it("gera a URL do livro respeitando a base do site", () => {
        const base = import.meta.env.BASE_URL.replace(
            /\/$/,
            ""
        );

        expect(getBookUrl(book)).toBe(
            `${base}/indice/livros/livro-teste/`
        );
    });

    it("retorna os livros de uma franquia", () => {
        expect(
            getBooksByFranchise(books, "Silent Hill")
        ).toEqual([book]);
    });

    it("retorna os livros associados a um jogo", () => {
        expect(
            getBooksByGame(books, "Silent Hill 3")
        ).toEqual([book]);
    });

    it("ignora livros em rascunho nas consultas por jogo", () => {
        expect(
            getBooksByGame(books, "Jogo de Rascunho")
        ).toEqual([]);
    });

    it("retorna listas vazias para classificações inexistentes", () => {
        expect(
            getBooksByFranchise(books, "Inexistente")
        ).toEqual([]);

        expect(
            getBooksByGame(books, "Inexistente")
        ).toEqual([]);
    });

    it("considera espaços excedentes nos metadados", () => {
        const entry = createBook("espacos", {
            franchise: " Silent Hill ",
            games: [" Silent Hill 2 "],
        });

        expect(
            getBooksByFranchise([entry], "Silent Hill")
        ).toEqual([entry]);

        expect(
            getBooksByGame([entry], "Silent Hill 2")
        ).toEqual([entry]);
    });
});

describe("Sumário dos livros", () => {
    it("extrai as referências respeitando a hierarquia e a ordem", () => {
        expect(getBookArticleIds(book)).toEqual([
            "prologo",
            "parte-1",
            "capitulo-1",
            "capitulo-2",
            "epilogo",
        ]);
    });

    it("ignora conteúdos sem publicação associada", () => {
        const entry = createBook("sem-traducoes", {
            contents: [
                {
                    title: "Capítulo não traduzido",
                },
                {
                    title: "Seção",
                    items: [
                        {
                            title: "Outro capítulo não traduzido",
                        },
                    ],
                },
            ],
        });

        expect(getBookArticleIds(entry)).toEqual([]);
    });

    it("retorna as publicações na ordem do sumário", () => {
        expect(
            getBookArticles(book, articles).map(
                (article) => article.id
            )
        ).toEqual([
            "prologo",
            "parte-1",
            "capitulo-1",
            "capitulo-2",
            "epilogo",
        ]);
    });

    it("rejeita referências a publicações inexistentes", () => {
        expect(() =>
            getBookArticles(book, [])
        ).toThrow(/Publicação não encontrada/);
    });

    it("rejeita referências a publicações em rascunho", () => {
        const entries = articles.map((article) =>
            article.id === "prologo"
                ? {
                    ...article,
                    data: {
                        ...article.data,
                        draft: true,
                    },
                }
                : article
        );

        expect(() =>
            getBookArticles(book, entries)
        ).toThrow(/Publicação não encontrada/);
    });
});

describe("Navegação dos livros", () => {
    it("retorna somente a próxima publicação no início do livro", () => {
        const navigation = getBookNavigation(
            createArticle("prologo"),
            books,
            articles
        );

        expect(navigation?.book).toBe(book);
        expect(navigation?.previous).toBeUndefined();
        expect(navigation?.next?.id).toBe("parte-1");
    });

    it("retorna a publicação anterior e a próxima", () => {
        const navigation = getBookNavigation(
            createArticle("parte-1"),
            books,
            articles
        );

        expect(navigation?.previous?.id).toBe("prologo");
        expect(navigation?.next?.id).toBe("capitulo-1");
    });

    it("ignora conteúdos não traduzidos durante a navegação", () => {
        const navigation = getBookNavigation(
            createArticle("capitulo-1"),
            books,
            articles
        );

        expect(navigation?.previous?.id).toBe("parte-1");
        expect(navigation?.next?.id).toBe("capitulo-2");
    });

    it("retorna somente a publicação anterior no final do livro", () => {
        const navigation = getBookNavigation(
            createArticle("epilogo"),
            books,
            articles
        );

        expect(navigation?.previous?.id).toBe("capitulo-2");
        expect(navigation?.next).toBeUndefined();
    });

    it("retorna somente o livro quando existe uma única publicação", () => {
        const singleBook = createBook("livro-unico", {
            contents: [
                {
                    title: "Capítulo único",
                    article: "capitulo-unico",
                },
            ],
        });

        const article = createArticle("capitulo-unico", {
            book: "livro-unico",
        });

        const navigation = getBookNavigation(
            article,
            [singleBook],
            [article]
        );

        expect(navigation?.book).toBe(singleBook);
        expect(navigation?.previous).toBeUndefined();
        expect(navigation?.next).toBeUndefined();
    });

    it("retorna undefined para publicações independentes", () => {
        expect(
            getBookNavigation(
                createArticle("independente", {
                    book: undefined,
                }),
                books,
                articles
            )
        ).toBeUndefined();
    });

    it("retorna undefined para publicações em rascunho", () => {
        expect(
            getBookNavigation(
                createArticle("prologo", {
                    draft: true,
                }),
                books,
                articles
            )
        ).toBeUndefined();
    });

    it("rejeita publicações associadas a livros inexistentes", () => {
        expect(() =>
            getBookNavigation(
                createArticle("prologo", {
                    book: "inexistente",
                }),
                books,
                articles
            )
        ).toThrow(/Livro não encontrado/);
    });

    it("rejeita publicações associadas a livros em rascunho", () => {
        expect(() =>
            getBookNavigation(
                createArticle("prologo", {
                    book: "livro-rascunho",
                }),
                books,
                articles
            )
        ).toThrow(/Livro não encontrado/);
    });

    it("rejeita publicações ausentes do sumário", () => {
        expect(() =>
            getBookNavigation(
                createArticle("ausente"),
                books,
                articles
            )
        ).toThrow(/Publicação ausente do sumário/);
    });
});

describe("Validação dos livros", () => {
    it("aceita relacionamentos válidos", () => {
        expect(() =>
            validateBooks([book], articles)
        ).not.toThrow();
    });

    it("aceita uma biblioteca vazia", () => {
        expect(() =>
            validateBooks([], [])
        ).not.toThrow();
    });

    it("aceita livros sem conteúdos traduzidos", () => {
        const entry = createBook("sem-traducoes", {
            contents: [
                {
                    title: "Capítulo não traduzido",
                },
            ],
        });

        expect(() =>
            validateBooks([entry], [])
        ).not.toThrow();
    });

    it("ignora livros em rascunho", () => {
        expect(() =>
            validateBooks(
                [book, draftBook],
                articles
            )
        ).not.toThrow();
    });

    it("ignora publicações em rascunho não referenciadas", () => {
        expect(() =>
            validateBooks([book], [
                ...articles,
                createArticle("rascunho", {
                    draft: true,
                    book: "inexistente",
                }),
            ])
        ).not.toThrow();
    });

    it("rejeita identificadores inválidos", () => {
        expect(() =>
            validateBooks(
                [createBook("Livro Inválido")],
                []
            )
        ).toThrow(/Identificador de livro inválido/);
    });

    it("rejeita identificadores duplicados", () => {
        expect(() =>
            validateBooks(
                [book, book],
                articles
            )
        ).toThrow(/Identificador de livro duplicado/);
    });

    it("rejeita referências a publicações inexistentes", () => {
        expect(() =>
            validateBooks([book], [])
        ).toThrow(/Publicação não encontrada/);
    });

    it("rejeita referências duplicadas no mesmo livro", () => {
        const entry = createBook("livro-teste", {
            contents: [
                {
                    title: "Capítulo 1",
                    article: "capitulo-1",
                },
                {
                    title: "Capítulo repetido",
                    article: "capitulo-1",
                },
            ],
        });

        expect(() =>
            validateBooks(
                [entry],
                [createArticle("capitulo-1")]
            )
        ).toThrow(/Referência duplicada/);
    });

    it("rejeita uma publicação referenciada por livros diferentes", () => {
        const first = createBook("livro-teste");
        const second = createBook("segundo-livro");

        expect(() =>
            validateBooks(
                [first, second],
                [createArticle("capitulo-1")]
            )
        ).toThrow(/Referência duplicada/);
    });

    it("rejeita associações incorretas entre livros e publicações", () => {
        const entry = createBook("livro-teste");

        expect(() =>
            validateBooks(
                [entry],
                [
                    createArticle("capitulo-1", {
                        book: "outro-livro",
                    }),
                ]
            )
        ).toThrow(/Associação incorreta/);
    });

    it("rejeita publicações sem associação ao livro", () => {
        const entry = createBook("livro-teste");

        expect(() =>
            validateBooks(
                [entry],
                [
                    createArticle("capitulo-1", {
                        book: undefined,
                    }),
                ]
            )
        ).toThrow(/Associação incorreta/);
    });

    it("rejeita franquias incompatíveis", () => {
        const entry = createBook("livro-teste");

        expect(() =>
            validateBooks(
                [entry],
                [
                    createArticle("capitulo-1", {
                        franchise: "Resident Evil",
                    }),
                ]
            )
        ).toThrow(/Franquia incompatível/);
    });

    it("rejeita associações simultâneas a livros e coleções", () => {
        const entry = createBook("livro-teste");

        expect(() =>
            validateBooks(
                [entry],
                [
                    createArticle("capitulo-1", {
                        collection: "Coleção de Teste",
                    }),
                ]
            )
        ).toThrow(/simultaneamente/);
    });

    it("rejeita publicações associadas a livros inexistentes", () => {
        expect(() =>
            validateBooks(
                [],
                [createArticle("capitulo-1")]
            )
        ).toThrow(/Livro inexistente ou em rascunho/);
    });

    it("rejeita publicações associadas a livros em rascunho", () => {
        expect(() =>
            validateBooks(
                [draftBook],
                [
                    createArticle("capitulo-1", {
                        book: "livro-rascunho",
                    }),
                ]
            )
        ).toThrow(/Livro inexistente ou em rascunho/);
    });

    it("rejeita publicações ausentes do sumário", () => {
        expect(() =>
            validateBooks(
                [book],
                [
                    ...articles,
                    createArticle("ausente"),
                ]
            )
        ).toThrow(/Publicação ausente do sumário/);
    });
});