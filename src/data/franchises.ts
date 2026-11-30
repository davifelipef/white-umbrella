import { slugify } from "../utils/slug";

export interface Franchise {
    name: string;
    slug: string;
    description: string;
    featured: boolean;
}

export interface FranchiseConfig {
    slug?: string;
    description?: string;
    featured?: boolean;
}

export const franchiseConfigs: Record<string, FranchiseConfig> = {
    "Resident Evil": {
        description: "Explore o universo de Resident Evil através de artigos, entrevistas, documentos, arquivos e traduções.",
        featured: true,
    },
    "Silent Hill": {
        description: "Explore os mistérios de Silent Hill através de análises, entrevistas, documentos e traduções.",
        featured: true,
    },
    "Beyond: Two Souls": {
        description: "Artigos e conteúdos sobre Beyond: Two Souls.",
    },
    "Dead Island": {
        description: "Artigos e conteúdos sobre o universo de Dead Island.",
    },
    "Dead Space": {
        description: "Artigos e conteúdos sobre o universo de Dead Space.",
    },
    "Rule of Rose": {
        description: "Artigos, entrevistas e documentos traduzidos de Rule of Rose.",
    },
    "Shadows of the Damned": {
        description: "Artigos e conteúdos sobre Shadows of the Damned.",
    },
    "The Evil Within": {
        description: "Artigos e conteúdos sobre o universo de The Evil Within.",
    },
    "The Last of Us": {
        description: "Notícias, artigos e conteúdos sobre o universo de The Last of Us.",
    },
    "The Walking Dead": {
        description: "Notícias, entrevistas e conteúdos sobre os jogos de The Walking Dead.",
    },
    "Tomb Raider": {
        description: "Artigos, entrevistas e conteúdos sobre o universo de Tomb Raider.",
    },
};

export function getFranchise(name: string): Franchise {
    const config = Object.hasOwn(franchiseConfigs, name)
        ? franchiseConfigs[name]
        : undefined;

    return {
        name,
        slug: config?.slug ?? slugify(name),
        description: config?.description
            ?? `Explore notícias, artigos, entrevistas e arquivos sobre ${name}.`,
        featured: config?.featured ?? false,
    };
}

export function getFranchiseUrl(franchise: Franchise): string {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");

    return `${base}/indice/${franchise.slug}/`;
}