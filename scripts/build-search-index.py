#!/usr/bin/env python3
"""Build the static client-side search index for the IU archive."""

from __future__ import annotations

import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = ROOT / "iu" / "search" / "search-index.json"


class PageTextParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title_parts: list[str] = []
        self.text_parts: list[str] = []
        self._tag_stack: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        tag = tag.lower()
        self._tag_stack.append(tag)
        if tag in {"br", "p", "li", "tr", "td", "th", "hr"}:
            self.text_parts.append(" ")

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        if tag in {"p", "li", "tr", "td", "th", "title"}:
            self.text_parts.append(" ")
        for index in range(len(self._tag_stack) - 1, -1, -1):
            if self._tag_stack[index] == tag:
                del self._tag_stack[index:]
                break

    def handle_data(self, data: str) -> None:
        if not data.strip():
            return
        if any(tag in {"script", "style"} for tag in self._tag_stack):
            return
        if self._tag_stack and self._tag_stack[-1] == "title":
            self.title_parts.append(data)
        self.text_parts.append(data)

    @property
    def title(self) -> str:
        return clean_text("".join(self.title_parts))

    @property
    def text(self) -> str:
        return clean_text("".join(self.text_parts))


def clean_text(value: str) -> str:
    value = value.replace("\x00", " ")
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def decode_html(path: Path) -> str:
    data = path.read_bytes()
    for encoding in ("utf-8", "cp1252", "latin-1"):
        try:
            return data.decode(encoding)
        except UnicodeDecodeError:
            continue
    return data.decode("utf-8", errors="replace")


def archive_url(path: Path) -> str:
    relative = path.relative_to(ROOT).as_posix()
    if relative.endswith("/index.html"):
        return "/" + relative[: -len("index.html")]
    return "/" + relative


def fallback_title(path: Path) -> str:
    stem = path.stem
    if stem == "index":
        stem = path.parent.name
    return stem.replace("_", " ").replace("-", " ").title()


def page_record(path: Path, max_text_chars: int) -> dict[str, str]:
    parser = PageTextParser()
    parser.feed(decode_html(path))
    title = parser.title or fallback_title(path)
    text = parser.text
    if text.lower().startswith(title.lower()):
        body = text
    else:
        body = clean_text(f"{title} {text}")
    return {
        "title": title,
        "url": archive_url(path),
        "text": body[:max_text_chars],
    }


def build_index(max_text_chars: int) -> dict[str, object]:
    pages = []
    for path in sorted((ROOT / "iu").rglob("*")):
        if path.suffix.lower() not in {".html", ".htm"}:
            continue
        pages.append(page_record(path, max_text_chars))

    return {
        "version": 1,
        "count": len(pages),
        "pages": pages,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--max-text-chars", type=int, default=20000)
    args = parser.parse_args()

    index = build_index(args.max_text_chars)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(index, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    print(f"indexed_pages={index['count']}")
    print(f"output={args.output.relative_to(ROOT)}")
    print(f"bytes={args.output.stat().st_size}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
