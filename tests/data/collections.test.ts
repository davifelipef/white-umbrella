import { describe, expect, it } from "vitest";

import {
    getCollection,
    getCollectionUrl,
} from "../../src/data/collections";

describe("getCollection", () => {
    it("retorna uma coleção com slug personalizado", () => {
        const collection = getCollection(
            "Files Traduzidos (Resident Evil)",
            "Resident Evil"
        );

        expect(collection).toEqual({
            name: "Files Traduzidos (Resident Evil)",
            slug: "resident-evil-files-traduzidos",
            franchise: "Resident Evil",
            description:
                "Traduções dos documentos encontrados nos jogos da série Resident Evil.",
        });
    });

    it("retorna uma coleção com slug automático e descrição personalizada", () => {
        const collection = getCollection(
            "Resident Evil Archives",
            "Resident Evil"
        );

        expect(collection).toEqual({
            name: "Resident Evil Archives",
            slug: "resident-evil-archives",
            franchise: "Resident Evil",
            description:
                "Traduções do livro oficial Resident Evil Archives.",
        });
    });

    it("preserva o slug personalizado de Memos Traduzidos", () => {
        const collection = getCollection(
            "Memos Traduzidos",
            "Silent Hill"
        );

        expect(collection.slug).toBe("silent-hill-memos-traduzidos");
        expect(collection.franchise).toBe("Silent Hill");
    });

    it("gera corretamente slugs de coleções com caracteres especiais", () => {
        const collection = getCollection(
            "Livro das Memórias Perdidas",
            "Silent Hill"
        );

        expect(collection.slug).toBe("livro-das-memorias-perdidas");
    });

    it("preserva o slug personalizado de títulos com apóstrofos", () => {
        const collection = getCollection(
            "Inside of Biohazard: Director's Cut",
            "Resident Evil"
        );

        expect(collection.slug).toBe(
            "inside-of-biohazard-directors-cut"
        );
    });

    it("gera automaticamente uma coleção não cadastrada", () => {
        const collection = getCollection(
            "Silent Hill f - Documentos Traduzidos",
            "Silent Hill"
        );

        expect(collection).toEqual({
            name: "Silent Hill f - Documentos Traduzidos",
            slug: "silent-hill-f-documentos-traduzidos",
            franchise: "Silent Hill",
            description:
                "Explore as publicações da coleção Silent Hill f - Documentos Traduzidos, relacionada ao universo de Silent Hill.",
        });
    });

    it("gera automaticamente uma coleção de uma nova franquia", () => {
        const collection = getCollection(
            "Dino Crisis Archives",
            "Dino Crisis"
        );

        expect(collection.name).toBe("Dino Crisis Archives");
        expect(collection.slug).toBe("dino-crisis-archives");
        expect(collection.franchise).toBe("Dino Crisis");
    });

    it("não confunde propriedades herdadas com configurações", () => {
        const collection = getCollection(
            "constructor",
            "Franquia de Teste"
        );

        expect(collection).toEqual({
            name: "constructor",
            slug: "constructor",
            franchise: "Franquia de Teste",
            description:
                "Explore as publicações da coleção constructor, relacionada ao universo de Franquia de Teste.",
        });
    });
});

describe("getCollectionUrl", () => {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");

    it("gera a URL de uma coleção com slug personalizado", () => {
        const collection = getCollection(
            "Files Traduzidos (Resident Evil)",
            "Resident Evil"
        );

        expect(getCollectionUrl(collection)).toBe(
            `${base}/indice/colecoes/resident-evil-files-traduzidos/`
        );
    });

    it("gera a URL de uma coleção sem configuração personalizada", () => {
        const collection = getCollection(
            "Dino Crisis Archives",
            "Dino Crisis"
        );

        expect(getCollectionUrl(collection)).toBe(
            `${base}/indice/colecoes/dino-crisis-archives/`
        );
    });
});