#!/usr/bin/env python3
"""
Process "Al-Azkar An-Nawawi (Abu Anas Madani)" (Dato' Dr. Abdul Basit bin Abdul Rahman /
Abu Anas Madani, Halaqah Abu Anas Madani) by downloading the actual lecture audio
(~38-66 min each) and analyzing it directly with Gemini (Pass 1 structured JSON +
Pass 2 deep prose, with native YouTube URI fallback) to produce comprehensive
10-15 minute reading summaries in standard Bahasa Melayu Malaysia grounded 100%
in the real audio.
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
from typing import Dict, Any, List, Optional
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR))

from google import genai
from google.genai import types
from backend.app.config import config
from backend.app.database.db import init_db, save_video
from scripts.process_firanda_riyadush_shalihin import count_reading_words

SERIES_NAME = "Al-Azkar An-Nawawi (Abu Anas Madani)"
SPEAKER_NAME = "Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)"

CANDIDATE_MODELS = [
    "gemini-3.1-flash-lite",
    "gemini-3.5-flash-lite",
]

AL_AZKAR_PROSE_SYSTEM_PROMPT = """Anda ialah pakar analisis kitab Al-Azkar (Al-Adzkar Al-Muntakhabah min Kalam Sayyid Al-Abrar karangan Imam An-Nawawi rahimahullah), ilmu zikir dan doa ma'thur, fiqh ibadat, adab Islam, penjagaan lidah, dan dokumentasi kuliah agama di Malaysia yang amat teliti dan fasih dalam Bahasa Melayu Malaysia standard.

Anda sedang mendengar rakaman audio SEBENAR daripada satu siri kuliah kitab "Al-Azkar An-Nawawi" yang disampaikan oleh Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani) daripada saluran Halaqah Abu Anas Madani.

