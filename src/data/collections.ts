import { slugify } from "../utils/slug";

export interface Collection {
    name: string;
    slug: string;
    franchise: string;
    description: string;
}

export interface CollectionConfig {
    slug?: string;
    description?: string;
}

export const collectionConfigs: Record<string, CollectionConfig> = {
    // Resident Evil
    "Files Traduzidos (Resident Evil)": {
        slug: "resident-evil-files-traduzidos",
        description: "Traduções dos documentos encontrados nos jogos da série Resident Evil.",
    },
    "Files Especiais (Resident Evil)": {
        slug: "resident-evil-files-especiais",
        description: "Documentos especiais relacionados ao universo de Resident Evil.",
    },
    "Resident Evil Archives": {
        description: "Traduções do livro oficial Resident Evil Archives.",
    },
    "Resident Evil Archives II": {
        description: "Traduções do livro oficial Resident Evil Archives II.",
    },
    "Inserted Evil": {
        description: "Traduções dos materiais da campanha promocional Inserted Evil.",
    },
    "Biohazard 3 Last Escape Official Guide Book": {
        description: "Traduções do guia oficial japonês de Resident Evil 3: Nemesis.",
    },
    "Biohazard 5 Kaitaishinsho": {
        description: "Traduções do guia oficial japonês de Resident Evil 5.",
    },
    "Biohazard Code: Veronica Kaitaishinsho": {
        description: "Traduções do guia oficial japonês de Resident Evil CODE: Veronica.",
    },
    "Inside of Biohazard: Director's Cut": {
        slug: "inside-of-biohazard-directors-cut",
        description: "Traduções de Inside of Biohazard: Director's Cut.",
    },
    "Resident Evil Incubate": {
        description: "Conteúdos e traduções de Resident Evil Incubate.",
    },
    "The True Story Behind Biohazard": {
        description: "Traduções da obra The True Story Behind Biohazard.",
    },

    // Silent Hill
    "Memos Traduzidos": {
        slug: "silent-hill-memos-traduzidos",
        description: "Traduções dos documentos encontrados nos jogos da série Silent Hill.",
    },
    "Livro das Memórias Perdidas": {
        description: "Traduções de Lost Memories: Silent Hill Chronicle, obra que explora a história, os personagens e os mistérios da série Silent Hill.",
    },
    "Outro Tomo Carmesim": {
        description: "Traduções de Another Crimson Tome, material complementar de Silent Hill 4: The Room.",
    },
    "Silent Hill 2: Novelização Oficial": {
        description: "Tradução da novelização oficial de Silent Hill 2.",
    },
    "Silent Hill Official Guidebook Complete Edition": {
        description: "Traduções do guia oficial de Silent Hill.",
    },

    // Outras franquias
    "Documentos Traduzidos (Rule of Rose)": {
        slug: "rule-of-rose-documentos-traduzidos",
        description: "Traduções dos documentos relacionados ao universo de Rule of Rose.",
    },
};

export function getCollection(name: string, franchise: string): Collection {
    const config = Object.hasOwn(collectionConfigs, name)
        ? collectionConfigs[name]
        : undefined;

    return {
        name,
        slug: config?.slug ?? slugify(name),
        franchise,
        description: config?.description
            ?? `Explore as publicações da coleção ${name}, relacionada ao universo de ${franchise}.`,
    };
}

export function getCollectionUrl(collection: Collection): string {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");

    return `${base}/indice/colecoes/${collection.slug}/`;
}