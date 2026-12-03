#!/usr/bin/env python3
"""
Generates sitemap.xml for FahamCeramah (GitHub Pages) from data/videos.json.
"""
import json
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent.parent
BASE_URL = "https://fahamceramah.github.io"
VIDEOS_PATH = ROOT / "data" / "videos.json"
SITEMAP_PATH = ROOT / "sitemap.xml"


def format_iso_date(yyyymmdd):
    s = str(yyyymmdd or "").strip()
    if len(s) == 8 and s.isdigit():
        return f"{s[:4]}-{s[4:6]}-{s[6:8]}"
    return None


def build_sitemap():
    with open(VIDEOS_PATH, "r", encoding="utf-8") as f:
        videos = json.load(f)

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        f"  <url><loc>{BASE_URL}/</loc><priority>1.0</priority></url>",
        f"  <url><loc>{BASE_URL}/dalil.html</loc><priority>0.8</priority></url>",
    ]

    for v in videos:
        vid = v.get("video_id")
        if not vid:
            continue
        loc = f"{BASE_URL}/ceramah.html?id={quote(vid, safe='')}"
        lastmod = format_iso_date(v.get("date_recorded"))
        if lastmod:
            lines.append(f"  <url><loc>{loc}</loc><lastmod>{lastmod}</lastmod><priority>0.7</priority></url>")
        else:
            lines.append(f"  <url><loc>{loc}</loc><priority>0.7</priority></url>")

    lines.append("</urlset>\n")
    SITEMAP_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"Built sitemap.xml with {len(videos) + 2} URLs")


if __name__ == "__main__":
    build_sitemap()
