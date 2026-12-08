import argparse
import html
import os
import re
import unicodedata

from dataclasses import dataclass
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

import requests

from PIL import Image, ImageOps

from audit_images import (
    ROOT,
    ARTICLES_DIR,
    MARKDOWN_IMAGE_PATTERN,
    HTML_ATTRIBUTE_PATTERN,
    extract_images,
    load_article,
    matches_filters,
    classify_image,
)

from normalize_metadata import FRONTMATTER_PATTERN


ASSETS_DIR = ROOT / "src" / "assets" / "articles"

WEBP_QUALITY = 90
REQUEST_TIMEOUT = (10, 30)
MAX_DOWNLOAD_SIZE = 30 * 1024 * 1024

WORDPRESS_FIGURE_PATTERN = re.compile(
    r'<figure\b(?P<attributes>[^>]*)>'
    r'\s*(?P<image><img\b[^>]*>)\s*'
    r'</figure>',
    re.IGNORECASE | re.DOTALL
)


@dataclass(frozen=True)
class ImageMigration:
    source_url: str
    download_url: str
    destination: Path
    relative_path: str
    alt: str
    kind: str


@dataclass(frozen=True)
class DownloadedImage:
    migration: ImageMigration
    content: bytes
    original_format: str
    width: int
    height: int
    original_size: int


@dataclass
class ArticleMigration:
    path: Path
    original_content: str
    updated_content: str
    images: list[ImageMigration]


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFD", value)

    normalized = "".join(
        character
        for character in normalized
        if unicodedata.category(character) != "Mn"
    )

    normalized = normalized.lower()

    return re.sub(
        r"[^a-z0-9]+",
        "-",
        normalized
    ).strip("-")


def normalize_download_url(url: str) -> str:
    parsed = urlsplit(url)

    if classify_image(url) != "wordpress":
        return url

    if (
        parsed.hostname
        and parsed.hostname.endswith(".wordpress.com")
        and parsed.path.startswith("/wp-content/uploads/")
    ):
        return urlunsplit((
            parsed.scheme,
            parsed.netloc,
            parsed.path,
            "",
            ""
        ))

    return url


def get_image_name(
    article_id: str,
    metadata: dict
) -> str:

    title = metadata.get("title", "")

    # Exemplo:
    # O Primeiro Encontro ... Vol. 1: Cynthia Velasquez
    match = re.search(
        r"\bVol\.\s*\d+\s*:\s*(.+)$",
        title,
        re.IGNORECASE
    )

    if match:
        return slugify(match.group(1))

    return slugify(article_id)


def get_default_alt(metadata: dict) -> str:
    title = metadata.get("title", "")

    match = re.search(
        r"\bVol\.\s*\d+\s*:\s*(.+)$",
        title,
        re.IGNORECASE
    )

    if match:
        return match.group(1).strip()

    return title.strip()


def get_destination_directory(metadata: dict) -> Path:
    franchise = slugify(
        metadata.get("franchise") or "sem-franquia"
    )

    book = metadata.get("book")

    if book:
        return ASSETS_DIR / franchise / slugify(book)

    collection = metadata.get("collection")

    if collection:
        return ASSETS_DIR / franchise / slugify(collection)

    return ASSETS_DIR / franchise / "publicacoes"


def get_html_attributes(element: str) -> dict:
    return {
        match.group("name").lower(): html.unescape(
            match.group("value")
        )
        for match in HTML_ATTRIBUTE_PATTERN.finditer(element)
    }


def is_simple_figure(match: re.Match) -> bool:
    figure_attributes = get_html_attributes(
        match.group("attributes")
    )

    image_attributes = get_html_attributes(
        match.group("image")
    )

    allowed_figure_attributes = {
        "class"
    }

    allowed_image_attributes = {
        "src",
        "alt",
        "class",
        "loading"
    }

    return (
        set(figure_attributes) <= allowed_figure_attributes
        and set(image_attributes) <= allowed_image_attributes
        and "src" in image_attributes
    )


def escape_markdown_alt(value: str) -> str:
    return (
        value
        .replace("\\", "\\\\")
        .replace("[", "\\[")
        .replace("]", "\\]")
        .replace("\n", " ")
        .replace("\r", " ")
    )


