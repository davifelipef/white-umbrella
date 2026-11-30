interface NavigationItem {
    label: string;
    href: string;
    activePaths?: string[];
}

export const navigation: NavigationItem[] = [
    { label: "Início", href: "/" },
    {
        label: "Artigos",
        href: "/artigos/",
        activePaths: ["/noticias/"],
    },
    { label: "Arquivos", href: "/arquivos/" },
    { label: "Entrevistas", href: "/entrevistas/" },
    { label: "Traduções", href: "/traducoes/" },
    { label: "Índice", href: "/indice/" },
    { label: "Sobre", href: "/sobre/" },
];