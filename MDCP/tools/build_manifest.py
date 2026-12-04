#!/usr/bin/env python3
"""
Build MDCP/data/manifest.json and manifest.js from the book's markdown files.

Run from anywhere:
    python MDCP/tools/build_manifest.py

The manifest is the single source of truth for navigation: chapters, topics,
reading time, and the flat prev/next order used by the viewer.
"""
from __future__ import annotations

import json
import re
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve()
MDCP_DIR = HERE.parents[1]
ROOT = HERE.parents[2]
DATA = MDCP_DIR / "data"

# Book order first; any other chapter-like folder is appended alphabetically.
CHAPTER_ORDER = [
    "CPP for CP",
    "CP Level 1",
    "CP Level 2",
    "CP Level 3",
    "CP Level 4",
    "CP Level 5",
    "CP Level 6",
    "CP Level 7",
    "CP Level 8",
    "CP Level 9",
    "CP Level 10",
    "CP Level 11",
    "Recap and Problems",
]

ACCENTS = [
    "#6ee7b7", "#60a5fa", "#c084fc", "#fbbf24", "#f472b6",
    "#34d399", "#38bdf8", "#fb923c", "#a3e635", "#e879f9",
    "#f87171", "#22d3ee", "#facc15",
]

WORDS_PER_MINUTE = 210
TOPIC_RE = re.compile(r"^Topic\s+(\d+)\s*[-–—]\s*(.+)\.md$", re.IGNORECASE)


def clean_title(raw: str) -> str:
    """Turn a markdown heading into display text."""
    s = raw.strip()
    s = re.sub(r"!?\[([^\]]*)\]\([^)]*\)", r"\1", s)   # links -> text
    s = s.replace("**", "").replace("__", "")
    s = s.replace("`", "")
    s = re.sub(r"<[^>]+>", "", s)
    s = re.sub(r"\s+", " ", s)
    return s.strip()


def first_h1(text: str) -> str | None:
    for line in text.splitlines():
        if line.startswith("# "):
            return clean_title(line[2:])
    return None


def measure(text: str) -> dict:
    words = len(text.split())
    return {
        "words": words,
        "minutes": max(1, round(words / WORDS_PER_MINUTE)),
        "sections": len(re.findall(r"^##\s+\S", text, re.MULTILINE)),
        "codeBlocks": text.count("```cpp"),
        "programs": len(re.findall(r"\bint main\b", text)),
        "solutions": text.count("<details>"),
    }


def chapter_dirs() -> list[Path]:
    found = []
    for p in ROOT.iterdir():
        if not p.is_dir() or p.name.startswith(".") or p.name == "MDCP":
            continue
        if list(p.glob("*.md")):
            found.append(p)

    def sort_key(p: Path):
        if p.name in CHAPTER_ORDER:
            return (0, CHAPTER_ORDER.index(p.name), "")
        return (1, 999, p.name.lower())

    return sorted(found, key=sort_key)


def build() -> dict:
    chapters = []
    flat = []
    totals = dict(words=0, minutes=0, topics=0, sections=0, codeBlocks=0, programs=0, solutions=0)

    for ch_index, folder in enumerate(chapter_dirs()):
        md_files = sorted(folder.glob("*.md"))
        readme = folder / "README.md"
        readme_text = readme.read_text(encoding="utf-8", errors="replace") if readme.exists() else ""
        heading = first_h1(readme_text) or folder.name
        # "Chapter 4 - CP Level 3" -> "CP Level 3" for the short label
        short = re.sub(r"^Chapter\s+\d+\s*[-–—]\s*", "", heading).strip() or folder.name

        topics = []
        for f in md_files:
            if f.name.lower() == "readme.md":
                continue
            m = TOPIC_RE.match(f.name)
            if not m:
                continue
            number = int(m.group(1))
            label = m.group(2).strip()
            text = f.read_text(encoding="utf-8", errors="replace")
            stats = measure(text)
            topics.append({
                "path": str(f.relative_to(ROOT)).replace("\\", "/"),
                "number": number,
                "label": label,
                "title": first_h1(text) or label,
                "kind": "topic",
                **stats,
            })

        topics.sort(key=lambda t: (t["number"], t["label"]))
        if not topics:
            continue

        chapter = {
            "id": f"ch{ch_index + 1}",
            "index": ch_index + 1,
            "folder": folder.name,
            "title": short,
            "heading": heading,
            "accent": ACCENTS[ch_index % len(ACCENTS)],
            "topics": topics,
            "words": sum(t["words"] for t in topics),
            "minutes": sum(t["minutes"] for t in topics),
        }

        if readme.exists():
            stats = measure(readme_text)
            chapter["overview"] = {
                "path": str(readme.relative_to(ROOT)).replace("\\", "/"),
                "number": 0,
                "label": "Chapter overview",
                "title": heading,
                "kind": "chapter",
                **stats,
            }
            chapter["words"] += stats["words"]
            chapter["minutes"] += stats["minutes"]

        for t in topics:
            totals["topics"] += 1
            for k in ("words", "minutes", "sections", "codeBlocks", "programs", "solutions"):
                totals[k] += t[k]

        if "overview" in chapter:
            for k in ("words", "minutes", "sections", "codeBlocks", "programs", "solutions"):
                totals[k] += chapter["overview"][k]

        chapters.append(chapter)

    # Flat reading order: chapter overview, then its topics, chapter by chapter.
    for ch in chapters:
        if "overview" in ch:
            flat.append({
                "path": ch["overview"]["path"],
                "title": ch["overview"]["title"],
                "label": ch["overview"]["label"],
                "kind": "chapter",
                "chapter": ch["title"],
                "chapterIndex": ch["index"],
                "accent": ch["accent"],
                "minutes": ch["overview"]["minutes"],
                "words": ch["overview"]["words"],
            })
        for t in ch["topics"]:
            flat.append({
                "path": t["path"],
                "title": t["title"],
                "label": t["label"],
                "kind": "topic",
                "number": t["number"],
                "chapter": ch["title"],
                "chapterIndex": ch["index"],
                "accent": ch["accent"],
                "minutes": t["minutes"],
                "words": t["words"],
            })

    for i, item in enumerate(flat):
        item["order"] = i

    book = {
        "title": "Competitive Programming using C++",
        "name": "MDCP",
        "tagline": "Markdown Competitive Programming",
        "chapters": len(chapters),
        "topics": totals["topics"],
        "pages": len(flat),
        "words": totals["words"],
        "minutes": totals["minutes"],
        "hours": round(totals["minutes"] / 60, 1),
        "sections": totals["sections"],
        "codeBlocks": totals["codeBlocks"],
        "programs": totals["programs"],
        "solutions": totals["solutions"],
    }

    return {
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "book": book,
        "chapters": chapters,
        "flat": flat,
    }


def main() -> None:
    manifest = build()
    DATA.mkdir(parents=True, exist_ok=True)

    payload = json.dumps(manifest, ensure_ascii=False, indent=2)
    (DATA / "manifest.json").write_text(payload + "\n", encoding="utf-8", newline="\n")
    (DATA / "manifest.js").write_text(
        "window.MDCP_MANIFEST = " + payload + ";\n", encoding="utf-8", newline="\n"
    )

    b = manifest["book"]
    print(f"chapters : {b['chapters']}")
    print(f"topics   : {b['topics']}")
    print(f"pages    : {b['pages']}")
    print(f"words    : {b['words']:,}")
    print(f"reading  : {b['hours']} h")
    print(f"programs : {b['programs']}")
    print(f"written  : {DATA / 'manifest.json'}")


if __name__ == "__main__":
    main()
