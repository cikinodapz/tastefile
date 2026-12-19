import type { Dictionary } from "./en";

export const id: Dictionary = {
  meta: {
    siteName: "Tastefile",
    title: "Tastefile: Showcase Sistem Desain Terbuka dan Koleksi DESIGN.md untuk Coding Agent",
    description:
      "Inspeksi template interaktif, remix warna dan tipografi secara langsung, lalu unduh DESIGN.md, CLAUDE.md, Cursor rules, AGENTS.md, GEMINI.md, atau HTML hasil remix tanpa login.",
  },
  nav: {
    home: "Beranda",
    templates: "Template",
    license: "Lisensi",
    search: "Cari",
    searchShortcut: "Ctrl K",
    openCatalog: "Lihat Template",
    lightMode: "Kertas",
    darkMode: "Obsidian",
    menuLabel: "Menu",
    menuOpen: "Buka menu navigasi",
    menuClose: "Tutup menu navigasi",
    popoverTitle: "Buka Workbench Live",
    popoverSubtitle: "Remix token & ekspor .md",
    savedLists: "Template tersimpan",
    themeRow: "Tampilan",
    languageRow: "Bahasa",
    switchLanguage: "Ganti bahasa",
  },
  home: {
    heroTitleLead: "Sistem desain dengan",
    heroTitleAccent: "selera nyata, siap pakai untuk coding agent kamu.",
    heroSubtitle:
      "Showcase terbuka berisi template interaktif dan spesifikasi desain .md terstruktur. Remix palet warna, tipografi, dan stack secara langsung, lalu salin atau unduh tanpa login.",
    heroPrimaryCta: "Inspeksi & Remix",
    heroSecondaryCta: "Salin DESIGN.md",
    heroFeaturedLabel: "Template Pilihan",
    heroPlaygroundLabel: "Spesimen Interaktif",
    heroPlaygroundHint:
      "Ganti template pilihan di atas untuk melihat geometri UI langsung dan token DESIGN.md yang teruji kontrasnya.",
    heroInspectLink: "Buka Workbench",
    catalogSubheading:
      "Setiap sistem terbuka untuk diinspeksi, di-remix, dan diunduh sebagai file .md, token produksi, maupun HTML hasil remix tanpa login.",
    catalogViewAll: "Lihat Semua Template",
    workflowHeading: "Dirancang untuk alur kerja coding agent nyata",
    workflowSubheading:
      "Setiap template dikompilasi untuk alur kerja Dual-Mode, 6 format agent khusus, 10 target stack, dan token produksi.",
    workflowStep1Title: "Inspeksi, remix, dan pilih mode proyek",
    workflowStep1Body:
      "Uji tampilan Desktop, Tablet, dan Mobile secara langsung. Ubah warna aksen, font, radius, polaritas, dan nama brand, lalu pilih Mulai Baru atau Proyek Existing.",
    workflowStep2Title: "Ekspor 6 format agent untuk 10 stack",
    workflowStep2Body:
      "Kompilasi DESIGN.md, Master Prompt, CLAUDE.md, .cursor/rules/*.mdc, AGENTS.md, atau GEMINI.md yang disesuaikan untuk 10 stack termasuk Next.js, Vite, Astro, Vue, SvelteKit, dan HTML.",
    workflowStep3Title: "Hasilkan token produksi dual-tema",
    workflowStep3Body:
      "Buat variabel CSS terang dan gelap, blok Tailwind v4 @theme inline, config ESM Tailwind v3, atau token JSON W3C DTCG, atau salin prompt per bagian.",
    workflowStep4Title: "Install aman dengan CLI singkat",
    workflowStep4Body:
      "Jalankan installer CLI singkat untuk menyimpan spec di .tastefile/ dengan pointer aman di CLAUDE.md, AGENTS.md, GEMINI.md, atau .mdc tanpa menimpa instruksi repo.",
    faqHeading: "Pertanyaan umum",
    faq: [
      {
        q: "Apakah semua template dan file .md bebas dipakai untuk proyek komersial?",
        a: "Ya. Semua template, DESIGN.md, CLAUDE.md, Cursor rule, AGENTS.md, GEMINI.md, file token produksi, dan file HTML hasil remix terbuka untuk proyek pribadi maupun klien komersial tanpa login dan tanpa wajib atribusi.",
      },
      {
        q: "Apa bedanya Tastefile dengan daftar prompt statis lainnya?",
        a: "Setiap desain berjalan di sandbox interaktif dengan switcher ukuran layar, live brand remix (warna, font, radius, polaritas permukaan, nama brand), audit kontras WCAG langsung, alur kerja Dual-Mode, ekstraksi prompt per bagian, dan 6 format agent di 10 target stack.",
      },
      {
        q: "AI coding agent dan format token apa saja yang didukung?",
        a: "Tastefile mengompilasi format khusus untuk Claude Code (CLAUDE.md), Cursor (.cursor/rules/tastefile-design.mdc), Codex, OpenCode, dan Antigravity (AGENTS.md), Gemini CLI (GEMINI.md), DESIGN.md universal, serta token produksi (Tailwind v4 @theme inline, variabel CSS terang/gelap, ESM Tailwind v3, dan W3C DTCG JSON).",
      },
    ],
    closingHeading: "Pilih satu template dan unduh DESIGN.md-nya.",
    closingBody:
      "Buka sistem mana saja di workbench interaktif, sesuaikan palet warna dan tipografi brand kamu, lalu masukkan file .md atau spec .tastefile/ hasil kompilasi ke repositori.",
    closingPrimaryCta: "Lihat Semua Template",
    railFeaturedHeading: "Sistem Desain Unggulan",
    scrollPrev: "Geser kiri",
    scrollNext: "Geser kanan",
  },
  catalog: {
    title: "Galeri Template",
    subtitle:
      "Saring berdasarkan kategori, polaritas tema, arah estetika, atau tag pencarian. Setiap template terbuka untuk diinspeksi, di-remix, disalin, dan diunduh.",
    searchPlaceholder: "Cari nama, niche, atau tag...",
    allModes: "Semua Mode",
    darkMode: "Gelap",
    lightMode: "Terang",
    allCategories: "Semua Kategori",
    sortNewest: "Terbaru",
    sortName: "A sampai Z",
    clearFilters: "Reset Filter",
    emptyTitle: "Tidak ada template yang cocok dengan filter aktif.",
    emptyBody:
      "Reset sebagian filter untuk menampilkan kembali seluruh sistem desain terbuka di galeri.",
    copyDesignMd: "Salin DESIGN.md",
    downloadMd: "Unduh .md",
    copied: "Tersalin",
    sectionsLabel: "bagian",
    loadingTemplates: "Memuat template...",
    errorTitle: "Gagal memuat template.",
    errorRetry: "Coba lagi",
    categories: {
      "landing-page": "Landing Page",
      dashboard: "SaaS Dashboard",
      "hero-shader": "Hero & Shader",
      ecommerce: "Storefront",
      "design-system": "Design System",
    },
  },
  detail: {
    backToCatalog: "Kembali ke Template",
    loadingPreview: "Memuat sandbox interaktif...",
    viewportDesktop: "Desktop",
    viewportTablet: "Tablet",
    viewportMobile: "Mobile",
    replayMotion: "Ulangi",
    fullscreen: "Layar Penuh",
    exitFullscreen: "Tutup Layar Penuh",
    remixTitle: "Live Brand Remix",
    remixPresetLabel: "Palet Aksen",
    remixCustomAccent: "HEX Aksen Kustom",
    remixHexInputLabel: "Kode HEX aksen kustom",
    remixHexInvalid: "Masukkan warna HEX 3 atau 6 digit",
    remixContrastBadgeLabel: "Kontras aksen terhadap latar",
    remixContrastLow: "RENDAH",
    remixAutoFixAa: "Perbaiki otomatis ke AA",
    remixFontLabel: "Pasangan Tipografi",
    remixRadiusLabel: "Geometri Sudut",
    remixRadiusSharp: "Tajam",
    remixRadiusBalanced: "Seimbang",
    remixRadiusSoft: "Lembut",
    remixModeLabel: "Polaritas Permukaan",
    remixModeDefault: "Asli",
    remixModeInvert: "Balik Mode",
    remixBrandLabel: "Injeksi Nama Brand",
    remixBrandPlaceholder: "Nama produk kamu",
    remixReset: "Reset Remix",
    exportTitle: "Ekspor Multi-Agent .md",
    exportAgentLabel: "Format Agent",
    exportStackLabel: "Target Stack",
    exportAdoptLabel: "Konteks Proyek",
    exportAdoptNew: "Proyek Baru",
    exportAdoptExisting: "Proyek Existing",
    exportTokenLabel: "Output Token",
    exportTokenAuto: "Otomatis (sesuai stack)",
    copyOutput: "Salin Hasil Kompilasi",
    downloadFile: "Unduh File",
    downloadSource: "Unduh HTML Hasil Remix",
    cliLabel: "Installer Singkat",
    cliImpactPrefix: "Menulis",
    cliNoDeps: "0 dependency di-install",
    cliPointerNote: "pointer aman di",
    quickExportCta: "Ekspor & Install",
    intentStartFresh: "Mulai Baru",
    intentExistingApp: "Proyek Existing",
    intentStartFreshHint:
      "Untuk proyek baru: salin Master Prompt, DESIGN.md, atau HTML remix.",
    intentExistingAppHint:
      "Untuk repo existing: salin token produksi atau jalankan CLI pointer aman.",
    copyCli: "Salin CLI",
    copyTokens: "Salin Token",
    downloadTokens: "Unduh Token",
    remixToggle: "Remix",
    dismissLabel: "Tutup",
    dnaPairsTitle: "Audit Kontras WCAG",
    dnaSwatchesTitle: "Token Surface & Border",
    dnaSpecimenHeading: "Spesimen Tipografi Langsung",
    dnaSpecimenSample: "Antarmuka terukur menjaga kontras dan hierarki visual.",
    dnaPairInkBg: "Tinta Utama di Background",
    dnaPairInkSurface: "Tinta Utama di Surface",
    dnaPairMutedBg: "Tinta Sekunder di Background",
    dnaPairMutedSurface: "Tinta Sekunder di Surface",
    dnaPairAccentBg: "Aksen di Background",
    dnaPairAccentInk: "Teks di atas Aksen",
    cliIsolatedNote: "spec terisolasi di",
    tabs: {
      export: "Ekspor & File .md",
      dna: "Design DNA X-Ray",
      sections: "Prompt per Bagian",
    },
    dnaPaletteTitle: "Palet Warna dan Audit Kontras WCAG Langsung",
    dnaContrastAgainstBg: "Kontras vs Background",
    dnaTypeTitle: "Spesimen Tipografi",
    dnaGeometryTitle: "Spesifikasi Geometri dan Motion",
    dnaPassAAA: "AAA",
    dnaPassAA: "AA",
    dnaLowContrast: "Kontras Rendah",
    copySection: "Salin Prompt Section",
    relatedHeading: "Template Lain di Showcase",
    bookmarkSave: "Simpan",
    bookmarkSaved: "Tersimpan",
    shareLink: "Salin URL",
    urlCopied: "Tautan Tersalin",
    previewModeLabel: "Mode tampilan pratinjau",
    previewModePage: "Tampilan Halaman",
    previewModeUiKit: "Tampilan UI Kit",
    tokenQuickPickLabel: "Preset token cepat",
    shadcnRecommendedHint: "Direkomendasikan untuk proyek shadcn/ui & Tailwind",
    downloadBundle: "Unduh Starter Pack (.zip)",
    downloadingBundle: "Menyiapkan ZIP...",
    bundleQuickCta: "Starter Pack .zip",
    packPreviewTitle: "Pratinjau File Sebelum Install",
    packPreviewSubtitle:
      "File yang dibundel di Starter Pack ZIP (CLI tidak menulis TASTEFILE-INSTALL.md dan mengikuti daftar Menulis):",
    packFilesCountLabel: "file",
    packDescSpecExisting:
      "Spec visual kanonis terisolasi di .tastefile/ untuk repo existing",
    packDescSpecGreenfield:
      "Spesifikasi visual DESIGN.md kanonis dan kontrak verifikasi",
    packDescClaude:
      "Wrapper aturan UI Claude Code ringkas yang menunjuk ke spec kanonis",
    packDescCursor:
      "Aturan UI Cursor terlingkup yang menunjuk ke spec kanonis",
    packDescAgents:
      "Kontrak UI multi-agent ringkas (Codex, Antigravity, OpenCode)",
    packDescGemini:
      "Wrapper aturan UI Gemini CLI ringkas yang menunjuk ke spec kanonis",
    packDescPrompt:
      "Master prompt build dengan token aktif dan aturan stack",
    packDescTokenTailwindV4:
      "Tailwind CSS v4 @theme inline dan variabel CSS terang/gelap",
    packDescTokenShadcn:
      "Bridge globals.css shadcn/ui :root + .dark siap tempel dan @theme inline",
    packDescTokenCssVars:
      "Variabel CSS murni :root dan mode kebalikannya",
    packDescTokenTailwindV3:
      "Modul konfigurasi ESM theme.extend untuk Tailwind CSS v3",
    packDescTokenJson:
      "Token desain W3C DTCG JSON untuk mode terang dan gelap",
    packDescInstall:
      "Checklist instalasi cepat untuk starter pack ini",
    screenComposerTitle: "Terapkan ke Layar Saya",
    screenComposerHint:
      "Jelaskan layar yang sedang kamu bangun untuk menyusun prompt agent yang ringkas dan akurat.",
    screenComposerInputLabel: "Target layar atau fitur",
    screenComposerPlaceholder:
      "contoh: Pengaturan billing dengan tabel pemakaian dan modal upgrade",
    screenComposerCopy: "Salin Prompt Layar",
    screenComposerToggleShow: "Lihat Prompt",
    screenComposerToggleHide: "Sembunyikan",
    screenPresetBilling: "Pengaturan Billing",
    screenPresetBillingGoal:
      "Halaman pengaturan billing dengan ringkasan paket aktif, tabel kuota pemakaian, riwayat tagihan, dan modal upgrade paket",
    screenPresetAuth: "Auth & Onboarding",
    screenPresetAuthGoal:
      "Alur masuk dan onboarding workspace dengan validasi email, opsi passkey, dan pesan error inline yang jelas",
    screenPresetTable: "Tabel Data & Filter",
    screenPresetTableGoal:
      "Layar tabel data dengan kolom pencarian, filter status, seleksi banyak baris, dan tampilan kosong",
    screenPresetProfile: "Profil Pengaturan",
    screenPresetProfileGoal:
      "Halaman pengaturan profil akun dengan validasi formulir, preferensi notifikasi, daftar token API, dan konfirmasi simpan",
  },
  licensePage: {
    title: "Lisensi dan Penggunaan Terbuka",
    subtitle:
      "Ketentuan jelas tentang cara kamu menginspeksi, me-remix, dan merilis proyek menggunakan template serta spesifikasi .md Tastefile.",
    allowedTitle: "Yang diperbolehkan",
    allowed: [
      "Menggunakan seluruh template, file DESIGN.md, aturan agent, prompt per bagian, dan source HTML hasil remix untuk proyek pribadi, open-source, maupun klien komersial tanpa batas.",
      "Merilis situs dan aplikasi produksi tanpa wajib mencantumkan atribusi, tanpa akun, dan tanpa paywall.",
      "Memodifikasi warna, tipografi, geometri layout, teks, dan token secara bebas di workbench Live Brand Remix maupun langsung di kode proyek kamu.",
      "Menyimpan file ekspor DESIGN.md, CLAUDE.md, Cursor .mdc, AGENTS.md, GEMINI.md, dan token CSS di repositori publik maupun privat.",
    ],
    restrictedTitle: "Yang tidak diperbolehkan",
    restricted: [
      "Menjual ulang, mengemas ulang, atau menerbitkan ulang koleksi mentah template, prompt, atau DESIGN.md Tastefile sebagai direktori template, marketplace, atau paket prompt tandingan.",
      "Melakukan scraping katalog secara otomatis untuk distribusi massal dengan nama brand lain.",
    ],
    privacyTitle: "Ringkasan Privasi",
    privacyBody:
      "Tastefile hanya menyimpan preferensi tema dan daftar bookmark secara lokal di browser kamu (localStorage). Tidak ada cookie login, script pelacak pihak ketiga, maupun piksel iklan yang dimuat.",
  },
  commandPalette: {
    placeholder: "Cari template, kategori, atau halaman...",
    empty: "Tidak ditemukan template atau perintah yang cocok.",
    sectionDesigns: "Template",
    sectionPages: "Navigasi",
    closeHint: "Esc untuk tutup",
  },
  footer: {
    tagline:
      "Showcase terbuka sistem desain siap remix dan spesifikasi .md siap unduh untuk AI coding agent.",
    colLibrary: "Showcase",
    rights: "Tastefile. Sistem desain terbuka untuk coding agent.",
  },
};
