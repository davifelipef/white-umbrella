import { describe, expect, it } from "vitest";

import {
    getFranchise,
    getFranchiseUrl,
} from "../../src/data/franchises";

describe("getFranchise", () => {
    it("retorna a configuração personalizada de Resident Evil", () => {
        const franchise = getFranchise("Resident Evil");

        expect(franchise.name).toBe("Resident Evil");
        expect(franchise.slug).toBe("resident-evil");
        expect(franchise.featured).toBe(true);
        expect(franchise.description).toContain("Resident Evil");
    });

    it("retorna a configuração personalizada de Silent Hill", () => {
        const franchise = getFranchise("Silent Hill");

        expect(franchise.name).toBe("Silent Hill");
        expect(franchise.slug).toBe("silent-hill");
        expect(franchise.featured).toBe(true);
        expect(franchise.description).toContain("Silent Hill");
    });

    it("retorna uma franquia cadastrada sem destaque", () => {
        const franchise = getFranchise("Rule of Rose");

        expect(franchise.name).toBe("Rule of Rose");
        expect(franchise.slug).toBe("rule-of-rose");
        expect(franchise.featured).toBe(false);
    });

    it("gera automaticamente uma franquia não cadastrada", () => {
        const franchise = getFranchise("Dino Crisis");

        expect(franchise).toEqual({
            name: "Dino Crisis",
            slug: "dino-crisis",
            description:
                "Explore notícias, artigos, entrevistas e arquivos sobre Dino Crisis.",
            featured: false,
        });
    });

    it("gera corretamente slugs de franquias com caracteres especiais", () => {
        const franchise = getFranchise("Parasite Eve: Origins");

        expect(franchise.slug).toBe("parasite-eve-origins");
    });

    it("não confunde propriedades herdadas com configurações", () => {
        const franchise = getFranchise("constructor");

        expect(franchise.name).toBe("constructor");
        expect(franchise.slug).toBe("constructor");
        expect(franchise.featured).toBe(false);
    });
});

describe("getFranchiseUrl", () => {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");

    it("gera a URL de uma franquia cadastrada", () => {
        const franchise = getFranchise("Resident Evil");

        expect(getFranchiseUrl(franchise)).toBe(
            `${base}/indice/resident-evil/`
        );
    });

    it("gera a URL de uma franquia não cadastrada", () => {
        const franchise = getFranchise("Dino Crisis");

        expect(getFranchiseUrl(franchise)).toBe(
            `${base}/indice/dino-crisis/`
        );
    });
});