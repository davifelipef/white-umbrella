
import argparse
import re
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parent.parent
ARTICLES_DIR = ROOT_DIR / "src" / "content" / "articles"

NORMALIZATIONS = {
    "franchise": {},
    "game": {
        "Resident Evil Revelations": "Resident Evil: Revelations",
    },
    "collection": {},
}

FRONTMATTER_PATTERN = re.compile(
    r"\A---[ \t]*\r?\n(.*?)^---[ \t]*(?:\r?\n|$)",
    re.MULTILINE | re.DOTALL,
)


def normalize_metadata(content):
    match = FRONTMATTER_PATTERN.match(content)

    if not match:
        return content, []

    frontmatter = match.group(1)
    changes = []

    for field, replacements in NORMALIZATIONS.items():
        for old_value, new_value in replacements.items():
            escaped_value = re.escape(old_value)

            pattern = (
                rf"^{re.escape(field)}:[ \t]*"
                rf"(?:'{escaped_value}'|"
                rf'"{escaped_value}"|'
                rf"{escaped_value})[ \t]*(?=\r?$)"
            )

            safe_value = new_value.replace("'", "''")
            replacement = f"{field}: '{safe_value}'"

            frontmatter, count = re.subn(
                pattern,
                lambda _: replacement,
                frontmatter,
                flags=re.MULTILINE,
            )

            if count:
                changes.append(
                    f"{field}: {old_value} -> {new_value}"
                )

    updated_content = (
        content[:match.start(1)]
        + frontmatter
        + content[match.end(1):]
    )

    return updated_content, changes


def main():
    parser = argparse.ArgumentParser(
        description="Padroniza os metadados do White Umbrella."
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

    print("White Umbrella - Normalização de metadados")
    print(f"Modo: {'Aplicação' if args.apply else 'Simulação'}")
    print("-" * 60)

    for path in files:
        with path.open("r", encoding="utf-8", newline="") as file:
            content = file.read()

        updated_content, changes = normalize_metadata(content)

        if not changes:
            continue

        modified += 1

        print(f"\n{path.relative_to(ROOT_DIR)}")

        for change in changes:
            print(f"  {change}")

        if args.apply:
            with path.open("w", encoding="utf-8", newline="") as file:
                file.write(updated_content)

    print("\n" + "-" * 60)
    print(f"Publicações analisadas: {len(files)}")
    print(f"Publicações {'alteradas' if args.apply else 'a alterar'}: {modified}")

    if not args.apply:
        print("Nenhum arquivo foi modificado.")


if __name__ == "__main__":
    main()