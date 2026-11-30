import { getCollection } from "astro:content";
import type { CollectionEntry } from "astro:content";
import type { Article } from "./articles";

export type Book = CollectionEntry<"books">;

export type BookContentItem =
    Book["data"]["contents"][number];

export interface BookNavigation {
    book: Book;
    previous?: Article;
    next?: Article;
}

const collator = new Intl.Collator("pt-BR", {
    sensitivity: "base",
    numeric: true,
});

export async function getPublishedBooks(): Promise<Book[]> {
    const books = await getCollection(
        "books",
        ({ data }) => !data.draft
    );

    return books.sort((a, b) =>
        collator.compare(a.data.title, b.data.title)
    );
}

export function getBookById(
    books: Book[],
    id: string
): Book | undefined {
    return books.find(
        (book) => !book.data.draft && book.id === id
    );
}

export function getBookUrl(book: Book): string {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");

    return `${base}/indice/livros/${book.id}/`;
}

export function getBooksByFranchise(
    books: Book[],
    franchise: string
): Book[] {
    return books.filter(
        (book) =>
            !book.data.draft &&
            book.data.franchise.trim() === franchise
    );
}

export function getBooksByGame(
    books: Book[],
    game: string
): Book[] {
    return books.filter(
        (book) =>
            !book.data.draft &&
            book.data.games.some(
                (name) => name.trim() === game
            )
    );
}

export function getBookArticleIds(book: Book): string[] {
    const articleIds: string[] = [];

    function visit(items: BookContentItem[]): void {
        for (const item of items) {
            if (item.article) {
                articleIds.push(item.article);
            }

            if (item.items) {
                visit(item.items);
            }
        }
    }

    visit(book.data.contents);

    return articleIds;
}

export function getBookArticles(
    book: Book,
    articles: Article[]
): Article[] {
    const articleMap = new Map(
        articles
            .filter((article) => !article.data.draft)
            .map((article) => [article.id, article])
    );

    return getBookArticleIds(book).map((id) => {
        const article = articleMap.get(id);

        if (!article) {
            throw new Error(
                `Publicação não encontrada no livro ` +
                `"${book.data.title}": ${id}.`
            );
        }

        return article;
    });
}

export function getBookNavigation(
    article: Article,
    books: Book[],
    articles: Article[]
): BookNavigation | undefined {
    if (article.data.draft || !article.data.book) {
        return undefined;
    }

    const book = getBookById(
        books,
        article.data.book
    );

    if (!book) {
        throw new Error(
            `Livro não encontrado: ${article.data.book}. ` +
            `Publicação: ${article.id}.`
        );
    }

    const orderedArticles = getBookArticles(
        book,
        articles
    );

    const index = orderedArticles.findIndex(
        (entry) => entry.id === article.id
    );

    if (index === -1) {
        throw new Error(
            `Publicação ausente do sumário do livro ` +
            `"${book.data.title}": ${article.id}.`
        );
    }

    return {
        book,
        previous: orderedArticles[index - 1],
        next: orderedArticles[index + 1],
    };
}

export function validateBooks(
    books: Book[],
    articles: Article[]
): void {
    const publishedBooks = books.filter(
        (book) => !book.data.draft
    );

    const publishedArticles = articles.filter(
        (article) => !article.data.draft
    );

    const bookIds = new Set<string>();
    const references = new Map<string, string>();

    for (const book of publishedBooks) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(book.id)) {
            throw new Error(
                `Identificador de livro inválido: ${book.id}.`
            );
        }

        if (bookIds.has(book.id)) {
            throw new Error(
                `Identificador de livro duplicado: ${book.id}.`
            );
        }

        bookIds.add(book.id);

        const bookArticles = getBookArticles(
            book,
            publishedArticles
        );

        for (const article of bookArticles) {
            const existing = references.get(article.id);

            if (existing !== undefined) {
                throw new Error(
                    `Referência duplicada à publicação ` +
                    `"${article.id}" nos livros ` +
                    `"${existing}" e "${book.id}".`
                );
            }

            references.set(article.id, book.id);

            if (article.data.book !== book.id) {
                throw new Error(
                    `Associação incorreta com o livro ` +
                    `"${book.id}": ${article.id}.`
                );
            }

            if (
                article.data.franchise?.trim() !==
                book.data.franchise.trim()
            ) {
                throw new Error(
                    `Franquia incompatível com o livro ` +
                    `"${book.id}": ${article.id}.`
                );
            }

            if (article.data.collection !== undefined) {
                throw new Error(
                    `Publicação associada simultaneamente ` +
                    `a livro e coleção: ${article.id}.`
                );
            }
        }
    }

    for (const article of publishedArticles) {
        if (!article.data.book) {
            continue;
        }

        if (!bookIds.has(article.data.book)) {
            throw new Error(
                `Livro inexistente ou em rascunho: ` +
                `${article.data.book}. ` +
                `Publicação: ${article.id}.`
            );
        }

        if (
            references.get(article.id) !== article.data.book
        ) {
            throw new Error(
                `Publicação ausente do sumário: ` +
                `${article.id}.`
            );
        }
    }
}