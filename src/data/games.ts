import { slugify } from "../utils/slug";

export interface Game {
    name: string;
    slug: string;
    franchise: string;
    description: string;
}

export interface GameConfig {
    slug?: string;
    description?: string;
}

export const gameConfigs: Record<string, GameConfig> = {
    "Resident Evil/Biohazard": {
        slug: "resident-evil",
        description: "Artigos, documentos e traduções sobre o primeiro jogo da série Resident Evil.",
    },
    "Resident Evil (Demo de 15 Minutos)": {
        slug: "resident-evil-demo-15-minutos",
    },
};

export function getGame(name: string, franchise: string): Game {
    const config = Object.hasOwn(gameConfigs, name)
        ? gameConfigs[name]
        : undefined;

    return {
        name,
        slug: config?.slug ?? slugify(name),
        franchise,
        description: config?.description
            ?? `Explore notícias, artigos, entrevistas e arquivos sobre ${name}.`,
    };
}

export function getGameUrl(game: Game): string {
    const base = import.meta.env.BASE_URL.replace(/\/$/, "");

    return `${base}/indice/jogos/${game.slug}/`;
}