
import argparse
from pathlib import Path

import yaml

from normalize_metadata import FRONTMATTER_PATTERN


ROOT_DIR = Path(__file__).resolve().parent.parent
ARTICLES_DIR = ROOT_DIR / "src" / "content" / "articles"

FIELDS = ("franchise", "game", "collection", "chapter")

# Franquias identificadas pelas categorias originais.
FRANCHISES = {
    "Resident Evil",
    "Silent Hill",
    "Rule of Rose",
    "Shadows of the Damned",
    "Beyond: Two Souls",
    "Dead Space",
    "Dead Island",
    "The Evil Within",
    "Tomb Raider",
    "The Last of Us",
    "The Walking Dead",
}

# Metadados associados a coleções conhecidas.
COLLECTION_RULES = {
    "Inserted Evil": {
        "franchise": "Resident Evil",
    },
    "Livro das Memórias Perdidas": {
        "franchise": "Silent Hill",
    },
    "Memos Traduzidos": {
        "franchise": "Silent Hill",
    },
    "Outro Tomo Carmesim": {
        "franchise": "Silent Hill",
        "game": "Silent Hill 4: The Room",
    },
    "Silent Hill 2: Novelização Oficial": {
        "franchise": "Silent Hill",
        "game": "Silent Hill 2",
    },
}

# Regras específicas identificadas durante a auditoria.
ARTICLE_RULES = {
    "biohazard-gaiden-manual": {
        "franchise": "Resident Evil",
        "game": "Resident Evil Gaiden",
    },
    "resident-evil-2-introducao": {
        "franchise": "Resident Evil",
        "game": "Resident Evil 2",
    },
    "nos-estamos-no-meio-do-incidente-de-raccoon-city": {
        "franchise": "Resident Evil",
    },
    "novos-detalhes-e-imagens-de-resident-evil-6": {
        "franchise": "Resident Evil",
        "game": "Resident Evil 6",
    },
    "possiveis-detalhes-do-enredo-de-resident-evil-6": {
        "franchise": "Resident Evil",
        "game": "Resident Evil 6",
    },
    "resident-evil-6-comunicado-de-imprensa": {
        "franchise": "Resident Evil",
        "game": "Resident Evil 6",
    },
    "uma-dose-de-novas-informacoes-sobre-resident-evil-6": {
        "franchise": "Resident Evil",
        "game": "Resident Evil 6",
    },
    "resident-evil-archives-traducao": {
        "franchise": "Resident Evil",
    },
    "resident-evil-damnation-mensagem-dos-produtores": {
        "franchise": "Resident Evil",
    },
    "resident-evil-operation-raccoon-city-introducao": {
        "franchise": "Resident Evil",
        "game": "Resident Evil: Operation Raccoon City",
    },
    "resident-evil-operation-raccoon-city-operacoes-especiais": {
        "franchise": "Resident Evil",
        "game": "Resident Evil: Operation Raccoon City",
    },
    "resident-evil-revelations-files-traduzidos-w-i-p": {
        "franchise": "Resident Evil",
        "game": "Resident Evil: Revelations",
    },
    "resident-evil-revelations-termino-da-postagem-dos-files-traduzidos": {
        "franchise": "Resident Evil",
        "game": "Resident Evil: Revelations",
    },
    "comentario-sobre-os-personagens-de-silent-hill-2": {
        "franchise": "Silent Hill",
        "game": "Silent Hill 2",
        "collection": "Livro das Memórias Perdidas",
    },
    "analise-silent-hill-shattered-memories": {
        "franchise": "Silent Hill",
        "game": "Silent Hill: Shattered Memories",
    },
    "entrevista-com-akira-yamaoka-site-oficial-2004": {
        "franchise": "Silent Hill",
        "game": "Silent Hill 4: The Room",
    },
    "entrevista-com-patrick-j-doody-e-chris-valenziano-escritores-do-silent-hill-homecoming-white-umbrella-files-2014": {
        "franchise": "Silent Hill",
        "game": "Silent Hill: Homecoming",
    },
    "falando-sobre-dead-island": {
        "franchise": "Dead Island",
        "game": "Dead Island",
    },
    "the-last-of-us-left-behind-e-revelado": {
        "franchise": "The Last of Us",
        "game": "The Last of Us",
    },
    "primeiros-detalhes-de-the-walking-dead-season-two": {
        "franchise": "The Walking Dead",
        "game": "The Walking Dead: Season Two",
    },
    "the-walking-dead-season-two-sinopse": {
        "franchise": "The Walking Dead",
        "game": "The Walking Dead: Season Two",
    },
    "entrevista-com-dave-fennoy-dublador-de-lee-everett-white-umbrella-files-2013": {
        "franchise": "The Walking Dead",
        "game": "The Walking Dead",
    },
}

