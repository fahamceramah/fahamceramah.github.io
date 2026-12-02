import os
import sys
import json
import time
import re
import math
import random
import threading
import subprocess
from pathlib import Path
from typing import Dict, Any
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from google import genai
from google.genai import types
from backend.app.config import config
from backend.app.database.db import init_db, save_video, get_video_by_id
from scripts.process_firanda_riyadush_shalihin import (
    USER_AGENTS,
    CANDIDATE_MODELS,
    SERIES_NAME,
    FIRANDA_RIYADUSH_SYSTEM_PROMPT,
    SUMMARY_SCHEMA,
    count_reading_words,
    update_aggregates,
)

db_lock = threading.Lock()
meta_lock = threading.Lock()
print_lock = threading.Lock()

START_SERIES_NO = 48


def log(msg: str):
    with print_lock:
        print(msg)
        sys.stdout.flush()


def get_gemini_client():
    api_key = config.gemini_api_key or os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not found in environment or config.")
    return genai.Client(api_key=api_key)


def extract_ep_num(entry: dict) -> int:
    m = re.search(r'#?2[\.\-](\d+)', entry.get("title", ""))
    return int(m.group(1)) if m else 9999


def determine_book_section_part2(ep_num: int, title: str) -> str:
    if ep_num <= 24:
        return "Bhg. 2: Hak Muslim, Keluarga & Ulama (Bab 28–44)"
    elif ep_num <= 31:
        return "Bhg. 2: Ukhuwah & Mencintai Kerana Allah (Bab 45–48)"
    elif ep_num <= 43:
        return "Bhg. 2: Khauf, Raja' & Menangis Kerana Allah (Bab 50–54)"
    elif ep_num <= 77:
        return "Bhg. 2: Zuhud, Qana'ah, Kematian & Uzlah (Bab 55–70)"
    elif ep_num <= 96:
        return "Bhg. 2: Akhlak Mulia, Tawadhu' & Kepimpinan (Bab 71–96)"
    else:
        return "Bhg. 2: Adab Islam — Makan, Pakaian, Tidur & Majelis"


def clean_short_title_part2(title: str, ep_num: int) -> str:
    t = title.strip()
    t = re.sub(r'\s*-\s*(?:Ustadz|Ust\.?)\s*(?:DR\.?|Dr\.?)?\s*Firanda\s+Andi[rj][jr]a.*$', '', t, flags=re.IGNORECASE)
    t = re.sub(r'^(?:Kitab\s+)?Riyad(?:ush|suh|us|uh)?\s+Sh?al[ih]+n\s*#?2[\.\-]\d+\s*[:\-]\s*', '', t, flags=re.IGNORECASE)
    t = re.sub(r'\s*\((?:Bag(?:ian)?|Part)[\s\-]*(\d+)\)', r' (Bhg. \1)', t, flags=re.IGNORECASE)
    t = re.sub(r'\s*-\s*Bagian[\s\-]*(\d+)', r' (Bhg. \1)', t, flags=re.IGNORECASE)
    t = re.sub(r'\s+Bagian[\s\-]*(\d+)', r' (Bhg. \1)', t, flags=re.IGNORECASE)
    t = re.sub(r'^Bab\s*:\s*', 'Bab ', t, flags=re.IGNORECASE)
    t = re.sub(r'^(Bab\s+\d+(?:-\d+)?)\s+(?!:)', r'\1: ', t, flags=re.IGNORECASE)
    t = re.sub(r'^Bab\s+(\d+)([A-Za-z])', r'Bab \1: \2', t, flags=re.IGNORECASE)
    t = re.sub(r'\bShaleh\b', 'Soleh', t, flags=re.IGNORECASE)
    t = re.sub(r'\bSholat\b', 'Solat', t, flags=re.IGNORECASE)
    t = re.sub(r'\bSurga\b', 'Syurga', t, flags=re.IGNORECASE)
    t = re.sub(r'\bOrg\b', 'Orang', t)
    t = re.sub(r'\bTdk\b', 'Tidak', t)
    t = re.sub(r'\bDr\b', 'Dari', t)
    t = re.sub(r'\bYg\b', 'Yang', t)
    t = re.sub(r'\bIstri\b', 'Isteri', t)
    t = re.sub(r'\bNasehat\b', 'Nasihat', t)
    t = re.sub(r'\bRahasia\b', 'Rahsia', t)
    t = re.sub(r'\bBerdzikir\b', 'Berzikir', t)
    t = re.sub(r'\s+', ' ', t).strip(' -:|_')
    return t or f"Riyadush Shalihin #2.{ep_num}"


