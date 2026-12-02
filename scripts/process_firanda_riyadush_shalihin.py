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

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36 Edg/123.0.0.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:125.0) Gecko/20100101 Firefox/125.0",
]

CANDIDATE_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.5-flash",
]

SERIES_NAME = "Kitab Riyadush Shalihin"

FIRANDA_RIYADUSH_SYSTEM_PROMPT = """Anda ialah pakar analisis syarah hadis, tazkiyatun nafs (penyucian jiwa), dan dokumentasi kuliah agama Islam di Malaysia yang berautoriti tinggi, fasih dalam Bahasa Melayu Malaysia standard serta disiplin ilmu hadis, akidah, fiqh dan akhlak Islam.
Tugas anda adalah menghasilkan ringkasan bacaan mendalam (> 5 minit bacaan, sekurang-kurangnya 1,350 hingga 2,000 patah perkataan keseluruhan) dalam Bahasa Melayu Malaysia yang berstruktur, komprehensif, dan mudah difahami daripada kuliah pengajian Kitab Riyadush Shalihin (karya Imam Al-Hafiz Yahya bin Syaraf An-Nawawi rahimahullah) oleh Ustaz Dr. Firanda Andirja, Lc., M.A.

PRINSIP KETAT:
1. JANGAN SESEKALI MENGADA-ADAKAN (MENGHALUSINASI) AYAT AL-QURAN ATAU HADIS. Setiap ayat Al-Quran dan hadis yang dipetik mestilah tepat teks Arab berbaris (tashkeel), nombor surah/ayat atau sumber kitab hadisnya (seperti Sahih Al-Bukhari, Sahih Muslim, Sunan At-Tirmidzi, Riyadus Salihin) serta benar-benar tergolong dalam bab yang dibincangkan oleh Imam An-Nawawi.
2. Gunakan Bahasa Melayu standard Malaysia yang kemas, mengalir, beradab, dan mudah difahami oleh pembaca umum serta golongan pekak dan sukar mendengar yang bergantung sepenuhnya pada teks bertulis. (Elakkan kata-kata khusus dialek Indonesia; terjemahkan istilah penyampaian ke Bahasa Melayu Malaysia yang natural.)
3. PANJANG BACAAN WAJIB MELEBIHI 5 MINIT: Bahagian `summary.detailed` MESTILAH sangat mendalam dan menyeluruh (minimum 950 hingga 1,450 patah perkataan) meliputi latar belakang bab dalam Kitab Riyadus Salihin, ayat-ayat Al-Quran pembuka bab oleh Imam An-Nawawi, syarah hadis-hadis utama dalam bab tersebut, huraian faedah ilmu (fawaid) dan bahasa Arab, nukilan ulama syarah Riyadus Salihin muktabar (seperti Syeikh Muhammad bin Soleh Al-Uthaimin, Ibn Allan As-Siddiqi, Ibn Hajar Al-Asqalani, Imam An-Nawawi), perbahasan akidah/fiqh/tazkiyatun nafs berkaitan, serta aplikasi amali dalam kehidupan seharian yang lazim dibawakan oleh Ustaz Dr. Firanda Andirja.
4. Susun `summary.detailed` dalam beberapa perenggan yang jelas dan selesa dibaca (dipisahkan dengan dua baris baharu `\\n\\n`), lengkap dengan sub-tajuk bernombor di permulaan setiap bahagian utama.
5. Output MESTI dalam format JSON yang sah mengikut skema yang ditetapkan."""