# Tirinhas de Resident Evil.
for interval in ("1-a-5", "6-a-10", "11-a-15",
                 "16-a-20", "21-a-25"):
    ARTICLE_RULES[f"tirinhas-de-resident-evil-{interval}"] = {
        "franchise": "Resident Evil",
    }

# Capítulos da novelização de Silent Hill 2.
CHAPTER_RULES = {
    "capitulo-um-a-cidade-que-chama": 1,
    "capitulo-dois-alguem-esta-a-espreita-no-apartamento": 2,
    "capitulo-tres-doppelganger-incompleto": 3,
}


def has_value(value):
    if isinstance(value, str):
        return bool(value.strip())

    return value is not None


def enrich_metadata(metadata, slug):
    additions = {}
    conflicts = []

    def add(field, value):
        # Não restaurar coleções de publicações
        # que já pertencem a livros.
        if field == "collection" and has_value(
            metadata.get("book")
        ):
            return

        current = metadata.get(field)

        if has_value(current):
            if current != value:
                conflicts.append(
                    f"{field}: {current} != {value}"
                )
            return

        if field in additions:
            if additions[field] != value:
                conflicts.append(
                    f"{field}: {additions[field]} != {value}"
                )
            return

        additions[field] = value

    legacy = metadata.get("legacyCategories") or []

    # Regras específicas da publicação.
    for field, value in ARTICLE_RULES.get(slug, {}).items():
        add(field, value)

    # Franquia identificada pela categoria original.
    candidates = FRANCHISES.intersection(legacy)

    if len(candidates) == 1:
        add("franchise", next(iter(candidates)))

    elif len(candidates) > 1:
        conflicts.append(
            "Múltiplas franquias: "
            + ", ".join(sorted(candidates))
        )

    # Recuperar a coleção pelas categorias originais.
    collection = (
        metadata.get("collection")
        or additions.get("collection")
    )

    if not collection and not has_value(metadata.get("book")):
        candidates = set(COLLECTION_RULES).intersection(legacy)

        if len(candidates) == 1:
            collection = next(iter(candidates))
            add("collection", collection)

        elif len(candidates) > 1:
            conflicts.append(
                "Múltiplas coleções: "
                + ", ".join(sorted(candidates))
            )

    # Aplicar regras associadas à coleção.
    for field, value in COLLECTION_RULES.get(
        collection, {}
    ).items():
        add(field, value)

    # Numeração dos capítulos.
    if collection == "Silent Hill 2: Novelização Oficial":
        if slug in CHAPTER_RULES:
            add("chapter", CHAPTER_RULES[slug])

    return additions, conflicts


def format_value(value):
    if isinstance(value, int):
        return str(value)

    escaped = str(value).replace("'", "''")

    return f"'{escaped}'"


