export const en = {
  meta: {
    siteName: "Tastefile",
    title: "Tastefile: Open Design System Showcase and DESIGN.md Hub for Coding Agents",
    description:
      "Inspect interactive templates, remix palette and typography live, and download DESIGN.md, CLAUDE.md, Cursor rules, AGENTS.md, GEMINI.md, or remixed HTML with no login.",
  },
  nav: {
    home: "Home",
    templates: "Templates",
    designMd: "DESIGN.md",
    license: "License",
    search: "Search",
    searchShortcut: "Ctrl K",
    openCatalog: "Browse Templates",
    switchTheme: "Switch color theme",
    lightMode: "Paper",
    darkMode: "Obsidian",
    menuLabel: "Menu",
    menuOpen: "Open navigation menu",
    menuClose: "Close navigation menu",
    popoverTitle: "Open Live Workbench",
    popoverSubtitle: "Remix tokens & export .md",
    savedLists: "Saved templates",
    themeRow: "Appearance",
    languageRow: "Language",
    switchLanguage: "Switch language",
    browseAllPill: "Browse all",
    mdPackPill: "DESIGN.md",
  },
  home: {
    heroTitleLead: "Design systems with",
    heroTitleAccent: "real taste, ready for your coding agent.",
    heroSubtitle:
      "An open showcase of interactive templates and structured .md design specs. Remix palette, typography, and stack live, then copy or download with zero login.",
    heroPrimaryCta: "Inspect & Remix",
    heroSecondaryCta: "Copy DESIGN.md",
    heroBrowseCta: "Browse All Templates",
    heroLibraryCta: "Open DESIGN.md Library",
    heroFeaturedLabel: "Featured Template",
    heroPlaygroundLabel: "Interactive Specimen",
    heroPlaygroundHint:
      "Switch featured templates below to inspect live UI geometry and contrast-checked DESIGN.md tokens.",
    heroInspectLink: "Open Workbench",
    compareHeading: "Why generic prompts produce generic UI",
    compareSubheading:
      "Drag the divider to compare default coding-agent output against a Tastefile DESIGN.md contract.",
    compareBeforeLabel: "Default Agent Prompt",
    compareAfterLabel: "With Tastefile DESIGN.md",
    compareBeforeDesc:
      "Purple gradients, identical cards, low contrast, and zero hierarchy.",
    compareAfterDesc:
      "Exact HEX/OKLCH tokens, intentional typography, contrast-checked ink, and clear focal point.",
    catalogHeading: "Open template showcase",
    catalogSubheading:
      "Every system is open to inspect, remix, and download as .md files or remixed HTML with zero login.",
    catalogViewAll: "Browse All Templates",
    workflowHeading: "Built for real coding-agent workflows",
    workflowSubheading:
      "Every template compiles into the exact .md and token formats your coding agent reads from your repository.",
    workflowStep1Title: "Inspect and remix live",
    workflowStep1Body:
      "Test Desktop, Tablet, and Mobile viewports inside an isolated sandbox. Swap accent colors, font pairings, corner radius, polarity, and brand name in real time.",
    workflowStep2Title: "Export 7 agent and token formats",
    workflowStep2Body:
      "Download DESIGN.md, Master Prompt, CLAUDE.md, .cursor/rules/*.mdc, AGENTS.md, GEMINI.md, or Tailwind v4 CSS tokens tuned for Next.js, Vite, Astro, or vanilla HTML.",
    workflowStep3Title: "Extract full pages or single sections",
    workflowStep3Body:
      "Need only a Hero or Navigation block for an existing codebase? Copy individual section prompts and keep your current layout intact.",
    workflowStep4Title: "Drop directly into your repo",
    workflowStep4Body:
      "Place the exported .md file at your project root so every new component your agent writes obeys the same palette, typography, and spacing rules.",
    categoriesHeading: "Built across real interface categories",
    categoriesSubheading:
      "Coverage focused on the layouts where coding agents drift without a concrete visual contract.",
    faqHeading: "Common questions",
    faq: [
      {
        q: "Are all templates and .md files open to use for commercial projects?",
        a: "Yes. Every template, DESIGN.md, CLAUDE.md, Cursor rule, AGENTS.md, GEMINI.md, and remixed HTML file is open for personal and commercial client projects with no login or attribution required.",
      },
      {
        q: "What makes Tastefile different from static prompt lists?",
        a: "Every design runs in a live interactive sandbox with responsive viewport toggles, real-time brand remixing (colors, fonts, radius, surface polarity, brand name), live WCAG contrast checks, section-level prompt extraction, and 7 export formats.",
      },
      {
        q: "Which coding agents read these exported files?",
        a: "Tastefile compiles dedicated formats for Claude Code (CLAUDE.md), Cursor (.cursor/rules/tastefile-design.mdc), Codex, OpenCode, and Antigravity (AGENTS.md), Gemini CLI (GEMINI.md), plus universal DESIGN.md and Tailwind v4 CSS tokens.",
      },
    ],
    closingHeading: "Pick a template and download its DESIGN.md.",
    closingBody:
      "Open any system in the live workbench, dial in your brand palette and typography, and drop the compiled .md file straight into your repository.",
    closingPrimaryCta: "Browse All Templates",
    closingSecondaryCta: "Open DESIGN.md Library",
    railFeaturedHeading: "Featured Design Systems",
    railAllHeading: "All Open Templates",
    railCategoriesHeading: "Explore by Category & Agent",
    scrollPrev: "Scroll left",
    scrollNext: "Scroll right",
  },
  catalog: {
    title: "Templates Gallery",
    subtitle:
      "Filter by category, theme polarity, aesthetic direction, or search tag. Every template is open to inspect, remix, copy, and download.",
    searchPlaceholder: "Filter by name, niche, or tag...",
    allModes: "All Modes",
    darkMode: "Dark",
    lightMode: "Light",
    allCategories: "All Categories",
    allVibes: "All Directions",
    sortNewest: "Newest",
    sortName: "A to Z",
    clearFilters: "Reset Filters",
    emptyTitle: "No templates match your active filters.",
    emptyBody:
      "Reset one or more filters to view every open design system in the gallery.",
    showingCount: "Showing",
    ofTotal: "of",
    designsUnit: "templates",
    openSandbox: "Open Workbench",
    copyDesignMd: "Copy DESIGN.md",
    downloadMd: "Download .md",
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
      "Structured design rules your coding agent reads directly from your repository root. Copy or download any DESIGN.md file immediately with no login.",
    anatomyHeading: "What goes inside every Tastefile DESIGN.md",
    anatomyItems: [
      {
        code: "01",
        title: "Visual Thesis and Anti-Patterns",
        body: "Explicit identity statement plus concrete prohibitions that stop your agent from drifting into purple gradients or generic card grids.",
      },
      {
        code: "02",
        title: "Measured HEX and OKLCH Tokens",
        body: "Background, surface, primary ink, muted ink, border, and accent values in HEX and OKLCH, verified for WCAG AA contrast.",
      },
      {
        code: "03",
        title: "Layout Geometry and Type Scale",
        body: "Container width, grid columns, asymmetric whitespace rhythm, fluid clamp sizes, weights, and tracking.",
      },
      {
        code: "04",
        title: "Component Contracts and Checklist",
        body: "Button, input, card, and focus-ring rules paired with a post-build checklist your agent checks before finishing.",
      },
    ],
    openFile: "Open Workbench",
    copyDesignMd: "Copy DESIGN.md",
    downloadMd: "Download .md",
    copied: "Copied",
    sectionsLabel: "sections",
    contrastLabel: "Contrast",
  },
  detail: {
    backToCatalog: "Back to Templates",
    openAccessNote:
      "Open showcase: copy or download all 7 agent .md formats, section prompts, and remixed HTML freely with no login.",
    loadingPreview: "Loading live sandbox...",
    viewportDesktop: "Desktop",
    viewportTablet: "Tablet",
    viewportMobile: "Mobile",
    replayMotion: "Replay",
    fullscreen: "Fullscreen",
    exitFullscreen: "Close Fullscreen",
    remixTitle: "Live Brand Remix",
    remixSubtitle:
      "Changes update both the live preview and your exported .md files immediately.",
    remixPresetLabel: "Accent Palette",
    remixCustomAccent: "Custom Accent HEX",
    remixHexInputLabel: "Custom accent HEX code",
    remixHexInvalid: "Enter a 3 or 6 digit HEX color",
    remixContrastBadgeLabel: "Accent contrast vs background",
    remixContrastLow: "LOW",
    remixAutoFixAa: "Auto-fix to AA",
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
    exportTitle: "Multi-Agent .md Export",
    exportAgentLabel: "Agent Format",
    exportStackLabel: "Target Stack",
    exportAdoptLabel: "Project Context",
    exportAdoptNew: "New Project",
    exportAdoptExisting: "Existing Repo",
    exportTokenLabel: "Token Output",
    exportTokenAuto: "Auto (per stack)",
    copyOutput: "Copy Compiled Output",
    downloadFile: "Download File",
    downloadSource: "Download Remixed HTML",
    cliLabel: "Short Installer",
    cliImpactPrefix: "Writes",
    cliNoDeps: "0 dependencies installed",
    cliPointerNote: "safe pointer in",
    tabs: {
      export: "Export & .md Files",
      dna: "Design DNA X-Ray",
      sections: "Section Prompts",
    },
    dnaPaletteTitle: "Color Palette and Live WCAG Contrast",
    dnaContrastAgainstBg: "Contrast vs Background",
    dnaTypeTitle: "Typography Specimen",
    dnaGeometryTitle: "Geometry and Motion Spec",
    dnaPassAAA: "AAA",
    dnaPassAA: "AA",
    dnaLowContrast: "Low Contrast",
    sectionsSubtitle:
      "Copy a single section prompt to drop into an existing page without rebuilding everything.",
    copySection: "Copy Section Prompt",
    relatedHeading: "More Templates in the Showcase",
    bookmarkSave: "Save",
    bookmarkSaved: "Saved",
    shareLink: "Copy URL",
    urlCopied: "Link Copied",
  },
  licensePage: {
    title: "Open Usage and License",
    subtitle:
      "Clear terms on how you can inspect, remix, and ship projects built with Tastefile templates and .md specifications.",
    allowedTitle: "What you can do",
    allowed: [
      "Use all templates, DESIGN.md files, agent rules, section prompts, and remixed HTML source for unlimited personal, open-source, and commercial client projects.",
      "Ship production websites and applications with zero attribution required and no account or paywall.",
      "Modify colors, typography, layout geometry, copy, and tokens freely in the Live Brand Remix workbench or directly in your codebase.",
      "Commit exported DESIGN.md, CLAUDE.md, Cursor .mdc, AGENTS.md, GEMINI.md, and CSS token files into public or private repositories.",
    ],
    restrictedTitle: "What is not permitted",
    restricted: [
      "Reselling, repackaging, or republishing raw Tastefile templates, prompts, or DESIGN.md collections as a competing template directory, marketplace, or prompt pack.",
      "Scraping the catalog programmatically for bulk redistribution under another brand.",
    ],
    privacyTitle: "Privacy Summary",
    privacyBody:
      "Tastefile stores only your theme preference and saved bookmarks locally in your browser (localStorage). No login cookies, third-party tracking scripts, or ad pixels are loaded.",
  },
  commandPalette: {
    placeholder: "Search templates, categories, or pages...",
    empty: "No matching templates or commands.",
    sectionDesigns: "Templates",
    sectionPages: "Navigation",
    closeHint: "Esc to close",
  },
  footer: {
    tagline:
      "Open showcase of live-remixable design systems and downloadable .md specs for AI coding agents.",
    colLibrary: "Showcase",
    colLegal: "Info",
    rights: "Tastefile. Open design systems for coding agents.",
  },
} as const;

