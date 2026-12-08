import argparse
import re

from collections import Counter
from dataclasses import dataclass
from pathlib import Path
from urllib.parse import urlsplit

import yaml

from normalize_metadata import FRONTMATTER_PATTERN


ROOT = Path(__file__).resolve().parent.parent
ARTICLES_DIR = ROOT / "src" / "content" / "articles"

MARKDOWN_IMAGE_PATTERN = re.compile(
    r'!\[(?P<alt>[^\]]*)\]\('
    r'\s*(?P<url><[^>]+>|[^\s)]+)'
    r'(?:\s+["\'][^"\']*["\'])?\s*\)'
)

HTML_IMAGE_PATTERN = re.compile(
    r'<img\b[^>]*>',
    re.IGNORECASE | re.DOTALL
)

HTML_ATTRIBUTE_PATTERN = re.compile(
    r'\b(?P<name>[\w:-]+)\s*=\s*'
    r'(?P<quote>["\'])(?P<value>.*?)(?P=quote)',
    re.DOTALL
)


@dataclass(frozen=True)
class ImageReference:
    article: str
    kind: str
    url: str
    alt: str
    location: str


def classify_image(url: str) -> str:
    parsed = urlsplit(url)
    hostname = (parsed.hostname or "").lower()

    if parsed.scheme in ("http", "https") or url.startswith("//"):
        if (
            hostname == "wordpress.com"
            or hostname.endswith(".wordpress.com")
            or hostname == "wp.com"
            or hostname.endswith(".wp.com")
        ):
            return "wordpress"

        return "external"

    if parsed.scheme == "data":
        return "embedded"

    if parsed.scheme:
        return "unsupported"

    return "local"


def extract_images(
    article_id: str,
    metadata: dict,
    body: str
) -> list[ImageReference]:

    images = []

    def add(kind: str, url: str, alt: str = "") -> None:
        url = url.strip().removeprefix("<").removesuffix(">")

        if not url:
            return

        images.append(
            ImageReference(
                article=article_id,
                kind=kind,
                url=url,
                alt=alt.strip(),
                location=classify_image(url)
            )
        )

    # Imagens de destaque
    for field in ("heroImage", "remoteHeroImage"):
        value = metadata.get(field)

        if isinstance(value, str):
            add(
                field,
                value,
                metadata.get("heroImageAlt") or ""
            )

    # Imagens Markdown
    for match in MARKDOWN_IMAGE_PATTERN.finditer(body):
        add(
            "markdown",
            match.group("url"),
            match.group("alt")
        )

    # Imagens HTML
    for match in HTML_IMAGE_PATTERN.finditer(body):
        attributes = {
            attribute.group("name").lower(): attribute.group("value")
            for attribute in HTML_ATTRIBUTE_PATTERN.finditer(
                match.group()
            )
        }

        if "src" in attributes:
            add(
                "html",
                attributes["src"],
                attributes.get("alt", "")
            )

    return images


def load_article(path: Path) -> tuple[dict, str]:
    content = path.read_text(encoding="utf-8")

    match = FRONTMATTER_PATTERN.match(content)

    if not match:
        raise ValueError("Frontmatter não encontrado.")

    metadata = yaml.safe_load(match.group(1))

    if not isinstance(metadata, dict):
        raise ValueError("Frontmatter inválido.")

    body = content[match.end():]

    return metadata, body


def matches_filters(
    article_id: str,
    metadata: dict,
    args: argparse.Namespace
) -> bool:

    if metadata.get("draft") and not args.include_drafts:
        return False

    if args.book and metadata.get("book") != args.book:
        return False

    if args.franchise and metadata.get("franchise") != args.franchise:
        return False

    if args.article and article_id != args.article:
        return False

    return True


def local_image_exists(path: Path, url: str) -> bool:
    parsed = urlsplit(url)
    image_path = parsed.path

    if not image_path:
        return False

    if image_path.startswith("/"):
        return (ROOT / "public" / image_path.lstrip("/")).is_file()

    return (path.parent / image_path).is_file()


