from pathlib import Path
from collections import Counter

import yaml

from normalize_metadata import FRONTMATTER_PATTERN


ROOT = Path(__file__).resolve().parent.parent
ARTICLES_DIR = ROOT / "src" / "content" / "articles"
BOOKS_DIR = ROOT / "src" / "content" / "books"


def read_metadata(path):
    content = path.read_text(encoding="utf-8")
    match = FRONTMATTER_PATTERN.match(content)

    if not match:
        raise ValueError(f"Frontmatter não encontrado: {path}")

    return yaml.safe_load(match.group(1))


def collect_article_ids(items):
    article_ids = []

    for item in items:
        if item.get("article"):
            article_ids.append(item["article"])

        if item.get("items"):
            article_ids.extend(
                collect_article_ids(item["items"])
            )

    return article_ids


def load_articles():
    articles = {}

    for path in ARTICLES_DIR.rglob("*"):
        if path.suffix not in {".md", ".mdx"}:
            continue

        article_id = (
            path.relative_to(ARTICLES_DIR)
            .with_suffix("")
            .as_posix()
        )

        if article_id in articles:
            raise ValueError(
                f"Identificador duplicado: {article_id}"
            )

        articles[article_id] = read_metadata(path)

    return articles


def main():
    articles = load_articles()
    total_errors = 0

    for path in sorted(BOOKS_DIR.rglob("*.md")):
        book = read_metadata(path)
        article_ids = collect_article_ids(book["contents"])

        duplicates = [
            article_id
            for article_id, count in Counter(article_ids).items()
            if count > 1
        ]

        print(f"\nLivro: {book['title']}")
        print("=" * 60)

        for article_id in article_ids:
            article = articles.get(article_id)

            if article is None:
                print(f"[ERRO] Publicação não encontrada: {article_id}")
                total_errors += 1

            elif article.get("draft", False):
                print(f"[ERRO] Publicação em rascunho: {article_id}")
                total_errors += 1

            else:
                print(f"[OK] {article_id}")

        for article_id in duplicates:
            print(f"[ERRO] Referência duplicada: {article_id}")
            total_errors += 1

        print(f"\nPublicações referenciadas: {len(article_ids)}")

    print("\n" + "=" * 60)
    print(f"Total de erros: {total_errors}")

    return 1 if total_errors else 0


if __name__ == "__main__":
    raise SystemExit(main())