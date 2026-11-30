import { describe, expect, it } from "vitest";
import { slugify } from "../../src/utils/slug";

describe("slugify", () => {
    it.each([
        ["Resident Evil", "resident-evil"],
        ["Silent Hill f", "silent-hill-f"],
        ["Resident Evil: Revelations", "resident-evil-revelations"],
        ["Beyond: Two Souls", "beyond-two-souls"],
        ["Livro das Memórias Perdidas", "livro-das-memorias-perdidas"],
        ["Dino Crisis 2", "dino-crisis-2"],
        ["  Resident Evil  ", "resident-evil"],
        ["Resident---Evil", "resident-evil"],
        ["Resident Evil/Biohazard", "resident-evil-biohazard"],
        ["Traduções e Coleções", "traducoes-e-colecoes"],
        ["", ""],
        ["!!!", ""],
    ])('converte "%s" em "%s"', (input, expected) => {
        expect(slugify(input)).toBe(expected);
    });
});