def create_markdown_image(
    migration: ImageMigration
) -> str:

    alt = escape_markdown_alt(migration.alt)

    return f"![{alt}]({migration.relative_path})"


def plan_article(
    path: Path,
    article_id: str,
    metadata: dict
) -> ArticleMigration:

    with path.open(
        "r",
        encoding="utf-8",
        newline=""
    ) as file:
        original_content = file.read()

    frontmatter = FRONTMATTER_PATTERN.match(
        original_content
    )

    if not frontmatter:
        raise ValueError("Frontmatter não encontrado.")

    original_body = original_content[frontmatter.end():]

    destination_directory = get_destination_directory(
        metadata
    )

    image_name = get_image_name(
        article_id,
        metadata
    )

    default_alt = get_default_alt(metadata)

    migrations = []
    replacements = []

    def register_image(
        url: str,
        alt: str,
        kind: str
    ) -> ImageMigration:

        index = len(migrations) + 1

        filename = (
            f"{image_name}.webp"
            if index == 1
            else f"{image_name}-{index:02d}.webp"
        )

        destination = destination_directory / filename

        relative_path = Path(
            os.path.relpath(destination, path.parent)
        ).as_posix()

        migration = ImageMigration(
            source_url=url,
            download_url=normalize_download_url(url),
            destination=destination,
            relative_path=relative_path,
            alt=alt.strip() or default_alt,
            kind=kind
        )

        migrations.append(migration)

        return migration

    candidates = []

    # Identifica figuras simples importadas do WordPress.
    for match in WORDPRESS_FIGURE_PATTERN.finditer(
        original_body
    ):
        if not is_simple_figure(match):
            continue

        attributes = get_html_attributes(
            match.group("image")
        )

        url = attributes["src"]

        if classify_image(url) != "wordpress":
            continue

        candidates.append((
            match.start(),
            match.end(),
            url,
            attributes.get("alt", ""),
            "html"
        ))

    # Identifica imagens Markdown.
    for match in MARKDOWN_IMAGE_PATTERN.finditer(
        original_body
    ):
        url = (
            match.group("url")
            .removeprefix("<")
            .removesuffix(">")
        )

        if classify_image(url) != "wordpress":
            continue

        # Preserva referências que possuam título adicional.
        if re.search(
            r'\s+["\'][^"\']*["\']\s*\)$',
            match.group()
        ):
            continue

        candidates.append((
            match.start(),
            match.end(),
            url,
            match.group("alt"),
            "markdown"
        ))

    # Mantém a ordem original das imagens no documento.
    candidates.sort(key=lambda candidate: candidate[0])

    previous_end = -1

    for start, end, url, alt, kind in candidates:
        if start < previous_end:
            raise ValueError(
                "Referências de imagens sobrepostas."
            )

        previous_end = end

        migration = register_image(
            url,
            alt,
            kind
        )

        replacements.append((
            start,
            end,
            create_markdown_image(migration)
        ))

    updated_body = original_body

    # Substituições em ordem inversa preservam os índices.
    for start, end, replacement in reversed(replacements):
        updated_body = (
            updated_body[:start]
            + replacement
            + updated_body[end:]
        )

    updated_content = (
        original_content[:frontmatter.end()]
        + updated_body
    )

    return ArticleMigration(
        path=path,
        original_content=original_content,
        updated_content=updated_content,
        images=migrations
    )


