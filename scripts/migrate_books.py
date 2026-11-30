import argparse
from pathlib import Path

import yaml

from normalize_metadata import FRONTMATTER_PATTERN
from enrich_metadata import format_value
from audit_books import collect_article_ids


ROOT_DIR = Path(__file__).resolve().parent.parent
ARTICLES_DIR = ROOT_DIR / "src" / "content" / "articles"
BOOKS_DIR = ROOT_DIR / "src" / "content" / "books"


def read_document(path):
    with path.open("r", encoding="utf-8", newline="") as file:
        content = file.read()

    match = FRONTMATTER_PATTERN.match(content)

    if not match:
        raise ValueError("Frontmatter não encontrado.")

    frontmatter = match.group(1)
    metadata = yaml.safe_load(frontmatter)

    if not isinstance(metadata, dict):
        raise ValueError("Frontmatter inválido.")

    return content, match, frontmatter, metadata


def get_identifier(path, directory):
    return (
        path.relative_to(directory)
        .with_suffix("")
        .as_posix()
    )


def load_books():
    books = {}
    references = {}
    titles = {}

    for path in sorted(BOOKS_DIR.rglob("*.md")):
        _, _, _, metadata = read_document(path)

        if metadata.get("draft", False):
            continue

        book_id = get_identifier(path, BOOKS_DIR)
        title = metadata["title"]

        if title in titles:
            raise ValueError(
                f"Título de livro duplicado: {title}"
            )

        books[book_id] = metadata
        titles[title] = book_id

        article_ids = collect_article_ids(
            metadata["contents"]
        )

        for article_id in article_ids:
            if article_id in references:
                raise ValueError(
                    f"Referência duplicada: {article_id}. "
                    f"Livros: {references[article_id]} "
                    f"e {book_id}."
                )

            references[article_id] = book_id

    return books, references, titles


def update_frontmatter(
    frontmatter,
    metadata,
    book_id,
):
    newline = "\r\n" if "\r\n" in frontmatter else "\n"

    document = yaml.compose(
        frontmatter,
        Loader=yaml.SafeLoader,
    )

    if not isinstance(document, yaml.MappingNode):
        raise ValueError("Frontmatter inválido.")

    nodes = {}

    for key, value in document.value:
        if key.value in nodes:
            raise ValueError(
                f"Campo duplicado: {key.value}"
            )

        nodes[key.value] = (key, value)

    replacements = []

    # Remover o campo collection.
    if "collection" in nodes:
        key, value = nodes["collection"]

        if not isinstance(value, yaml.ScalarNode):
            raise ValueError(
                "O campo collection não é escalar."
            )

        start = (
            frontmatter.rfind(
                "\n", 0, key.start_mark.index
            ) + 1
        )

        end = frontmatter.find(
            "\n", value.end_mark.index
        )

        if end == -1:
            end = len(frontmatter)
        else:
            end += 1

        replacements.append((start, end, ""))

    # Atualizar o campo book, caso já exista.
    if "book" in nodes:
        _, value = nodes["book"]

        if not isinstance(value, yaml.ScalarNode):
            raise ValueError(
                "O campo book não é escalar."
            )

        start = value.start_mark.index
        end = value.end_mark.index

        replacement = format_value(book_id)

        if start == end:
            replacement = " " + replacement

        replacements.append(
            (start, end, replacement)
        )

    updated = frontmatter

    # Aplicar as alterações de trás para frente.
    for start, end, replacement in sorted(
        replacements,
        reverse=True,
    ):
        updated = (
            updated[:start]
            + replacement
            + updated[end:]
        )

    # Adicionar book, caso ainda não exista.
    if "book" not in nodes:
        if updated and not updated.endswith(newline):
            updated += newline

        updated += (
            f"book: {format_value(book_id)}"
            + newline
        )

    # Validar semanticamente os metadados.
    expected = metadata.copy()

    expected.pop("collection", None)
    expected["book"] = book_id

    if yaml.safe_load(updated) != expected:
        raise ValueError(
            "A validação dos metadados modificados falhou."
        )

    return updated