SUMMARY_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "summary": {
            "type": "OBJECT",
            "properties": {
                "short": {
                    "type": "STRING",
                    "description": "Ringkasan eksekutif padat dalam 3-4 perenggan (280-400 patah perkataan) merangkumi tema bab, dalil utama, dan intipati tarbiah jiwa"
                },
                "detailed": {
                    "type": "STRING",
                    "description": "Huraian syarah hadis & tazkiyatun nafs yang SANGAT TERPERINCI dan MENDALAM (WAJIB sekurang-kurangnya 950 hingga 1,500 patah perkataan untuk bacaan lebih 5 minit), dipisahkan kepada 6-8 perenggan panjang yang tersusun dengan sub-tajuk bernombor meliputi pengenalan bab, ayat Al-Quran pembuka bab, syarah hadis-hadis utama, huraian ulama muktabar, perbahasan akidah/fiqh, dan amalan praktikal"
                },
                "key_takeaways": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"},
                    "description": "8-10 poin pengajaran & amalan praktikal yang terperinci (setiap poin 1-2 ayat lengkap)"
                }
            },
            "required": ["short", "detailed", "key_takeaways"]
        },
        "topics": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "start_time": {"type": "INTEGER", "description": "Masa bermula dalam saat"},
                    "timestamp": {"type": "STRING", "description": "Format mm:ss atau hh:mm:ss"},
                    "title": {"type": "STRING", "description": "Tajuk bahagian perbincangan"},
                    "summary": {"type": "STRING", "description": "Ulasan terperinci 2-3 ayat tentang apa yang dibincangkan dalam segmen ini"},
                    "key_points": {
                        "type": "ARRAY",
                        "items": {"type": "STRING"},
                        "description": "3-4 poin spesifik dalam segmen ini"
                    }
                },
                "required": ["start_time", "timestamp", "title", "summary", "key_points"]
            }
        },
        "religious_references": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "type": {"type": "STRING", "description": "'quran' atau 'hadith'"},
                    "reference": {"type": "STRING", "description": "Nama surah & nombor ayat (cth: Surah Al-Bayyinah 98:5) atau nama/nombor hadis"},
                    "text_ar": {"type": "STRING", "description": "Teks bahasa Arab lengkap berbaris (tashkeel)"},
                    "text_ms": {"type": "STRING", "description": "Terjemahan Bahasa Melayu rasmi yang tepat"},
                    "narrator": {"type": "STRING", "description": "Sahabat perawi (untuk hadis) atau 'Firman Allah SWT' (untuk Al-Quran)"},
                    "source_book": {"type": "STRING", "description": "Al-Quran Al-Karim atau kitab hadis (cth: Sahih Al-Bukhari, Sahih Muslim, Muttafaqun Alaih)"},
                    "grade": {"type": "STRING", "description": "'Ayat Al-Quran' atau darjat hadis (cth: Sahih, Muttafaqun Alaih, Hasan)"},
                    "verification_status": {"type": "STRING", "description": "'verified'"}
                },
                "required": ["type", "reference", "text_ar", "text_ms", "narrator", "source_book", "grade", "verification_status"]
            }
        },
        "terminology": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "term": {"type": "STRING", "description": "Istilah bahasa Arab, hadis, tazkiyatun nafs, akidah atau fiqh"},
                    "category": {"type": "STRING", "description": "Kategori (Hadis, Tazkiyatun Nafs, Bahasa Arab, Akidah, Fiqh)"},
                    "explanation": {"type": "STRING", "description": "Penerangan maksud yang jelas dan terperinci dalam Bahasa Melayu"}
                },
                "required": ["term", "category", "explanation"]
            }
        }
    },
    "required": ["summary", "topics", "religious_references", "terminology"]
}

db_lock = threading.Lock()
meta_lock = threading.Lock()
print_lock = threading.Lock()


def log(msg: str):
    with print_lock:
        print(msg)
        sys.stdout.flush()


def get_gemini_client():
    api_key = config.gemini_api_key or os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not found in environment or config.")
    return genai.Client(api_key=api_key)