def update_frontmatter(frontmatter, metadata, additions):
    newline = "\r\n" if "\r\n" in frontmatter else "\n"
    updated = frontmatter

    # Localizar campos YAML sem reformatar o documento.
    document = yaml.compose(frontmatter, Loader=yaml.SafeLoader)

    if not isinstance(document, yaml.MappingNode):
        raise ValueError("Frontmatter inválido.")

    nodes = {}

    for key, value in document.value:
        if key.value in nodes:
            raise ValueError(
                f"Campo duplicado: {key.value}"
            )

        nodes[key.value] = value

    replacements = []
    new_fields = []

    for field in FIELDS:
        if field not in additions:
            continue

        value = format_value(additions[field])

        if field in nodes:
            node = nodes[field]

            if not isinstance(node, yaml.ScalarNode):
                raise ValueError(
                    f"Campo não escalar: {field}"
                )

            start = node.start_mark.index
            end = node.end_mark.index

            if start == end:
                value = " " + value

            replacements.append((start, end, value))

        else:
            new_fields.append(f"{field}: {value}")

    for start, end, value in sorted(
        replacements, reverse=True
    ):
        updated = updated[:start] + value + updated[end:]

    if new_fields:
        if not updated.endswith(newline):
            updated += newline

        updated += newline.join(new_fields) + newline

    # Validar se somente os campos previstos foram alterados.
    expected = {**metadata, **additions}

    if yaml.safe_load(updated) != expected:
        raise ValueError(
            "A validação dos metadados modificados falhou."
        )

    return updated


def main():
    parser = argparse.ArgumentParser(
        description="Complementa os metadados do White Umbrella."
    )

    parser.add_argument(
        "--apply",
        action="store_true",
        help="Aplica as alterações aos arquivos.",
    )

    args = parser.parse_args()

    if not ARTICLES_DIR.is_dir():
        parser.error("Diretório de publicações não encontrado.")

    files = sorted(
        path
        for path in ARTICLES_DIR.rglob("*")
        if path.is_file()
        and path.suffix.lower() in {".md", ".mdx"}
    )

    modified = 0
    added_fields = 0
    drafts = 0
    conflicts_count = 0
    errors = 0

    print("White Umbrella - Complementação de metadados")
    print(f"Modo: {'Aplicação' if args.apply else 'Simulação'}")
    print("-" * 60)

    for path in files:
        try:
            with path.open(
                "r", encoding="utf-8", newline=""
            ) as file:
                content = file.read()

            match = FRONTMATTER_PATTERN.match(content)

            if not match:
                raise ValueError("Frontmatter não encontrado.")

            frontmatter = match.group(1)
            metadata = yaml.safe_load(frontmatter)

            if not isinstance(metadata, dict):
                raise ValueError("Frontmatter inválido.")

            if metadata.get("draft", False):
                drafts += 1
                continue

            additions, conflicts = enrich_metadata(
                metadata, path.stem
            )

            if conflicts:
                conflicts_count += 1

                print(f"\n[REVISÃO] {path.name}")

                for conflict in conflicts:
                    print(f"  {conflict}")

                continue

            if not additions:
                continue

            updated_frontmatter = update_frontmatter(
                frontmatter,
                metadata,
                additions,
            )

            updated_content = (
                content[:match.start(1)]
                + updated_frontmatter
                + content[match.end(1):]
            )

            print(f"\n{path.relative_to(ROOT_DIR)}")

            for field, value in additions.items():
                print(f"  + {field}: {value}")

            if args.apply:
                with path.open(
                    "w", encoding="utf-8", newline=""
                ) as file:
                    file.write(updated_content)

            modified += 1
            added_fields += len(additions)

        except (OSError, ValueError, yaml.YAMLError) as error:
            errors += 1
            print(f"\n[ERRO] {path.name}: {error}")

    print("\n" + "-" * 60)
    print(f"Arquivos encontrados: {len(files)}")
    print(f"Rascunhos ignorados: {drafts}")
    print(
        f"Publicações "
        f"{'alteradas' if args.apply else 'a alterar'}: "
        f"{modified}"
    )
    print(f"Campos complementados: {added_fields}")
    print(f"Publicações com conflitos: {conflicts_count}")
    print(f"Erros: {errors}")

    if not args.apply:
        print("Nenhum arquivo foi modificado.")

    if errors:
        raise SystemExit(1)


if __name__ == "__main__":
    main()