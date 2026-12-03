#!/usr/bin/env python3
"""
Build-time Dalil Explorer index generator for FahamCeramah (Phase 6).
Extracts ONLY explicitly cited Quranic verses and Hadith references from
data/summaries/*.json (read-only) and groups them with their source lectures.
Never infers or fabricates religious relationships or Hadith gradings.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VIDEOS_PATH = ROOT / "data" / "videos.json"
SUMMARIES_DIR = ROOT / "data" / "summaries"
OUTPUT_PATH = ROOT / "data" / "dalil_index.json"


def norm_key(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (text or "").lower()).strip()


def build_dalil_index():
    with open(VIDEOS_PATH, "r", encoding="utf-8") as f:
        videos = json.load(f)

    quran_map = {}
    hadith_map = {}

    for v in videos:
        vid = v.get("video_id")
        if not vid:
            continue
        summary_file = SUMMARIES_DIR / f"{vid}.json"
        if not summary_file.exists():
            continue

        with open(summary_file, "r", encoding="utf-8") as sf:
            detail = json.load(sf)

        lecture_ref = {
            "id": vid,
            "s": v.get("series_no"),
            "t": v.get("short_title") or v.get("title"),
            "c": v.get("series_name") or "",
            "sp": v.get("speaker") or ""
        }

        for r in detail.get("religious_references") or []:
            ref_str = (r.get("reference") or "").strip()
            if not ref_str:
                continue
            rtype = (r.get("type") or "").lower()
            target_map = quran_map if rtype == "quran" else hadith_map
            key = norm_key(ref_str)
            if not key:
                continue

            if key not in target_map:
                target_map[key] = {
                    "type": "quran" if rtype == "quran" else "hadith",
                    "ref": ref_str,
                    "ar": (r.get("text_ar") or "").strip(),
                    "ms": (r.get("text_ms") or "").strip(),
                    "narrator": (r.get("narrator") or "").strip(),
                    "source": (r.get("source_book") or "").strip(),
                    "grade": (r.get("grade") or "").strip(),
                    "lectures": []
                }

            entry = target_map[key]
            # Fill missing Arabic/translation if a later lecture had it
            if not entry["ar"] and r.get("text_ar"):
                entry["ar"] = r["text_ar"].strip()
            if not entry["ms"] and r.get("text_ms"):
                entry["ms"] = r["text_ms"].strip()

            if not any(l["id"] == vid for l in entry["lectures"]):
                entry["lectures"].append(lecture_ref)

    quran_list = sorted(
        quran_map.values(),
        key=lambda x: (-len(x["lectures"]), x["ref"])
    )
    hadith_list = sorted(
        hadith_map.values(),
        key=lambda x: (-len(x["lectures"]), x["ref"])
    )

    payload = {
        "version": 1,
        "quran_count": len(quran_list),
        "hadith_count": len(hadith_list),
        "quran": quran_list,
        "hadith": hadith_list
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as out:
        json.dump(payload, out, ensure_ascii=False, separators=(",", ":"))

    size_kb = OUTPUT_PATH.stat().st_size / 1024
    print(
        f"Built {OUTPUT_PATH.relative_to(ROOT)}: "
        f"{len(quran_list)} Quran refs, {len(hadith_list)} Hadith refs ({size_kb:.1f} KB)"
    )


if __name__ == "__main__":
    build_dalil_index()