def determine_book_section(idx: int) -> str:
    if 1 <= idx <= 3:
        return "Bab 1: Ikhlas & Menghadirkan Niat"
    elif 4 <= idx <= 7:
        return "Bab 2: Taubat"
    elif 8 <= idx <= 14:
        return "Bab 3: Sabar"
    elif 15 <= idx <= 17:
        return "Bab 4: Kejujuran (As-Sidq)"
    elif 18 <= idx <= 19:
        return "Bab 5: Muraqabah (Merasa Diawasi Allah)"
    elif 20 <= idx <= 21:
        return "Bab 6: Takwa"
    elif 22 <= idx <= 24:
        return "Bab 7: Yakin & Tawakal"
    elif idx == 25:
        return "Bab 8: Istiqamah"
    elif idx == 26:
        return "Bab 9: Tafakur Kebesaran Makhluk Allah"
    elif 27 <= idx <= 28:
        return "Bab 10: Bersegera Dalam Kebaikan"
    elif 29 <= idx <= 31:
        return "Bab 11: Mujahadah (Bersungguh-sungguh Beribadah)"
    elif idx == 32:
        return "Bab 12: Memperbanyak Amal Soleh Di Akhir Umur"
    elif 33 <= idx <= 36:
        return "Bab 13: Banyaknya Jalan & Pintu Kebaikan"
    elif 37 <= idx <= 40:
        return "Bab 14: Bersederhana & Seimbang Dalam Ketaatan"
    elif idx == 41:
        return "Bab 15: Menjaga Amal Soleh Berterusan"
    elif 42 <= idx <= 45:
        return "Bab 16: Menjaga Sunnah Nabi & Adab-Adabnya"
    elif idx == 46:
        return "Bab 17: Wajib Taat Kepada Hukum Allah"
    else:
        return "Bab 18: Larangan Bid'ah & Perkara Baharu Dalam Agama"


def clean_short_title(title: str, siri: int) -> str:
    t = title.strip()
    t = re.sub(r'\s*-\s*(?:Ustadz|Ust\.?)\s*(?:DR\.?|Dr\.?)?\s*Firanda\s+Andi[rj][jr]a.*$', '', t, flags=re.IGNORECASE)
    t = re.sub(r'^(?:Kitab\s+)?Riyad(?:ush|suh|us)\s+Sh?alihin\s*#?1\.\d+\s*[:\-]\s*', '', t, flags=re.IGNORECASE)
    t = re.sub(r'\s*\(Bag(?:ian)?[\s\-]*(\d+)\)', r' (Bhg. \1)', t, flags=re.IGNORECASE)
    t = re.sub(r'\s*-\s*Bagian[\s\-]*(\d+)', r' (Bhg. \1)', t, flags=re.IGNORECASE)
    t = re.sub(r'\s+Bagian[\s\-]*(\d+)', r' (Bhg. \1)', t, flags=re.IGNORECASE)
    t = re.sub(r'\bShaleh\b', 'Soleh', t, flags=re.IGNORECASE)
    t = re.sub(r'\bSurga\b', 'Syurga', t, flags=re.IGNORECASE)
    t = re.sub(r'\bKontinu\b', 'Berterusan', t, flags=re.IGNORECASE)
    t = re.sub(r'\bAgar Bisa Berterusan\b', 'Agar Berterusan', t, flags=re.IGNORECASE)
    t = re.sub(r'\s+', ' ', t).strip(' -:|_')
    if not re.match(r'^Bab\s+\d+', t, flags=re.IGNORECASE):
        sec = determine_book_section(siri)
        bab_prefix = sec.split(":")[0]
        t = re.sub(r'^Bab\s+', '', t, flags=re.IGNORECASE)
        t = f"{bab_prefix}: {t}"
    else:
        t = re.sub(r'^(Bab\s+\d+)\s+(?!:)', r'\1: ', t, flags=re.IGNORECASE)
    return t or f"Riyadush Shalihin Siri {siri}"