def download_image(
    session: requests.Session,
    migration: ImageMigration
) -> DownloadedImage:

    with session.get(
        migration.download_url,
        timeout=REQUEST_TIMEOUT,
        stream=True
    ) as response:

        response.raise_for_status()

        buffer = BytesIO()

        for chunk in response.iter_content(
            chunk_size=65536
        ):
            buffer.write(chunk)

            if buffer.tell() > MAX_DOWNLOAD_SIZE:
                raise ValueError(
                    "Imagem excede o limite de 30 MB."
                )

    original_content = buffer.getvalue()

    # Verifica a integridade antes de decodificar.
    with Image.open(BytesIO(original_content)) as image:
        image.verify()

    with Image.open(BytesIO(original_content)) as image:

        original_format = image.format

        if getattr(image, "is_animated", False):
            raise ValueError(
                "Imagens animadas exigem tratamento específico."
            )

        if original_format not in ("JPEG", "PNG", "WEBP"):
            raise ValueError(
                f"Formato não suportado: {original_format}."
            )

        image = ImageOps.exif_transpose(image)

        width, height = image.size

        has_alpha = (
            "A" in image.getbands()
            or "transparency" in image.info
        )

        image = image.convert(
            "RGBA" if has_alpha else "RGB"
        )

        output = BytesIO()

        image.save(
            output,
            format="WEBP",
            quality=WEBP_QUALITY,
            method=6,
            lossless=original_format == "PNG"
        )

    converted_content = output.getvalue()

    # Valida também a imagem convertida.
    with Image.open(BytesIO(converted_content)) as image:
        image.verify()

    with Image.open(BytesIO(converted_content)) as image:
        if image.size != (width, height):
            raise ValueError(
                "Dimensões alteradas durante a conversão."
            )

    return DownloadedImage(
        migration=migration,
        content=converted_content,
        original_format=original_format,
        width=width,
        height=height,
        original_size=len(original_content)
    )


def format_size(size: int) -> str:
    return f"{size / 1024:.1f} KB"