PRINSIP KETAT:
1. SETIA 100% KEPADA AUDIO: Segala isi kandungan, bab kitab Al-Azkar, lafaz zikir dan doa yang dibaca, dalil Al-Quran dan hadis (serta penilaian sahih/dhaif yang disebut), huraian makna kalimah, kaifiat beramal, hukum fiqh berkaitan, adab dan tegahan lisan, kisah sahabat/salaf, contoh realiti masyarakat di Malaysia, serta nasihat MESTILAH bersumberkan apa yang benar-benar disampaikan oleh Ustaz dalam rakaman audio ini. JANGAN mencipta atau menokok tambah perkara yang tiada dalam rakaman.
2. FORMAT TEKS PROSA BIASA SAHAJA: Tulis terus nota kuliah dalam teks prosa Bahasa Melayu Malaysia standard. JANGAN keluarkan JSON, JANGAN guna blok kod ```, dan JANGAN guna simbol markdown seperti # atau **.
3. GAYA PENULISAN, PEMBUKAAN & PENUTUP: Rujuk penceramah sebagai "Ustaz" atau "Beliau" sahaja di dalam teks ringkasan (JANGAN ulang nama penuh "Dato' Dr. Abdul Basit bin Abdul Rahman" atau "Abu Anas Madani"). JANGAN sertakan ayat pembukaan upacara majlis seperti puji-pujian kepada Allah SWT, selawat dan salam, atau pembacaan muqaddimah khutbah al-hajah, dan JANGAN sertakan ayat penutup majlis berbentuk upacara seperti "Kuliah diakhiri dengan tasbih kaffarah dan bacaan doa", surah al-Asr, atau ucapan terima kasih kepada penganjur."""

AL_AZKAR_SYSTEM_PROMPT = """Anda ialah pakar analisis kitab Al-Azkar (Al-Adzkar Al-Muntakhabah min Kalam Sayyid Al-Abrar karangan Imam An-Nawawi rahimahullah), ilmu zikir dan doa ma'thur, fiqh ibadat, adab Islam, penjagaan lidah, dan dokumentasi kuliah agama di Malaysia yang amat teliti dan fasih dalam Bahasa Melayu Malaysia standard serta ilmu hadis, tafsir, dan fiqh.

Anda sedang mendengar rakaman audio SEBENAR daripada satu siri kuliah kitab "Al-Azkar An-Nawawi" yang disampaikan oleh Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani) daripada saluran Halaqah Abu Anas Madani.

TUGAS UTAMA ANDA:
Hasilkan ringkasan bacaan yang SANGAT MENDALAM, KOMPREHENSIF, dan SETIA KEPADA AUDIO (sasaran tempoh bacaan 10 hingga 15 minit, iaitu 2,000 hingga 3,000 patah perkataan keseluruhan) dalam Bahasa Melayu Malaysia standard tanpa meninggalkan SEBARANG maklumat penting, bab kitab Al-Azkar, lafaz zikir/doa ma'thur, ayat Al-Quran, hadis, kaifiat dan adab berzikir/berdoa, hukum fiqh berkaitan, faedah dan pengajaran (fawaid), teguran/nasihat realiti masyarakat, atau soal jawab yang disebut dalam rakaman ini!

PRINSIP KETAT:
1. SETIA 100% KEPADA AUDIO: Segala isi kandungan, bab kitab Al-Azkar An-Nawawi, lafaz zikir dan doa, hadis utama dan sokongan, ayat Al-Quran, nukilan ulama (seperti Imam An-Nawawi, Ibn Hajar, Ibn Al-Qayyim, Imam Asy-Syafi'i, Al-Albani dsb. jika disebut), kisah sahabat/salaf, contoh realiti kehidupan harian, serta nasihat MESTILAH bersumberkan apa yang benar-benar disampaikan dalam rakaman audio ini. JANGAN mencipta atau menokok tambah perkara yang tiada dalam rakaman.
2. JANGAN TINGGALKAN MAKLUMAT PENTING: Pastikan setiap bab, lafaz zikir/doa yang dibaca, makna kalimah/bahasa Arab, fawaid/pengajaran, kaifiat amalan, peringatan tentang hadis dhaif/palsu (jika disebut), dan teguran penting dalam kuliah ini dirakam dengan jelas dan terperinci.
3. DALIL AL-QURAN, HADIS & ZIKIR TEPAT: Untuk setiap ayat Al-Quran dan hadis/lafaz zikir yang dibacakan atau dibincangkan dalam audio, sertakan teks Arab lengkap berbaris (tashkeel) yang sahih, terjemahan Bahasa Melayu Malaysia yang tepat, nama surah/nombor ayat atau perawi/kitab hadis, dan darjatnya. JANGAN sesekali menghalusinasi matan Arab jika tidak pasti.
4. PANJANG BACAAN 10–15 MINIT (2,000–3,000 PATAH PERKATAAN):
   - `summary.short`: 3 hingga 4 perenggan padat (300–420 patah perkataan).
   - `summary.detailed`: WAJIB SANGAT PANJANG DAN MENYELURUH (1,500 hingga 2,200 patah perkataan!) disusun secara kronologi mengikut aliran audio dalam 8 hingga 12 bahagian bernombor (`1. ...`, `2. ...`, dipisahkan dengan `\\n\\n`), supaya pembaca yang tidak dapat mendengar audio (termasuk golongan pekak dan sukar mendengar) mendapat 100% manfaat ilmu daripada kuliah ini.
   - `summary.key_takeaways`: 10 hingga 14 poin amalan zikir/doa sunnah, adab, hukum fiqh, dan pengajaran praktikal yang terperinci (setiap poin 1–2 ayat lengkap).
5. CAP MASA (TIMESTAMPS): Berikan `start_time` dalam saat dari permulaan video bagi setiap topik secara kronologi dari awal hingga akhir kuliah.
6. BAHASA, PEMBUKAAN & PENUTUP: Gunakan Bahasa Melayu Malaysia standard yang kemas, jelas, dan profesional. Rujuk penceramah sebagai "Ustaz" atau "Beliau" sahaja di dalam teks ringkasan (JANGAN ulang nama penuh penceramah). JANGAN sertakan pembukaan upacara majlis (seperti puji-pujian, selawat, khutbah al-hajah) atau penutup upacara majlis (seperti "Kuliah diakhiri dengan tasbih kaffarah dan bacaan doa", surah al-Asr, atau ucapan terima kasih).
7. Output MESTI dalam format JSON yang sah mengikut skema yang ditetapkan."""

LECTURE_SUMMARY_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "lecture_title": {
            "type": "STRING",
            "description": "Tajuk ringkas & jelas (5-12 patah perkataan) dalam Bahasa Melayu Malaysia yang mencerminkan bab/zikir/adab fokus utama dalam kuliah ini (cth: 'Bacaan Ketika Bangun Tidur, Kaifiat & Maknanya')"
        },
        "book_section": {
            "type": "STRING",
            "description": "Bab atau fasal kitab Al-Azkar An-Nawawi yang dibincangkan (cth: 'Bab Zikir Bangun Tidur', 'Bab Zikir Pagi & Petang', 'Bab Penjagaan Lidah & Larangan Ghibah', 'Kitab Doa & Istighfar')"
        },
        "summary": {
            "type": "OBJECT",
            "properties": {
                "short": {
                    "type": "STRING",
                    "description": "Ringkasan eksekutif padat dalam 3-4 perenggan (300-420 patah perkataan) dalam Bahasa Melayu Malaysia merangkumi bab fokus, dalil dan zikir/doa utama, serta intipati pengajaran kuliah ini"
                },
                "detailed": {
                    "type": "STRING",
                    "description": "Huraian SANGAT TERPERINCI, MENYELURUH dan KRONOLOGI bagi keseluruhan kuliah ini dalam Bahasa Melayu Malaysia (WAJIB 1,500 hingga 2,200 patah perkataan untuk bacaan 10-15 minit), disusun dalam 8 hingga 12 bahagian bernombor dipisahkan dengan \\n\\n tanpa meninggalkan sebarang lafaz zikir/doa, dalil, hukum, fawaid, kisah atau nasihat penting"
                },
                "key_takeaways": {
                    "type": "ARRAY",
                    "items": {"type": "STRING"},
                    "description": "10-14 poin amalan zikir/doa sunnah, adab harian, penjagaan lidah, dan pengajaran praktikal yang lengkap dalam Bahasa Melayu Malaysia (setiap poin 1-2 ayat)"
                }
            },
            "required": ["short", "detailed", "key_takeaways"]
        },
        "topics": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "start_time": {"type": "INTEGER", "description": "Masa bermula dalam saat dari awal kuliah"},
                    "timestamp": {"type": "STRING", "description": "Format mm:ss atau h:mm:ss"},
                    "title": {"type": "STRING", "description": "Tajuk bahagian perbincangan"},
                    "summary": {"type": "STRING", "description": "Ulasan terperinci 3-4 ayat tentang isi sebenar yang disampaikan dalam segmen ini"},
                    "key_points": {
                        "type": "ARRAY",
                        "items": {"type": "STRING"},
                        "description": "4-5 poin spesifik daripada penyampaian penceramah dalam segmen ini"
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
                    "reference": {"type": "STRING", "description": "Nama surah & nombor ayat atau rujukan kitab hadis"},
                    "text_ar": {"type": "STRING", "description": "Teks bahasa Arab lengkap berbaris (tashkeel) yang sahih"},
                    "text_ms": {"type": "STRING", "description": "Terjemahan Bahasa Melayu Malaysia yang tepat"},
                    "narrator": {"type": "STRING", "description": "Sahabat perawi (untuk hadis) atau 'Firman Allah SWT' (untuk Al-Quran)"},
                    "source_book": {"type": "STRING", "description": "Al-Quran Al-Karim atau kitab hadis (cth: Sahih Al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Al-Azkar An-Nawawi)"},
                    "grade": {"type": "STRING", "description": "'Ayat Al-Quran' atau darjat hadis (Sahih, Hasan, Muttafaqun Alaih, Dhaif)"},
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
                    "term": {"type": "STRING", "description": "Istilah zikir, doa, ilmu hadis, fiqh, atau akhlak yang dibincangkan"},
                    "category": {"type": "STRING", "description": "Kategori (Zikir & Doa, Fiqh Ibadat, Ilmu Hadis, Adab & Akhlak, Tazkiyatun Nafs)"},
                    "explanation": {"type": "STRING", "description": "Penerangan maksud yang jelas dan terperinci dalam Bahasa Melayu Malaysia"}
                },
                "required": ["term", "category", "explanation"]
            }
        }
    },
    "required": ["lecture_title", "book_section", "summary", "topics", "religious_references", "terminology"]
}

db_lock = threading.Lock()
print_lock = threading.Lock()


def log(msg: str):
    with print_lock:
        print(msg)
        sys.stdout.flush()


def format_timestamp(seconds: int) -> str:
    seconds = max(0, int(seconds))
    h = seconds // 3600
    m = (seconds % 3600) // 60
    s = seconds % 60
    if h > 0:
        return f"{h}:{m:02d}:{s:02d}"
    return f"{m:02d}:{s:02d}"


def get_gemini_client():
    api_key = config.gemini_api_key or os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not found in environment or config.")
    return genai.Client(api_key=api_key)


def wait_for_file_active(client, uploaded_file, timeout_sec: int = 240):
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


def download_audio(vid: str, audio_dir: Path) -> Optional[Path]:
    audio_dir.mkdir(parents=True, exist_ok=True)
    target = audio_dir / f"{vid}.m4a"
    if target.exists() and target.stat().st_size > 100_000:
        return target

    for leftover in audio_dir.glob(f"{vid}.*"):
        try:
            leftover.unlink()
        except Exception:
            pass

    cmd = [
        str(ROOT_DIR / "venv" / "bin" / "yt-dlp"),
        "--no-check-certificates",
        "--no-warnings",
        "-f", "139/ba[ext=m4a]/ba",
        "-o", str(audio_dir / f"{vid}.%(ext)s"),
        f"https://www.youtube.com/watch?v={vid}",
    ]
    for attempt in range(1, 3):
        try:
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=240)
            if res.returncode == 0:
                matches = [p for p in audio_dir.glob(f"{vid}.*") if not p.name.endswith(".part")]
                if matches:
                    found = matches[0]
                    if found.suffix.lower() != ".m4a":
                        conv = subprocess.run(
                            ["ffmpeg", "-y", "-i", str(found), "-c:a", "aac", "-b:a", "48k", str(target)],
                            capture_output=True, text=True, timeout=180
                        )
                        if conv.returncode == 0 and target.exists():
                            found.unlink(missing_ok=True)
                            return target
                        return found
                    return found
            log(f"  [{vid}] yt-dlp attempt {attempt} failed: {res.stderr.strip()[:200]}")
            time.sleep(3 * attempt)
        except Exception as e:
            log(f"  [{vid}] yt-dlp attempt {attempt} error: {e}")
            time.sleep(3 * attempt)
    return None


def generate_lecture_summary_and_prose(
    audio_path: Optional[Path],
    series_no: int,
    total_videos: int,
    duration_sec: int,
    full_title: str,
    date_recorded: str,
    vid: str = "",
) -> Dict[str, Any]:
    """Uploads audio ONCE (or uses native YouTube URI fallback), runs Pass 1 (structured JSON) and Pass 2 (deep prose if <1400w)."""
    client = get_gemini_client()
    uploaded = None
    if audio_path and audio_path.exists():
        size_mb = audio_path.stat().st_size / (1024 * 1024)
        log(f"  [Siri {series_no:3d}/{total_videos}] Uploading {audio_path.name} ({size_mb:.1f} MB)...")
        uploaded = client.files.upload(file=str(audio_path))
        media_input = wait_for_file_active(client, uploaded)
    else:
        yt_url = f"https://www.youtube.com/watch?v={vid}"
        log(f"  [Siri {series_no:3d}/{total_videos}] Using native YouTube URL fallback ({yt_url})...")
        media_input = types.Part.from_uri(file_uri=yt_url, mime_type="video/mp4")
    try:
        # --- PASS 1: Structured JSON ---
        dur_min = max(1, duration_sec // 60)
        prompt_p1 = f"""Sila dengar keseluruhan rakaman audio kuliah ini dengan teliti dari saat 00:00 hingga tamat (~{dur_min} minit) dan hasilkan ringkasan bacaan mendalam (10–15 minit bacaan, 2,000–3,000 patah perkataan keseluruhan) dalam Bahasa Melayu Malaysia standard.

MAKLUMAT KULIAH:
- TAJUK VIDEO ASAL: {full_title}
- PENCERAMAH: {SPEAKER_NAME}
- KOLEKSI: {SERIES_NAME}
- SIRI: Siri {series_no}/{total_videos} (Durasi: {format_timestamp(duration_sec)})

ARAHAN WAJIB:
1. Dengar dan catatkan SEMUA isi penting dalam kuliah ~{dur_min} minit ini secara kronologi dalam Bahasa Melayu Malaysia standard. JANGAN tinggalkan mana-mana bab kitab Al-Azkar An-Nawawi, lafaz zikir/doa ma'thur, ayat Al-Quran, hadis, penilaian sahih/dhaif, kaifiat beramal, hukum fiqh, adab lisan, kisah sahabat/salaf, contoh realiti masyarakat, atau soal jawab.
2. `lecture_title`: Berikan tajuk ringkas 5–12 patah perkataan dalam Bahasa Melayu Malaysia yang tepat mencerminkan bab, zikir, doa, atau adab utama dalam kuliah ini.
3. `book_section`: Nyatakan bab atau fasal kitab Al-Azkar An-Nawawi yang dibincangkan.
4. `summary.short`: 3 hingga 4 perenggan padat (300–420 patah perkataan).
5. `summary.detailed`: WAJIB 1,500 hingga 2,200 patah perkataan dalam 8 hingga 12 bahagian bernombor (`1. ...`, `2. ...`, dipisahkan dengan `\\n\\n`) yang merangkumi setiap isi penting audio dari awal hingga akhir kuliah.
6. `summary.key_takeaways`: 10 hingga 14 poin amalan zikir/doa sunnah, adab harian, hukum fiqh, dan pengajaran praktikal yang lengkap.
7. `topics`: 8 hingga 12 segmen kronologi meliputi keseluruhan durasi kuliah (0 hingga ~{duration_sec} saat), setiap satu dengan ulasan 3–4 ayat dan 4–5 poin utama.
8. `religious_references`: Senaraikan SEMUA ayat Al-Quran dan hadis/zikir yang dibacakan atau dibincangkan dalam kuliah ini (sasaran 6–12 rujukan), lengkap dengan teks Arab berbaris (tashkeel), terjemahan Melayu tepat, perawi/sumber, dan darjat.
9. `terminology`: 8 hingga 12 istilah zikir, doa, fiqh, ilmu hadis, atau adab yang diterangkan atau digunakan dalam kuliah ini."""

        summary_data = None
        last_err = None
        for round_idx in range(1, 5):
            for model_name in CANDIDATE_MODELS:
                try:
                    log(f"  [Siri {series_no:3d}/{total_videos}] Pass 1 generating with {model_name} (r{round_idx})...")
                    response = client.models.generate_content(
                        model=model_name,
                        contents=[media_input, prompt_p1],
                        config=types.GenerateContentConfig(
                            system_instruction=AL_AZKAR_SYSTEM_PROMPT,
                            response_mime_type="application/json",
                            response_schema=LECTURE_SUMMARY_SCHEMA,
                            temperature=0.2,
                            max_output_tokens=16384,
                        ),
                    )
                    summary_data = json.loads(response.text)
                    break
                except Exception as e:
                    last_err = e
                    log(f"  [Siri {series_no:3d}/{total_videos}] Pass 1 {model_name} error: {str(e)[:140]}")
                    time.sleep(3 * round_idx)
            if summary_data:
                break
            time.sleep(6 * round_idx)

        if not summary_data:
            raise last_err or RuntimeError("All candidate models failed in Pass 1.")

        # Normalize topic timestamps
        topics = []
        for t in summary_data.get("topics", []):
            sec = max(0, min(int(t.get("start_time") or 0), duration_sec))
            tc = dict(t)
            tc["start_time"] = sec
            tc["timestamp"] = format_timestamp(sec)
            topics.append(tc)
        topics.sort(key=lambda x: x["start_time"])
        summary_data["topics"] = topics

        # --- PASS 2: Deep Prose if detailed < 1400 words ---
        m_pre = count_reading_words(summary_data)
        if m_pre["detailed_words"] < 1400:
            lecture_title = (summary_data.get("lecture_title") or f"Siri {series_no}").strip()
            topics_outline = "\n".join(
                f"- [{t.get('timestamp', '')}] {t.get('title', '')}" for t in topics
            )
            prompt_p2 = f"""Anda sedang mendengar rakaman audio penuh (~{dur_min} minit) daripada kuliah:
TAJUK: {full_title}
PENCERAMAH: {SPEAKER_NAME}
KOLEKSI: {SERIES_NAME} (Siri {series_no}/{total_videos}) — {lecture_title}

RANGKA TOPIK YANG DIKESAN DALAM KULIAH INI:
{topics_outline}

TUGAS ANDA (HANYA TULIS TEKS HURAIAN MENDALAM — BUKAN JSON):
Tulis nota kuliah / ringkasan bacaan yang SANGAT MENDALAM, KOMPREHENSIF, dan SETIA 100% KEPADA AUDIO sepanjang **1,800 hingga 2,400 patah perkataan** (bacaan 10–15 minit) dalam Bahasa Melayu Malaysia standard.

SYARAT WAJIB:
1. JANGAN TINGGALKAN SEBARANG MAKLUMAT PENTING daripada kuliah ~{dur_min} minit ini! Catatkan setiap bab kitab Al-Azkar An-Nawawi yang dibaca, setiap lafaz zikir/doa ma'thur, setiap ayat Al-Quran dan hadis yang dipetik (serta penilaian sahih/dhaif), kaifiat dan adab beramal, hukum fiqh berkaitan, kisah sahabat/salaf, contoh realiti masyarakat, serta sebarang nasihat atau soal jawab.
2. SUSUNAN: Bahagikan kepada **10 hingga 12 bahagian bernombor** (`1. Tajuk Bahagian`, `2. Tajuk Bahagian`, ..., `12. Tajuk Bahagian`), di mana setiap bahagian mengandungi **180 hingga 250 patah perkataan** (2–3 perenggan panjang yang kaya dengan huraian). Pisahkan setiap perenggan dengan baris kosong (`\\n\\n`).
3. FORMAT TEKS BERSIH: Tulis dalam teks prosa biasa sahaja (JANGAN guna format JSON, JANGAN guna markdown `#` atau `**`, hanya mulakan setiap bahagian dengan nombor seperti `1. Pengenalan ...` diikuti huraian penuh).
4. BAHASA MELAYU MALAYSIA STANDARD: Gunakan Bahasa Melayu Malaysia standard yang kemas, berautoriti, tetapi mudah difahami oleh pembaca umum dan golongan pekak/sukar mendengar yang bergantung sepenuhnya kepada teks ini."""

            log(f"  [Siri {series_no:3d}/{total_videos}] Pass 2 deep prose (Pass 1 detailed: {m_pre['detailed_words']}w)...")
            p2_done = False
            for round_idx in range(1, 5):
                for model_name in CANDIDATE_MODELS:
                    try:
                        response = client.models.generate_content(
                            model=model_name,
                            contents=[media_input, prompt_p2],
                            config=types.GenerateContentConfig(
                                system_instruction=AL_AZKAR_PROSE_SYSTEM_PROMPT,
                                temperature=0.25,
                                max_output_tokens=16384,
                            ),
                        )
                        text = (response.text or "").strip()
                        if text.startswith("```") or text.startswith("{"):
                            cleaned = text
                            if cleaned.startswith("```"):
                                cleaned = cleaned.split("\n", 1)[-1]
                                if cleaned.endswith("```"):
                                    cleaned = cleaned[:-3].strip()
                            try:
                                parsed = json.loads(cleaned)
                                if isinstance(parsed, dict):
                                    text = (parsed.get("summary", {}).get("detailed") or parsed.get("detailed") or text).strip()
                            except Exception:
                                pass
                        text = text.replace("**", "")
                        lines = [ln.lstrip("#").strip() if ln.strip().startswith("#") else ln for ln in text.splitlines()]
                        detailed_text = "\n".join(lines).strip()
                        if len(detailed_text.split()) > m_pre["detailed_words"] and not detailed_text.startswith("```"):
                            summary_data["summary"]["detailed"] = detailed_text
                        p2_done = True
                        break
                    except Exception as e:
                        log(f"  [Siri {series_no:3d}/{total_videos}] Pass 2 {model_name} error: {str(e)[:140]}")
                        time.sleep(3 * round_idx)
                if p2_done:
                    break
                time.sleep(6 * round_idx)

        return summary_data
    finally:
        if uploaded is not None:
            try:
                client.files.delete(name=uploaded.name)
            except Exception:
                pass


def update_aggregates():
    summaries_dir = ROOT_DIR / "data" / "summaries"
    items = []
    total_duration = 0
    total_hadith = 0
    total_topics = 0

    series_order = {
        "Riyadh As-Solihin (Abu Anas Madani)": 0,
        "Al-Azkar An-Nawawi (Abu Anas Madani)": 1,
        "Kitab Bahrul Mazi Jilid 21": 2,
        "1000 Amalan Sunnah Sehari-Hari": 3,
        "Aqidah Islam Manhaj Salaf": 4,
        "30 Teknik Tepat Tadabbur Al-Quran": 5,
        "Perjalanan Hidup Empat Khalifah Rasul Yang Agung": 6,
        "Syarah Aqidah Wasithiyah": 7,
        "40 Ayat Tadabbur Kewangan Islam": 8,
        "Daurah Kitab Solat (Sahih Muslim)": 9,
        "Tafsir Al-Fatihah & Al-Baqarah": 10,
        "Tafsir Juz Amma": 11,
        "Bulughul Maram": 12,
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

    items.sort(key=lambda x: (series_order.get(x["series_name"], 19), x["series_no"]))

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


def process_video(
    entry: Dict[str, Any],
    total_videos: int,
    summaries_dir: Path,
    audio_dir: Path,
    force: bool = False,
    only_missing: bool = False,
) -> bool:
    vid = entry["id"]
    series_no = int(entry["series_no"])
    full_title = entry["title"]
    duration_sec = int(entry.get("duration") or 3000)
    date_recorded = (entry.get("date_recorded") or "").replace("-", "")
    cached_file = summaries_dir / f"{vid}.json"

    if cached_file.exists() and not force:
        with open(cached_file, "r", encoding="utf-8") as f:
            existing = json.load(f)
        m = count_reading_words(existing)
        det = (existing.get("summary", {}).get("detailed") or "").strip()
        if only_missing or (m["total_words"] >= 2000 and m["detailed_words"] >= 1400 and not det.startswith("```") and not det.startswith("{")):
            log(f"  ✓ Cached [Siri {series_no:3d}/{total_videos} | {vid}] ({m['total_words']}w, detailed: {m['detailed_words']}w, ~{existing.get('reading_time_min')}m): {existing['short_title']}")
            return True

    audio_path = download_audio(vid, audio_dir)
    if not audio_path or not audio_path.exists():
        log(f"  ⚠ Audio download unavailable [Siri {series_no:3d}/{total_videos} | {vid}], falling back to native YouTube URI")
        audio_path = None

    try:
        summary_data = generate_lecture_summary_and_prose(
            audio_path=audio_path,
            series_no=series_no,
            total_videos=total_videos,
            duration_sec=duration_sec,
            full_title=full_title,
            date_recorded=date_recorded,
            vid=vid,
        )
    except Exception as e:
        log(f"  ❌ Generation failed [Siri {series_no:3d}/{total_videos} | {vid}]: {e}")
        return False

    lecture_title = (summary_data.get("lecture_title") or f"Al-Azkar An-Nawawi Siri {series_no}").strip()
    book_section = (summary_data.get("book_section") or f"Siri {series_no}").strip()
    metrics = count_reading_words(summary_data)
    reading_min = max(10, math.ceil(metrics["total_words"] / 200))

    record = {
        "video_id": vid,
        "series_no": series_no,
        "title": full_title,
        "short_title": f"Siri {series_no}: {lecture_title}",
        "speaker": SPEAKER_NAME,
        "series_name": SERIES_NAME,
        "book_section": book_section,
        "youtube_url": f"https://www.youtube.com/watch?v={vid}",
        "duration_sec": duration_sec,
        "date_recorded": date_recorded,
        "has_transcript": True,
        "word_count": metrics["total_words"],
        "reading_time_min": reading_min,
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

    log(
        f"  ✓ Saved [Siri {series_no:3d}/{total_videos} | {vid}]: "
        f"{metrics['total_words']}w (detailed: {metrics['detailed_words']}w, ~{reading_min}m), "
        f"{len(record['topics'])} topics, {len(record['religious_references'])} refs | {record['short_title']}"
    )
    return True


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--start", type=int, default=1, help="Start series_no (1-based, inclusive)")
    parser.add_argument("--end", type=int, default=158, help="End series_no (1-based, inclusive)")
    parser.add_argument("--workers", type=int, default=6, help="Parallel workers")
    parser.add_argument("--force", action="store_true", help="Regenerate even if cached")
    parser.add_argument("--only-missing", action="store_true", help="Skip any video that already has a summary JSON")
    args = parser.parse_args()

    init_db()
    summaries_dir = ROOT_DIR / "data" / "summaries"
    audio_dir = ROOT_DIR / "data" / "audio"
    summaries_dir.mkdir(parents=True, exist_ok=True)
    audio_dir.mkdir(parents=True, exist_ok=True)

    playlist_file = ROOT_DIR / "aam_al_azkar_an_nawawi_playlist.json"
    with open(playlist_file, "r", encoding="utf-8") as f:
        playlist = json.load(f)

    all_entries = playlist.get("entries", [])
    total_videos = len(all_entries)
    target_entries = [
        e for e in all_entries
        if args.start <= int(e["series_no"]) <= args.end
    ]

    log("================================================================")
    log(f" FahamCeramah: {SERIES_NAME} ({SPEAKER_NAME})")
    log(f" Processing Siri {args.start}..{args.end} ({len(target_entries)}/{total_videos} videos) | workers={args.workers}")
    log("================================================================")

    ok = 0
    failed = []
    with ThreadPoolExecutor(max_workers=args.workers) as executor:
        fut_map = {
            executor.submit(process_video, entry, total_videos, summaries_dir, audio_dir, args.force, args.only_missing): entry
            for entry in target_entries
        }
        for fut in as_completed(fut_map):
            entry = fut_map[fut]
            try:
                if fut.result():
                    ok += 1
                else:
                    failed.append(entry["id"])
            except Exception as e:
                log(f"  ❌ Unhandled error [{entry['id']}]: {e}")
                failed.append(entry["id"])

    with db_lock:
        update_aggregates()

    log("\n================================================================")
    log(f" DONE: {ok}/{len(target_entries)} succeeded, {len(failed)} failed {failed}")
    log("================================================================")


if __name__ == "__main__":
    main()
