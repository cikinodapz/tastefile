export const en = {
  meta: {
    siteName: "Tastefile",
    title: "Tastefile: Live-Remixable Design Systems and DESIGN.md for Coding Agents",
    description:
      "Inspect interactive design systems, remix palette and typography live, and export DESIGN.md, CLAUDE.md, Cursor rules, or AGENTS.md for your coding agent.",
  },
  nav: {
    templates: "Templates",
    designMd: "DESIGN.md",
    pricing: "Pricing",
    license: "License",
    search: "Search",
    searchShortcut: "Ctrl K",
    openCatalog: "Browse Catalog",
    switchTheme: "Switch color theme",
    lightMode: "Paper",
    darkMode: "Obsidian",
    menuOpen: "Open menu",
    menuClose: "Close menu",
  },
  home: {
    heroTitleLead: "Give your coding agent",
    heroTitleAccent: "real taste.",
    heroSubtitle:
      "Handcrafted design systems with interactive previews, live brand remixing, and agent-ready DESIGN.md files. Customize colors, typography, and stack before you copy.",
    heroPrimaryCta: "Open Live Catalog",
    heroSecondaryCta: "Read DESIGN.md Library",
    heroPlaygroundLabel: "Interactive Specimen",
    heroPlaygroundHint: "Switch direction below to see live UI and DESIGN.md tokens update together.",
    heroInspectLink: "Open full sandbox",
    compareHeading: "Why generic prompts produce generic UI",
    compareSubheading:
      "Drag the divider to compare a default coding-agent prompt against a Tastefile DESIGN.md specification.",
    compareBeforeLabel: "Default Agent Prompt",
    compareAfterLabel: "With Tastefile DESIGN.md",
    compareBeforeDesc: "Purple gradients, identical cards, low contrast, and zero hierarchy.",
    compareAfterDesc: "Exact tokens, intentional typography, contrast-checked ink, and clear focal point.",
    catalogHeading: "Six flagship systems, ready to inspect",
    catalogSubheading:
      "Free designs open without a login wall. Pro designs include full live sandbox and live remix preview before you buy.",
    catalogViewAll: "View All Designs",
    workflowHeading: "Built for real coding-agent workflows",
    workflowSubheading:
      "Every design compiles into the exact configuration format your agent reads, without manual rewriting.",
    workflowStep1Title: "Inspect and remix live",
    workflowStep1Body:
      "Test Desktop, Tablet, and Mobile viewports inside an isolated sandbox. Swap accent colors, font pairings, radius, and brand name in real time.",
    workflowStep2Title: "Compile for your agent and stack",
    workflowStep2Body:
      "Export DESIGN.md, CLAUDE.md, .cursor/rules/*.mdc, AGENTS.md, GEMINI.md, or Tailwind v4 tokens tuned for Next.js, Vite, Astro, or vanilla HTML.",
    workflowStep3Title: "Copy full page or a single section",
    workflowStep3Body:
      "Need only a Hero or Pricing block for an existing codebase? Extract individual section prompts and keep your current layout intact.",
    workflowStep4Title: "Drop into repo or pull via CLI",
    workflowStep4Body:
      "Save the file at your project root so every new component your agent generates obeys the same color, type, and spacing rules.",
    categoriesHeading: "More than landing pages",
    categoriesSubheading:
      "Coverage built around the interfaces where coding agents usually struggle most.",
    faqHeading: "Questions before you copy or buy",
    faq: [
      {
        q: "Can I copy Free designs without creating an account?",
        a: "Yes. Every Free design lets you open the live sandbox, remix tokens, and copy the compiled prompt, DESIGN.md, or HTML source immediately with zero login wall.",
      },
      {
        q: "What makes Tastefile different from static prompt libraries?",
        a: "Every design runs in a live interactive sandbox with responsive viewport toggles, real-time brand remixing (colors, fonts, radius, brand name), live WCAG contrast checks, section-level prompt extraction, and multi-agent export formats.",
      },
      {
        q: "Which coding agents read these files?",
        a: "Tastefile compiles dedicated formats for Claude Code (CLAUDE.md), Cursor (.cursor/rules/tastefile-design.mdc), Codex / OpenCode / Antigravity (AGENTS.md), Gemini CLI (GEMINI.md), plus universal DESIGN.md and Tailwind v4 CSS tokens.",
      },
      {
        q: "Can I use Pro designs for client projects?",
        a: "Yes. Any Pro tier grants a commercial license for unlimited personal and client websites with no attribution required. Reselling or republishing the raw prompts, DESIGN.md files, or source templates is not allowed.",
      },
      {
        q: "Is pricing a recurring subscription?",
        a: "No. Every paid tier (3 Months, 1 Year, or Founder Lifetime) is a one-time payment with no automatic renewal.",
      },
    ],
    closingHeading: "Start with a free system right now.",
    closingBody:
      "Open Atelier Mono, Pulse Ops Dashboard, or Prism Drift in the live sandbox and paste the compiled DESIGN.md straight into your project.",
    closingPrimaryCta: "Inspect Free Systems",
    closingSecondaryCta: "View One-Time Pricing",
  },
  catalog: {
    title: "Design Catalog",
    subtitle:
      "Filter by category, aesthetic direction, theme mode, or tier. Every item includes a live interactive sandbox and DESIGN.md specification.",
    searchPlaceholder: "Filter by name, niche, or tag...",
    allTiers: "All Tiers",
    free: "Free",
    pro: "Pro",
    allCategories: "All Categories",
    allVibes: "All Directions",
    sortNewest: "Newest",
    sortName: "A to Z",
    clearFilters: "Reset Filters",
    emptyTitle: "No designs match your current filters.",
    emptyBody: "Clear one or more filters to view all available design systems.",
    showingCount: "Showing",
    ofTotal: "of",
    designsUnit: "designs",
    openSandbox: "Inspect & Remix",
    copyQuickPrompt: "Copy Prompt",
    copied: "Copied",
    categories: {
      "landing-page": "Landing Page",
      dashboard: "SaaS Dashboard",
      "hero-shader": "Hero & Shader",
      ecommerce: "Storefront",
      "design-system": "Design System",
    },
  },
  designMd: {
    title: "DESIGN.md Library",
    subtitle:
      "Structured design rules your coding agent can read directly from your repository root. Every file includes visual thesis, anti-patterns, exact HEX/OKLCH tokens, component contracts, and a verification checklist.",
    anatomyHeading: "What goes inside every Tastefile DESIGN.md",
    anatomyItems: [
      {
        code: "01",
        title: "Visual Thesis and Anti-Patterns",
        body: "Explicit identity statement plus concrete prohibitions that stop your agent from drifting into purple gradients or generic card grids.",
      },
      {
        code: "02",
        title: "Exact Measured Tokens",
        body: "Background, surface, ink, muted ink, border, and accent values in HEX and OKLCH, contrast-verified for WCAG AA.",
      },
      {
        code: "03",
        title: "Layout Geometry and Typography Scale",
        body: "Container width, grid columns, asymmetric whitespace rhythm, fluid clamp sizes, weights, and tracking.",
      },
      {
        code: "04",
        title: "Component Contracts and Checklist",
        body: "Button, input, card, and focus-ring rules paired with a post-build checklist your agent checks before finishing.",
      },
    ],
    openFile: "Inspect & Export",
    copyDesignMd: "Copy DESIGN.md",
    previewLockedNote: "Pro preview: inspect full sandbox & remix free, upgrade to export full file.",
  },
  detail: {
    backToCatalog: "Back to Catalog",
    tierFreeNote: "Free access: copy and download with no login required.",
    tierProNote: "Pro design: live sandbox and remix are open to preview. Upgrade to unlock full export.",
    viewportDesktop: "Desktop",
    viewportTablet: "Tablet",
    viewportMobile: "Mobile",
    replayMotion: "Replay",
    fullscreen: "Fullscreen",
    exitFullscreen: "Close Fullscreen",
    remixTitle: "Live Brand Remix",
    remixSubtitle: "Changes update both the live preview and your exported files immediately.",
    remixPresetLabel: "Accent Palette",
    remixCustomAccent: "Custom Accent HEX",
    remixFontLabel: "Typography Pairing",
    remixRadiusLabel: "Corner Geometry",
    remixRadiusSharp: "Sharp",
    remixRadiusBalanced: "Balanced",
    remixRadiusSoft: "Soft",
    remixModeLabel: "Surface Polarity",
    remixModeDefault: "Original",
    remixModeInvert: "Inverted",
    remixBrandLabel: "Brand Name Injection",
    remixBrandPlaceholder: "Your product name",
    remixReset: "Reset Remix",
    exportTitle: "Multi-Agent Export",
    exportAgentLabel: "Agent Format",
    exportStackLabel: "Target Stack",
    copyOutput: "Copy Compiled Output",
    downloadFile: "Download File",
    downloadSource: "Download HTML Source",
    cliLabel: "CLI Command (Roadmap V1.5)",
    proGateTitle: "Previewing 30% of compiled output",
    proGateBody:
      "Live preview and remixing are open so you can test the system first. Unlock the complete DESIGN.md, full prompt, section prompts, and single-file HTML source with any one-time Pro pass.",
    proGateCta: "Unlock with Pro",
    tabs: {
      export: "Export & Prompt",
      dna: "Design DNA X-Ray",
      sections: "Section Breakdown",
    },
    dnaPaletteTitle: "Color Palette and Live WCAG Contrast",
    dnaContrastAgainstBg: "Contrast vs Background",
    dnaTypeTitle: "Typography Specimen",
    dnaGeometryTitle: "Geometry and Motion Spec",
    dnaPassAAA: "AAA",
    dnaPassAA: "AA",
    dnaLowContrast: "Low Contrast",
    sectionsSubtitle: "Copy a single section prompt to drop into an existing page without rebuilding everything.",
    copySection: "Copy Section Prompt",
    relatedHeading: "More Systems in the Library",
    bookmarkSave: "Save",
    bookmarkSaved: "Saved",
    shareLink: "Copy URL",
    urlCopied: "Link Copied",
  },
  pricing: {
    title: "One-time pricing. No auto-renewal.",
    subtitle:
      "Pay once for 3 months, 1 year, or lifetime access. Every paid tier includes commercial client rights and live-remixed multi-agent exports.",
    currencyIdr: "IDR (QRIS / VA)",
    currencyUsd: "USD (Global Card)",
    checkoutNoticeTitle: "Milestone A Preview Mode",
    checkoutNoticeBody:
      "Payment gateway checkout (QRIS / Virtual Account and Global Cards) is scheduled in Milestone B. Meanwhile, all Free systems are 100% open to inspect, remix, and copy.",
    closeModal: "Close",
    tiers: [
      {
        id: "free",
        name: "Free",
        priceIdr: "Rp0",
        priceUsd: "$0",
        cadence: "Forever, personal projects",
        badge: "",
        cta: "Open Free Designs",
        features: [
          "All Free designs (Landing Page, Dashboard, Shader)",
          "Full live sandbox & live brand remixing",
          "Zero login wall for copying Free files",
          "Personal project usage",
        ],
      },
      {
        id: "pro_3m",
        name: "3 Months",
        priceIdr: "Rp69.000",
        priceUsd: "$9",
        cadence: "One-time payment, no renewal",
        badge: "",
        cta: "Choose 3 Months",
        features: [
          "All Pro prompts & weekly releases",
          "Multi-Agent exports (DESIGN.md, CLAUDE.md, Cursor, AGENTS.md, GEMINI.md)",
          "Live Remix baked into exported files",
          "Commercial & client project license",
        ],
      },
      {
        id: "pro_1y",
        name: "1 Year",
        priceIdr: "Rp169.000",
        priceUsd: "$24",
        cadence: "One-time payment, includes source HTML",
        badge: "",
        cta: "Choose 1 Year",
        features: [
          "Everything in 3 Months",
          "Single-file HTML Source Code (remixed)",
          "Section-level prompt extraction",
          "Priority email support & design requests",
        ],
      },
      {
        id: "pro_life",
        name: "Founder Lifetime",
        priceIdr: "Rp299.000",
        priceUsd: "$49",
        cadence: "Pay once, keep forever",
        badge: "Founder Pass",
        cta: "Get Founder Lifetime",
        features: [
          "Everything in 1 Year, no expiration",
          "All future categories (Dashboards, Shaders, Packs)",
          "Upcoming CLI & MCP server access",
          "Unlimited commercial & client projects",
        ],
      },
    ],
    faqHeading: "Pricing and License Details",
    faq: [
      {
        q: "How do local Indonesian payments work?",
        a: "At launch (Milestone B), IDR checkout supports instant QRIS (GoPay, OVO, DANA, ShopeePay, mobile banking) and Virtual Account transfers.",
      },
      {
        q: "Do websites I build stay licensed after 3 Months or 1 Year ends?",
        a: "Yes. Every personal or client website published while your pass is active remains licensed forever. You only need an active pass to copy newly released Pro systems.",
      },
      {
        q: "What is included in HTML Source Code?",
        a: "A clean, standalone single-file HTML implementation of the design with your remixed CSS custom properties baked in, ready to open in a browser or feed directly to your coding agent.",
      },
    ],
  },
  licensePage: {
    title: "License and Usage Terms",
    subtitle: "Clear rules on what you can build and ship with Tastefile design systems.",
    allowedTitle: "What you can do",
    allowed: [
      "Use Free designs for unlimited personal, open-source, or learning projects.",
      "With any Pro pass, use all prompts, DESIGN.md files, and HTML source code for unlimited personal and commercial client projects with zero attribution required.",
      "Modify colors, fonts, copy, and layouts freely using the Live Remix Engine or directly in code.",
      "Keep all websites built during an active pass online permanently, even after a 3-Month or 1-Year pass expires.",
    ],
    restrictedTitle: "What is not permitted",
    restricted: [
      "Reselling, redistributing, or republishing raw Tastefile prompts, DESIGN.md files, or source templates as a competing template marketplace or prompt pack.",
      "Sharing a single Pro account or scraping the library programmatically for redistribution.",
      "Using Free designs for paid commercial client deliverables without a Pro license.",
    ],
    privacyTitle: "Privacy Summary",
    privacyBody:
      "In Milestone A, Tastefile stores only your theme preference and saved bookmarks locally in your browser (localStorage). No third-party tracking scripts or ad pixels are loaded.",
  },
  commandPalette: {
    placeholder: "Search designs, categories, or actions...",
    empty: "No matching designs or commands.",
    sectionDesigns: "Design Systems",
    sectionPages: "Navigation",
    closeHint: "Esc to close",
  },
  footer: {
    tagline: "Live-remixable design systems and DESIGN.md files for AI coding agents.",
    colLibrary: "Library",
    colLegal: "Info",
    rights: "Tastefile. Crafted for coding agents with standards.",
  },
} as const;

