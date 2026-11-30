import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

import type { Article } from "../../src/utils/articles";

import {
    buildTaxonomy,
    getFeaturedFranchises,
    getOtherFranchises,
    getArticlesByFranchise,
    getArticlesByGame,
    getArticlesByCollection,
} from "../../src/utils/taxonomy";

const contentDirectory = join(
    process.cwd(),
    "src",
    "content",
    "articles"
);

function loadArticles(directory: string): Article[] {
    const entries = readdirSync(directory, {
        withFileTypes: true,
    });

    return entries.flatMap((entry): Article[] => {
        const path = join(directory, entry.name);

        if (entry.isDirectory()) {
            return loadArticles(path);
        }

        if (!entry.isFile() || !/\.(md|mdx)$/.test(entry.name)) {
            return [];
        }

        const raw = readFileSync(path, "utf-8");
        const { data, content } = matter(raw);

        return [{
            id: entry.name.replace(/\.(md|mdx)$/, ""),
            collection: "articles",
            body: content,
            data: {
                heroImageAlt: "",
                featured: false,
                draft: false,
                language: "pt-BR",
                tags: [],
                legacyCategories: [],
                ...data,
                title: data.title,
                description: data.description,
                category: data.category,
                author: data.author,
                pubDate: new Date(data.pubDate),
            } as Article["data"],
        }];
    });
}

const articles = loadArticles(contentDirectory);

const published = articles.filter(
    (article) => !article.data.draft
);

const taxonomy = buildTaxonomy(articles);

describe("Integração com o acervo", () => {
    it("encontra publicações no diretório de conteúdo", () => {
        expect(articles.length).toBeGreaterThan(0);
    });

    it("encontra publicações que não são rascunhos", () => {
        expect(published.length).toBeGreaterThan(0);
    });

    it("constrói a taxonomia sem inconsistências", () => {
        expect(() => buildTaxonomy(articles)).not.toThrow();
    });

    it("identifica franquias no acervo", () => {
        expect(taxonomy.franchises.length).toBeGreaterThan(0);
    });

    it("identifica jogos no acervo", () => {
        expect(taxonomy.games.length).toBeGreaterThan(0);
    });

    it("identifica coleções no acervo", () => {
        expect(taxonomy.collections.length).toBeGreaterThan(0);
    });

    it("mantém Resident Evil e Silent Hill como franquias de destaque", () => {
        expect(
            getFeaturedFranchises(taxonomy).map(
                (franchise) => franchise.name
            )
        ).toEqual([
            "Resident Evil",
            "Silent Hill",
        ]);
    });

    it("identifica outras franquias", () => {
        expect(
            getOtherFranchises(taxonomy).length
        ).toBeGreaterThan(0);
    });

    it("garante que todas as franquias possuem publicações", () => {
        for (const franchise of taxonomy.franchises) {
            expect(
                getArticlesByFranchise(
                    published,
                    franchise.name
                ).length
            ).toBeGreaterThan(0);
        }
    });

    it("garante que todos os jogos possuem publicações", () => {
        for (const game of taxonomy.games) {
            expect(
                getArticlesByGame(
                    published,
                    game.name
                ).length
            ).toBeGreaterThan(0);
        }
    });

    it("garante que todas as coleções possuem publicações", () => {
        for (const collection of taxonomy.collections) {
            expect(
                getArticlesByCollection(
                    published,
                    collection.name
                ).length
            ).toBeGreaterThan(0);
        }
    });

    it("garante que todos os jogos possuem franquias válidas", () => {
        const franchises = new Set(
            taxonomy.franchises.map(
                (franchise) => franchise.name
            )
        );

        for (const game of taxonomy.games) {
            expect(franchises.has(game.franchise)).toBe(true);
        }
    });

    it("garante que todas as coleções possuem franquias válidas", () => {
        const franchises = new Set(
            taxonomy.franchises.map(
                (franchise) => franchise.name
            )
        );

        for (const collection of taxonomy.collections) {
            expect(
                franchises.has(collection.franchise)
            ).toBe(true);
        }
    });

    it("garante que os índices correspondem aos metadados publicados", () => {
        const fields = [
            "franchise",
            "game",
            "collection",
        ] as const;

        const indexes = [
            taxonomy.franchises,
            taxonomy.games,
            taxonomy.collections,
        ];

        fields.forEach((field, index) => {
            const expected = new Set(
                published
                    .map((article) => article.data[field]?.trim())
                    .filter(Boolean)
            );

            const actual = new Set(
                indexes[index].map((entry) => entry.name)
            );

            expect(actual).toEqual(expected);
        });
    });
});

console.log("\n=== AUDITORIA DO ACERVO ===\n");

console.table({
    "Arquivos encontrados": articles.length,
    "Publicações": published.length,
    "Rascunhos": articles.length - published.length,
    "Franquias": taxonomy.franchises.length,
    "Jogos": taxonomy.games.length,
    "Coleções": taxonomy.collections.length,
});

console.log("\n=== FRANQUIAS ===\n");

console.table(
    taxonomy.franchises.map((franchise) => ({
        name: franchise.name,
        slug: franchise.slug,
        featured: franchise.featured,
        articles: getArticlesByFranchise(
            published,
            franchise.name
        ).length,
    }))
);

console.log("\n=== JOGOS ===\n");

console.table(
    taxonomy.games.map((game) => ({
        name: game.name,
        slug: game.slug,
        franchise: game.franchise,
        articles: getArticlesByGame(
            published,
            game.name
        ).length,
    }))
);

console.log("\n=== COLEÇÕES ===\n");

console.table(
    taxonomy.collections.map((collection) => ({
        name: collection.name,
        slug: collection.slug,
        franchise: collection.franchise,
        articles: getArticlesByCollection(
            published,
            collection.name
        ).length,
    }))
);