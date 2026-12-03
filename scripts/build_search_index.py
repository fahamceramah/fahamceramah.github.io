#!/usr/bin/env python3
"""
Build-time search index generator for FahamCeramah.
Reads data/videos.json and data/summaries/*.json (read-only) and writes a compact
data/search_index.json with topics, Quran references, Hadith references, glossary terms,
and a separate diacritic-normalised Arabic searchable representation.

Never modifies any existing lecture or religious content.
"""
import json
import os
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEOS_PATH = ROOT / "data" / "videos.json"
SUMMARIES_DIR = ROOT / "data" / "summaries"
OUTPUT_PATH = ROOT / "data" / "search_index.json"

# Arabic diacritics (harakat/tashkeel), tatweel, and Quranic annotation signs
ARABIC_DIACRITICS_RE = re.compile(
    r"[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]"
)


def normalize_arabic_for_search(text: str) -> str:
    """Create a separate searchable Arabic representation without altering original text."""
    if not text:
        return ""
    s = ARABIC_DIACRITICS_RE.sub("", text)
    s = re.sub(r"[أإآٱ]", "ا", s)
    s = s.replace("ى", "ي").replace("ة", "ه")
    s = re.sub(r"\s+", " ", s).strip()
    return s


def dedupe_preserve_order(items):
    seen = set()
    out = []
    for item in items:
        clean = (item or "").strip()
        if not clean:
            continue
        key = clean.lower()
        if key not in seen:
            seen.add(key)
            out.append(clean)
    return out


def build_index():
    with open(VIDEOS_PATH, "r", encoding="utf-8") as f:
        videos = json.load(f)

    entries = []
    for v in videos:
        vid = v.get("video_id")
        if not vid:
            continue
        summary_file = SUMMARIES_DIR / f"{vid}.json"
        topics = []
        quran_refs = []
        hadith_refs = []
        terms = []
        arabic_chunks = []

        if summary_file.exists():
            with open(summary_file, "r", encoding="utf-8") as sf:
                detail = json.load(sf)

            for t in detail.get("topics") or []:
                if t.get("title"):
                    topics.append(t["title"])

            for r in detail.get("religious_references") or []:
                ref_str = (r.get("reference") or "").strip()
                src_str = (r.get("source_book") or "").strip()
                rtype = (r.get("type") or "").lower()
                if rtype == "quran":
                    if ref_str:
                        quran_refs.append(ref_str)
                else:
                    combined = ref_str
                    if src_str and src_str.lower() not in ref_str.lower():
                        combined = f"{ref_str} ({src_str})" if ref_str else src_str
                    if combined:
                        hadith_refs.append(combined)

                if r.get("text_ar"):
                    norm_ar = normalize_arabic_for_search(r["text_ar"])
                    if norm_ar:
                        arabic_chunks.append(norm_ar)

            for term in detail.get("terminology") or []:
                if term.get("term"):
                    terms.append(term["term"])

        entries.append({
            "id": vid,
            "tp": dedupe_preserve_order(topics)[:12],
            "qr": dedupe_preserve_order(quran_refs),
            "hd": dedupe_preserve_order(hadith_refs),
            "tm": dedupe_preserve_order(terms)[:10],
            "ar": " ".join(arabic_chunks)[:900]
        })

    payload = {
        "version": 1,
        "count": len(entries),
        "entries": entries
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as out:
        json.dump(payload, out, ensure_ascii=False, separators=(",", ":"))

    size_kb = OUTPUT_PATH.stat().st_size / 1024
    print(f"Built {OUTPUT_PATH.relative_to(ROOT)} with {len(entries)} entries ({size_kb:.1f} KB)")


if __name__ == "__main__":
    build_index()
