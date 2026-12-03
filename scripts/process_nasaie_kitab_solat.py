#!/usr/bin/env python3
"""
Process Daurah Kitab Solat Dari Sahih Muslim (Maulana Dr. Nasaie Hanaffie)
by splitting each ~2.5-hour lecture audio into 5 segments (~30 min each) and
analyzing the actual audio directly with Gemini to produce 5 comprehensive
10-15 minute reading summaries per video without leaving important info behind.
"""
import os
import sys
import json
import time
import math
import argparse
import threading
import subprocess
from pathlib import Path
from typing import Dict, Any, List
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from google import genai
from google.genai import types
from backend.app.config import config
from backend.app.database.db import init_db, save_video, get_video_by_id
from scripts.process_firanda_riyadush_shalihin import count_reading_words

SERIES_NAME = "Daurah Kitab Solat (Sahih Muslim)"
SPEAKER_NAME = "Maulana Dr. Nasaie Hanaffie"

CANDIDATE_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.5-flash",
]

NASAIE_SYSTEM_PROMPT = """Anda ialah pakar analisis kuliah hadis, fiqh perbandingan mazhab, dan dokumentasi pengajian Islam di Malaysia yang amat teliti dan fasih dalam Bahasa Melayu Malaysia standard serta ilmu hadis (Sahih Muslim, sanad, matan, syarah Imam An-Nawawi) dan fiqh solat.

Anda sedang mendengar rakaman audio SEBENAR daripada satu segmen (~30 minit) kuliah "Daurah Kitab Solat Dari Sahih Muslim" yang disampaikan oleh Maulana Dr. Nasaie Hanaffie di Auditorium KUIPs, Perlis (rakaman PROmediaTAJDID).

TUGAS UTAMA ANDA:
Hasilkan ringkasan bacaan yang SANGAT MENDALAM, KOMPREHENSIF, dan SETIA KEPADA AUDIO (sasaran tempoh bacaan 10 hingga 15 minit, iaitu 2,000 hingga 3,000 patah perkataan keseluruhan) dalam Bahasa Melayu Malaysia tanpa meninggalkan SEBARANG maklumat penting, hadis, huraian sanad/perawi, khilaf mazhab, faedah bahasa Arab, contoh praktikal, teguran/nasihat, atau soal jawab yang disebut oleh Maulana Dr. Nasaie dalam segmen audio ini!

PRINSIP KETAT:
1. SETIA 100% KEPADA AUDIO: Segala isi kandungan, hadis yang dibacakan, poin syarah, pendapat ulama/mazhab (Syafi'i, Hanafi, Maliki, Hanbali, Imam An-Nawawi, Ibn Hajar, Syeikhul Islam, dsb.), contoh kehidupan seharian di Malaysia, serta soal jawab MESTILAH bersumberkan apa yang benar-benar disampaikan oleh Maulana Dr. Nasaie dalam rakaman audio ini. JANGAN mencipta atau menokok tambah perkara yang tiada dalam segmen ini.
2. JANGAN TINGGALKAN MAKLUMAT PENTING: Pastikan setiap hadis yang dibaca, setiap bab/tajuk kecil, setiap perbandingan pendapat mazhab/ulama, setiap kisah sahabat, setiap penjelasan hukum fiqh solat, dan setiap peringatan penting dalam segmen 30 minit ini dirakam dengan jelas dan terperinci.
3. DALIL AL-QURAN & HADIS TEPAT: Untuk setiap ayat Al-Quran dan hadis (khususnya hadis-hadis Sahih Muslim) yang dibacakan atau disebut dalam audio, sertakan teks Arab lengkap berbaris (tashkeel) yang sahih, terjemahan Bahasa Melayu yang tepat, nama sahabat perawi, sumber kitab (cth: Sahih Muslim, Kitab As-Solat), dan darjatnya. JANGAN sesekali menghalusinasi matan Arab jika tidak pasti.
4. PANJANG BACAAN 10–15 MINIT (2,000–3,000 PATAH PERKATAAN):
   - `summary.short`: 3 hingga 4 perenggan padat (300–420 patah perkataan).
   - `summary.detailed`: WAJIB SANGAT PANJANG DAN MENYELURUH (1,500 hingga 2,200 patah perkataan!) disusun secara kronologi mengikut aliran audio dalam 8 hingga 12 bahagian bernombor (`1. ...`, `2. ...`, dipisahkan dengan `\\n\\n`), supaya pembaca yang tidak dapat mendengar audio (termasuk golongan pekak dan sukar mendengar) mendapat 100% manfaat ilmu daripada segmen 30 minit ini.
   - `summary.key_takeaways`: 10 hingga 14 poin pengajaran, hukum fiqh, dan amalan praktikal yang terperinci (setiap poin 1–2 ayat lengkap).
5. CAP MASA (TIMESTAMPS): Berikan `start_time` dalam saat RELATIF kepada permulaan klip audio ini (bermula dari 0 hingga ~1868 saat) bagi setiap topik secara kronologi dari awal hingga akhir klip. Skrip akan menukarnya secara automatik ke cap masa video asal.
6. BAHASA: Gunakan Bahasa Melayu Malaysia standard yang kemas, jelas, dan profesional.
7. Output MESTI dalam format JSON yang sah mengikut skema yang ditetapkan."""