def fetch_youtube_metadata_humanlike(vid: str, entry_fallback: dict) -> dict:
    ua = random.choice(USER_AGENTS)
    cmd = [
        str(ROOT_DIR / "venv" / "bin" / "yt-dlp"),
        "--no-check-certificates",
        "-j",
        "--skip-download",
        "--no-warnings",
        "--user-agent", ua,
        "--add-header", "Accept-Language: ms-MY,ms;q=0.9,id;q=0.8,en;q=0.7",
        "--socket-timeout", "25",
        f"https://www.youtube.com/watch?v={vid}",
    ]

    for attempt in range(1, 3):
        try:
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
            if res.returncode == 0 and res.stdout.strip():
                info = json.loads(res.stdout)
                return {
                    "video_id": vid,
                    "full_title": info.get("title", entry_fallback.get("title", "")),
                    "description": info.get("description", ""),
                    "duration": info.get("duration") or entry_fallback.get("duration") or 2800,
                    "upload_date": info.get("upload_date", "20210101"),
                    "thumbnail": info.get("thumbnail"),
                    "uploader": info.get("uploader", "Firanda Andirja"),
                }
            time.sleep(1.5 * attempt)
        except Exception:
            time.sleep(1.5)

    return {
        "video_id": vid,
        "full_title": entry_fallback.get("title", ""),
        "description": "",
        "duration": entry_fallback.get("duration") or 2800,
        "upload_date": "20210101",
        "thumbnail": None,
        "uploader": "Firanda Andirja",
    }


def generate_summary(video_meta: Dict[str, Any], enforce_extra_depth: bool = False) -> Dict[str, Any]:
    client = get_gemini_client()
    dur = int(video_meta.get("duration") or 2800)
    extra_note = ""
    if enforce_extra_depth:
        extra_note = (
            "\n\nPERINGATAN PENTING (ULANGAN PEMANJANGAN TEKS): Percubaan sebelum ini terlalu ringkas. "
            "Sila pastikan `summary.detailed` WAJIB MELEBIHI 1,100 patah perkataan (7 hingga 9 perenggan panjang yang kaya dengan syarah hadis demi hadis, "
            "nukilan ulama syarah Riyadus Salihin muktabar, analisis kosa kata Arab, serta pengajaran tazkiyatun nafs dan adab) agar tempoh bacaan pembaca benar-benar melebihi 5 minit!"
        )

    prompt = f"""Sila analisa kuliah Syarah Kitab Riyadush Shalihin (Imam An-Nawawi) berikut dan jana ringkasan ilmu berstruktur penuh dalam Bahasa Melayu Malaysia (bacaan mendalam > 5 minit):

TAJUK KULIAH: {video_meta.get('full_title')}
SIRI NOMBOR: Siri {video_meta.get('siri')} (Bahagian 2 — Episod #2.{video_meta.get('ep_num')})
PENCERAMAH: Ustaz Dr. Firanda Andirja, Lc., M.A.
KOLEKSI: {SERIES_NAME} (Syarah Kitab Imam An-Nawawi)
BAHAGIAN / BAB: {video_meta.get('book_section')}
DURASI VIDEO: {dur} saat (~{dur // 60} minit)
TARIKH MUAT NAIK: {video_meta.get('upload_date', '2021')}

DESKRIPSI ASAL KULIAH:
{video_meta.get('description') or 'Pengajian Syarah Kitab Riyadush Shalihin karya Imam An-Nawawi oleh Ustaz Dr. Firanda Andirja, Lc., M.A.'}

ARAHAN KHUSUS WAJIB DIPATUHI:
1. BAHASA: Gunakan Bahasa Melayu Malaysia yang fasih, baku, dan mesra pembaca (termasuk golongan pekak dan sukar mendengar).
2. TEMPOH BACAAN > 5 MINIT:
   - `summary.short`: 3 hingga 4 perenggan padat (280–400 patah perkataan).
   - `summary.detailed`: WAJIB sangat panjang, mendalam dan terperinci (1,000 hingga 1,500 patah perkataan) dalam 6 hingga 8 perenggan bernombor yang dipisahkan dengan `\\n\\n`, merangkumi:
     (1) Pendahuluan Bab, Kedudukan Topik dalam Kitab Riyadush Shalihin & Ayat Al-Quran Pembuka Bab oleh Imam An-Nawawi
     (2) Syarah Hadis Utama (Bahagian Pertama) berserta huraian matan, perawi sahabat, dan maksud kosa kata Arab
     (3) Syarah Hadis-Hadis Lanjutan & Kisah Salafussoleh yang Berkaitan
     (4) Pandangan Ulama Syarah Riyadus Salihin Muktabar (Syeikh Al-Uthaimin, Imam An-Nawawi, Ibn Hajar Al-Asqalani, Ibn Allan)
     (5) Perbahasan Akidah, Fiqh, Adab & Tazkiyatun Nafs Berkaitan
     (6) Aplikasi Praktikal & Muhasabah Diri dalam Kehidupan Muslim Hari Ini
   - `summary.key_takeaways`: 8 hingga 10 poin pengajaran praktikal yang lengkap dan bermakna.
3. TOPIK & CAP MASA: Bina 7 hingga 10 topik perbincangan berturutan dengan anggaran cap masa dari 00:00 hingga minit akhir kuliah (~{dur // 60} minit), setiap satu dengan ulasan 2–3 ayat dan 3–4 poin utama.
4. DALIL AL-QURAN & HADIS: Sertakan 5 hingga 8 rujukan terdiri daripada ayat Al-Quran pembuka bab dan hadis-hadis sahih utama dalam bab ini daripada Kitab Riyadush Shalihin, lengkap dengan teks Arab berbaris (tashkeel), terjemahan Bahasa Melayu tepat, perawi/sumber, dan status sahih.
5. GLOSARI ISTILAH: Sertakan 6 hingga 10 istilah hadis, tazkiyatun nafs, adab, bahasa Arab, akidah, dan fiqh yang dibincangkan.{extra_note}"""

    last_err = None
    for model_name in CANDIDATE_MODELS:
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=FIRANDA_RIYADUSH_SYSTEM_PROMPT,
                    response_mime_type="application/json",
                    response_schema=SUMMARY_SCHEMA,
                    temperature=0.25,
                    max_output_tokens=8192,
                ),
            )
            data = json.loads(response.text)
            return data
        except Exception as e:
            last_err = e
            time.sleep(1.5)

    raise last_err or Exception("All candidate models failed.")