export type Dictionary = {
  meta: { siteName: string; title: string; description: string };
  nav: Record<keyof typeof en.nav, string>;
  home: {
    heroTitleLead: string;
    heroTitleAccent: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroPlaygroundLabel: string;
    heroPlaygroundHint: string;
    heroInspectLink: string;
    compareHeading: string;
    compareSubheading: string;
    compareBeforeLabel: string;
    compareAfterLabel: string;
    compareBeforeDesc: string;
    compareAfterDesc: string;
    catalogHeading: string;
    catalogSubheading: string;
    catalogViewAll: string;
    workflowHeading: string;
    workflowSubheading: string;
    workflowStep1Title: string;
    workflowStep1Body: string;
    workflowStep2Title: string;
    workflowStep2Body: string;
    workflowStep3Title: string;
    workflowStep3Body: string;
    workflowStep4Title: string;
    workflowStep4Body: string;
    categoriesHeading: string;
    categoriesSubheading: string;
    faqHeading: string;
    faq: readonly { q: string; a: string }[];
    closingHeading: string;
    closingBody: string;
    closingPrimaryCta: string;
    closingSecondaryCta: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allTiers: string;
    free: string;
    pro: string;
    allCategories: string;
    allVibes: string;
    sortNewest: string;
    sortName: string;
    clearFilters: string;
    emptyTitle: string;
    emptyBody: string;
    showingCount: string;
    ofTotal: string;
    designsUnit: string;
    openSandbox: string;
    copyQuickPrompt: string;
    copied: string;
    categories: Record<string, string>;
  };
  designMd: {
    title: string;
    subtitle: string;
    anatomyHeading: string;
    anatomyItems: readonly { code: string; title: string; body: string }[];
    openFile: string;
    copyDesignMd: string;
    previewLockedNote: string;
  };
  detail: {
    backToCatalog: string;
    tierFreeNote: string;
    tierProNote: string;
    viewportDesktop: string;
    viewportTablet: string;
    viewportMobile: string;
    replayMotion: string;
    fullscreen: string;
    exitFullscreen: string;
    remixTitle: string;
    remixSubtitle: string;
    remixPresetLabel: string;
    remixCustomAccent: string;
    remixFontLabel: string;
    remixRadiusLabel: string;
    remixRadiusSharp: string;
    remixRadiusBalanced: string;
    remixRadiusSoft: string;
    remixModeLabel: string;
    remixModeDefault: string;
    remixModeInvert: string;
    remixBrandLabel: string;
    remixBrandPlaceholder: string;
    remixReset: string;
    exportTitle: string;
    exportAgentLabel: string;
    exportStackLabel: string;
    copyOutput: string;
    downloadFile: string;
    downloadSource: string;
    cliLabel: string;
    proGateTitle: string;
    proGateBody: string;
    proGateCta: string;
    tabs: { export: string; dna: string; sections: string };
    dnaPaletteTitle: string;
    dnaContrastAgainstBg: string;
    dnaTypeTitle: string;
    dnaGeometryTitle: string;
    dnaPassAAA: string;
    dnaPassAA: string;
    dnaLowContrast: string;
    sectionsSubtitle: string;
    copySection: string;
    relatedHeading: string;
    bookmarkSave: string;
    bookmarkSaved: string;
    shareLink: string;
    urlCopied: string;
  };
  pricing: {
    title: string;
    subtitle: string;
    currencyIdr: string;
    currencyUsd: string;
    checkoutNoticeTitle: string;
    checkoutNoticeBody: string;
    closeModal: string;
    tiers: readonly {
      id: string;
      name: string;
      priceIdr: string;
      priceUsd: string;
      cadence: string;
      badge: string;
      cta: string;
      features: readonly string[];
    }[];
    faqHeading: string;
    faq: readonly { q: string; a: string }[];
  };
  licensePage: {
    title: string;
    subtitle: string;
    allowedTitle: string;
    allowed: readonly string[];
    restrictedTitle: string;
    restricted: readonly string[];
    privacyTitle: string;
    privacyBody: string;
  };
  commandPalette: {
    placeholder: string;
    empty: string;
    sectionDesigns: string;
    sectionPages: string;
    closeHint: string;
  };
  footer: {
    tagline: string;
    colLibrary: string;
    colLegal: string;
    rights: string;
  };
};