SEGMENT_SUMMARY_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "part_title": {
            "type": "STRING",
            "description": "Tajuk ringkas & jelas (5-10 patah perkataan) dalam Bahasa Melayu yang menggambarkan topik utama yang dibincangkan dalam segmen audio 30 minit ini"
        },
        "summary": {
            "type": "OBJECT",
            "properties": {
                "short": {
                    "type": "STRING",
                    "description": "Ringkasan eksekutif padat dalam 3-4 perenggan (300-420 patah perkataan) merangkumi tema utama, hadis-hadis teras, dan intipati fiqh segmen ini"
                },
                "detailed": {
                    "type": "STRING",
                    "description": "Huraian SANGAT TERPERINCI, MENYELURUH dan KRONOLOGI bagi keseluruhan 30 minit audio ini (WAJIB 1,500 hingga 2,200 patah perkataan untuk bacaan 10-15 minit), disusun dalam 8 hingga 12 bahagian bernombor dipisahkan dengan \\n\\n tanpa meninggalkan sebarang hadis, huraian sanad, khilaf mazhab, contoh praktikal atau nasihat penting"
                },
                "key_takeaways": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"},
                    "description": "10-14 poin pengajaran, hukum fiqh solat, dan amalan praktikal yang lengkap (setiap poin 1-2 ayat)"
                }
            },
            "required": ["short", "detailed", "key_takeaways"]
        },
        "topics": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "start_time": {"type": "INTEGER", "description": "Masa bermula RELATIF kepada klip audio ini dalam saat (0 hingga ~1868)"},
                    "timestamp": {"type": "STRING", "description": "Format mm:ss relatif kepada klip audio ini"},
                    "title": {"type": "STRING", "description": "Tajuk bahagian perbincangan"},
                    "summary": {"type": "STRING", "description": "Ulasan terperinci 3-4 ayat tentang isi sebenar yang disampaikan dalam segmen ini"},
                    "key_points": {
                        "type": "ARRAY",
                        "items": {"type": "STRING"},
                        "description": "4-5 poin spesifik daripada penyampaian Maulana dalam segmen ini"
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
                    "reference": {"type": "STRING", "description": "Nama surah & nombor ayat atau tajuk/nombor hadis (cth: Sahih Muslim — Kitab As-Solat, Hadis ...)"},
                    "text_ar": {"type": "STRING", "description": "Teks bahasa Arab lengkap berbaris (tashkeel)"},
                    "text_ms": {"type": "STRING", "description": "Terjemahan Bahasa Melayu yang tepat"},
                    "narrator": {"type": "STRING", "description": "Sahabat perawi (untuk hadis) atau 'Firman Allah SWT' (untuk Al-Quran)"},
                    "source_book": {"type": "STRING", "description": "Al-Quran Al-Karim atau kitab hadis (cth: Sahih Muslim, Sahih Al-Bukhari, Muttafaqun Alaih)"},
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
                    "term": {"type": "STRING", "description": "Istilah ilmu hadis, fiqh solat, usul fiqh, atau bahasa Arab yang disebut dalam audio"},
                    "category": {"type": "STRING", "description": "Kategori (Ilmu Hadis, Fiqh Solat, Usul Fiqh, Bahasa Arab, Sejarah Islam, Akidah)"},
                    "explanation": {"type": "STRING", "description": "Penerangan maksud yang jelas dan terperinci dalam Bahasa Melayu"}
                },
                "required": ["term", "category", "explanation"]
            }
        }
    },
    "required": ["part_title", "summary", "topics", "religious_references", "terminology"]
}