def main():
    parser = argparse.ArgumentParser(
        description=(
            "Migra publicações das coleções "
            "para os livros do White Umbrella."
        )
    )

    parser.add_argument(
        "--apply",
        action="store_true",
        help="Aplica as alterações aos arquivos.",
    )

    args = parser.parse_args()

    if not ARTICLES_DIR.is_dir():
        parser.error(
            "Diretório de publicações não encontrado."
        )

    if not BOOKS_DIR.is_dir():
        parser.error(
            "Diretório de livros não encontrado."
        )

    print("White Umbrella - Migração de livros")
    print(
        f"Modo: "
        f"{'Aplicação' if args.apply else 'Simulação'}"
    )
    print("-" * 60)

    try:
        books, references, titles = load_books()

    except (OSError, ValueError, KeyError, yaml.YAMLError) as error:
        print(f"[ERRO] {error}")
        return 1

    if not books:
        print("Nenhum livro publicado encontrado.")
        return 0

    files = sorted(
        path
        for path in ARTICLES_DIR.rglob("*")
        if path.is_file()
        and path.suffix.lower() in {".md", ".mdx"}
    )

    changes = []
    errors = []
    found = set()
    seen = set()
    already_migrated = 0

    for path in files:
        try:
            article_id = get_identifier(
                path, ARTICLES_DIR
            )

            if article_id in seen:
                raise ValueError(
                    f"Identificador duplicado: {article_id}"
                )

            seen.add(article_id)

            (
                content,
                match,
                frontmatter,
                metadata,
            ) = read_document(path)

            expected_book = references.get(article_id)

            current_collection = metadata.get("collection")
            current_book = metadata.get("book")

            if metadata.get("draft", False):
                if expected_book:
                    raise ValueError(
                        "Publicação referenciada está "
                        "em rascunho."
                    )

                continue

            # Detectar publicações pertencentes a um
            # livro, mas ausentes do respectivo sumário.
            if expected_book is None:
                if current_collection in titles:
                    raise ValueError(
                        f"Publicação ausente do sumário: "
                        f"{current_collection}"
                    )

                if current_book:
                    raise ValueError(
                        f"Referência a livro sem entrada "
                        f"no sumário: {current_book}"
                    )

                continue

            found.add(article_id)

            book = books[expected_book]

            # Validar a associação com a franquia.
            if metadata.get("franchise") != book["franchise"]:
                raise ValueError(
                    "Franquia da publicação incompatível "
                    "com a franquia do livro."
                )

            # Não sobrescrever associações conflitantes.
            if current_book and current_book != expected_book:
                raise ValueError(
                    f"Livro conflitante: {current_book} "
                    f"!= {expected_book}"
                )

            if (
                current_collection
                and current_collection != book["title"]
            ):
                raise ValueError(
                    f"Coleção conflitante: "
                    f"{current_collection}"
                )

            # Ignorar publicações já migradas.
            if (
                current_book == expected_book
                and "collection" not in metadata
            ):
                already_migrated += 1
                continue

            updated_frontmatter = update_frontmatter(
                frontmatter,
                metadata,
                expected_book,
            )

            updated_content = (
                content[:match.start(1)]
                + updated_frontmatter
                + content[match.end(1):]
            )

            changes.append(
                (
                    path,
                    updated_content,
                    current_collection,
                    expected_book,
                )
            )

        except (
            OSError,
            ValueError,
            KeyError,
            yaml.YAMLError,
        ) as error:
            errors.append(f"{path.name}: {error}")

    # Detectar referências a arquivos inexistentes.
    for article_id in sorted(
        set(references) - found
    ):
        errors.append(
            f"Publicação referenciada não localizada "
            f"ou inválida: {article_id}"
        )

    # Bloquear a migração inteira em caso de conflito.
    if errors:
        for error in errors:
            print(f"[ERRO] {error}")

        print("\nMigração bloqueada.")
        print(f"Total de erros: {len(errors)}")
        print("Nenhum arquivo foi modificado.")

        return 1

    for (
        path,
        updated_content,
        current_collection,
        expected_book,
    ) in changes:
        print(f"\n{path.relative_to(ROOT_DIR)}")

        if current_collection:
            print(f"  - collection: {current_collection}")

        print(f"  + book: {expected_book}")

        if args.apply:
            with path.open(
                "w",
                encoding="utf-8",
                newline="",
            ) as file:
                file.write(updated_content)

    print("\n" + "-" * 60)
    print(f"Livros cadastrados: {len(books)}")
    print(f"Publicações analisadas: {len(files)}")
    print(f"Publicações referenciadas: {len(references)}")
    print(f"Publicações já migradas: {already_migrated}")

    print(
        f"Publicações "
        f"{'migradas' if args.apply else 'a migrar'}: "
        f"{len(changes)}"
    )

    print("Erros: 0")

    if not args.apply:
        print("Nenhum arquivo foi modificado.")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())