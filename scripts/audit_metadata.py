
import csv
import re
from collections import Counter
from pathlib import Path

import yaml


ROOT_DIR = Path(__file__).resolve().parent.parent
ARTICLES_DIR = ROOT_DIR / "src" / "content" / "articles"
REPORT_PATH = ROOT_DIR / "metadata-audit.csv"

FIELDS = (
    "franchise",
    "game",
    "collection",
    "chapter",
)

FRONTMATTER_PATTERN = re.compile(
    r"\A---[ \t]*\r?\n(.*?)^---[ \t]*(?:\r?\n|$)",
    re.MULTILINE | re.DOTALL,
)


def read_metadata(path):
    content = path.read_text(encoding="utf-8")
    match = FRONTMATTER_PATTERN.match(content)

    if not match:
        raise ValueError("Frontmatter não encontrado.")

    metadata = yaml.safe_load(match.group(1))

    if not isinstance(metadata, dict):
        raise ValueError("Frontmatter inválido.")

    return metadata


def has_value(metadata, field):
    value = metadata.get(field)

    if isinstance(value, str):
        return bool(value.strip())

    return value is not None


def main():
    files = sorted(
        path
        for path in ARTICLES_DIR.rglob("*")
        if path.is_file()
        and path.suffix.lower() in {".md", ".mdx"}
    )

    counters = {
        field: Counter()
        for field in FIELDS
    }

    coverage = Counter()
    categories = Counter()
    rows = []
    errors = []
    drafts = 0
    published = 0

    for path in files:
        try:
            metadata = read_metadata(path)
        except (ValueError, yaml.YAMLError) as error:
            errors.append((path.name, str(error)))
            continue

        if metadata.get("draft", False):
            drafts += 1
            continue

        published += 1
        categories[metadata.get("category", "")] += 1

        for field in FIELDS:
            if has_value(metadata, field):
                coverage[field] += 1
                counters[field][str(metadata[field])] += 1

        legacy_categories = metadata.get(
            "legacyCategories", []
        ) or []

        tags = metadata.get("tags", []) or []

        rows.append({
            "file": str(path.relative_to(ARTICLES_DIR)),
            "title": metadata.get("title", ""),
            "category": metadata.get("category", ""),
            "franchise": metadata.get("franchise", ""),
            "game": metadata.get("game", ""),
            "collection": metadata.get("collection", ""),
            "chapter": metadata.get("chapter", ""),
            "legacyCategories": " | ".join(
                map(str, legacy_categories)
            ),
            "tags": " | ".join(map(str, tags)),
        })

    columns = [
        "file",
        "title",
        "category",
        "franchise",
        "game",
        "collection",
        "chapter",
        "legacyCategories",
        "tags",
    ]

    with REPORT_PATH.open(
        "w",
        encoding="utf-8-sig",
        newline="",
    ) as file:
        writer = csv.DictWriter(
            file,
            fieldnames=columns,
            delimiter=";",
        )

        writer.writeheader()
        writer.writerows(rows)

    print("White Umbrella - Auditoria de metadados")
    print("-" * 60)
    print(f"Arquivos encontrados: {len(files)}")
    print(f"Publicações: {published}")
    print(f"Rascunhos: {drafts}")
    print(f"Erros de leitura: {len(errors)}")

    print("\nCOBERTURA DOS METADADOS")

    for field in FIELDS:
        count = coverage[field]
        percentage = count / published * 100 if published else 0

        print(
            f"{field}: {count}/{published} "
            f"({percentage:.1f}%)"
        )

    print("\nCATEGORIAS EDITORIAIS")

    for value, count in categories.most_common():
        print(f"{count:>4} | {value}")

    for field in FIELDS:
        print(f"\n{field.upper()}")

        for value, count in counters[field].most_common():
            print(f"{count:>4} | {value}")

    if errors:
        print("\nERROS")

        for filename, error in errors:
            print(f"{filename}: {error}")

    print(f"\nRelatório: {REPORT_PATH.name}")
    print("Nenhuma publicação foi modificada.")


if __name__ == "__main__":
    main()