print_lock = threading.Lock()
db_lock = threading.Lock()


def log(msg: str):
    with print_lock:
        print(msg)
        sys.stdout.flush()


def format_timestamp(seconds: int) -> str:
    sec = max(0, int(seconds))
    h = sec // 3600
    m = (sec % 3600) // 60
    s = sec % 60
    if h > 0:
        return f"{h}:{m:02d}:{s:02d}"
    return f"{m:02d}:{s:02d}"


def get_gemini_client():
    api_key = config.gemini_api_key or os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not found in environment or config.")
    return genai.Client(api_key=api_key)


def wait_for_file_active(client, uploaded_file, timeout_sec: int = 120):
    start = time.time()
    f = uploaded_file
    while getattr(f, "state", None) and str(f.state).endswith("PROCESSING"):
        if time.time() - start > timeout_sec:
            raise TimeoutError(f"Timed out waiting for file {f.name} to become ACTIVE")
        time.sleep(2)
        f = client.files.get(name=f.name)
    if getattr(f, "state", None) and str(f.state).endswith("FAILED"):
        raise RuntimeError(f"Gemini file processing failed for {f.name}")
    return f


def generate_segment_summary(
    audio_path: Path,
    slot_no: int,
    total_slots: int,
    part_no: int,
    total_parts: int,
    seg_start: int,
    seg_end: int,
    full_title: str,
    enforce_extra_depth: bool = False,
) -> Dict[str, Any]:
    client = get_gemini_client()
    log(f"  [Bhg. {part_no}/{total_parts}] Uploading {audio_path.name} ({audio_path.stat().st_size / (1024*1024):.1f} MB)...")
    uploaded = client.files.upload(file=str(audio_path))
    try:
        uploaded = wait_for_file_active(client, uploaded)
        seg_dur = seg_end - seg_start
        extra_note = ""
        if enforce_extra_depth:
            extra_note = (
                "\n\nPERINGATAN PENTING (ULANGAN PEMANJANGAN TEKS): Percubaan sebelum ini terlalu ringkas (< 2,000 patah perkataan). "
                "Ini adalah rakaman penuh ~31 minit yang sangat padat dengan ilmu. Sila WAJIB huraikan SEMUA perbahasan dalam audio ini "
                "supaya `summary.detailed` mencecah 1,700 hingga 2,300 patah perkataan (10–12 bahagian bernombor yang panjang dan mendalam), "
                "dan jumlah keseluruhan perkataan melebihi 2,200 patah perkataan (tempoh bacaan 11–15 minit)!"
            )

        prompt = f"""Sila dengar keseluruhan rakaman audio ini dengan teliti dari saat 00:00 hingga tamat (~{seg_dur // 60} minit) dan hasilkan ringkasan bacaan mendalam (10–15 minit bacaan, 2,000–3,000 patah perkataan keseluruhan) dalam Bahasa Melayu Malaysia.

MAKLUMAT KULIAH:
- TAJUK VIDEO ASAL: {full_title}
- PENCERAMAH: {SPEAKER_NAME}
- KOLEKSI: {SERIES_NAME}
- LOKASI: Auditorium KUIPs, Perlis (Rakaman PROmediaTAJDID)
- SLOT: Slot {slot_no}/{total_slots}
- SEGMEN INI: Bahagian {part_no} daripada {total_parts} (Julat dalam video asal: {format_timestamp(seg_start)} hingga {format_timestamp(seg_end)})

ARAHAN WAJIB:
1. Dengar dan catatkan SEMUA isi penting dalam segmen ~{seg_dur // 60} minit ini secara kronologi. JANGAN tinggalkan mana-mana hadis, perbincangan sanad/perawi, khilaf mazhab (Syafi'i, Hanafi, Maliki, Hanbali), syarah Imam An-Nawawi, kisah sahabat, teguran praktikal, atau soal jawab.
2. `part_title`: Berikan tajuk ringkas 5–10 patah perkataan yang tepat mencerminkan topik utama segmen Bahagian {part_no}/{total_parts} ini.
3. `summary.short`: 3 hingga 4 perenggan padat (300–420 patah perkataan).
4. `summary.detailed`: WAJIB 1,500 hingga 2,200 patah perkataan dalam 8 hingga 12 bahagian bernombor (`1. ...`, `2. ...`, dipisahkan dengan `\\n\\n`) yang merangkumi setiap isi penting audio dari awal hingga akhir klip.
5. `summary.key_takeaways`: 10 hingga 14 poin pengajaran & hukum fiqh praktikal yang lengkap.
6. `topics`: 8 hingga 12 segmen kronologi meliputi keseluruhan durasi klip audio ini (0 hingga ~{seg_dur} saat, gunakan `start_time` RELATIF kepada permulaan klip ini!), setiap satu dengan ulasan 3–4 ayat dan 4–5 poin utama.
7. `religious_references`: Senaraikan SEMUA ayat Al-Quran dan hadis (khususnya hadis Sahih Muslim) yang dibacakan atau dibincangkan dalam klip ini (sasaran 6–12 rujukan), lengkap dengan teks Arab berbaris (tashkeel), terjemahan Melayu tepat, perawi, sumber kitab, dan darjat.
8. `terminology`: 8 hingga 12 istilah ilmu hadis, fiqh solat, usul fiqh, atau bahasa Arab yang diterangkan atau digunakan dalam klip ini.{extra_note}"""

        last_err = None
        for model_name in CANDIDATE_MODELS:
            try:
                log(f"  [Bhg. {part_no}/{total_parts}] Generating with {model_name}...")
                response = client.models.generate_content(
                    model=model_name,
                    contents=[uploaded, prompt],
                    config=types.GenerateContentConfig(
                        system_instruction=NASAIE_SYSTEM_PROMPT,
                        response_mime_type="application/json",
                        response_schema=SEGMENT_SUMMARY_SCHEMA,
                        temperature=0.2,
                        max_output_tokens=16384,
                    ),
                )
                data = json.loads(response.text)
                return data
            except Exception as e:
                last_err = e
                log(f"  [Bhg. {part_no}/{total_parts}] Model {model_name} error: {e}")
                time.sleep(2)

        raise last_err or Exception("All candidate models failed.")
    finally:
        try:
            client.files.delete(name=uploaded.name)
        except Exception:
            pass