def migrate_images(args: argparse.Namespace) -> int:
    plans = []
    errors = []
    destinations = set()

    articles_analyzed = 0
    remote_references = 0

    paths = sorted(
        path
        for path in ARTICLES_DIR.rglob("*")
        if path.is_file()
        and path.suffix in (".md", ".mdx")
    )

    print("White Umbrella - Migração de imagens")

    print(
        "Modo:",
        "Aplicação" if args.apply else "Simulação"
    )

    print("-" * 60)

    for path in paths:
        article_id = (
            path.relative_to(ARTICLES_DIR)
            .with_suffix("")
            .as_posix()
        )

        try:
            metadata, body = load_article(path)

            if not matches_filters(
                article_id,
                metadata,
                args
            ):
                continue

            articles_analyzed += 1

            references = extract_images(
                article_id,
                metadata,
                body
            )

            remote_references += sum(
                reference.location in (
                    "wordpress",
                    "external"
                )
                for reference in references
            )

            plan = plan_article(
                path,
                article_id,
                metadata
            )

            if not plan.images:
                continue

            for migration in plan.images:
                destination = migration.destination

                if destination in destinations:
                    raise ValueError(
                        f"Colisão de destino: {destination}"
                    )

                if destination.exists():
                    raise ValueError(
                        f"Arquivo de destino já existe: "
                        f"{destination}"
                    )

                destinations.add(destination)

            plans.append(plan)

            print(f"\nPublicação: {article_id}")

            for migration in plan.images:
                print(f"  Tipo: {migration.kind}")
                print(f"  Origem: {migration.source_url}")
                print(f"  Download: {migration.download_url}")

                print(
                    "  Destino:",
                    migration.destination.relative_to(ROOT)
                )

                print(f"  Alt: {migration.alt}")

                print(
                    "  Markdown:",
                    create_markdown_image(migration)
                )

        except Exception as error:
            errors.append((article_id, str(error)))

            print(f"\n[ERRO] {article_id}: {error}")

    total_images = sum(
        len(plan.images)
        for plan in plans
    )

    print("\n" + "=" * 60)
    print("RESUMO DA MIGRAÇÃO")
    print("=" * 60)

    print(f"Publicações analisadas: {articles_analyzed}")
    print(f"Publicações a modificar: {len(plans)}")
    print(f"Referências remotas: {remote_references}")
    print(f"Imagens a migrar: {total_images}")

    print(
        "Referências remotas não contempladas:",
        remote_references - total_images
    )

    print(f"Erros: {len(errors)}")

    if errors:
        print("\nMigração cancelada.")
        print("Nenhum arquivo foi modificado.")

        return 1

    if not args.apply:
        print("\nNenhum download foi realizado.")
        print("Nenhum arquivo foi modificado.")

        return 0

    if not plans:
        print("\nNenhuma imagem precisa ser migrada.")

        return 0

    # Baixa e valida todas as imagens antes de gravar.
    downloaded_images = []

    print("\nDownload e validação das imagens")
    print("-" * 60)

    try:
        with requests.Session() as session:

            session.headers.update({
                "User-Agent": "WhiteUmbrella-ImageMigration/1.0"
            })

            for plan in plans:
                for migration in plan.images:

                    downloaded = download_image(
                        session,
                        migration
                    )

                    downloaded_images.append(downloaded)

                    print(
                        f"[OK] {migration.destination.name}"
                    )

                    print(
                        f"  Formato: "
                        f"{downloaded.original_format} -> WEBP"
                    )

                    print(
                        f"  Dimensões: "
                        f"{downloaded.width} x "
                        f"{downloaded.height}"
                    )

                    print(
                        f"  Tamanho: "
                        f"{format_size(downloaded.original_size)}"
                        f" -> "
                        f"{format_size(len(downloaded.content))}"
                    )

        # Confirma que os artigos não mudaram durante o download.
        for plan in plans:
            with plan.path.open(
                "r",
                encoding="utf-8",
                newline=""
            ) as file:

                if file.read() != plan.original_content:
                    raise ValueError(
                        f"Publicação alterada durante a migração: "
                        f"{plan.path}"
                    )

    except Exception as error:
        print(f"\n[ERRO] {error}")
        print("Migração cancelada.")
        print("Nenhum arquivo foi modificado.")

        return 1

    print("\nGravação dos arquivos")
    print("-" * 60)

    created_files = []
    modified_articles = []

    try:
        for downloaded in downloaded_images:

            destination = downloaded.migration.destination

            destination.parent.mkdir(
                parents=True,
                exist_ok=True
            )

            # Modo exclusivo: nunca sobrescreve uma imagem.
            with destination.open("xb") as file:
                created_files.append(destination)
                file.write(downloaded.content)

            print(
                f"[CRIADO] {destination.relative_to(ROOT)}"
            )

        for plan in plans:
            modified_articles.append(plan)

            with plan.path.open(
                "w",
                encoding="utf-8",
                newline=""
            ) as file:
                file.write(plan.updated_content)

            print(
                f"[ATUALIZADO] {plan.path.relative_to(ROOT)}"
            )

    except Exception as error:
        print(f"\n[ERRO] {error}")
        print("Tentando reverter as alterações...")

        rollback_errors = []

        for plan in reversed(modified_articles):
            try:
                with plan.path.open(
                    "w",
                    encoding="utf-8",
                    newline=""
                ) as file:
                    file.write(plan.original_content)

            except OSError as rollback_error:
                rollback_errors.append(str(rollback_error))

        for destination in reversed(created_files):
            try:
                destination.unlink(missing_ok=True)

            except OSError as rollback_error:
                rollback_errors.append(str(rollback_error))

        if rollback_errors:
            print("Falhas durante a reversão:")

            for rollback_error in rollback_errors:
                print(f"  {rollback_error}")

        else:
            print("Alterações revertidas.")

        return 1

    original_size = sum(
        image.original_size
        for image in downloaded_images
    )

    converted_size = sum(
        len(image.content)
        for image in downloaded_images
    )

    print("\n" + "=" * 60)
    print("MIGRAÇÃO CONCLUÍDA")
    print("=" * 60)

    print(f"Imagens migradas: {len(downloaded_images)}")
    print(f"Publicações modificadas: {len(plans)}")
    print(f"Tamanho original: {format_size(original_size)}")
    print(f"Tamanho final: {format_size(converted_size)}")

    if original_size:
        reduction = (
            1 - converted_size / original_size
        ) * 100

        print(f"Redução de tamanho: {reduction:.1f}%")

    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Migração de imagens do White Umbrella."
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

    parser.add_argument(
        "--apply",
        action="store_true",
        help="Aplica a migração."
    )

    args = parser.parse_args()

    return migrate_images(args)


if __name__ == "__main__":
    raise SystemExit(main())