export type Dictionary = {
  meta: {
    siteName: string;
    title: string;
    description: string;
  };
  nav: Record<keyof typeof en.nav, string>;
  home: {
    heroTitleLead: string;
    heroTitleAccent: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroBrowseCta: string;
    heroLibraryCta: string;
    heroFeaturedLabel: string;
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
    railFeaturedHeading: string;
    railAllHeading: string;
    railCategoriesHeading: string;
    scrollPrev: string;
    scrollNext: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allModes: string;
    darkMode: string;
    lightMode: string;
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
    copyDesignMd: string;
    downloadMd: string;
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
    downloadMd: string;
    copied: string;
    sectionsLabel: string;
    contrastLabel: string;
  };
  detail: {
    backToCatalog: string;
    openAccessNote: string;
    loadingPreview: string;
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
    remixHexInputLabel: string;
    remixHexInvalid: string;
    remixContrastBadgeLabel: string;
    remixContrastLow: string;
    remixAutoFixAa: string;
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
    exportAdoptLabel: string;
    exportAdoptNew: string;
    exportAdoptExisting: string;
    exportTokenLabel: string;
    exportTokenAuto: string;
    copyOutput: string;
    downloadFile: string;
    downloadSource: string;
    cliLabel: string;
    cliImpactPrefix: string;
    cliNoDeps: string;
    cliPointerNote: string;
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
