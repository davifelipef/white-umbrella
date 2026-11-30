import { describe, expect, it } from "vitest";

import {
    getGame,
    getGameUrl,
} from "../../src/data/games";

describe("getGame", () => {
    it("retorna a configuração personalizada de Resident Evil/Biohazard", () => {
        const game = getGame("Resident Evil/Biohazard", "Resident Evil");

        expect(game.name).toBe("Resident Evil/Biohazard");
        expect(game.slug).toBe("resident-evil");
        expect(game.franchise).toBe("Resident Evil");
        expect(game.description).toBe(
            "Artigos, documentos e traduções sobre o primeiro jogo da série Resident Evil."
        );
    });

    it("gera automaticamente um jogo sem configuração personalizada", () => {
        const game = getGame("Resident Evil 2", "Resident Evil");

        expect(game).toEqual({
            name: "Resident Evil 2",
            slug: "resident-evil-2",
            franchise: "Resident Evil",
            description:
                "Explore notícias, artigos, entrevistas e arquivos sobre Resident Evil 2.",
        });
    });

    it("gera automaticamente um novo jogo de uma franquia existente", () => {
        const game = getGame("Silent Hill f", "Silent Hill");

        expect(game.name).toBe("Silent Hill f");
        expect(game.slug).toBe("silent-hill-f");
        expect(game.franchise).toBe("Silent Hill");
    });

    it("gera automaticamente um jogo de uma nova franquia", () => {
        const game = getGame("Dino Crisis 2", "Dino Crisis");

        expect(game.name).toBe("Dino Crisis 2");
        expect(game.slug).toBe("dino-crisis-2");
        expect(game.franchise).toBe("Dino Crisis");
    });

    it("gera corretamente slugs de jogos com caracteres especiais", () => {
        const game = getGame(
            "Resident Evil: Revelations",
            "Resident Evil"
        );

        expect(game.slug).toBe("resident-evil-revelations");
    });

    it("não confunde propriedades herdadas com configurações", () => {
        const game = getGame("constructor", "Franquia de Teste");

        expect(game).toEqual({
            name: "constructor",
            slug: "constructor",
            franchise: "Franquia de Teste",
            description:
                "Explore notícias, artigos, entrevistas e arquivos sobre constructor.",
        });
    });

    it("preserva o slug personalizado da demo de Resident Evil", () => {
        const game = getGame(
            "Resident Evil (Demo de 15 Minutos)",
            "Resident Evil"
        );

        expect(game.slug).toBe("resident-evil-demo-15-minutos");
    });
});

describe("getGameUrl", () => {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");

    it("gera a URL de um jogo com slug personalizado", () => {
        const game = getGame("Resident Evil/Biohazard", "Resident Evil");

        expect(getGameUrl(game)).toBe(
            `${base}/indice/jogos/resident-evil/`
        );
    });

    it("gera a URL de um jogo sem configuração personalizada", () => {
        const game = getGame("Silent Hill f", "Silent Hill");

        expect(getGameUrl(game)).toBe(
            `${base}/indice/jogos/silent-hill-f/`
        );
    });
});