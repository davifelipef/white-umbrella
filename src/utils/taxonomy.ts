import type { Article } from "./articles";
import type { Book } from "./books";

import {
    getFranchise,
    type Franchise,
} from "../data/franchises";

import {
    getGame,
    type Game,
} from "../data/games";

import {
    getCollection,
    type Collection,
} from "../data/collections";

export interface Taxonomy {
    franchises: Franchise[];
    games: Game[];
    collections: Collection[];
    books: Book[];
}

interface TaxonomyEntry {
    name: string;
    slug: string;
}

interface FranchiseEntry extends TaxonomyEntry {
    franchise: string;
}

const collator = new Intl.Collator("pt-BR", {
    sensitivity: "base",
    numeric: true,
});

const reservedFranchiseSlugs = new Set([
    "jogos",
    "colecoes",
    "livros",
    "outras-franquias",
]);

function sortByName<T extends TaxonomyEntry>(entries: T[]): T[] {
    return entries.sort((a, b) =>
        collator.compare(a.name, b.name)
    );
}

function validateSlugs(
    entries: TaxonomyEntry[],
    type: string,
    reservedSlugs: Set<string> = new Set()
): void {
    const slugs = new Map<string, string>();

    for (const entry of entries) {
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) {
            throw new Error(
                `Slug inválido em ${type}: "${entry.name}" (${entry.slug}).`
            );
        }

        if (reservedSlugs.has(entry.slug)) {
            throw new Error(
                `Slug reservado em ${type}: "${entry.slug}".`
            );
        }

        const existing = slugs.get(entry.slug);

        if (existing !== undefined && existing !== entry.name) {
            throw new Error(
                `Colisão de slugs em ${type}: ` +
                `"${existing}" e "${entry.name}" ` +
                `utilizam "${entry.slug}".`
            );
        }

        slugs.set(entry.slug, entry.name);
    }
}

function registerEntry<T extends FranchiseEntry>(
    entries: Map<string, T>,
    entry: T,
    type: string,
    sourceId: string
): void {
    const existing = entries.get(entry.name);

    if (existing && existing.franchise !== entry.franchise) {
        throw new Error(
            `Associação inconsistente em ${type}: ` +
            `"${entry.name}" está associado às franquias ` +
            `"${existing.franchise}" e "${entry.franchise}". ` +
            `Origem: ${sourceId}.`
        );
    }

    entries.set(entry.name, entry);
}

export function buildTaxonomy(
    articles: Article[],
    books: Book[] = []
): Taxonomy {
    const franchises = new Map<string, Franchise>();
    const games = new Map<string, Game>();
    const collections = new Map<string, Collection>();

    for (const article of articles) {
        if (article.data.draft) {
            continue;
        }

        const franchise = article.data.franchise?.trim();
        const game = article.data.game?.trim();
        const collection = article.data.collection?.trim();
        const book = article.data.book?.trim();

        if (!franchise) {
            if (game || collection || book) {
                throw new Error(
                    `Publicação com jogo, coleção ou livro sem franquia: ` +
                    `${article.id}.`
                );
            }

            continue;
        }

        franchises.set(franchise, getFranchise(franchise));

        if (game) {
            registerEntry(
                games,
                getGame(game, franchise),
                "jogos",
                article.id
            );
        }

        if (collection) {
            registerEntry(
                collections,
                getCollection(collection, franchise),
                "coleções",
                article.id
            );
        }
    }

    const publishedBooks = books
        .filter((book) => !book.data.draft)
        .sort((a, b) =>
            collator.compare(a.data.title, b.data.title)
        );

    // Registrar franquias e jogos associados aos livros.
    for (const book of publishedBooks) {
        const franchise = book.data.franchise.trim();

        if (!franchise) {
            throw new Error(
                `Livro sem franquia: ${book.id}.`
            );
        }

        franchises.set(
            franchise,
            getFranchise(franchise)
        );

        for (const name of book.data.games) {
            const game = name.trim();

            if (!game) {
                throw new Error(
                    `Jogo inválido no livro: ${book.id}.`
                );
            }

            registerEntry(
                games,
                getGame(game, franchise),
                "jogos",
                `livro:${book.id}`
            );
        }
    }

    const taxonomy: Taxonomy = {
        franchises: sortByName([...franchises.values()]),
        games: sortByName([...games.values()]),
        collections: sortByName([...collections.values()]),
        books: publishedBooks,
    };

    validateSlugs(
        taxonomy.franchises,
        "franquias",
        reservedFranchiseSlugs
    );

    validateSlugs(taxonomy.games, "jogos");
    validateSlugs(taxonomy.collections, "coleções");

    return taxonomy;
}

export function getFeaturedFranchises(
    taxonomy: Taxonomy
): Franchise[] {
    return taxonomy.franchises.filter(
        (franchise) => franchise.featured
    );
}

export function getOtherFranchises(
    taxonomy: Taxonomy
): Franchise[] {
    return taxonomy.franchises.filter(
        (franchise) => !franchise.featured
    );
}

export function getFranchiseBySlug(
    taxonomy: Taxonomy,
    slug: string
): Franchise | undefined {
    return taxonomy.franchises.find(
        (franchise) => franchise.slug === slug
    );
}

export function getGameBySlug(
    taxonomy: Taxonomy,
    slug: string
): Game | undefined {
    return taxonomy.games.find(
        (game) => game.slug === slug
    );
}

export function getCollectionBySlug(
    taxonomy: Taxonomy,
    slug: string
): Collection | undefined {
    return taxonomy.collections.find(
        (collection) => collection.slug === slug
    );
}

export function getGamesByFranchise(
    taxonomy: Taxonomy,
    franchise: string
): Game[] {
    return taxonomy.games.filter(
        (game) => game.franchise === franchise
    );
}

export function getCollectionsByFranchise(
    taxonomy: Taxonomy,
    franchise: string
): Collection[] {
    return taxonomy.collections.filter(
        (collection) => collection.franchise === franchise
    );
}

export function getArticlesByFranchise(
    articles: Article[],
    franchise: string
): Article[] {
    return articles.filter(
        (article) =>
            !article.data.draft &&
            article.data.franchise?.trim() === franchise
    );
}

export function getArticlesByGame(
    articles: Article[],
    game: string
): Article[] {
    return articles.filter(
        (article) =>
            !article.data.draft &&
            article.data.game?.trim() === game
    );
}

export function getArticlesByCollection(
    articles: Article[],
    collection: string
): Article[] {
    return articles.filter(
        (article) =>
            !article.data.draft &&
            article.data.collection?.trim() === collection
    );
}