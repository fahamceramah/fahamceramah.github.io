/**
 * FahamCeramah - Single Source of Truth for Collections, Scholars & Topics
 * Preserves all existing religious content and attribution metadata.
 */
(function (global) {
  'use strict';

  const COLLECTIONS = {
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
    'aam-azkar': {
      id: 'aam-azkar',
      seriesName: 'Al-Azkar An-Nawawi (Abu Anas Madani)',
      shortLabel: 'Al-Azkar An-Nawawi',
      bookTitle: 'Al-Azkar An-Nawawi (Imam An-Nawawi)',
      scholar: "Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)",
      scholarShort: 'Dr. Abu Anas Madani',
      rightsHolder: "Halaqah Abu Anas Madani / Dato' Dr. Abdul Basit bin Abdul Rahman",
      permissionStatus: 'verification_required',
      badge: 'Pengajian Kitab Zikir, Doa & Adab',
      location: 'Siri Lengkap 1–158 (2021–2025, Halaqah Abu Anas Madani)',
      title: 'Al-Azkar An-Nawawi (Abu Anas Madani)',
      shortDescription: 'Syarah lengkap 158 siri kitab Al-Azkar (Imam An-Nawawi) merangkumi zikir harian, solat, pagi & petang, doa ma\'thur, adab Islam, penjagaan lidah dan istighfar.',
      subtitle: "Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) kuliah lengkap kitab Al-Azkar An-Nawawi oleh <strong>Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)</strong> daripada saluran Halaqah Abu Anas Madani. Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.",
      placeholder: 'Cari bab zikir, doa atau adab (contoh: bangun tidur, solat, pagi petang, quran, selawat, ghibah, lidah, istighfar)...',
      heading: 'Senarai Siri Al-Azkar An-Nawawi (Siri 1–158)',
      dalilLabel: 'Dalil Al-Quran, Hadis & Zikir Ma\'thur',
      detailedHeadingPrefix: 'Huraian Mendalam Syarah Al-Azkar An-Nawawi',
      shortHeading: 'Ringkasan Eksekutif & Intipati Bab',
      about: "<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, lafaz zikir dan doa ma'thur, ayat Al-Quran, hadis, serta huraian syarah Al-Azkar An-Nawawi diekstrak secara setia daripada rakaman audio asal penyampaian Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani) tanpa sebarang rekaan atau tokok tambah dalil.",
      disclaimerHtml: "Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha dakwah pihak <strong>Halaqah Abu Anas Madani</strong> dan penyampaian <strong>Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)</strong>. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.",
      disclaimerMd: "Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha dakwah pihak **Halaqah Abu Anas Madani** dan penyampaian **Dato' Dr. Abdul Basit bin Abdul Rahman (Abu Anas Madani)**. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.",
      matchVideo: (v) => (v.series_name || '') === 'Al-Azkar An-Nawawi (Abu Anas Madani)'
    },
    'shamsuri-bm21': {
      id: 'shamsuri-bm21',
      seriesName: 'Kitab Bahrul Mazi Jilid 21',
      shortLabel: 'Bahrul Mazi Jilid 21',
      bookTitle: 'Bahrul Mazi Jilid 21 (Syeikh Muhammad Idris Al-Marbawi)',
      scholar: "Ustaz Dato' Shamsuri Haji Ahmad",
      scholarShort: 'Ustaz Shamsuri Ahmad',
      rightsHolder: "zonkuliah (youtube.com/@zonkuliah) / Ustaz Dato' Shamsuri Haji Ahmad",
      permissionStatus: 'verification_required',
      badge: 'Pengajian Kitab Hadis Turath',
      location: 'Siri 2013–2024 (Saluran YouTube zonkuliah)',
      title: 'Kitab Bahrul Mazi Jilid 21',
      shortDescription: 'Syarah mendalam kitab hadis Jawi terkenal Bahrul Mazi Jilid 21 (Syarah Mukhtasar Sahih At-Tirmizi) merangkumi tanda kiamat, syurga, neraka, akidah dan akhlak.',
      subtitle: "Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) kuliah kitab Bahrul Mazi Jilid 21 oleh <strong>Ustaz Dato' Shamsuri Haji Ahmad</strong> (rakaman <a href=\"https://www.youtube.com/@zonkuliah\" target=\"_blank\" rel=\"noopener noreferrer\">zonkuliah</a>). Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.",
      placeholder: 'Cari tajuk atau topik (contoh: kiamat, neraka, syurga, doa, solat, puasa, haji, sahabat, akhlak)...',
      heading: 'Senarai Siri Kitab Bahrul Mazi Jilid 21',
      dalilLabel: 'Hadis At-Tirmizi & Al-Quran',
      detailedHeadingPrefix: 'Huraian Mendalam Syarah Bahrul Mazi Jilid 21',
      shortHeading: 'Ringkasan Eksekutif & Intipati Kuliah',
      about: "<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis, dan huraian kitab Bahrul Mazi Jilid 21 diekstrak secara setia daripada rakaman audio asal penyampaian Ustaz Dato' Shamsuri Haji Ahmad (saluran zonkuliah) tanpa sebarang rekaan atau tokok tambah dalil.",
      disclaimerHtml: "Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha dakwah pihak <strong><a href=\"https://www.youtube.com/@zonkuliah\" target=\"_blank\" rel=\"noopener noreferrer\">zonkuliah</a></strong> dan penyampaian <strong>Ustaz Dato' Shamsuri Haji Ahmad</strong>. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu standard, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.",
      disclaimerMd: "Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha dakwah pihak **zonkuliah** (https://www.youtube.com/@zonkuliah) dan penyampaian **Ustaz Dato' Shamsuri Haji Ahmad**. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu standard semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.",
      matchVideo: (v) => (v.series_name || '') === 'Kitab Bahrul Mazi Jilid 21'
    },
    'qarni-sunnah': {
      id: 'qarni-sunnah',
      seriesName: '1000 Amalan Sunnah Sehari-Hari',
      shortLabel: '1000 Amalan Sunnah',
      bookTitle: '1000 Amalan Sunnah Sehari-Hari (Syeikh Khalid Al-Husainan)',
      scholar: 'Ustaz Ahmad Al-Qarni Bin Edrus',
      scholarShort: 'Ustaz Ahmad Al-Qarni',
      rightsHolder: 'PROmediaTAJDID (youtube.com/@PROmediaTAJDIDofficial) / Ustaz Ahmad Al-Qarni Bin Edrus',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Hadis & Amalan Sunnah',
      location: 'Siri 2024–2026 (Saluran YouTube PROmediaTAJDID)',
      title: '1000 Amalan Sunnah Sehari-Hari',
      shortDescription: 'Panduan lengkap menghidupkan sunnah-sunnah Nabi SAW dalam rutin harian merangkumi bangun tidur, wuduk, solat, zikir, adab makan, pakaian dan tidur.',
      subtitle: 'Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) kuliah kitab 1000 Amalan Sunnah Sehari-Hari oleh <strong>Ustaz Ahmad Al-Qarni Bin Edrus</strong> (rakaman <a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener noreferrer">PROmediaTAJDID</a>). Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari amalan sunnah atau topik (contoh: bangun tidur, wuduk, solat, zikir, makan, pakaian, masjid, doa)...',
      heading: 'Senarai Siri 1000 Amalan Sunnah Sehari-Hari',
      dalilLabel: 'Hadis Sunnah Harian & Al-Quran',
      detailedHeadingPrefix: 'Huraian Mendalam 1000 Amalan Sunnah Sehari-Hari',
      shortHeading: 'Ringkasan Eksekutif & Intipati Amalan Sunnah',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, hadis, lafaz zikir/doa, dan huraian amalan sunnah diekstrak secara setia daripada rakaman audio asal penyampaian Ustaz Ahmad Al-Qarni Bin Edrus (saluran PROmediaTAJDID) tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha dakwah pihak <strong><a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener noreferrer">PROmediaTAJDID</a></strong> dan penyampaian <strong>Ustaz Ahmad Al-Qarni Bin Edrus</strong>. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.',
      disclaimerMd: 'Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha dakwah pihak **PROmediaTAJDID** (https://www.youtube.com/@PROmediaTAJDIDofficial) dan penyampaian **Ustaz Ahmad Al-Qarni Bin Edrus**. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === '1000 Amalan Sunnah Sehari-Hari'
    },
    'adli-aqidah': {
      id: 'adli-aqidah',
      seriesName: 'Aqidah Islam Manhaj Salaf',
      shortLabel: 'Aqidah Manhaj Salaf',
      bookTitle: 'Aqidah Islam Manhaj Salaf',
      scholar: 'Ustaz Adli Mohd Saad',
      scholarShort: 'Ustaz Adli Mohd Saad',
      rightsHolder: 'PROmediaTAJDID (youtube.com/@PROmediaTAJDIDofficial) / Ustaz Adli Mohd Saad',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Akidah & Manhaj Salaf',
      location: 'Siri 2023–2026 (Saluran YouTube PROmediaTAJDID)',
      title: 'Aqidah Islam Manhaj Salaf',
      shortDescription: 'Syarah mendalam ilmu akidah Islam berteraskan Manhaj Salaf merangkumi tauhid, rukun iman, sifat Allah, prinsip Ahli Sunnah Wal Jamaah dan penjelasan syubhat.',
      subtitle: 'Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) kuliah kitab Aqidah Islam Manhaj Salaf oleh <strong>Ustaz Adli Mohd Saad</strong> (rakaman <a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener noreferrer">PROmediaTAJDID</a>). Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari tajuk akidah atau topik (contoh: tauhid, iman, qada qadar, sifat Allah, manhaj salaf, syirik, bidaah)...',
      heading: 'Senarai Siri Aqidah Islam Manhaj Salaf',
      dalilLabel: 'Dalil Akidah Al-Quran & Hadis',
      detailedHeadingPrefix: 'Huraian Mendalam Aqidah Islam Manhaj Salaf',
      shortHeading: 'Ringkasan Eksekutif & Intipati Akidah',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, dalil Al-Quran, hadis, kaedah akidah, dan nukilan ulama salaf diekstrak secara setia daripada rakaman audio asal penyampaian Ustaz Adli Mohd Saad (saluran PROmediaTAJDID) tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha dakwah pihak <strong><a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener noreferrer">PROmediaTAJDID</a></strong> dan penyampaian <strong>Ustaz Adli Mohd Saad</strong>. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.',
      disclaimerMd: 'Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha dakwah pihak **PROmediaTAJDID** (https://www.youtube.com/@PROmediaTAJDIDofficial) dan penyampaian **Ustaz Adli Mohd Saad**. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === 'Aqidah Islam Manhaj Salaf'
    },
    'qarni-tadabbur': {
      id: 'qarni-tadabbur',
      seriesName: '30 Teknik Tepat Tadabbur Al-Quran',
      shortLabel: '30 Teknik Tadabbur Al-Quran',
      bookTitle: '30 Teknik Tepat Tadabbur Al-Quran',
      scholar: 'Ustaz Ahmad Al-Qarni Bin Edrus',
      scholarShort: 'Ustaz Ahmad Al-Qarni',
      rightsHolder: 'PROmediaTAJDID (youtube.com/@PROmediaTAJDIDofficial) / Ustaz Ahmad Al-Qarni Bin Edrus',
      permissionStatus: 'verification_required',
      badge: 'Kaedah Tadabbur & Ulumul Quran',
      location: 'Siri 2022–2024 (Saluran YouTube PROmediaTAJDID)',
      title: '30 Teknik Tepat Tadabbur Al-Quran',
      shortDescription: 'Panduan sistematik 30 kaedah praktikal untuk menghayati, memahami konteks, dan mentadabbur ayat-ayat Al-Quran dengan tepat dan berkesan.',
      subtitle: 'Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) kuliah kitab 30 Teknik Tepat Tadabbur Al-Quran oleh <strong>Ustaz Ahmad Al-Qarni Bin Edrus</strong> (rakaman <a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener noreferrer">PROmediaTAJDID</a>). Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari teknik tadabbur atau topik (contoh: tadabbur, asbabun nuzul, tartil, konteks, hati, tafsir, surah)...',
      heading: 'Senarai Siri 30 Teknik Tepat Tadabbur Al-Quran',
      dalilLabel: 'Al-Quran & Hadis Tadabbur',
      detailedHeadingPrefix: 'Huraian Mendalam 30 Teknik Tepat Tadabbur Al-Quran',
      shortHeading: 'Ringkasan Eksekutif & Intipati Teknik Tadabbur',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, ayat Al-Quran, hadis, dan huraian teknik tadabbur diekstrak secara setia daripada rakaman audio asal penyampaian Ustaz Ahmad Al-Qarni Bin Edrus (saluran PROmediaTAJDID) tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha dakwah pihak <strong><a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener noreferrer">PROmediaTAJDID</a></strong> dan penyampaian <strong>Ustaz Ahmad Al-Qarni Bin Edrus</strong>. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.',
      disclaimerMd: 'Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha dakwah pihak **PROmediaTAJDID** (https://www.youtube.com/@PROmediaTAJDIDofficial) dan penyampaian **Ustaz Ahmad Al-Qarni Bin Edrus**. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === '30 Teknik Tepat Tadabbur Al-Quran'
    },
    'salman-khalifah': {
      id: 'salman-khalifah',
      seriesName: 'Perjalanan Hidup Empat Khalifah Rasul Yang Agung',
      shortLabel: 'Empat Khalifah Rasul',
      bookTitle: 'Perjalanan Hidup Empat Khalifah Rasul Yang Agung (Al-Hafiz Ibn Kathir)',
      scholar: 'Ustaz Salman Ali',
      scholarShort: 'Ustaz Salman Ali',
      rightsHolder: 'PROmediaTAJDID (youtube.com/@PROmediaTAJDIDofficial) / Ustaz Salman Ali',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Sejarah & Sirah Khulafa',
      location: 'Siri 2019–2025 (Saluran YouTube PROmediaTAJDID)',
      title: 'Perjalanan Hidup Empat Khalifah Rasul Yang Agung',
      shortDescription: 'Syarah sejarah dan sirah Khulafa Ar-Rasyidin (Abu Bakar, Umar, Uthman & Ali r.a.) berpandukan kitab Al-Hafiz Ibn Kathir berserta penilaian riwayat yang teliti.',
      subtitle: 'Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) kuliah kitab Perjalanan Hidup Empat Khalifah Rasul Yang Agung oleh <strong>Ustaz Salman Ali</strong> (rakaman <a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener noreferrer">PROmediaTAJDID</a>). Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari khalifah atau peristiwa (contoh: Abu Bakar, Umar, Uthman, Ali, Saqifah, Riddah, Yarmuk, Qadisiyyah)...',
      heading: 'Senarai Siri Perjalanan Hidup Empat Khalifah Rasul Yang Agung',
      dalilLabel: 'Sirah Khulafa, Al-Quran & Hadis',
      detailedHeadingPrefix: 'Huraian Mendalam Sirah Empat Khalifah Rasul',
      shortHeading: 'Ringkasan Eksekutif & Intipati Sejarah',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, peristiwa sejarah Khulafa Ar-Rasyidin, dalil Al-Quran, hadis, dan penilaian riwayat diekstrak secara setia daripada rakaman audio asal penyampaian Ustaz Salman Ali (saluran PROmediaTAJDID) tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Semua rakaman video kuliah asal yang diringkaskan di laman ini adalah hasil usaha dakwah pihak <strong><a href="https://www.youtube.com/@PROmediaTAJDIDofficial" target="_blank" rel="noopener noreferrer">PROmediaTAJDID</a></strong> dan penyampaian <strong>Ustaz Salman Ali</strong>. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah mereka.',
      disclaimerMd: 'Semua rakaman video kuliah asal yang diringkaskan di sini adalah hasil usaha dakwah pihak **PROmediaTAJDID** (https://www.youtube.com/@PROmediaTAJDIDofficial) dan penyampaian **Ustaz Salman Ali**. FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === 'Perjalanan Hidup Empat Khalifah Rasul Yang Agung'
    },
    'firanda-adab-mufrad': {
      id: 'firanda-adab-mufrad',
      seriesName: 'Syarah Kitab Al-Adab Al-Mufrad',
      shortLabel: 'Al-Adab Al-Mufrad',
      bookTitle: 'Al-Adab Al-Mufrad (Imam Al-Bukhari)',
      scholar: 'Ustaz Dr. Firanda Andirja, Lc., M.A.',
      scholarShort: 'Dr. Firanda Andirja',
      rightsHolder: 'Ustaz Dr. Firanda Andirja, Lc., M.A. (Firanda Andirja Official / Bekal Islam)',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Kitab Hadis Adab & Akhlak',
      location: 'Siri Lengkap 1–83 (Firanda Andirja Official)',
      title: 'Syarah Kitab Al-Adab Al-Mufrad (Imam Al-Bukhari)',
      shortDescription: 'Syarah lengkap 83 siri kitab Al-Adab Al-Mufrad (Imam Al-Bukhari) merangkumi berbakti kepada ibu bapa, silaturahim, adab berjiran, akhlak mulia, penjagaan lisan, kesabaran dan menziarahi orang sakit.',
      subtitle: 'Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) dalam Bahasa Melayu bagi kuliah Syarah Kitab Al-Adab Al-Mufrad oleh <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> (saluran <a href="https://www.youtube.com/@FirandaAndirjaOfficial" target="_blank" rel="noopener noreferrer">Firanda Andirja Official</a>). Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari bab adab atau akhlak (contoh: ibu bapa, silaturahim, jiran, anak yatim, pembantu, senyum, dermawan, sabar, sakit)...',
      heading: 'Senarai Siri Syarah Kitab Al-Adab Al-Mufrad (Siri 1–83)',
      dalilLabel: 'Dalil Al-Quran, Hadis & Athar Adab',
      detailedHeadingPrefix: 'Huraian Mendalam Syarah Kitab Al-Adab Al-Mufrad',
      shortHeading: 'Ringkasan Eksekutif & Intipati Adab',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, matan hadis dan athar kitab Al-Adab Al-Mufrad, ayat Al-Quran, serta huraian adab dan akhlak diekstrak secara setia daripada rakaman audio asal penyampaian Ustaz Dr. Firanda Andirja, Lc., M.A. tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Syarah Kitab Al-Adab Al-Mufrad yang diringkaskan di laman ini adalah milik <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> dan seluruh barisan pasukan penerbitan beliau (<strong><a href="https://www.youtube.com/@FirandaAndirjaOfficial" target="_blank" rel="noopener noreferrer">Firanda Andirja Official</a> / Bekal Islam</strong>). FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah Ustaz Dr. Firanda Andirja dan pasukan beliau.',
      disclaimerMd: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Syarah Kitab Al-Adab Al-Mufrad yang diringkaskan di sini adalah milik **Ustaz Dr. Firanda Andirja, Lc., M.A.** dan seluruh pasukan penerbitan beliau (**Firanda Andirja Official** https://www.youtube.com/@FirandaAndirjaOfficial / **Bekal Islam**). FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === 'Syarah Kitab Al-Adab Al-Mufrad'
    },
    'firanda-wasithiyah': {
      id: 'firanda-wasithiyah',
      seriesName: 'Syarah Aqidah Wasithiyah',
      shortLabel: 'Aqidah Wasithiyah',
      bookTitle: 'Al-Aqidah Al-Wasithiyah (Syeikhul Islam Ibn Taimiyyah)',
      scholar: 'Ustaz Dr. Firanda Andirja, Lc., M.A.',
      scholarShort: 'Dr. Firanda Andirja',
      rightsHolder: 'Ustaz Dr. Firanda Andirja, Lc., M.A. (Firanda Andirja Official / Bekal Islam)',
      permissionStatus: 'verification_required',
      badge: 'Pengajian Kitab Akidah Ahli Sunnah',
      location: 'Siri Lengkap 1–78 (Firanda Andirja Official)',
      title: 'Syarah Aqidah Wasithiyah (Ibn Taimiyyah)',
      shortDescription: 'Syarah lengkap 78 siri kitab Al-Aqidah Al-Wasithiyah merangkumi tauhid Asma wa Sifat, hari akhirat, takdir, hakikat iman, sahabat, karamah dan manhaj Ahli Sunnah.',
      subtitle: 'Ringkasan bertulis mendalam (10–15 minit bacaan setiap siri) dalam Bahasa Melayu bagi kuliah Syarah Aqidah Wasithiyah oleh <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> (saluran <a href="https://www.youtube.com/@FirandaAndirjaOfficial" target="_blank" rel="noopener noreferrer">Firanda Andirja Official</a>). Diformat khusus untuk memudahkan pembacaan golongan pekak, sukar mendengar, dan rujukan pencinta ilmu.',
      placeholder: 'Cari bab akidah atau topik (contoh: asma wa sifat, mahsyar, mizan, sirat, syafaat, syurga, takdir, iman, sahabat)...',
      heading: 'Senarai Siri Syarah Aqidah Wasithiyah (Siri 1–78)',
      dalilLabel: 'Dalil Akidah Al-Quran & Hadis',
      detailedHeadingPrefix: 'Huraian Mendalam Syarah Aqidah Wasithiyah',
      shortHeading: 'Ringkasan Eksekutif & Intipati Akidah',
      about: '<strong>Prinsip Integriti Ilmu:</strong> Aplikasi ini bukanlah penjana fatwa. Segala ringkasan, matan kitab Al-Aqidah Al-Wasithiyah, ayat Al-Quran, hadis, dan huraian akidah diekstrak secara setia daripada rakaman audio asal penyampaian Ustaz Dr. Firanda Andirja, Lc., M.A. tanpa sebarang rekaan atau tokok tambah dalil.',
      disclaimerHtml: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Syarah Aqidah Wasithiyah yang diringkaskan di laman ini adalah milik <strong>Ustaz Dr. Firanda Andirja, Lc., M.A.</strong> dan seluruh barisan pasukan penerbitan beliau (<strong><a href="https://www.youtube.com/@FirandaAndirjaOfficial" target="_blank" rel="noopener noreferrer">Firanda Andirja Official</a> / Bekal Islam</strong>). FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu, susunan dalil Al-Quran dan hadis, serta carian topik semata-mata untuk memudahkan rujukan dan memberi manfaat bersama kepada semua pencinta ilmu, khususnya golongan pekak dan sukar mendengar. Semoga Allah SWT membalas sebaik-baik ganjaran atas segala usaha dakwah Ustaz Dr. Firanda Andirja dan pasukan beliau.',
      disclaimerMd: 'Hak cipta dan pemilikan penuh bagi semua rakaman video kuliah asal serta kandungan ilmu Syarah Aqidah Wasithiyah yang diringkaskan di sini adalah milik **Ustaz Dr. Firanda Andirja, Lc., M.A.** dan seluruh pasukan penerbitan beliau (**Firanda Andirja Official** https://www.youtube.com/@FirandaAndirjaOfficial / **Bekal Islam**). FahamCeramah hanya menyediakan ringkasan bertulis mendalam dalam Bahasa Melayu semata-mata untuk memudahkan capaian ilmu, rujukan pendidikan, serta manfaat golongan pekak dan sukar mendengar.',
      matchVideo: (v) => (v.series_name || '') === 'Syarah Aqidah Wasithiyah'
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
        const sp = (v.speaker || '').toLowerCase();
        return sn === 'Bulughul Maram' || sp.includes('maza') || sp.includes('mohd asri');
      }
    }
  };

  const DEFAULT_COLLECTION_ID = 'aam-riyadh';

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