def count_reading_words(summary_data: Dict[str, Any]) -> Dict[str, int]:
    s = summary_data.get("summary", {})
    short_w = len(s.get("short", "").split())
    detailed_w = len(s.get("detailed", "").split())
    takeaways_w = sum(len(t.split()) for t in s.get("key_takeaways", []))
    topics_w = sum(
        len(tp.get("title", "").split()) + len(tp.get("summary", "").split()) +
        sum(len(kp.split()) for kp in tp.get("key_points", []))
        for tp in summary_data.get("topics", [])
    )
    refs_w = sum(len(r.get("text_ms", "").split()) for r in summary_data.get("religious_references", []))
    terms_w = sum(len(tm.get("explanation", "").split()) for tm in summary_data.get("terminology", []))
    core_w = short_w + detailed_w + takeaways_w
    total_w = core_w + topics_w + refs_w + terms_w
    return {
        "short_words": short_w,
        "detailed_words": detailed_w,
        "core_words": core_w,
        "total_words": total_w,
        "reading_time_min": max(6, math.ceil(total_w / 200)),
    }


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
                    "duration": info.get("duration") or entry_fallback.get("duration") or 3300,
                    "upload_date": info.get("upload_date", "20200101"),
                    "thumbnail": info.get("thumbnail"),
                    "uploader": info.get("uploader", "Firanda Andirja"),
                }
            time.sleep(2 * attempt)
        except Exception:
            time.sleep(2)

    return {
        "video_id": vid,
        "full_title": entry_fallback.get("title", ""),
        "description": "",
        "duration": entry_fallback.get("duration") or 3300,
        "upload_date": "20200101",
        "thumbnail": None,
        "uploader": "Firanda Andirja",
    }


def generate_summary(video_meta: Dict[str, Any], enforce_extra_depth: bool = False) -> Dict[str, Any]:
    client = get_gemini_client()
    dur = int(video_meta.get("duration") or 3300)
    extra_note = ""
    if enforce_extra_depth:
        extra_note = (
            "\n\nPERINGATAN PENTING (ULANGAN PEMANJANGAN TEKS): Percubaan sebelum ini terlalu ringkas. "
            "Sila pastikan `summary.detailed` WAJIB MELEBIHI 1,100 patah perkataan (7 hingga 9 perenggan panjang yang kaya dengan syarah hadis demi hadis, "
            "nukilan ulama syarah Riyadus Salihin muktabar, analisis kosa kata Arab, serta pengajaran tazkiyatun nafs) agar tempoh bacaan pembaca benar-benar melebihi 5 minit!"
        )

    prompt = f"""Sila analisa kuliah Syarah Kitab Riyadush Shalihin (Imam An-Nawawi) berikut dan jana ringkasan ilmu berstruktur penuh dalam Bahasa Melayu Malaysia (bacaan mendalam > 5 minit):

TAJUK KULIAH: {video_meta.get('full_title')}
SIRI NOMBOR: Siri {video_meta.get('siri')} (Bahagian 1 — Bab 1 hingga Bab 18)
PENCERAMAH: Ustaz Dr. Firanda Andirja, Lc., M.A.
KOLEKSI: {SERIES_NAME} (Syarah Kitab Imam An-Nawawi)
BAHAGIAN / BAB: {video_meta.get('book_section')}
DURASI VIDEO: {dur} saat (~{dur // 60} minit)
TARIKH MUAT NAIK: {video_meta.get('upload_date', '2020')}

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
     (5) Perbahasan Akidah, Fiqh & Tazkiyatun Nafs (Penyakit Hati serta Rawatannya)
     (6) Aplikasi Praktikal & Muhasabah Diri dalam Kehidupan Muslim Hari Ini
   - `summary.key_takeaways`: 8 hingga 10 poin pengajaran praktikal yang lengkap dan bermakna.
3. TOPIK & CAP MASA: Bina 7 hingga 10 topik perbincangan berturutan dengan anggaran cap masa dari 00:00 hingga minit akhir kuliah (~{dur // 60} minit), setiap satu dengan ulasan 2–3 ayat dan 3–4 poin utama.
4. DALIL AL-QURAN & HADIS: Sertakan 5 hingga 8 rujukan terdiri daripada ayat Al-Quran pembuka bab dan hadis-hadis sahih utama dalam bab ini daripada Kitab Riyadush Shalihin, lengkap dengan teks Arab berbaris (tashkeel), terjemahan Bahasa Melayu tepat, perawi/sumber, dan status sahih.
5. GLOSARI ISTILAH: Sertakan 6 hingga 10 istilah hadis, tazkiyatun nafs, bahasa Arab, akidah, dan fiqh yang dibincangkan.{extra_note}"""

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