def process_one(pos: int, total_target: int, entry: dict, meta_dict: Dict[str, dict], meta_file: Path, summaries_dir: Path) -> bool:
    vid = entry["id"]
    ep_num = extract_ep_num(entry)
    series_no = START_SERIES_NO + pos - 1
    cached_file = summaries_dir / f"{vid}.json"

    with db_lock:
        existing_db = get_video_by_id(vid)

    if cached_file.exists() and existing_db:
        with open(cached_file, "r", encoding="utf-8") as f:
            existing_data = json.load(f)
        m = count_reading_words(existing_data)
        if m["total_words"] >= 1200 and m["detailed_words"] >= 700:
            log(f"[{pos:3d}/{total_target}] ✓ Cached (Siri {series_no}, {m['total_words']}w, ~{m['reading_time_min']}m): {existing_data['short_title']}")
            return True

    # Step 1: Metadata
    with meta_lock:
        video_info = meta_dict.get(vid)

    if not video_info:
        time.sleep(random.uniform(0.2, 0.8))
        video_info = fetch_youtube_metadata_humanlike(vid, entry)
        video_info["siri"] = series_no
        video_info["ep_num"] = ep_num
        video_info["short_title"] = clean_short_title_part2(video_info["full_title"], ep_num)
        with meta_lock:
            meta_dict[vid] = video_info
            with open(meta_file, "w", encoding="utf-8") as mf:
                json.dump(list(meta_dict.values()), mf, indent=2, ensure_ascii=False)

    full_title = video_info.get("full_title", entry.get("title", ""))
    short_title = video_info.get("short_title") or clean_short_title_part2(full_title, ep_num)
    book_section = determine_book_section_part2(ep_num, full_title)
    date_rec = video_info.get("upload_date", "20210101")

    meta_for_summary = {
        "video_id": vid,
        "siri": series_no,
        "ep_num": ep_num,
        "short_title": short_title,
        "full_title": full_title,
        "book_section": book_section,
        "description": video_info.get("description", ""),
        "duration": video_info.get("duration") or entry.get("duration") or 2800,
        "upload_date": date_rec,
    }

    summary_data = None
    best_data = None
    best_words = 0

    for attempt in range(1, 4):
        try:
            candidate = generate_summary(meta_for_summary, enforce_extra_depth=(attempt > 1))
            metrics = count_reading_words(candidate)
            if metrics["total_words"] > best_words:
                best_words = metrics["total_words"]
                best_data = candidate
            if metrics["total_words"] >= 1200 and metrics["detailed_words"] >= 700:
                summary_data = candidate
                break
            time.sleep(1.5)
        except Exception as e:
            log(f"[{pos:3d}/{total_target}] [Attempt {attempt} Error] {vid}: {e}")
            time.sleep(attempt * 3)

    if not summary_data:
        summary_data = best_data

    if not summary_data:
        log(f"[{pos:3d}/{total_target}] ❌ FAILED [{vid}] {short_title}")
        return False

    metrics = count_reading_words(summary_data)
    record = {
        "video_id": vid,
        "series_no": series_no,
        "title": full_title,
        "short_title": short_title,
        "speaker": "Ustaz Dr. Firanda Andirja, Lc., M.A.",
        "series_name": SERIES_NAME,
        "book_section": book_section,
        "youtube_url": f"https://www.youtube.com/watch?v={vid}",
        "duration_sec": int(video_info.get("duration") or entry.get("duration") or 2800),
        "date_recorded": date_rec,
        "word_count": metrics["total_words"],
        "reading_time_min": metrics["reading_time_min"],
        "summary": summary_data["summary"],
        "topics": summary_data["topics"],
        "religious_references": summary_data["religious_references"],
        "terminology": summary_data["terminology"],
        "faq": [],
    }

    with db_lock:
        save_video(record)
        with open(cached_file, "w", encoding="utf-8") as out_f:
            json.dump(record, out_f, indent=2, ensure_ascii=False)

    log(f"[{pos:3d}/{total_target}] ✓ Saved Siri {series_no} [{vid}]: {metrics['total_words']}w (~{metrics['reading_time_min']}m), {len(record['topics'])}t, {len(record['religious_references'])}r | {short_title}")
    return True