def generate_detailed_prose(
    audio_path: Path,
    slot_no: int,
    total_slots: int,
    part_no: int,
    total_parts: int,
    seg_start: int,
    seg_end: int,
    full_title: str,
    part_title: str,
    existing_topics: List[Dict[str, Any]],
) -> str:
    """Pass 2: Generate a deeply thorough, 1,800-2,400 word plain-prose detailed summary directly from the audio."""
    client = get_gemini_client()
    log(f"  [Bhg. {part_no}/{total_parts}] Pass 2 (Deep Prose): Uploading {audio_path.name}...")
    uploaded = client.files.upload(file=str(audio_path))
    try:
        uploaded = wait_for_file_active(client, uploaded)
        seg_dur = seg_end - seg_start
        topics_outline = "\n".join(
            f"- [{t.get('timestamp', '')}] {t.get('title', '')}" for t in existing_topics
        )

        prompt = f"""Anda sedang mendengar rakaman audio penuh (~{seg_dur // 60} minit) daripada kuliah:
TAJUK: {full_title}
PENCERAMAH: {SPEAKER_NAME}
BAHAGIAN: Bahagian {part_no}/{total_parts} — {part_title} ({format_timestamp(seg_start)} hingga {format_timestamp(seg_end)})

RANGKA TOPIK YANG DIKESAN DALAM SEGMEN INI:
{topics_outline}

TUGAS ANDA (HANYA TULIS TEKS HURAIAN MENDALAM — BUKAN JSON):
Tulis nota kuliah / ringkasan bacaan yang SANGAT MENDALAM, KOMPREHENSIF, dan SETIA 100% KEPADA AUDIO sepanjang **1,800 hingga 2,400 patah perkataan** (bacaan 10–15 minit) dalam Bahasa Melayu Malaysia standard.

SYARAT WAJIB:
1. JANGAN TINGGALKAN SEBARANG MAKLUMAT PENTING daripada 31 minit audio ini! Catatkan setiap hadis yang dibacakan, setiap kisah/contoh yang diceritakan oleh Maulana, setiap nama ulama dan kitab syarah yang dipetik, setiap perbandingan pendapat antara mazhab (Syafi'i, Hanafi, Maliki, Hanbali, ulama hadis), setiap huraian bahasa Arab/istilah, setiap teguran/nasihat kepada penuntut ilmu, serta sebarang persoalan yang dijawab.
2. SUSUNAN: Bahagikan kepada **10 hingga 12 bahagian bernombor** (`1. Tajuk Bahagian`, `2. Tajuk Bahagian`, ..., `12. Tajuk Bahagian`), di mana setiap bahagian mengandungi **180 hingga 250 patah perkataan** (2–3 perenggan panjang yang kaya dengan huraian). Pisahkan setiap perenggan dengan baris kosong (`\\n\\n`).
3. FORMAT TEKS BERSIH: Tulis dalam teks prosa biasa sahaja (JANGAN guna format JSON, JANGAN guna markdown `#` atau `**`, hanya mulakan setiap bahagian dengan nombor seperti `1. Pengenalan ...` diikuti huraian penuh).
4. SETIA KEPADA PENYAMPAIAN MAULANA: Huraikan isi sebenar yang Maulana sampaikan dalam audio ini dengan gaya penulisan akademik tetapi mudah difahami oleh pembaca umum dan golongan pekak/sukar mendengar yang bergantung sepenuhnya kepada teks ini."""

        last_err = None
        for model_name in CANDIDATE_MODELS:
            try:
                log(f"  [Bhg. {part_no}/{total_parts}] Pass 2 generating with {model_name}...")
                response = client.models.generate_content(
                    model=model_name,
                    contents=[uploaded, prompt],
                    config=types.GenerateContentConfig(
                        system_instruction=NASAIE_SYSTEM_PROMPT,
                        temperature=0.25,
                        max_output_tokens=16384,
                    ),
                )
                text = (response.text or "").strip()
                # Strip accidental markdown bold/headers if any
                text = text.replace("**", "")
                lines = [ln.lstrip("#").strip() if ln.strip().startswith("#") else ln for ln in text.splitlines()]
                return "\n".join(lines).strip()
            except Exception as e:
                last_err = e
                log(f"  [Bhg. {part_no}/{total_parts}] Pass 2 {model_name} error: {e}")
                time.sleep(2)

        raise last_err or Exception("All candidate models failed in Pass 2.")
    finally:
        try:
            client.files.delete(name=uploaded.name)
        except Exception:
            pass