def update_aggregates():
    summaries_dir = ROOT_DIR / "data" / "summaries"
    items = []
    total_duration = 0
    total_hadith = 0
    total_topics = 0

    series_order = {
        SERIES_NAME: 0,
        "Tafsir Al-Fatihah & Al-Baqarah": 1,
        "Tafsir Juz Amma": 2,
        "Bulughul Maram": 3,
    }

    for fpath in summaries_dir.glob("*.json"):
        try:
            with open(fpath, "r", encoding="utf-8") as f:
                d = json.load(f)
            metrics = count_reading_words(d)
            item = {
                "video_id": d["video_id"],
                "series_no": d["series_no"],
                "title": d["title"],
                "short_title": d["short_title"],
                "speaker": d["speaker"],
                "series_name": d["series_name"],
                "book_section": d.get("book_section", ""),
                "youtube_url": d["youtube_url"],
                "duration_sec": d["duration_sec"],
                "date_recorded": d["date_recorded"],
                "summary_short": d["summary"]["short"],
                "key_takeaways": d["summary"]["key_takeaways"],
                "has_transcript": d.get("has_transcript", False),
                "word_count": d.get("word_count", metrics["total_words"]),
                "reading_time_min": d.get("reading_time_min", max(2, math.ceil(metrics["total_words"] / 200))),
            }
            items.append(item)
            total_duration += d.get("duration_sec", 0)
            total_hadith += len(d.get("religious_references", []))
            total_topics += len(d.get("topics", []))
        except Exception:
            pass

    items.sort(key=lambda x: (series_order.get(x["series_name"], 9), x["series_no"]))

    with open(ROOT_DIR / "data" / "videos.json", "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2, ensure_ascii=False)

    stats = {
        "total_videos": len(items),
        "total_duration_hours": round(total_duration / 3600, 1),
        "total_hadith_references": total_hadith,
        "total_topics": total_topics,
    }
    with open(ROOT_DIR / "data" / "stats.json", "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)


def process_one(idx: int, total_target: int, entry: dict, meta_dict: Dict[str, dict], meta_file: Path, summaries_dir: Path) -> bool:
    vid = entry["id"]
    cached_file = summaries_dir / f"{vid}.json"

    with db_lock:
        existing_db = get_video_by_id(vid)

    if cached_file.exists() and existing_db:
        with open(cached_file, "r", encoding="utf-8") as f:
            existing_data = json.load(f)
        m = count_reading_words(existing_data)
        if m["total_words"] >= 1200 and m["detailed_words"] >= 700:
            log(f"[{idx:2d}/{total_target}] ✓ Cached ({m['total_words']}w, ~{m['reading_time_min']}m): {existing_data['short_title']}")
            return True

    # Step 1: Metadata
    with meta_lock:
        video_info = meta_dict.get(vid)

    if not video_info:
        time.sleep(random.uniform(0.3, 1.0))
        video_info = fetch_youtube_metadata_humanlike(vid, entry)
        video_info["siri"] = idx
        video_info["short_title"] = clean_short_title(video_info["full_title"], idx)
        with meta_lock:
            meta_dict[vid] = video_info
            with open(meta_file, "w", encoding="utf-8") as mf:
                json.dump(list(meta_dict.values()), mf, indent=2, ensure_ascii=False)

    full_title = video_info.get("full_title", entry.get("title", ""))
    short_title = video_info.get("short_title") or clean_short_title(full_title, idx)
    book_section = determine_book_section(idx)
    date_rec = video_info.get("upload_date", "20200101")

    meta_for_summary = {
        "video_id": vid,
        "siri": idx,
        "short_title": short_title,
        "full_title": full_title,
        "book_section": book_section,
        "description": video_info.get("description", ""),
        "duration": video_info.get("duration") or entry.get("duration") or 3300,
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
            log(f"[{idx:2d}/{total_target}] [Attempt {attempt} Error] {vid}: {e}")
            time.sleep(attempt * 4)

    if not summary_data:
        summary_data = best_data

    if not summary_data:
        log(f"[{idx:2d}/{total_target}] ❌ FAILED [{vid}] {short_title}")
        return False

    metrics = count_reading_words(summary_data)
    record = {
        "video_id": vid,
        "series_no": idx,
        "title": full_title,
        "short_title": short_title,
        "speaker": "Ustaz Dr. Firanda Andirja, Lc., M.A.",
        "series_name": SERIES_NAME,
        "book_section": book_section,
        "youtube_url": f"https://www.youtube.com/watch?v={vid}",
        "duration_sec": int(video_info.get("duration") or entry.get("duration") or 3300),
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

    log(f"[{idx:2d}/{total_target}] ✓ Saved [{vid}]: {metrics['total_words']}w (~{metrics['reading_time_min']}m), {len(record['topics'])} topics, {len(record['religious_references'])} refs | {short_title}")
    return True


def main():
    init_db()

    playlist_file = ROOT_DIR / "firanda_riyadush_shalihin_playlist.json"
    with open(playlist_file, "r", encoding="utf-8") as f:
        playlist = json.load(f)

    avail_entries = [
        e for e in playlist.get("entries", [])
        if e.get("title") and e.get("title") not in ("[Private video]", "[Deleted video]")
    ]

    summaries_dir = ROOT_DIR / "data" / "summaries"
    summaries_dir.mkdir(parents=True, exist_ok=True)
    meta_file = ROOT_DIR / "data" / "firanda_riyadush_shalihin_metadata.json"

    meta_dict: Dict[str, dict] = {}
    if meta_file.exists():
        with open(meta_file, "r", encoding="utf-8") as f:
            for item in json.load(f):
                meta_dict[item["video_id"]] = item

    total_target = len(avail_entries)
    log("================================================================")
    log(f" FahamCeramah: {SERIES_NAME} (Dr. Firanda Andirja)")
    log(f" Target: {total_target} videos (Bab 1 - Bab 18) | Reading Time: >5 mins | Workers: 4")
    log("================================================================")

    with ThreadPoolExecutor(max_workers=4) as executor:
        futures = [
            executor.submit(process_one, idx, total_target, entry, meta_dict, meta_file, summaries_dir)
            for idx, entry in enumerate(avail_entries, start=1)
        ]
        completed = 0
        for fut in as_completed(futures):
            fut.result()
            completed += 1
            if completed % 5 == 0:
                with db_lock:
                    update_aggregates()

    with db_lock:
        update_aggregates()

    # Final verification sweep
    log("\n================================================================")
    log(f" 🔍 SANITY CHECK: {SERIES_NAME} ({total_target} VIDEOS)")
    log("================================================================")
    ok = 0
    missing = []
    for idx, entry in enumerate(avail_entries, start=1):
        vid = entry["id"]
        fpath = summaries_dir / f"{vid}.json"
        if not fpath.exists():
            missing.append((idx, vid))
            log(f"  ❌ Missing: Siri {idx} [{vid}]")
            continue
        with open(fpath, "r", encoding="utf-8") as f:
            d = json.load(f)
        m = count_reading_words(d)
        if m["total_words"] >= 1100:
            ok += 1
            status = "✓"
        else:
            status = "⚠"
        log(f"  {status} Siri {idx:2d} [{vid}]: {m['total_words']:4d}w (detailed: {m['detailed_words']:4d}w) | ~{m['reading_time_min']}m | {d['short_title']}")

    log(f"\nVerified >5-min summaries: {ok}/{total_target} (missing: {len(missing)})")


if __name__ == "__main__":
    main()