def main():
    init_db()

    playlist_file = ROOT_DIR / "firanda_riyadush_shalihin_part2_playlist.json"
    with open(playlist_file, "r", encoding="utf-8") as f:
        playlist = json.load(f)

    avail_entries = [
        e for e in playlist.get("entries", [])
        if e.get("title") and e.get("title") not in ("[Private video]", "[Deleted video]")
    ]
    # Sort strictly by episode number (#2.1 .. #2.122) to fix out-of-order #2.111
    avail_entries.sort(key=extract_ep_num)

    summaries_dir = ROOT_DIR / "data" / "summaries"
    summaries_dir.mkdir(parents=True, exist_ok=True)
    meta_file = ROOT_DIR / "data" / "firanda_riyadush_shalihin_part2_metadata.json"

    meta_dict: Dict[str, dict] = {}
    if meta_file.exists():
        with open(meta_file, "r", encoding="utf-8") as f:
            for item in json.load(f):
                meta_dict[item["video_id"]] = item

    total_target = len(avail_entries)
    log("================================================================")
    log(f" FahamCeramah: {SERIES_NAME} Part 2 (Dr. Firanda Andirja)")
    log(f" Target: {total_target} videos (Siri {START_SERIES_NO} - {START_SERIES_NO + total_target - 1}) | Reading Time: >5 mins | Workers: 6")
    log("================================================================")

    with ThreadPoolExecutor(max_workers=6) as executor:
        futures = [
            executor.submit(process_one, pos, total_target, entry, meta_dict, meta_file, summaries_dir)
            for pos, entry in enumerate(avail_entries, start=1)
        ]
        completed = 0
        for fut in as_completed(futures):
            fut.result()
            completed += 1
            if completed % 10 == 0:
                with db_lock:
                    update_aggregates()

    with db_lock:
        update_aggregates()

    # Final verification sweep
    log("\n================================================================")
    log(f" 🔍 SANITY CHECK: {SERIES_NAME} Part 2 ({total_target} VIDEOS)")
    log("================================================================")
    ok = 0
    missing = []
    for pos, entry in enumerate(avail_entries, start=1):
        vid = entry["id"]
        series_no = START_SERIES_NO + pos - 1
        fpath = summaries_dir / f"{vid}.json"
        if not fpath.exists():
            missing.append((series_no, vid))
            log(f"  ❌ Missing: Siri {series_no} [{vid}]")
            continue
        with open(fpath, "r", encoding="utf-8") as f:
            d = json.load(f)
        m = count_reading_words(d)
        if m["total_words"] >= 1100:
            ok += 1
            status = "✓"
        else:
            status = "⚠"
        if pos <= 5 or pos >= total_target - 4 or status != "✓":
            log(f"  {status} Siri {series_no:3d} [{vid}]: {m['total_words']:4d}w (detailed: {m['detailed_words']:4d}w) | ~{m['reading_time_min']}m | {d['short_title']}")

    log(f"\nVerified >5-min summaries (Part 2): {ok}/{total_target} (missing: {len(missing)})")


if __name__ == "__main__":
    main()