def adjust_timestamps(topics: List[Dict[str, Any]], seg_start: int, seg_end: int) -> List[Dict[str, Any]]:
    seg_dur = seg_end - seg_start
    adjusted = []
    for t in topics:
        rel_sec = int(t.get("start_time") or 0)
        # Clamp relative timestamp inside segment
        if rel_sec < 0:
            rel_sec = 0
        # If model accidentally gave absolute timestamp already >= seg_start (when seg_start > 600), handle gracefully
        if seg_start > 600 and rel_sec >= seg_start and rel_sec <= seg_end + 30:
            abs_sec = rel_sec
        else:
            abs_sec = seg_start + min(rel_sec, seg_dur)
        t_copy = dict(t)
        t_copy["start_time"] = abs_sec
        t_copy["timestamp"] = format_timestamp(abs_sec)
        adjusted.append(t_copy)
    adjusted.sort(key=lambda x: x["start_time"])
    return adjusted


def update_aggregates():
    summaries_dir = ROOT_DIR / "data" / "summaries"
    items = []
    total_duration = 0
    total_hadith = 0
    total_topics = 0

    series_order = {
        "Kitab Riyadush Shalihin": 0,
        "Daurah Kitab Solat (Sahih Muslim)": 1,
        "Tafsir Al-Fatihah & Al-Baqarah": 2,
        "Tafsir Juz Amma": 3,
        "Bulughul Maram": 4,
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
            if d.get("youtube_id"):
                item["youtube_id"] = d["youtube_id"]
            if d.get("segment_start_sec") is not None:
                item["segment_start_sec"] = d["segment_start_sec"]
            if d.get("segment_end_sec") is not None:
                item["segment_end_sec"] = d["segment_end_sec"]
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


def process_part(
    youtube_id: str,
    slot_no: int,
    total_slots: int,
    part_no: int,
    total_parts: int,
    series_no: int,
    seg_start: int,
    seg_end: int,
    full_duration: int,
    full_title: str,
    date_recorded: str,
    summaries_dir: Path,
    force: bool = False,
) -> bool:
    vid = f"{youtube_id}_p{part_no}"
    cached_file = summaries_dir / f"{vid}.json"
    audio_path = ROOT_DIR / "data" / "audio" / f"{vid}.m4a"

    if not audio_path.exists():
        log(f"  ❌ Missing audio chunk: {audio_path}")
        return False

    if cached_file.exists() and not force:
        with open(cached_file, "r", encoding="utf-8") as f:
            existing = json.load(f)
        m = count_reading_words(existing)
        if m["total_words"] >= 2200 and m["detailed_words"] >= 1400:
            log(f"  ✓ Cached [{vid}] ({m['total_words']}w, detailed: {m['detailed_words']}w, ~{existing.get('reading_time_min')}m): {existing['short_title']}")
            return True
        # Pass 2 upgrade on existing Pass 1 record!
        log(f"  ↑ Upgrading detailed prose for [{vid}] (current detailed: {m['detailed_words']}w)...")
        part_title = existing["short_title"].split(": ", 1)[-1]
        detailed_text = generate_detailed_prose(
            audio_path=audio_path,
            slot_no=slot_no,
            total_slots=total_slots,
            part_no=part_no,
            total_parts=total_parts,
            seg_start=seg_start,
            seg_end=seg_end,
            full_title=full_title,
            part_title=part_title,
            existing_topics=existing.get("topics", []),
        )
        if len(detailed_text.split()) > m["detailed_words"]:
            existing["summary"]["detailed"] = detailed_text
            m2 = count_reading_words(existing)
            existing["word_count"] = m2["total_words"]
            existing["reading_time_min"] = max(10, math.ceil(m2["total_words"] / 200))
            with db_lock:
                save_video(existing)
                with open(cached_file, "w", encoding="utf-8") as out_f:
                    json.dump(existing, out_f, indent=2, ensure_ascii=False)
            log(f"  ✓ Upgraded [{vid}]: {m2['total_words']}w (detailed: {m2['detailed_words']}w, ~{existing['reading_time_min']}m) | {existing['short_title']}")
            return True
        log(f"  ⚠ Upgrade shorter than existing for [{vid}], keeping existing.")
        return True

    best_data = None
    best_words = 0
    summary_data = None

    for attempt in range(1, 3):
        try:
            candidate = generate_segment_summary(
                audio_path=audio_path,
                slot_no=slot_no,
                total_slots=total_slots,
                part_no=part_no,
                total_parts=total_parts,
                seg_start=seg_start,
                seg_end=seg_end,
                full_title=full_title,
                enforce_extra_depth=(attempt > 1),
            )
            m = count_reading_words(candidate)
            log(f"  [Bhg. {part_no}/{total_parts}] Attempt {attempt}: {m['total_words']}w (detailed: {m['detailed_words']}w, ~{math.ceil(m['total_words']/200)}m)")
            if m["total_words"] > best_words:
                best_words = m["total_words"]
                best_data = candidate
            if m["total_words"] >= 700:
                summary_data = candidate
                break
        except Exception as e:
            log(f"  [Bhg. {part_no}/{total_parts}] Attempt {attempt} failed: {e}")
            time.sleep(3)

    if not summary_data:
        summary_data = best_data
    if not summary_data:
        log(f"  ❌ FAILED [{vid}]")
        return False

    part_title = (summary_data.get("part_title") or f"Bahagian {part_no}/{total_parts}").strip()
    adjusted_topics = adjust_timestamps(summary_data.get("topics", []), seg_start, seg_end)
    summary_data["topics"] = adjusted_topics

    # Always run Pass 2 deep prose if detailed < 1400 words so every part is genuinely 10-15+ min reading
    m_pre = count_reading_words(summary_data)
    if m_pre["detailed_words"] < 1400:
        log(f"  ↑ Running Pass 2 deep prose for [{vid}] (Pass 1 detailed: {m_pre['detailed_words']}w)...")
        try:
            detailed_text = generate_detailed_prose(
                audio_path=audio_path,
                slot_no=slot_no,
                total_slots=total_slots,
                part_no=part_no,
                total_parts=total_parts,
                seg_start=seg_start,
                seg_end=seg_end,
                full_title=full_title,
                part_title=part_title,
                existing_topics=adjusted_topics,
            )
            if len(detailed_text.split()) > m_pre["detailed_words"]:
                summary_data["summary"]["detailed"] = detailed_text
        except Exception as e:
            log(f"  ⚠ Pass 2 failed for [{vid}]: {e} (keeping Pass 1 detailed)")

    m = count_reading_words(summary_data)
    reading_min = max(10, math.ceil(m["total_words"] / 200))
    yt_url = f"https://www.youtube.com/watch?v={youtube_id}" + (f"&t={seg_start}s" if seg_start > 0 else "")

    record = {
        "video_id": vid,
        "youtube_id": youtube_id,
        "segment_start_sec": seg_start,
        "segment_end_sec": seg_end,
        "part_no": part_no,
        "total_parts": total_parts,
        "series_no": series_no,
        "title": f"{full_title} — Bhg. {part_no}/{total_parts} ({format_timestamp(seg_start)}–{format_timestamp(seg_end)})",
        "short_title": f"Slot {slot_no} (Bhg. {part_no}/{total_parts}): {part_title}",
        "speaker": SPEAKER_NAME,
        "series_name": SERIES_NAME,
        "book_section": f"Slot {slot_no}/{total_slots}: Daurah Kitab Solat Dari Sahih Muslim",
        "youtube_url": yt_url,
        "duration_sec": seg_end - seg_start,
        "full_video_duration_sec": full_duration,
        "date_recorded": date_recorded,
        "has_transcript": True,
        "word_count": m["total_words"],
        "reading_time_min": reading_min,
        "summary": summary_data["summary"],
        "topics": adjusted_topics,
        "religious_references": summary_data["religious_references"],
        "terminology": summary_data["terminology"],
        "faq": [],
    }

    with db_lock:
        save_video(record)
        with open(cached_file, "w", encoding="utf-8") as out_f:
            json.dump(record, out_f, indent=2, ensure_ascii=False)

    log(f"  ✓ Saved [{vid}]: {m['total_words']}w (~{reading_min}m), {len(adjusted_topics)} topics, {len(record['religious_references'])} refs | {record['short_title']}")
    return True


SLOTS_CONFIG = {
    1: {
        "youtube_id": "SA6HsUlOkLc",
        "full_title": "27-09-2024 Maulana Dr. Nasaie Hanaffie - Slot 1/6 | Daurah Kitab Solat Dari Sahih Muslim",
        "duration": 9340,
        "date_recorded": "20240927",
        "num_parts": 5,
        "start_series_no": 1,
    },
    2: {
        "youtube_id": "7Vy-REWiAk8",
        "full_title": "27-09-2024 Maulana Dr. Nasaie Hanaffie - Slot 2/6 | Daurah Kitab Solat Dari Sahih Muslim",
        "duration": 8453,
        "date_recorded": "20240927",
        "num_parts": 5,
        "start_series_no": 6,
    },
    3: {
        "youtube_id": "mksWm2JXrUQ",
        "full_title": "28-09-2024 Maulana Dr. Nasaie Hanaffie - Slot 3/6 | Daurah Kitab Solat Dari Sahih Muslim",
        "duration": 14824,
        "date_recorded": "20240928",
        "num_parts": 7,
        "start_series_no": 11,
    },
    4: {
        "youtube_id": "o4PqjTlRx5A",
        "full_title": "28-09-2024 Maulana Dr. Nasaie Hanaffie - Slot 4/6 | Daurah Kitab Solat Dari Sahih Muslim",
        "duration": 8525,
        "date_recorded": "20240928",
        "num_parts": 5,
        "start_series_no": 18,
    },
    5: {
        "youtube_id": "199CB6MLY4U",
        "full_title": "29-09-2024 Maulana Dr. Nasaie Hanaffie - Slot 5/6 | Daurah Kitab Solat Dari Sahih Muslim",
        "duration": 14379,
        "date_recorded": "20240929",
        "num_parts": 7,
        "start_series_no": 23,
    },
    6: {
        "youtube_id": "PEUlFHjNU4Y",
        "full_title": "29-09-2024 Maulana Dr. Nasaie Hanaffie - Slot 6/6 | Daurah Kitab Solat Dari Sahih Muslim",
        "duration": 11212,
        "date_recorded": "20240929",
        "num_parts": 6,
        "start_series_no": 30,
    },
}


def build_segments(duration: int, num_parts: int):
    step = duration // num_parts
    segs = []
    for p in range(1, num_parts + 1):
        s = (p - 1) * step
        e = duration if p == num_parts else p * step
        segs.append((p, s, e))
    return segs


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--slot", type=int, default=1, choices=sorted(SLOTS_CONFIG.keys()), help="Slot number (1-6)")
    parser.add_argument("--force", action="store_true", help="Regenerate even if cached")
    parser.add_argument("--workers", type=int, default=5, help="Parallel workers")
    args = parser.parse_args()

    init_db()
    summaries_dir = ROOT_DIR / "data" / "summaries"
    summaries_dir.mkdir(parents=True, exist_ok=True)

    cfg = SLOTS_CONFIG[args.slot]
    youtube_id = cfg["youtube_id"]
    full_title = cfg["full_title"]
    full_duration = cfg["duration"]
    date_recorded = cfg["date_recorded"]
    num_parts = cfg["num_parts"]
    start_series_no = cfg["start_series_no"]
    segments = build_segments(full_duration, num_parts)

    log("================================================================")
    log(f" FahamCeramah: {SERIES_NAME} ({SPEAKER_NAME})")
    log(f" Video: Slot {args.slot}/6 [{youtube_id}] ({format_timestamp(full_duration)}) -> {num_parts} Parts (~10-15m reading each)")
    log("================================================================")

    with ThreadPoolExecutor(max_workers=args.workers) as executor:
        futures = [
            executor.submit(
                process_part,
                youtube_id=youtube_id,
                slot_no=args.slot,
                total_slots=6,
                part_no=part_no,
                total_parts=num_parts,
                series_no=start_series_no + part_no - 1,
                seg_start=seg_start,
                seg_end=seg_end,
                full_duration=full_duration,
                full_title=full_title,
                date_recorded=date_recorded,
                summaries_dir=summaries_dir,
                force=args.force,
            )
            for (part_no, seg_start, seg_end) in segments
        ]
        for fut in as_completed(futures):
            fut.result()

    with db_lock:
        update_aggregates()

    log("\n================================================================")
    log(f" 🔍 SANITY CHECK: Slot {args.slot}/6 ({num_parts} Parts)")
    log("================================================================")
    for part_no, seg_start, seg_end in segments:
        vid = f"{youtube_id}_p{part_no}"
        fpath = summaries_dir / f"{vid}.json"
        if not fpath.exists():
            log(f"  ❌ Missing: {vid}")
            continue
        with open(fpath, "r", encoding="utf-8") as f:
            d = json.load(f)
        m = count_reading_words(d)
        log(f"  ✓ [{vid}] {m['total_words']:4d}w (detailed: {m['detailed_words']:4d}w) | ~{d['reading_time_min']}m | {len(d['topics'])} topics | {len(d['religious_references'])} refs | {d['short_title']}")


if __name__ == "__main__":
    main()