def audit_images(args: argparse.Namespace) -> int:
    images = []
    errors = []
    missing_images = []
    articles_analyzed = 0
    articles_with_images = 0

    paths = sorted(
        path
        for path in ARTICLES_DIR.rglob("*")
        if path.is_file() and path.suffix in (".md", ".mdx")
    )

    print("White Umbrella - Auditoria de imagens")
    print("-" * 60)

    for path in paths:
        article_id = (
            path.relative_to(ARTICLES_DIR)
            .with_suffix("")
            .as_posix()
        )

        try:
            metadata, body = load_article(path)

            if not matches_filters(article_id, metadata, args):
                continue

            articles_analyzed += 1

            references = extract_images(
                article_id,
                metadata,
                body
            )

            if not references:
                continue

            articles_with_images += 1
            images.extend(references)

            print(f"\nPublicação: {article_id}")

            for reference in references:
                print(
                    f"  [{reference.kind.upper()}]"
                    f" [{reference.location.upper()}]"
                )

                print(f"    URL: {reference.url}")
                print(f"    Alt: {reference.alt or '(ausente)'}")

                if reference.location == "local":
                    if not local_image_exists(path, reference.url):
                        missing_images.append(reference)
                        print("    [ERRO] Arquivo local inexistente.")

        except (OSError, ValueError, yaml.YAMLError) as error:
            errors.append((article_id, str(error)))
            print(f"\n[ERRO] {article_id}: {error}")

    locations = Counter(
        reference.location for reference in images
    )

    kinds = Counter(
        reference.kind for reference in images
    )

    remote_urls = Counter(
        reference.url
        for reference in images
        if reference.location in ("wordpress", "external")
    )

    duplicates = {
        url: count
        for url, count in remote_urls.items()
        if count > 1
    }

    missing_alt = sum(
        not reference.alt for reference in images
    )

    print("\n" + "=" * 60)
    print("RESUMO DA AUDITORIA")
    print("=" * 60)

    print(f"Publicações analisadas: {articles_analyzed}")
    print(f"Publicações com imagens: {articles_with_images}")
    print(f"Referências de imagens: {len(images)}")

    print("\nPor tipo de referência:")
    print(f"  Markdown: {kinds['markdown']}")
    print(f"  HTML: {kinds['html']}")
    print(f"  heroImage: {kinds['heroImage']}")
    print(f"  remoteHeroImage: {kinds['remoteHeroImage']}")

    print("\nPor localização:")
    print(f"  WordPress: {locations['wordpress']}")
    print(f"  Servidores externos: {locations['external']}")
    print(f"  Locais: {locations['local']}")
    print(f"  Incorporadas: {locations['embedded']}")
    print(f"  Não suportadas: {locations['unsupported']}")

    print("\nDiagnóstico:")
    print(f"  URLs remotas únicas: {len(remote_urls)}")
    print(f"  URLs remotas duplicadas: {len(duplicates)}")
    print(f"  Imagens sem texto alternativo: {missing_alt}")
    print(f"  Arquivos locais inexistentes: {len(missing_images)}")
    print(f"  Erros de leitura: {len(errors)}")

    if duplicates:
        print("\nURLs duplicadas:")

        for url, count in duplicates.items():
            print(f"  [{count} referências] {url}")

    print("\nNenhum arquivo foi modificado.")

    return 1 if errors or missing_images else 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Auditoria de imagens do White Umbrella."
    )

    parser.add_argument(
        "--book",
        help="Filtra pelo identificador do livro."
    )

    parser.add_argument(
        "--franchise",
        help="Filtra pelo nome da franquia."
    )

    parser.add_argument(
        "--article",
        help="Filtra pelo identificador da publicação."
    )

    parser.add_argument(
        "--include-drafts",
        action="store_true",
        help="Inclui publicações em rascunho."
    )

    args = parser.parse_args()

    return audit_images(args)


if __name__ == "__main__":
    raise SystemExit(main())