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
    designMd: "DESIGN.md",
    license: "Lisensi",
    search: "Cari",
    searchShortcut: "Ctrl K",
    openCatalog: "Lihat Template",
    switchTheme: "Ganti tema warna",
    lightMode: "Kertas",
    darkMode: "Obsidian",
    menuLabel: "Menu",
    menuOpen: "Buka menu navigasi",
    menuClose: "Tutup menu navigasi",
  },
  home: {
    heroTitleLead: "Sistem desain dengan",
    heroTitleAccent: "selera nyata, siap pakai untuk coding agent kamu.",
    heroSubtitle:
      "Showcase terbuka berisi template interaktif dan spesifikasi desain .md terstruktur. Remix palet warna, tipografi, dan stack secara langsung, lalu salin atau unduh tanpa login.",
    heroPrimaryCta: "Inspeksi & Remix",
    heroSecondaryCta: "Salin DESIGN.md",
    heroBrowseCta: "Lihat Semua Template",
    heroLibraryCta: "Buka Koleksi DESIGN.md",
    heroFeaturedLabel: "Template Pilihan",
    heroPlaygroundLabel: "Spesimen Interaktif",
    heroPlaygroundHint:
      "Ganti template pilihan di bawah untuk melihat geometri UI langsung dan token DESIGN.md yang teruji kontrasnya.",
    heroInspectLink: "Buka Workbench",
    compareHeading: "Kenapa prompt biasa menghasilkan UI generik",
    compareSubheading:
      "Geser pembatas untuk membandingkan hasil prompt coding agent standar melawan kontrak DESIGN.md dari Tastefile.",
    compareBeforeLabel: "Prompt Agent Standar",
    compareAfterLabel: "Dengan Tastefile DESIGN.md",
    compareBeforeDesc:
      "Gradien ungu klise, kartu seragam, kontras rendah, dan tanpa hierarki.",
    compareAfterDesc:
      "Token HEX/OKLCH terukur, tipografi berkarakter, kontras terverifikasi, dan fokus visual jelas.",
    catalogHeading: "Showcase template terbuka",
    catalogSubheading:
      "Setiap sistem terbuka untuk diinspeksi, di-remix, dan diunduh sebagai file .md maupun HTML hasil remix tanpa login.",
    catalogViewAll: "Lihat Semua Template",
    workflowHeading: "Dirancang untuk alur kerja coding agent nyata",
    workflowSubheading:
      "Setiap template langsung dikompilasi ke format .md dan token yang dibaca coding agent dari repositori proyek kamu.",
    workflowStep1Title: "Inspeksi dan remix langsung",
    workflowStep1Body:
      "Uji tampilan Desktop, Tablet, dan Mobile di dalam sandbox terisolasi. Ubah warna aksen, pasangan font, radius sudut, polaritas, dan nama brand secara real-time.",
    workflowStep2Title: "Ekspor 7 format agent dan token",
    workflowStep2Body:
      "Unduh DESIGN.md, Master Prompt, CLAUDE.md, .cursor/rules/*.mdc, AGENTS.md, GEMINI.md, atau token CSS Tailwind v4 khusus Next.js, Vite, Astro, atau HTML murni.",
    workflowStep3Title: "Ambil satu halaman penuh atau per bagian",
    workflowStep3Body:
      "Hanya butuh Hero atau blok Navigasi untuk kode yang sudah ada? Salin prompt khusus satu bagian tanpa merombak layout kamu.",
    workflowStep4Title: "Simpan langsung di root repositori",
    workflowStep4Body:
      "Taruh file .md hasil ekspor di folder utama proyek agar setiap komponen baru yang ditulis agent mengikuti aturan warna, tipografi, dan spasi yang sama.",
    categoriesHeading: "Dibangun untuk kategori antarmuka nyata",
    categoriesSubheading:
      "Fokus pada jenis layout tempat coding agent paling sering melenceng tanpa kontrak visual yang jelas.",
    faqHeading: "Pertanyaan umum",
    faq: [
      {
        q: "Apakah semua template dan file .md bebas dipakai untuk proyek komersial?",
        a: "Ya. Semua template, DESIGN.md, CLAUDE.md, Cursor rule, AGENTS.md, GEMINI.md, dan file HTML hasil remix terbuka untuk proyek pribadi maupun klien komersial tanpa login dan tanpa wajib atribusi.",
      },
      {
        q: "Apa bedanya Tastefile dengan daftar prompt statis lainnya?",
        a: "Setiap desain berjalan di sandbox interaktif dengan switcher ukuran layar, live brand remix (warna, font, radius, polaritas permukaan, nama brand), audit kontras WCAG langsung, ekstraksi prompt per bagian, dan 7 format ekspor.",
      },
      {
        q: "AI coding agent apa saja yang membaca file hasil ekspor ini?",
        a: "Tastefile mengompilasi format khusus untuk Claude Code (CLAUDE.md), Cursor (.cursor/rules/tastefile-design.mdc), Codex, OpenCode, dan Antigravity (AGENTS.md), Gemini CLI (GEMINI.md), serta DESIGN.md universal dan token CSS Tailwind v4.",
      },
    ],
    closingHeading: "Pilih satu template dan unduh DESIGN.md-nya.",
    closingBody:
      "Buka sistem mana saja di workbench interaktif, sesuaikan palet warna dan tipografi brand kamu, lalu masukkan file .md hasil kompilasi langsung ke repositori.",
    closingPrimaryCta: "Lihat Semua Template",
    closingSecondaryCta: "Buka Koleksi DESIGN.md",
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
    allVibes: "Semua Arah Visual",
    sortNewest: "Terbaru",
    sortName: "A sampai Z",
    clearFilters: "Reset Filter",
    emptyTitle: "Tidak ada template yang cocok dengan filter aktif.",
    emptyBody:
      "Reset sebagian filter untuk menampilkan kembali seluruh sistem desain terbuka di galeri.",
    showingCount: "Menampilkan",
    ofTotal: "dari",
    designsUnit: "template",
    openSandbox: "Buka Workbench",
    copyDesignMd: "Salin DESIGN.md",
    downloadMd: "Unduh .md",
    copyQuickPrompt: "Salin Prompt",
    copied: "Tersalin",
    categories: {
      "landing-page": "Landing Page",
      dashboard: "SaaS Dashboard",
      "hero-shader": "Hero & Shader",
      ecommerce: "Storefront",
      "design-system": "Design System",
    },
  },
  designMd: {
    title: "Koleksi DESIGN.md",
    subtitle:
      "Aturan desain terstruktur yang langsung dibaca coding agent dari folder utama repositori kamu. Salin atau unduh file DESIGN.md mana saja secara langsung tanpa login.",
    anatomyHeading: "Isi standar di dalam setiap DESIGN.md Tastefile",
    anatomyItems: [
      {
        code: "01",
        title: "Tesis Visual dan Anti-Pattern",
        body: "Arahan identitas yang tegas beserta larangan konkret agar agent tidak melenceng ke gradien ungu atau grid kartu generik.",
      },
      {
        code: "02",
        title: "Token HEX dan OKLCH Terukur",
        body: "Nilai background, surface, tinta utama, tinta sekunder, border, dan aksen dalam HEX serta OKLCH yang terverifikasi WCAG AA.",
      },
      {
        code: "03",
        title: "Geometri Layout dan Skala Tipografi",
        body: "Lebar container, struktur kolom, ritme whitespace asimetris, ukuran clamp fluid, bobot font, dan tracking.",
      },
      {
        code: "04",
        title: "Kontrak Komponen dan Checklist",
        body: "Spesifikasi tombol, input, kartu, dan focus-ring lengkap dengan daftar periksa mandiri sebelum agent menyelesaikan tugas.",
      },
    ],
    openFile: "Buka Workbench",
    copyDesignMd: "Salin DESIGN.md",
    downloadMd: "Unduh .md",
    copied: "Tersalin",
    sectionsLabel: "bagian",
    contrastLabel: "Kontras",
  },
  detail: {
    backToCatalog: "Kembali ke Template",
    openAccessNote:
      "Showcase terbuka: salin atau unduh semua 7 format .md agent, prompt per bagian, dan source HTML hasil remix secara bebas tanpa login.",
    loadingPreview: "Memuat sandbox interaktif...",
    viewportDesktop: "Desktop",
    viewportTablet: "Tablet",
    viewportMobile: "Mobile",
    replayMotion: "Ulangi",
    fullscreen: "Layar Penuh",
    exitFullscreen: "Tutup Layar Penuh",
    remixTitle: "Live Brand Remix",
    remixSubtitle:
      "Setiap perubahan langsung memperbarui pratinjau sekaligus file .md hasil ekspor.",
    remixPresetLabel: "Palet Aksen",
    remixCustomAccent: "HEX Aksen Kustom",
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
    copyOutput: "Salin Hasil Kompilasi",
    downloadFile: "Unduh File",
    downloadSource: "Unduh HTML Hasil Remix",
    cliLabel: "Endpoint Registry",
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
    sectionsSubtitle:
      "Salin prompt khusus satu bagian untuk disisipkan ke halaman proyek kamu tanpa merombak semuanya.",
    copySection: "Salin Prompt Section",
    relatedHeading: "Template Lain di Showcase",
    bookmarkSave: "Simpan",
    bookmarkSaved: "Tersimpan",
    shareLink: "Salin URL",
    urlCopied: "Tautan Tersalin",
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
    colLegal: "Informasi",
    rights: "Tastefile. Sistem desain terbuka untuk coding agent.",
  },
};
