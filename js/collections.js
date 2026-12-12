/**
 * FahamCeramah - Single Source of Truth for Collections, Scholars & Topics
 * Preserves all existing religious content and attribution metadata.
 */
(function (global) {
  'use strict';

  const COLLECTIONS = {
    'firanda-riyadush': {
      id: 'firanda-riyadush',
      seriesName: 'Kitab Riyadush Shalihin',
      shortLabel: 'Kitab Riyadush Shalihin',
      bookTitle: 'Riyadush Shalihin (Imam An-Nawawi)',
      scholar: 'Ustaz Dr. Firanda Andirja, Lc., M.A.',
      scholarShort: 'Dr. Firanda Andirja',
      rightsHolder: 'Ustaz Dr. Firanda Andirja, Lc., M.A. (Firanda Andirja Official / Bekal Islam)',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Syarah Hadis & Akhlak',
      location: 'Bahagian 1 & 2 (Bermula Bab 1) • Bacaan Mendalam > 5 Minit',
      title: 'Kitab Riyadush Shalihin (Imam An-Nawawi)',
      shortDescription: 'Syarah kitab himpunan hadis akhlak, ikhlas, niat, taubat, sabar, dan adab Islam oleh Imam An-Nawawi.',
      subtitle: 'Ringkasan bertulis mendalam (>5 minit bacaan) kuliah Syarah Kitab Riyadush Shalihin bermula dari Bab 1 (Ikhlas & Niat), Taubat, Sabar, Akhlak Mulia hingga Adab Islam dalam Bahasa Melayu oleh <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari bab atau topik (contoh: ikhlas, niat, taubat, sabar, jujur, tawakal, ibu bapa, akhlak, adab makan)...',
      heading: 'Senarai Siri Kitab Riyadush Shalihin (Bahagian 1 & 2)',
      dalilLabel: 'Bacaan > 5 Minit • Al-Quran & Hadis',
      detailedHeadingPrefix: 'Huraian Syarah Hadis & Tazkiyatun Nafs',
      shortHeading: 'Ringkasan Eksekutif & Intipati Bab',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis, dan huraian syarah diekstrak secara setia daripada penyampaian Ustaz Dr. Firanda Andirja, Lc., M.A. serta kitab syarah Riyadush Shalihin muktabar tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Syarah Kitab Riyadush Shalihin yang diringkaskan di laman ini adalah milik <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> dan seluruh barisan pasukan penerbitan beliau (<strong>Firanda Andirja Official / Bekal Islam</strong>). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah Ustaz Dr. Firanda Andirja dan pasukan beliau.',
      disclaimerMd: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Syarah Kitab Riyadush Shalihin yang diringkaskan di sini adalah milik **Ustaz Dr. Firanda Andirja, Lc., M.A.** dan seluruh pasukan penerbitan beliau (**Firanda Andirja Official / Bekal Islam**). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === 'Kitab Riyadush Shalihin'
    },
    'aam-riyadh': {
      id: 'aam-riyadh',
      seriesName: 'Riyadh As-Solihin (Abu Anas Madani)',
      shortLabel: 'Riyadh As-Solihin',
      bookTitle: 'Riyadh As-Solihin (Imam An-Nawawi)',
      scholar: "Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)",
      scholarShort: 'Dr. Abu Anas Madani',
      rightsHolder: "Halaqah Abu Anas Madani / Dato' Dr. Abdul Basit bin Abdul Rahman",
      permissionStatus: 'verification_required',
      badge: 'Pengajian Syarah Hadis & Akhlak',
      location: 'Siri 2018–2022 (Halaqah Abu Anas Madani)',
      title: 'Riyadh As-Solihin (Abu Anas Madani)',
      shortDescription: 'Syarah mendalam kitab Riyadh As-Solihin (Imam An-Nawawi) merangkumi ikhlas, taubat, sabar, akhlak, adab, solat jenazah dan musafir.',
      subtitle: "Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) kuliah kitab Riyadh As-Solihin oleh <strong>Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)</strong> daripada saluran Halaqah Abu Anas Madani. Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.",
      placeholder: 'Cari bab atau hadis (contoh: ikhlas, taubat, sabar, jujur, tawakal, ibu bapa, jenazah, musafir)...',
      heading: 'Senarai Siri Riyadh As-Solihin (Abu Anas Madani)',
      dalilLabel: 'Hadis Riyadh As-Solihin & Al-Quran',
      detailedHeadingPrefix: 'Huraian Mendalam Syarah Riyadh As-Solihin',
      shortHeading: 'Ringkasan Eksekutif & Intipati Bab',
      about: "<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis, dan huraian syarah Riyadh As-Solihin diekstrak secara setia daripada rakaman audio asal penyampaian Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani) tanpa sebarang rekaan atau tokok tambah dalil.",
      disclaimerHtml: "Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha dakwah pihak <strong>Halaqah Abu Anas Madani</strong> dan penyampaian <strong>Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)</strong>. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.",
      disclaimerMd: "Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha dakwah pihak **Halaqah Abu Anas Madani** dan penyampaian **Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)**. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.",
      matchVideo: (v) => (v.series_name || '') === 'Riyadh As-Solihin (Abu Anas Madani)'
    },
    'qarni-kewangan': {
      id: 'qarni-kewangan',
      seriesName: '40 Ayat Tadabbur Kewangan Islam',
      shortLabel: 'Tadabbur Kewangan Islam',
      bookTitle: '40 Ayat Tadabbur Kewangan Islam',
      scholar: 'Ustaz Ahmad Al-Qarni Bin Edrus',
      scholarShort: 'Ustaz Ahmad Al-Qarni',
      rightsHolder: 'Suara Sunnah / Ustaz Ahmad Al-Qarni Bin Edrus',
      permissionStatus: 'verification_required',
      badge: 'Tadabbur Al-Quran & Muamalat',
      location: 'Perlis (Rakaman Suara Sunnah)',
      title: '40 Ayat Tadabbur Kewangan Islam',
      shortDescription: 'Tadabbur mendalam ayat-ayat Al-Quran berkaitan pengurusan harta, rezeki, riba, zakat, infaq, hutang dan fiqh muamalat.',
      subtitle: 'Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) kuliah kitab 40 Ayat Tadabbur Kewangan Islam oleh <strong>Ustaz Ahmad Al-Qarni Bin Edrus</strong> (rakaman Suara Sunnah). Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari ayat atau topik kewangan (contoh: riba, zakat, infaq, hutang, rezeki, harta, sedekah, muamalat)...',
      heading: 'Senarai Siri 40 Ayat Tadabbur Kewangan Islam',
      dalilLabel: 'Al-Quran & Hadis Muamalat',
      detailedHeadingPrefix: 'Huraian Mendalam Tadabbur Al-Quran & Kewangan Islam',
      shortHeading: 'Ringkasan Eksekutif & Intipati Tadabbur',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis, dan huraian tadabbur kewangan Islam diekstrak secara setia daripada rakaman audio asal penyampaian Ustaz Ahmad Al-Qarni Bin Edrus tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha dakwah pihak <strong>Suara Sunnah</strong> dan penyampaian <strong>Ustaz Ahmad Al-Qarni Bin Edrus</strong>. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.',
      disclaimerMd: 'Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha dakwah pihak **Suara Sunnah** dan penyampaian **Ustaz Ahmad Al-Qarni Bin Edrus**. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === '40 Ayat Tadabbur Kewangan Islam'
    },
    'nasaie-solat': {
      id: 'nasaie-solat',
      seriesName: 'Daurah Kitab Solat (Sahih Muslim)',
      shortLabel: 'Kitab Solat (Sahih Muslim)',
      bookTitle: 'Sahih Muslim — Kitab As-Solat (Imam Muslim bin Al-Hajjaj)',
      scholar: 'Maulana Dr. Nasaie Hanaffie',
      scholarShort: 'Maulana Dr. Nasaie',
      rightsHolder: 'PROmediaTAJDID / Maulana Dr. Nasaie Hanaffie',
      permissionStatus: 'verification_required',
      badge: 'Daurah Kitab Hadis & Fiqh Solat',
      location: 'Auditorium KUIPs, Perlis',
      title: 'Daurah Kitab Solat Dari Sahih Muslim',
      shortDescription: 'Syarah komprehensif hadis-hadis Kitab Solat daripada Sahih Muslim dibahagikan kepada bacaan mendalam 10–15 minit bagi setiap bahagian kuliah.',
      subtitle: 'Ringkasan bertulis mendalam (10–15 minit bacaan setiap bahagian) daripada siri Daurah Kitab Solat Dari Sahih Muslim oleh <strong>Maulana Dr. Nasaie Hanaffie</strong> di Auditorium KUIPs, Perlis. Diformat khusus untuk pembacaan teliti tanpa tertinggal maklumat penting.',
      placeholder: 'Cari hadis atau topik solat (contoh: azan, iqamah, kiblat, sutrah, qunut, bacaan fatihah)...',
      heading: 'Senarai Bahagian Daurah Kitab Solat (Sahih Muslim)',
      dalilLabel: 'Hadis Sahih Muslim & Al-Quran',
      detailedHeadingPrefix: 'Huraian Mendalam Syarah Sahih Muslim & Fiqh Solat',
      shortHeading: 'Ringkasan Eksekutif (3 Minit Bacaan)',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, matan hadis Sahih Muslim, perbandingan mazhab, dan huraian fiqh solat diekstrak secara setia daripada rakaman audio asal penyampaian Maulana Dr. Nasaie Hanaffie tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha gigih pihak <strong>PROmediaTAJDID</strong> dan penyampaian <strong>Maulana Dr. Nasaie Hanaffie</strong> di Auditorium KUIPs, Perlis. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil hadis, dan carian topik semata-mata untuk memudahkan rujukan serta memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.',
      disclaimerMd: 'Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha gigih pihak **PROmediaTAJDID** dan penyampaian **Maulana Dr. Nasaie Hanaffie** di Auditorium KUIPs, Perlis. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === 'Daurah Kitab Solat (Sahih Muslim)'
    },
    'firanda-baqarah': {
      id: 'firanda-baqarah',
      seriesName: 'Tafsir Al-Fatihah & Al-Baqarah',
      shortLabel: 'Al-Fatihah & Al-Baqarah',
      bookTitle: 'Tafsir Surah Al-Fatihah & Al-Baqarah',
      scholar: 'Ustaz Dr. Firanda Andirja, Lc., M.A.',
      scholarShort: 'Dr. Firanda Andirja',
      rightsHolder: 'Ustaz Dr. Firanda Andirja, Lc., M.A. (Firanda Andirja Official / Bekal Islam)',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Tafsir Al-Quran',
      location: 'Juzuk 1, 2 & 3 • Bacaan Mendalam > 5 Minit',
      title: 'Tafsir Al-Fatihah, Al-Baqarah & Ayat Kursi',
      shortDescription: 'Tafsir mendalam Surah Al-Fatihah, Surah Al-Baqarah (Juzuk 1–3) dan Ayat Kursi berserta pengajaran akidah dan hukum.',
      subtitle: 'Ringkasan bertulis mendalam (>5 minit bacaan) kuliah Tafsir Surah Al-Fatihah, Surah Al-Baqarah (Juzuk 1, 2 & 3) dan Ayat Kursi dalam Bahasa Melayu oleh <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari ayat atau topik (contoh: Al-Fatihah, Ayat Kursi, puasa, kiblat, riba, Nabi Ibrahim, Bani Israel)...',
      heading: 'Senarai Siri Tafsir Al-Fatihah, Al-Baqarah & Ayat Kursi',
      dalilLabel: 'Bacaan > 5 Minit • Al-Quran & Hadis',
      detailedHeadingPrefix: 'Huraian Tafsir & Tadabbur Mendalam',
      shortHeading: 'Ringkasan Eksekutif & Intipati Surah',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis, dan huraian tafsir diekstrak secara setia daripada penyampaian Ustaz Dr. Firanda Andirja, Lc., M.A. serta kitab tafsir muktabar tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Tafsir Al-Fatihah, Al-Baqarah dan Ayat Kursi yang diringkaskan di laman ini adalah milik <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> dan seluruh barisan pasukan penerbitan beliau (<strong>Firanda Andirja Official / Bekal Islam</strong>). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah Ustaz Dr. Firanda Andirja dan pasukan beliau.',
      disclaimerMd: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Tafsir Al-Fatihah, Al-Baqarah dan Ayat Kursi yang diringkaskan di sini adalah milik **Ustaz Dr. Firanda Andirja, Lc., M.A.** dan seluruh pasukan penerbitan beliau (**Firanda Andirja Official / Bekal Islam**). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === 'Tafsir Al-Fatihah & Al-Baqarah'
    },
    firanda: {
      id: 'firanda',
      seriesName: 'Tafsir Juz Amma',
      shortLabel: 'Tafsir Juz Amma',
      bookTitle: 'Tafsir Juzuk 30 (Juz Amma)',
      scholar: 'Ustaz Dr. Firanda Andirja, Lc., M.A.',
      scholarShort: 'Dr. Firanda Andirja',
      rightsHolder: 'Ustaz Dr. Firanda Andirja, Lc., M.A. (Firanda Andirja Official / Bekal Islam)',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Tafsir Al-Quran',
      location: 'Juzuk 30 • Bacaan Mendalam > 5 Minit',
      title: 'Tafsir Juz Amma',
      shortDescription: 'Tadabbur dan tafsir surah-surah Juzuk 30 merangkumi akidah hari akhirat, tauhid, dan peringatan Al-Quran.',
      subtitle: 'Ringkasan bertulis mendalam (>5 minit bacaan) kuliah Tafsir Juzuk 30 dalam Bahasa Melayu oleh <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: "Cari surah atau topik (contoh: An-Naba, An-Nazi'at, Abasa, Al-Fajr, Al-Qadr, hari kiamat)...",
      heading: 'Senarai Siri Tafsir Juz Amma (Juzuk 30)',
      dalilLabel: 'Bacaan > 5 Minit • Al-Quran & Hadis',
      detailedHeadingPrefix: 'Huraian Tafsir & Tadabbur Mendalam',
      shortHeading: 'Ringkasan Eksekutif & Intipati Surah',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis, dan huraian tafsir diekstrak secara setia daripada penyampaian Ustaz Dr. Firanda Andirja, Lc., M.A. serta kitab tafsir muktabar tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Tafsir Juz Amma yang diringkaskan di laman ini adalah milik <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> dan seluruh barisan pasukan penerbitan beliau (<strong>Firanda Andirja Official / Bekal Islam</strong>). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah Ustaz Dr. Firanda Andirja dan pasukan beliau.',
      disclaimerMd: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Tafsir Juz Amma yang diringkaskan di sini adalah milik **Ustaz Dr. Firanda Andirja, Lc., M.A.** dan seluruh pasukan penerbitan beliau (**Firanda Andirja Official / Bekal Islam**). FahamCeramah hanya menyediakan ringkasan bertulis dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === 'Tafsir Juz Amma'
    },
    maza: {
      id: 'maza',
      seriesName: 'Bulughul Maram',
      shortLabel: 'Bulughul Maram',
      bookTitle: 'Bulughul Maram min Adillat al-Ahkam (Al-Hafiz Ibn Hajar Al-Asqalani)',
      scholar: "SS Dato' Dr. Mohd Asri Zainul Abidin (Dr. MAZA)",
      scholarShort: 'SS Dr. MAZA',
      rightsHolder: 'PROmediaTAJDID / Pejabat Mufti Negeri Perlis',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Kitab Hadis Ahkam',
      location: 'Masjid Alwi, Kangar, Perlis',
      title: 'Syarah Bulughul Maram',
      shortDescription: 'Syarah kitab himpunan hadis hukum fiqh (Thaharah, Solat & ibadat) susunan Al-Hafiz Ibn Hajar Al-Asqalani.',
      subtitle: "Ringkasan bertulis komprehensif kuliah hadis ahkam oleh <strong>SS Dato' Dr. Mohd Asri Zainul Abidin (Dr. MAZA)</strong>. Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.",
      placeholder: 'Cari topik (contoh: air dua kolah, anjing, air laut, bangkai, solat, wuduk)...',
      heading: 'Senarai Siri Syarah Bulughul Maram',
      dalilLabel: 'Hadis & Al-Quran',
      detailedHeadingPrefix: 'Huraian Terperinci & Perbahasan Fiqh',
      shortHeading: 'Ringkasan Eksekutif (2 Minit Bacaan)',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, matan hadis, dan huraian fiqh diekstrak secara setia daripada penyampaian SS Dr. MAZA dan kitab himpunan hadis hukum Al-Hafiz Ibn Hajar Al-Asqalani tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha gigih dan komitmen berterusan pihak <strong>PROmediaTAJDID</strong>, <strong>Pejabat Mufti Negeri Perlis</strong>, dan seluruh barisan pasukan penerbitan yang bertungkus-lumus merakam serta menyiarkan kuliah pengajian ini secara istiqamah. FahamCeramah hanya menyediakan ringkasan bertulis, susunan dalil hadis, dan carian topik semata-mata untuk memudahkan rujukan serta memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan yang memerlukan bahan bacaan boleh akses (seperti rakan-rakan pekak dan sukar mendengar). Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha pihak penerbit asal.',
      disclaimerMd: 'Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha gigih dan dedikasi berterusan pihak **PROmediaTAJDID**, **Pejabat Mufti Negeri Perlis**, dan seluruh barisan pasukan penerbitan yang bertungkus-lumus merakam serta menyiarkan kuliah pengajian ini. FahamCeramah hanya menyediakan ringkasan bertulis semata-mata untuk memudahkan capaian ilmu, rujukan, serta manfaat mereka yang memerlukan.',
      matchVideo: (v) => {
        const sn = (v.series_name || '');
        if (sn === 'Bulughul Maram') return true;
        return sn !== 'Kitab Riyadush Shalihin' &&
               sn !== 'Riyadh As-Solihin (Abu Anas Madani)' &&
               sn !== '40 Ayat Tadabbur Kewangan Islam' &&
               sn !== 'Daurah Kitab Solat (Sahih Muslim)' &&
               sn !== 'Tafsir Al-Fatihah & Al-Baqarah' &&
               sn !== 'Tafsir Juz Amma' &&
               !(v.speaker || '').toLowerCase().includes('firanda') &&
               !(v.speaker || '').toLowerCase().includes('nasaie') &&
               !(v.speaker || '').toLowerCase().includes('qarni') &&
               !(v.speaker || '').toLowerCase().includes('abu anas');
      }
    }
  };

  const DEFAULT_COLLECTION_ID = 'firanda-riyadush';

  const CURATED_TOPICS = [
    { id: 'tauhid', label: 'Tauhid', keywords: ['tauhid'] },
    { id: 'akhlak', label: 'Akhlak', keywords: ['akhlak'] },
    { id: 'solat', label: 'Solat', keywords: ['solat', 'shalat'] },
    { id: 'sabar', label: 'Sabar', keywords: ['sabar'] },
    { id: 'iman', label: 'Iman', keywords: ['iman'] },
    { id: 'akhirat', label: 'Akhirat', keywords: ['akhirat', 'kiamat'] },
    { id: 'jannah', label: 'Syurga (Jannah)', keywords: ['jannah', 'syurga', 'surga'] },
    { id: 'neraka', label: 'Neraka', keywords: ['neraka'] }
  ];

  function getCollection(key) {
    return COLLECTIONS[key] || COLLECTIONS[DEFAULT_COLLECTION_ID];
  }

  function getAllCollections() {
    return Object.values(COLLECTIONS);
  }

  function getCollectionForVideo(video) {
    if (!video) return COLLECTIONS[DEFAULT_COLLECTION_ID];
    const all = getAllCollections();
    for (let i = 0; i < all.length; i++) {
      if (all[i].matchVideo(video)) return all[i];
    }
    return COLLECTIONS[DEFAULT_COLLECTION_ID];
  }

  function getVideosForCollection(videos, key) {
    const col = getCollection(key);
    return (videos || []).filter(col.matchVideo);
  }

  function getScholars(videos) {
    const map = new Map();
    getAllCollections().forEach((col) => {
      const count = (videos || []).filter(col.matchVideo).length;
      if (!map.has(col.scholarShort)) {
        map.set(col.scholarShort, {
          name: col.scholar,
          shortName: col.scholarShort,
          collections: [],
          totalLectures: 0
        });
      }
      const entry = map.get(col.scholarShort);
      entry.collections.push({
        id: col.id,
        shortLabel: col.shortLabel,
        count: count
      });
      entry.totalLectures += count;
    });
    return Array.from(map.values());
  }

  function matchesTopic(video, topic) {
    const haystack = [
      video.title || '',
      video.short_title || '',
      video.book_section || '',
      video.summary_short || '',
      (video.key_takeaways || []).join(' ')
    ].join(' ').toLowerCase();
    return topic.keywords.some((kw) => haystack.includes(kw));
  }

  function getAvailableTopics(videos) {
    return CURATED_TOPICS.map((topic) => {
      const matched = (videos || []).filter((v) => matchesTopic(v, topic));
      return {
        id: topic.id,
        label: topic.label,
        keywords: topic.keywords,
        count: matched.length
      };
    }).filter((t) => t.count > 0);
  }

  function formatMalayDate(yyyymmdd) {
    if (!yyyymmdd || !/^\d{8}$/.test(String(yyyymmdd))) return '';
    const str = String(yyyymmdd);
    const year = str.slice(0, 4);
    const monthIdx = parseInt(str.slice(4, 6), 10) - 1;
    const day = parseInt(str.slice(6, 8), 10);
    const months = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
    if (monthIdx < 0 || monthIdx > 11) return '';
    return `${day} ${months[monthIdx]} ${year}`;
  }

  global.FahamCollections = {
    COLLECTIONS,
    DEFAULT_COLLECTION_ID,
    CURATED_TOPICS,
    getCollection,
    getAllCollections,
    getCollectionForVideo,
    getVideosForCollection,
    getScholars,
    matchesTopic,
    getAvailableTopics,
    formatMalayDate
  };
})(window);
