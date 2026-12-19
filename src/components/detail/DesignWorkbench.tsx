"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { DesignRecord } from "@/lib/registry/schema";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { localeHref, type Locale } from "@/i18n/config";
import {
  ACCENT_PRESETS,
  DEFAULT_REMIX_STATE,
  FONT_PAIRINGS,
  getEffectiveThemeMode,
  getPresetAccentHex,
  resolveRemixTokens,
  type RadiusPreset,
  type RemixState,
  type SurfacePolarity,
} from "@/lib/remix";
import {
  contrastRatio,
  isValidHex,
  normalizeHex,
  suggestAccessibleAccent,
  wcagGrade,
} from "@/lib/contrast";
import {
  AGENT_FORMATS,
  TARGET_STACKS,
  TOKEN_FORMATS,
  buildStarterPackManifest,
  compileDesignExport,
  compileScreenPrompt,
  compileSectionPrompt,
  compileTokenFile,
  getTokenFilename,
  resolveTokenFormatForStack,
  type AdoptionMode,
  type AgentFormat,
  type StarterPackFile,
  type TargetStack,
  type TokenFormat,
} from "@/lib/compiler";
import { buildUiKitPreviewHtml } from "@/lib/uikit-preview";
import { useTastefileUi } from "@/components/layout/ThemeProvider";
import { DesignDnaXray } from "./DesignDnaXray";
import {
  BookmarkIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  DesktopIcon,
  DownloadIcon,
  ExpandIcon,
  MobileIcon,
  ReplayIcon,
  TabletIcon,
} from "@/components/ui/Icons";

interface DesignWorkbenchProps {
  design: DesignRecord;
  locale: Locale;
  dict: Dictionary;
}

type ViewportMode = "desktop" | "tablet" | "mobile";
type PreviewMode = "page" | "uikit";
type LowerTab = "export" | "dna" | "sections";
type OutputPreviewTab = "rule" | "tokens";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function WorkbenchUrlSync({
  onInitialParams,
}: {
  onInitialParams: (params: URLSearchParams) => void;
}) {
  const searchParams = useSearchParams();
  const didInitRef = useRef(false);

  useEffect(() => {
    if (didInitRef.current) return;
    didInitRef.current = true;
    onInitialParams(new URLSearchParams(searchParams.toString()));
  }, [onInitialParams, searchParams]);

  return null;
}

function buildWorkbenchParams({
  remix,
  adoptionMode,
  format,
  stack,
  tokenFormat,
  previewMode,
}: {
  remix: RemixState;
  adoptionMode: AdoptionMode;
  format: AgentFormat;
  stack: TargetStack;
  tokenFormat: TokenFormat | "auto";
  previewMode: PreviewMode;
}): URLSearchParams {
  const params = new URLSearchParams();
  if (remix.accentHex) {
    params.set("accent", remix.accentHex);
  }
  if (remix.fontPairingId !== "original") {
    params.set("font", remix.fontPairingId);
  }
  if (remix.radiusPreset !== "original") {
    params.set("radius", remix.radiusPreset);
  }
  if (remix.polarity !== "default") {
    params.set("mode", remix.polarity);
  }
  if (remix.brandName.trim()) {
    params.set("brand", remix.brandName.trim());
  }
  if (adoptionMode !== "greenfield") {
    params.set("adopt", adoptionMode);
  }
  if (format !== "design-md" && format !== "css-tokens") {
    params.set("format", format);
  }
  const defaultStackForMode: TargetStack =
    adoptionMode === "existing" ? "agnostic" : "nextjs-tailwind";
  if (stack !== defaultStackForMode) {
    params.set("stack", stack);
  }
  if (tokenFormat !== "auto") {
    params.set("token", tokenFormat);
  }
  if (previewMode === "uikit") {
    params.set("view", "uikit");
  }
  return params;
}

export function DesignWorkbench({ design, locale, dict }: DesignWorkbenchProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const viewportWrapRef = useRef<HTMLDivElement>(null);
  const exportSectionRef = useRef<HTMLElement>(null);
  const fullscreenModalRef = useRef<HTMLDivElement>(null);
  const fullscreenIframeRef = useRef<HTMLIFrameElement>(null);
  const fullscreenTriggerRef = useRef<HTMLButtonElement>(null);
  const fullscreenCloseRef = useRef<HTMLButtonElement>(null);

  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("page");
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [fullscreenLoaded, setFullscreenLoaded] = useState(false);
  const [remixOpen, setRemixOpen] = useState(true);
  const [remix, setRemix] = useState<RemixState>(DEFAULT_REMIX_STATE);
  const [format, setFormat] = useState<AgentFormat>("design-md");
  const [hasPickedFormat, setHasPickedFormat] = useState(false);
  const [stack, setStack] = useState<TargetStack>("nextjs-tailwind");
  const [adoptionMode, setAdoptionMode] = useState<AdoptionMode>("greenfield");
  const [tokenFormat, setTokenFormat] = useState<TokenFormat | "auto">("auto");
  const [cliRunner, setCliRunner] = useState<"curl" | "ps" | "node">("curl");
  const [activeTab, setActiveTab] = useState<LowerTab>("export");
  const [outputPreviewTab, setOutputPreviewTab] =
    useState<OutputPreviewTab>("rule");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadingHtml, setDownloadingHtml] = useState(false);
  const [downloadingBundle, setDownloadingBundle] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [screenGoal, setScreenGoal] = useState("");
  const [screenPreviewOpen, setScreenPreviewOpen] = useState(true);
  const [cliOrigin, setCliOrigin] = useState("http://localhost:3000");
  const [urlHydrated, setUrlHydrated] = useState(false);

  useEffect(() => {
    setCliOrigin(window.location.origin);
  }, []);

  const handleInitialUrlParams = useCallback((params: URLSearchParams) => {
    const rawAccent = params.get("accent");
    const rawFont = params.get("font");
    const rawRadius = params.get("radius");
    const rawMode = params.get("mode");
    const rawBrand = params.get("brand");
    const rawAdopt = params.get("adopt");
    const rawFormat = params.get("format");
    const rawStack = params.get("stack");
    const rawToken = params.get("token");
    const rawView = params.get("view");

    setRemix((prev) => ({
      accentHex:
        rawAccent && isValidHex(rawAccent)
          ? normalizeHex(rawAccent)
          : prev.accentHex,
      fontPairingId:
        rawFont && FONT_PAIRINGS.some((f) => f.id === rawFont)
          ? rawFont
          : prev.fontPairingId,
      radiusPreset:
        rawRadius === "sharp" ||
        rawRadius === "balanced" ||
        rawRadius === "soft"
          ? rawRadius
          : prev.radiusPreset,
      polarity: rawMode === "inverted" ? "inverted" : prev.polarity,
      brandName: rawBrand ? rawBrand.slice(0, 64) : prev.brandName,
    }));

    const nextAdopt: AdoptionMode =
      rawAdopt === "existing" ? "existing" : "greenfield";
    if (rawAdopt === "existing" || rawAdopt === "greenfield") {
      setAdoptionMode(nextAdopt);
    }

    if (rawFormat && AGENT_FORMATS.some((f) => f.id === rawFormat)) {
      setFormat(rawFormat as AgentFormat);
      setHasPickedFormat(true);
    }

    if (rawStack && TARGET_STACKS.some((s) => s.id === rawStack)) {
      setStack(rawStack as TargetStack);
    } else if (nextAdopt === "existing") {
      setStack("agnostic");
    }

    if (rawToken && TOKEN_FORMATS.some((t) => t.id === rawToken)) {
      setTokenFormat(rawToken as TokenFormat);
    }

    if (rawView === "uikit" || rawView === "page") {
      setPreviewMode(rawView);
    } else if (nextAdopt === "existing") {
      setPreviewMode("uikit");
    }

    setUrlHydrated(true);
  }, []);

  useEffect(() => {
    if (!urlHydrated || typeof window === "undefined") return;
    const params = buildWorkbenchParams({
      remix,
      adoptionMode,
      format,
      stack,
      tokenFormat,
      previewMode,
    });
    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [adoptionMode, format, previewMode, remix, stack, tokenFormat, urlHydrated]);

  const { bookmarks, toggleBookmark } = useTastefileUi();
  const isSaved = bookmarks.includes(design.meta.slug);

  const resolved = useMemo(
    () => resolveRemixTokens(design.tokens, remix, design.meta.title),
    [design.meta.title, design.tokens, remix]
  );

  const effectiveMode = useMemo(
    () => getEffectiveThemeMode(design.meta.themeMode, remix.polarity),
    [design.meta.themeMode, remix.polarity]
  );

  const accentContrast = useMemo(
    () => contrastRatio(resolved.colors.accent, resolved.colors.bg),
    [resolved.colors.accent, resolved.colors.bg]
  );
  const accentGrade = wcagGrade(accentContrast);
  const isLowAccentContrast = accentContrast < 4.5;

  const [hexInput, setHexInput] = useState<string>(resolved.colors.accent);
  const [hexInvalid, setHexInvalid] = useState<boolean>(false);

  useEffect(() => {
    setHexInput((current) => {
      if (
        isValidHex(current) &&
        normalizeHex(current) === resolved.colors.accent
      ) {
        return current;
      }
      return resolved.colors.accent;
    });
    setHexInvalid(false);
  }, [resolved.colors.accent]);

  const handleHexInputChange = (raw: string) => {
    setHexInput(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      setHexInvalid(true);
      return;
    }
    if (isValidHex(trimmed)) {
      setHexInvalid(false);
      setRemix((prev) => ({ ...prev, accentHex: normalizeHex(trimmed) }));
    } else {
      setHexInvalid(true);
    }
  };

  const handleHexInputBlur = () => {
    const trimmed = hexInput.trim();
    if (isValidHex(trimmed)) {
      const normalized = normalizeHex(trimmed);
      setHexInput(normalized);
      setHexInvalid(false);
      setRemix((prev) => ({ ...prev, accentHex: normalized }));
    } else {
      setHexInput(resolved.colors.accent);
      setHexInvalid(false);
    }
  };

  const handlePolarityChange = (pol: SurfacePolarity) => {
    setRemix((prev) => {
      if (prev.polarity === pol) return prev;
      const prevMode = getEffectiveThemeMode(design.meta.themeMode, prev.polarity);
      const nextMode = getEffectiveThemeMode(design.meta.themeMode, pol);
      let nextAccentHex = prev.accentHex;
      if (prev.accentHex) {
        const matchedPreset = ACCENT_PRESETS.find(
          (p) =>
            p.id !== "original" &&
            getPresetAccentHex(p, prevMode).toLowerCase() ===
              prev.accentHex.toLowerCase()
        );
        if (matchedPreset) {
          nextAccentHex = getPresetAccentHex(matchedPreset, nextMode);
        }
      }
      return { ...prev, polarity: pol, accentHex: nextAccentHex };
    });
  };

  const resolvedTokenFormat = useMemo(
    () =>
      resolveTokenFormatForStack(
        stack,
        tokenFormat === "auto" ? undefined : tokenFormat
      ),
    [stack, tokenFormat]
  );

  const compiled = useMemo(
    () =>
      compileDesignExport(design, format, stack, remix, {
        adoptionMode,
        tokenFormat: resolvedTokenFormat,
      }),
    [adoptionMode, design, format, remix, resolvedTokenFormat, stack]
  );

  const quickDesignMd = useMemo(
    () =>
      compileDesignExport(design, "design-md", stack, remix, {
        adoptionMode,
        tokenFormat: resolvedTokenFormat,
      }),
    [adoptionMode, design, remix, resolvedTokenFormat, stack]
  );

  const compiledTokens = useMemo(() => {
    if (resolvedTokenFormat === "none") return "";
    return compileTokenFile(design, remix, resolvedTokenFormat);
  }, [design, remix, resolvedTokenFormat]);

  const tokenFilename = useMemo(() => {
    if (resolvedTokenFormat === "none") return "";
    return getTokenFilename(design.meta.slug, resolvedTokenFormat);
  }, [design.meta.slug, resolvedTokenFormat]);

  const packManifest: StarterPackFile[] = useMemo(
    () =>
      buildStarterPackManifest(design, format, stack, remix, {
        adoptionMode,
        tokenFormat: resolvedTokenFormat,
      }),
    [adoptionMode, design, format, remix, resolvedTokenFormat, stack]
  );

  const packTotalBytes = useMemo(
    () => packManifest.reduce((sum, file) => sum + file.bytes, 0),
    [packManifest]
  );

  const getLocalizedPackFileDescription = useCallback(
    (file: StarterPackFile): string => {
      if (file.path === "TASTEFILE-INSTALL.md") {
        return dict.detail.packDescInstall;
      }
      if (
        file.path === "DESIGN.md" ||
        file.path === `.tastefile/${design.meta.slug}-DESIGN.md`
      ) {
        return adoptionMode === "existing"
          ? dict.detail.packDescSpecExisting
          : dict.detail.packDescSpecGreenfield;
      }
      if (file.path === "CLAUDE.md") return dict.detail.packDescClaude;
      if (file.path === ".cursor/rules/tastefile-design.mdc") {
        return dict.detail.packDescCursor;
      }
      if (file.path === "AGENTS.md") return dict.detail.packDescAgents;
      if (file.path === "GEMINI.md") return dict.detail.packDescGemini;
      if (file.path === `${design.meta.slug}-prompt.md`) {
        return dict.detail.packDescPrompt;
      }
      if (tokenFilename && file.path === tokenFilename) {
        switch (resolvedTokenFormat) {
          case "tailwind-v4":
            return dict.detail.packDescTokenTailwindV4;
          case "shadcn-css":
            return dict.detail.packDescTokenShadcn;
          case "css-vars":
            return dict.detail.packDescTokenCssVars;
          case "tailwind-v3":
            return dict.detail.packDescTokenTailwindV3;
          case "json":
            return dict.detail.packDescTokenJson;
        }
      }
      return file.description;
    },
    [
      adoptionMode,
      design.meta.slug,
      dict.detail.packDescAgents,
      dict.detail.packDescClaude,
      dict.detail.packDescCursor,
      dict.detail.packDescGemini,
      dict.detail.packDescInstall,
      dict.detail.packDescPrompt,
      dict.detail.packDescSpecExisting,
      dict.detail.packDescSpecGreenfield,
      dict.detail.packDescTokenCssVars,
      dict.detail.packDescTokenJson,
      dict.detail.packDescTokenShadcn,
      dict.detail.packDescTokenTailwindV3,
      dict.detail.packDescTokenTailwindV4,
      resolvedTokenFormat,
      tokenFilename,
    ]
  );

  const compiledScreenPrompt = useMemo(
    () => compileScreenPrompt(design, remix, screenGoal, stack, adoptionMode),
    [adoptionMode, design, remix, screenGoal, stack]
  );

  const quickTokenFormats = useMemo(
    () =>
      TOKEN_FORMATS.filter((tf) =>
        ["shadcn-css", "tailwind-v4", "css-vars"].includes(tf.id)
      ),
    []
  );

  const screenPresets = useMemo(
    () => [
      {
        id: "billing",
        label: dict.detail.screenPresetBilling,
        goal: dict.detail.screenPresetBillingGoal,
      },
      {
        id: "auth",
        label: dict.detail.screenPresetAuth,
        goal: dict.detail.screenPresetAuthGoal,
      },
      {
        id: "table",
        label: dict.detail.screenPresetTable,
        goal: dict.detail.screenPresetTableGoal,
      },
      {
        id: "profile",
        label: dict.detail.screenPresetProfile,
        goal: dict.detail.screenPresetProfileGoal,
      },
    ],
    [
      dict.detail.screenPresetAuth,
      dict.detail.screenPresetAuthGoal,
      dict.detail.screenPresetBilling,
      dict.detail.screenPresetBillingGoal,
      dict.detail.screenPresetProfile,
      dict.detail.screenPresetProfileGoal,
      dict.detail.screenPresetTable,
      dict.detail.screenPresetTableGoal,
    ]
  );

  useEffect(() => {
    if (resolvedTokenFormat === "none" && outputPreviewTab === "tokens") {
      setOutputPreviewTab("rule");
    }
  }, [outputPreviewTab, resolvedTokenFormat]);

  const handleAdoptionModeChange = (nextMode: AdoptionMode) => {
    setAdoptionMode(nextMode);
    setPreviewMode(nextMode === "existing" ? "uikit" : "page");
    if (nextMode === "existing" && stack === "nextjs-tailwind") {
      setStack("agnostic");
    } else if (nextMode === "greenfield" && stack === "agnostic") {
      setStack("nextjs-tailwind");
    }
    if (!hasPickedFormat) {
      setFormat("design-md");
    }
  };

  const handlePreviewModeChange = (nextView: PreviewMode) => {
    if (nextView === previewMode) return;
    setPreviewMode(nextView);
    setIframeLoaded(false);
    if (fullscreen) {
      setFullscreenLoaded(false);
    }
  };

  const cliCommand = useMemo(() => {
    const params = new URLSearchParams();
    if (cliRunner === "ps") params.set("runner", "ps");
    if (cliRunner === "node") params.set("runner", "node");

    if (format !== "design-md" && format !== "css-tokens") {
      params.set("a", format);
    }
    if (adoptionMode === "existing") {
      params.set("adopt", "existing");
    }
    const defaultStackForMode: TargetStack =
      adoptionMode === "existing" ? "agnostic" : "nextjs-tailwind";
    if (stack !== defaultStackForMode) {
      params.set("s", stack);
    }
    if (tokenFormat !== "auto") {
      params.set("t", tokenFormat);
    }
    if (remix.brandName.trim()) {
      params.set("b", remix.brandName.trim());
    }
    if (remix.accentHex) {
      params.set("c", remix.accentHex);
    }
    if (remix.fontPairingId !== "original") {
      params.set("f", remix.fontPairingId);
    }
    if (remix.radiusPreset !== "original") {
      params.set("r", remix.radiusPreset);
    }
    if (remix.polarity !== "default") {
      params.set("m", remix.polarity);
    }

    const qs = params.toString();
    const url = `${cliOrigin}/i/${design.meta.slug}${qs ? `?${qs}` : ""}`;
    const needsQuotes = url.includes("?") || url.includes("&");
    const quotedUrl = needsQuotes ? `"${url}"` : url;

    if (cliRunner === "ps") {
      return `irm ${quotedUrl} | iex`;
    }
    if (cliRunner === "node") {
      return `node -e "fetch('${url}').then(r=>r.text()).then(eval)"`;
    }
    return `curl -fsSL ${quotedUrl} | sh`;
  }, [
    adoptionMode,
    cliOrigin,
    cliRunner,
    design.meta.slug,
    format,
    remix,
    stack,
    tokenFormat,
  ]);

  const fileImpactLabel = useMemo(() => {
    const agentFileMap: Record<AgentFormat, string> = {
      "design-md": "DESIGN.md",
      "agents-md": "AGENTS.md",
      "claude-md": "CLAUDE.md",
      "gemini-md": "GEMINI.md",
      "cursor-mdc": ".cursor/rules/tastefile-design.mdc",
      prompt: `${design.meta.slug}-prompt.md`,
      "css-tokens": "DESIGN.md",
    };
    const rawAgentFile = agentFileMap[format];
    const pointerTargets = new Set(["AGENTS.md", "CLAUDE.md", "GEMINI.md"]);
    const isolatedSpecPath = `.tastefile/${design.meta.slug}-DESIGN.md`;

    const files: string[] = [];
    if (adoptionMode === "existing") {
      if (format === "design-md") {
        files.push(`${dict.detail.cliIsolatedNote} ${isolatedSpecPath}`);
      } else if (pointerTargets.has(rawAgentFile)) {
        files.push(`${dict.detail.cliIsolatedNote} ${isolatedSpecPath}`);
        files.push(`${dict.detail.cliPointerNote} ${rawAgentFile}`);
      } else if (format === "cursor-mdc") {
        files.push(`${dict.detail.cliIsolatedNote} ${isolatedSpecPath}`);
        files.push(rawAgentFile);
      } else {
        files.push(rawAgentFile);
      }
    } else if (pointerTargets.has(rawAgentFile) || format === "cursor-mdc") {
      files.push("DESIGN.md");
      files.push(rawAgentFile);
    } else {
      files.push(rawAgentFile);
    }

    if (tokenFilename) {
      files.push(tokenFilename);
    }

    return `${files.join(", ")} · ${dict.detail.cliNoDeps}`;
  }, [
    adoptionMode,
    design.meta.slug,
    dict.detail.cliIsolatedNote,
    dict.detail.cliNoDeps,
    dict.detail.cliPointerNote,
    format,
    tokenFilename,
  ]);

  const activeFormatMeta = useMemo(
    () => AGENT_FORMATS.find((f) => f.id === format) ?? AGENT_FORMATS[0],
    [format]
  );

  const previewSrc = `/api/designs/${design.meta.slug}/preview`;

  const uiKitHtml = useMemo(
    () =>
      buildUiKitPreviewHtml(
        design,
        resolveRemixTokens(design.tokens, DEFAULT_REMIX_STATE, design.meta.title)
      ),
    [design]
  );

  useEffect(() => {
    setIframeLoaded(false);
  }, [previewSrc, previewMode]);

  useEffect(() => {
    const el = viewportWrapRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.round(el.clientWidth);
      if (nextWidth > 0) {
        setContainerWidth(nextWidth);
      }
    };

    updateWidth();
    if (typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pushRemixToIframe = useCallback(
    (frame: HTMLIFrameElement | null) => {
      if (!frame?.contentWindow) return;
      frame.contentWindow.postMessage(
        {
          type: "TASTEFILE_REMIX",
          payload: resolved,
        },
        "*"
      );
    },
    [resolved]
  );

  useEffect(() => {
    pushRemixToIframe(iframeRef.current);
    if (fullscreen) {
      pushRemixToIframe(fullscreenIframeRef.current);
    }
  }, [pushRemixToIframe, fullscreen]);

  const closeFullscreen = useCallback(() => {
    setFullscreen(false);
    window.setTimeout(() => fullscreenTriggerRef.current?.focus(), 0);
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    setFullscreenLoaded(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    fullscreenCloseRef.current?.focus();

    const getFocusables = () => {
      const modal = fullscreenModalRef.current;
      if (!modal) return [];
      return Array.from(
        modal.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.getClientRects().length > 0);
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeFullscreen();
        return;
      }

      if (e.key === "Tab") {
        const focusables = getFocusables();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;
        const modal = fullscreenModalRef.current;

        if (e.shiftKey) {
          if (!active || active === first || !modal?.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !modal?.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [closeFullscreen, fullscreen]);

  const handleReplay = () => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: "TASTEFILE_REPLAY" },
      "*"
    );
    fullscreenIframeRef.current?.contentWindow?.postMessage(
      { type: "TASTEFILE_REPLAY" },
      "*"
    );
  };

  const copyText = async (id: string, text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === id ? null : current));
      }, 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const triggerDownload = (
    filename: string,
    content: string,
    mime = "text/plain;charset=utf-8"
  ) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadSourceHtml = async () => {
    setDownloadingHtml(true);
    setDownloadError(null);
    try {
      const res = await fetch(`/api/designs/${design.meta.slug}/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "source-html", remix }),
      });
      if (!res.ok) {
        throw new Error(`Export request returned status ${res.status}.`);
      }
      const data = await res.json();
      if (!data.content || !data.filename) {
        throw new Error("Export payload was incomplete.");
      }
      triggerDownload(data.filename, data.content, "text/html;charset=utf-8");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : dict.catalog.errorTitle;
      setDownloadError(message);
    } finally {
      setDownloadingHtml(false);
    }
  };

  const handleDownloadBundle = async () => {
    setDownloadingBundle(true);
    setDownloadError(null);
    try {
      const bundleParams = new URLSearchParams();
      bundleParams.set("format", format);
      bundleParams.set("stack", stack);
      bundleParams.set("adopt", adoptionMode);
      bundleParams.set("tokenFormat", resolvedTokenFormat);
      if (remix.accentHex) bundleParams.set("accent", remix.accentHex);
      if (remix.fontPairingId !== "original") {
        bundleParams.set("font", remix.fontPairingId);
      }
      if (remix.radiusPreset !== "original") {
        bundleParams.set("radius", remix.radiusPreset);
      }
      if (remix.polarity !== "default") bundleParams.set("mode", remix.polarity);
      if (remix.brandName.trim()) {
        bundleParams.set("brand", remix.brandName.trim());
      }
      const res = await fetch(
        `/api/designs/${design.meta.slug}/bundle?${bundleParams.toString()}`
      );
      if (!res.ok) {
        throw new Error(`Bundle download returned status ${res.status}.`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${design.meta.slug}-tastefile-pack.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : dict.catalog.errorTitle;
      setDownloadError(message);
    } finally {
      setDownloadingBundle(false);
    }
  };

  const handleShareUrl = () => {
    if (typeof window === "undefined") return;
    const params = buildWorkbenchParams({
      remix,
      adoptionMode,
      format,
      stack,
      tokenFormat,
      previewMode,
    });
    const qs = params.toString();
    const shareUrl = `${window.location.origin}${window.location.pathname}${qs ? `?${qs}` : ""}`;
    void copyText("share-url", shareUrl);
  };

  const handleJumpToExport = () => {
    setActiveTab("export");
    window.requestAnimationFrame(() => {
      exportSectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const targetWidth =
    viewport === "mobile" ? 390 : viewport === "tablet" ? 768 : 1280;
  const targetHeight =
    viewport === "mobile" ? 844 : viewport === "tablet" ? 1024 : 820;
  const maxStageHeight =
    containerWidth && containerWidth < 640
      ? viewport === "desktop"
        ? Math.max(300, Math.round(containerWidth * 0.72))
        : viewport === "tablet"
          ? Math.max(420, Math.round(containerWidth * 1.15))
          : 560
      : 620;
  const scale =
    containerWidth && containerWidth > 0
      ? Math.min(1, containerWidth / targetWidth, maxStageHeight / targetHeight)
      : 1;
  const iframeVirtualHeight =
    viewport === "desktop"
      ? Math.max(targetHeight, Math.round(maxStageHeight / scale))
      : targetHeight;
  const frameBoxWidth = containerWidth ? targetWidth * scale : undefined;
  const frameBoxHeight = containerWidth
    ? iframeVirtualHeight * scale
    : maxStageHeight;

  const categoryLabel =
    dict.catalog.categories[design.meta.category] ?? design.meta.category;
  const modeLabel =
    design.meta.themeMode === "dark"
      ? dict.catalog.darkMode
      : dict.catalog.lightMode;

  const viewportOptions = [
    { id: "desktop", label: dict.detail.viewportDesktop, Icon: DesktopIcon },
    { id: "tablet", label: dict.detail.viewportTablet, Icon: TabletIcon },
    { id: "mobile", label: dict.detail.viewportMobile, Icon: MobileIcon },
  ] as const;

  const viewportGroupLabel = `${dict.detail.viewportDesktop} / ${dict.detail.viewportTablet} / ${dict.detail.viewportMobile}`;

  const previewModeToggle = (
    <div
      className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] p-1"
      role="group"
      aria-label={dict.detail.previewModeLabel}
    >
      {(
        [
          { id: "page", label: dict.detail.previewModePage },
          { id: "uikit", label: dict.detail.previewModeUiKit },
        ] as const
      ).map((modeOption) => (
        <button
          key={modeOption.id}
          type="button"
          aria-pressed={previewMode === modeOption.id}
          onClick={() => handlePreviewModeChange(modeOption.id)}
          className={`font-spec min-h-[44px] rounded-[7px] px-3 text-xs font-medium transition-colors md:min-h-[32px] ${
            previewMode === modeOption.id
              ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
              : "text-[var(--ink-muted)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
          }`}
        >
          {modeOption.label}
        </button>
      ))}
    </div>
  );

  const screenComposerCard = (
    <div className="space-y-3 rounded-[14px] border border-[var(--hairline-strong)] bg-[var(--bg)]/55 p-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-[var(--ink)]">
            {dict.detail.screenComposerTitle}
          </h3>
          <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
            {dict.detail.screenComposerHint}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-expanded={screenPreviewOpen}
            onClick={() => setScreenPreviewOpen((prev) => !prev)}
            className="font-spec inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3 text-xs font-medium text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] md:min-h-[36px]"
          >
            {screenPreviewOpen
              ? dict.detail.screenComposerToggleHide
              : dict.detail.screenComposerToggleShow}
          </button>

          <button
            type="button"
            onClick={() => void copyText("screen-prompt", compiledScreenPrompt)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--primary-pill-bg)] px-4 text-xs font-semibold text-[var(--primary-pill-ink)] transition-opacity hover:opacity-90 active:scale-[0.97] md:min-h-[36px]"
          >
            {copiedId === "screen-prompt" ? (
              <CheckIcon size={14} />
            ) : (
              <CopyIcon size={14} />
            )}
            <span>
              {copiedId === "screen-prompt"
                ? dict.catalog.copied
                : dict.detail.screenComposerCopy}
            </span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        <label
          htmlFor="screen-goal-input"
          className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
        >
          {dict.detail.screenComposerInputLabel}
        </label>
        <input
          id="screen-goal-input"
          type="text"
          value={screenGoal}
          onChange={(e) => setScreenGoal(e.target.value)}
          placeholder={dict.detail.screenComposerPlaceholder}
          className="min-h-[44px] w-full rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none md:min-h-[40px]"
        />
      </div>

      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label={dict.detail.screenComposerInputLabel}
      >
        {screenPresets.map((preset) => {
          const isSelected = screenGoal.trim() === preset.goal;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setScreenGoal(preset.goal)}
              className={`font-spec min-h-[44px] rounded-[9px] border px-3 text-xs font-medium transition-colors md:min-h-[34px] ${
                isSelected
                  ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                  : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {screenPreviewOpen && (
        <pre className="font-spec max-h-52 overflow-auto rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)]/80 p-3.5 text-xs leading-relaxed text-[var(--ink)]">
          {compiledScreenPrompt}
        </pre>
      )}
    </div>
  );

  return (
    <div className="space-y-7">
      <Suspense fallback={null}>
        <WorkbenchUrlSync onInitialParams={handleInitialUrlParams} />
      </Suspense>

      {/* Focused Header Bar + Above-the-Fold Quick Export/Install Bar */}
      <header className="space-y-4 border-b border-[var(--hairline)] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={localeHref(locale, "/templates")}
            className="font-spec inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3.5 text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)] md:min-h-[38px]"
          >
            &larr; {dict.detail.backToCatalog}
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => toggleBookmark(design.meta.slug)}
              aria-pressed={isSaved}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border px-3.5 text-xs font-medium transition-colors md:min-h-[38px] ${
                isSaved
                  ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                  : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)]"
              }`}
            >
              <BookmarkIcon filled={isSaved} size={14} />
              <span>
                {isSaved ? dict.detail.bookmarkSaved : dict.detail.bookmarkSave}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShareUrl}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] md:min-h-[38px]"
            >
              {copiedId === "share-url" ? (
                <CheckIcon size={14} />
              ) : (
                <CopyIcon size={14} />
              )}
              <span>
                {copiedId === "share-url"
                  ? dict.detail.urlCopied
                  : dict.detail.shareLink}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="font-spec flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]">
              <span className="text-[var(--ink)]">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{design.meta.vibe}</span>
              <span aria-hidden="true">·</span>
              <span>{modeLabel}</span>
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
              {design.meta.title}
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--ink-muted)] sm:text-base">
              {design.meta.tagline[locale]}
            </p>
          </div>

          {/* Quick Export & Install Bar above the fold */}
          <div
            role="group"
            aria-label={dict.detail.quickExportCta}
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => void copyText("quick-design-md", quickDesignMd.content)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--primary-pill-bg)] px-4 text-xs font-semibold text-[var(--primary-pill-ink)] transition-opacity hover:opacity-90 active:scale-[0.97] md:min-h-[38px]"
            >
              {copiedId === "quick-design-md" ? (
                <CheckIcon size={14} />
              ) : (
                <CopyIcon size={14} />
              )}
              <span>
                {copiedId === "quick-design-md"
                  ? dict.catalog.copied
                  : dict.catalog.copyDesignMd}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void copyText("quick-cli", cliCommand)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] md:min-h-[38px]"
            >
              {copiedId === "quick-cli" ? (
                <CheckIcon size={14} />
              ) : (
                <CopyIcon size={14} />
              )}
              <span>
                {copiedId === "quick-cli"
                  ? dict.catalog.copied
                  : dict.detail.copyCli}
              </span>
            </button>

            <button
              type="button"
              disabled={downloadingBundle}
              onClick={handleDownloadBundle}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[38px]"
            >
              <DownloadIcon size={14} />
              <span>
                {downloadingBundle
                  ? dict.detail.downloadingBundle
                  : dict.detail.bundleQuickCta}
              </span>
            </button>

            <button
              type="button"
              onClick={handleJumpToExport}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] md:min-h-[38px]"
            >
              <DownloadIcon size={14} />
              <span>{dict.detail.quickExportCta}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Stage: Live Sandbox + Compact Live Brand Remix Panel */}
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_336px] xl:items-start">
        {/* Live Interactive Sandbox */}
        <div className="glass-surface overflow-hidden rounded-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--hairline)] px-3.5 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {previewModeToggle}

              <div
                className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] p-1"
                role="group"
                aria-label={viewportGroupLabel}
              >
                {viewportOptions.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={viewport === id}
                    aria-label={label}
                    title={label}
                    onClick={() => setViewport(id)}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-[7px] transition-colors md:h-8 md:w-8 ${
                      viewport === id
                        ? "bg-[var(--primary-pill-bg)] text-[var(--primary-pill-ink)]"
                        : "text-[var(--ink-muted)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <Icon size={16} />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleReplay}
                aria-label={dict.detail.replayMotion}
                title={dict.detail.replayMotion}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] md:h-9 md:w-9"
              >
                <ReplayIcon size={15} />
              </button>

              <button
                ref={fullscreenTriggerRef}
                type="button"
                onClick={() => setFullscreen(true)}
                aria-label={dict.detail.fullscreen}
                title={dict.detail.fullscreen}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] md:h-9 md:w-9"
              >
                <ExpandIcon size={15} />
              </button>
            </div>
          </div>

          <div className="p-2.5 sm:p-4">
            <div ref={viewportWrapRef} className="flex w-full justify-center">
              <div
                className="relative overflow-hidden rounded-[12px] border border-[var(--hairline)] bg-[var(--surface)]"
                style={{
                  width: frameBoxWidth ? `${frameBoxWidth.toFixed(2)}px` : "100%",
                  height: `${frameBoxHeight.toFixed(2)}px`,
                }}
              >
                {!iframeLoaded && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--surface)] px-6 text-center"
                  >
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: resolved.colors.accent }}
                      />
                      <span className="h-2.5 w-16 rounded-full bg-[var(--surface-2,var(--surface-subtle))]" />
                    </div>
                    <p className="font-spec text-xs text-[var(--ink-muted)]">
                      {dict.detail.loadingPreview}
                    </p>
                  </div>
                )}

                <iframe
                  key={previewMode}
                  ref={iframeRef}
                  src={previewMode === "page" ? previewSrc : undefined}
                  srcDoc={previewMode === "uikit" ? uiKitHtml : undefined}
                  title={`${design.meta.title} (${resolved.brandName} - ${previewMode === "uikit" ? dict.detail.previewModeUiKit : dict.detail.previewModePage})`}
                  sandbox="allow-scripts"
                  allow="clipboard-write"
                  width={targetWidth}
                  height={iframeVirtualHeight}
                  onLoad={() => {
                    setIframeLoaded(true);
                    pushRemixToIframe(iframeRef.current);
                  }}
                  style={{
                    width: containerWidth ? `${targetWidth}px` : "100%",
                    height: `${iframeVirtualHeight}px`,
                    transform: containerWidth ? `scale(${scale})` : undefined,
                    transformOrigin: "top left",
                  }}
                  className={`block border-0 transition-opacity duration-200 ${
                    iframeLoaded ? "opacity-100" : "opacity-0"
                  }`}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Live Brand Remix Panel */}
        <aside
          aria-label={dict.detail.remixTitle}
          className="glass-surface space-y-4 rounded-[18px] p-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--hairline)] pb-3">
            <h2 className="text-base font-semibold text-[var(--ink)]">
              {dict.detail.remixTitle}
            </h2>
            <div className="flex items-center gap-1.5">
              {resolved.isCustomized && (
                <button
                  type="button"
                  onClick={() => setRemix(DEFAULT_REMIX_STATE)}
                  className="font-spec inline-flex min-h-[44px] shrink-0 items-center rounded-[8px] px-2 text-xs text-[var(--accent)] underline underline-offset-4 md:min-h-[32px]"
                >
                  {dict.detail.remixReset}
                </button>
              )}
              <button
                type="button"
                aria-expanded={remixOpen}
                onClick={() => setRemixOpen((prev) => !prev)}
                className="font-spec inline-flex min-h-[44px] items-center rounded-[8px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-2.5 text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)] xl:hidden"
              >
                {dict.detail.remixToggle}
              </button>
            </div>
          </div>

          <div className={`${remixOpen ? "space-y-4" : "hidden xl:block xl:space-y-4"}`}>
            {/* Brand Name Injection */}
            <div className="space-y-1.5">
              <label
                htmlFor="remix-brand-input"
                className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
              >
                {dict.detail.remixBrandLabel}
              </label>
              <input
                id="remix-brand-input"
                type="text"
                value={remix.brandName}
                onChange={(e) =>
                  setRemix((prev) => ({ ...prev, brandName: e.target.value }))
                }
                placeholder={dict.detail.remixBrandPlaceholder}
                className="min-h-[44px] w-full rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3.5 text-sm text-[var(--ink)] placeholder:text-[var(--ink-muted)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none md:min-h-[40px]"
              />
            </div>

            {/* Accent Presets + Custom HEX */}
            <div className="space-y-2">
              <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                {dict.detail.remixPresetLabel}
              </div>
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label={dict.detail.remixPresetLabel}
              >
                {ACCENT_PRESETS.map((preset) => {
                  const presetHex = getPresetAccentHex(preset, effectiveMode);
                  const active =
                    preset.id === "original"
                      ? !remix.accentHex
                      : remix.accentHex.toLowerCase() === presetHex.toLowerCase();
                  const swatchBg =
                    preset.id === "original"
                      ? remix.polarity === "inverted"
                        ? design.tokens.invertedColors.accent
                        : design.tokens.colors.accent
                      : presetHex;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setRemix((prev) => ({ ...prev, accentHex: presetHex }))
                      }
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border px-2.5 text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] md:min-h-[36px] ${
                        active
                          ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                          : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-[4px] border border-[var(--border-strong)]"
                        style={{ backgroundColor: swatchBg }}
                      />
                      <span>
                        {preset.id === "original"
                          ? dict.detail.remixModeDefault
                          : preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="space-y-2 pt-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <label
                    htmlFor="remix-color-picker"
                    className="font-spec text-[11px] text-[var(--ink-muted)]"
                  >
                    {dict.detail.remixCustomAccent}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="remix-color-picker"
                      type="color"
                      value={resolved.colors.accent}
                      onChange={(e) =>
                        setRemix((prev) => ({ ...prev, accentHex: e.target.value }))
                      }
                      className="h-11 w-12 shrink-0 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] p-1 transition-colors hover:border-[var(--border-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] md:h-9"
                    />
                    <label htmlFor="remix-hex-input" className="sr-only">
                      {dict.detail.remixHexInputLabel}
                    </label>
                    <input
                      id="remix-hex-input"
                      type="text"
                      inputMode="text"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoComplete="off"
                      value={hexInput}
                      onChange={(e) => handleHexInputChange(e.target.value)}
                      onBlur={handleHexInputBlur}
                      placeholder="#c72a1d"
                      aria-invalid={hexInvalid}
                      aria-describedby={hexInvalid ? "remix-hex-error" : undefined}
                      className={`font-spec min-h-[44px] w-28 rounded-[10px] border bg-[var(--glass-tile-bg)] px-2.5 text-xs text-[var(--ink)] tabular-nums transition-colors hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] md:min-h-[36px] ${
                        hexInvalid
                          ? "border-[var(--warn)]"
                          : "border-[var(--glass-tile-border)]"
                      }`}
                    />
                  </div>
                </div>

                {hexInvalid && (
                  <p
                    id="remix-hex-error"
                    role="alert"
                    className="font-spec text-[11px] text-[var(--warn)]"
                  >
                    {dict.detail.remixHexInvalid}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    aria-label={`${dict.detail.remixContrastBadgeLabel}: ${accentContrast}:1`}
                    className={`font-spec inline-flex items-center rounded-[6px] border px-2 py-0.5 text-[11px] font-medium tabular-nums ${
                      isLowAccentContrast
                        ? "border-[var(--warn)] bg-[var(--warn-soft)] text-[var(--warn)]"
                        : "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
                    }`}
                  >
                    {isLowAccentContrast
                      ? `${dict.detail.remixContrastLow} ${accentContrast}:1`
                      : `${accentContrast}:1 ${
                          accentGrade === "AAA"
                            ? dict.detail.dnaPassAAA
                            : dict.detail.dnaPassAA
                        }`}
                  </span>

                  {isLowAccentContrast && (
                    <button
                      type="button"
                      onClick={() => {
                        const fixed = suggestAccessibleAccent(
                          resolved.colors.accent,
                          resolved.colors.bg,
                          4.5
                        );
                        setRemix((prev) => ({ ...prev, accentHex: fixed }));
                      }}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-[10px] border border-[var(--warn)] bg-[var(--warn-soft)] px-3 text-xs font-semibold text-[var(--warn)] transition-colors hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] md:min-h-[34px]"
                    >
                      {dict.detail.remixAutoFixAa}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Typography Pairing */}
            <div className="space-y-1.5">
              <label
                htmlFor="remix-font-select"
                className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
              >
                {dict.detail.remixFontLabel}
              </label>
              <select
                id="remix-font-select"
                value={remix.fontPairingId}
                onChange={(e) =>
                  setRemix((prev) => ({ ...prev, fontPairingId: e.target.value }))
                }
                className="min-h-[44px] w-full rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3 text-xs text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none md:min-h-[40px]"
              >
                {FONT_PAIRINGS.map((fp) => (
                  <option
                    key={fp.id}
                    value={fp.id}
                    className="bg-[var(--surface)] text-[var(--ink)]"
                  >
                    {fp.id === "original" ? dict.detail.remixModeDefault : fp.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Corner Geometry */}
            <div className="space-y-1.5">
              <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                {dict.detail.remixRadiusLabel}
              </div>
              <div
                className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
                role="group"
                aria-label={dict.detail.remixRadiusLabel}
              >
                {(["original", "sharp", "balanced", "soft"] as const).map((rad) => {
                  const label =
                    rad === "original"
                      ? dict.detail.remixModeDefault
                      : rad === "sharp"
                        ? dict.detail.remixRadiusSharp
                        : rad === "balanced"
                          ? dict.detail.remixRadiusBalanced
                          : dict.detail.remixRadiusSoft;
                  return (
                    <button
                      key={rad}
                      type="button"
                      aria-pressed={remix.radiusPreset === rad}
                      onClick={() =>
                        setRemix((prev) => ({
                          ...prev,
                          radiusPreset: rad as RadiusPreset | "original",
                        }))
                      }
                      className={`min-h-[44px] rounded-[10px] border px-2 text-xs font-medium transition-colors md:min-h-[36px] ${
                        remix.radiusPreset === rad
                          ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                          : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Surface Polarity */}
            <div className="space-y-1.5">
              <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                {dict.detail.remixModeLabel}
              </div>
              <div
                className="grid grid-cols-2 gap-1.5"
                role="group"
                aria-label={dict.detail.remixModeLabel}
              >
                {(["default", "inverted"] as const).map((pol) => (
                  <button
                    key={pol}
                    type="button"
                    aria-pressed={remix.polarity === pol}
                    onClick={() => handlePolarityChange(pol)}
                    className={`min-h-[44px] rounded-[10px] border text-xs font-medium transition-colors md:min-h-[36px] ${
                      remix.polarity === pol
                        ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                        : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    {pol === "default"
                      ? dict.detail.remixModeDefault
                      : dict.detail.remixModeInvert}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Lower Workbench Tabs: Export & .md Files | Design DNA X-Ray | Section Prompts */}
      <section ref={exportSectionRef} className="space-y-5 scroll-mt-24">
        <div
          className="inline-flex max-w-full flex-wrap gap-1 rounded-[14px] border border-[var(--glass-surface-border)] bg-[var(--glass-surface-bg)] p-1.5"
          role="tablist"
          aria-label={dict.detail.exportTitle}
        >
          {(
            [
              { id: "export", label: dict.detail.tabs.export },
              { id: "dna", label: dict.detail.tabs.dna },
              {
                id: "sections",
                label: `${dict.detail.tabs.sections} (${design.sections.length})`,
              },
            ] as const
          ).map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`workbench-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`workbench-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] rounded-[10px] px-4 text-xs font-medium transition-colors sm:text-sm md:min-h-[38px] ${
                  selected
                    ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                    : "text-[var(--ink-muted)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Multi-Agent Export Engine */}
        {activeTab === "export" && (
          <div
            id="workbench-panel-export"
            role="tabpanel"
            aria-labelledby="workbench-tab-export"
            className="glass-surface space-y-5 rounded-[18px] p-5 sm:p-6"
          >
            {/* 1 Prominent Intent Switch: Start Fresh | Existing App */}
            <div className="space-y-2 rounded-[14px] border border-[var(--hairline-strong)] bg-[var(--bg)]/45 p-3.5 sm:p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <span className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {dict.detail.exportAdoptLabel}
                  </span>
                  <p className="text-xs leading-relaxed text-[var(--ink-muted)]">
                    {adoptionMode === "greenfield"
                      ? dict.detail.intentStartFreshHint
                      : dict.detail.intentExistingAppHint}
                  </p>
                </div>

                <div
                  className="inline-flex shrink-0 items-center gap-1 rounded-[12px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] p-1"
                  role="group"
                  aria-label={dict.detail.exportAdoptLabel}
                >
                  {(
                    [
                      { id: "greenfield", label: dict.detail.intentStartFresh },
                      { id: "existing", label: dict.detail.intentExistingApp },
                    ] as const
                  ).map((modeOption) => (
                    <button
                      key={modeOption.id}
                      type="button"
                      aria-pressed={adoptionMode === modeOption.id}
                      onClick={() => handleAdoptionModeChange(modeOption.id)}
                      className={`font-spec min-h-[44px] rounded-[9px] px-4 text-xs font-medium transition-colors md:min-h-[34px] ${
                        adoptionMode === modeOption.id
                          ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                          : "text-[var(--ink-muted)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {modeOption.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {adoptionMode === "greenfield" && screenComposerCard}

            {/* Axis 1: Rule / Prompt Format (6 formats) + Target Stack */}
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-end">
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {dict.detail.exportAgentLabel}
                  </span>
                  <span className="font-spec text-[11px] text-[var(--ink-muted)]">
                    {activeFormatMeta.shortDesc}
                  </span>
                </div>
                <div
                  className="flex flex-wrap gap-1.5"
                  role="group"
                  aria-label={dict.detail.exportAgentLabel}
                >
                  {AGENT_FORMATS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={format === f.id}
                      onClick={() => {
                        setFormat(f.id);
                        setHasPickedFormat(true);
                      }}
                      className={`font-spec min-h-[44px] rounded-[10px] border px-3 text-xs font-medium transition-colors md:min-h-[36px] ${
                        format === f.id
                          ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                          : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="export-stack-select"
                  className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                >
                  {dict.detail.exportStackLabel}
                </label>
                <select
                  id="export-stack-select"
                  value={stack}
                  onChange={(e) => setStack(e.target.value as TargetStack)}
                  className="min-h-[44px] w-full rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none md:min-h-[38px]"
                >
                  {TARGET_STACKS.map((st) => (
                    <option
                      key={st.id}
                      value={st.id}
                      className="bg-[var(--surface)] text-[var(--ink)]"
                    >
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Axis 2: Token Output */}
            <div className="space-y-3 pt-1">
              <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px] lg:items-end">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {dict.detail.tokenQuickPickLabel}
                    </span>
                    {adoptionMode === "existing" && (
                      <span className="font-spec rounded-[6px] border border-[var(--border-strong)] bg-[var(--glass-tile-bg)] px-2 py-0.5 text-[10px] font-medium text-[var(--ink)]">
                        {dict.detail.shadcnRecommendedHint}
                      </span>
                    )}
                  </div>

                  <div
                    className="flex flex-wrap gap-1.5"
                    role="group"
                    aria-label={dict.detail.tokenQuickPickLabel}
                  >
                    <button
                      type="button"
                      aria-pressed={tokenFormat === "auto"}
                      onClick={() => setTokenFormat("auto")}
                      className={`font-spec min-h-[44px] rounded-[10px] border px-3 text-xs font-medium transition-colors md:min-h-[34px] ${
                        tokenFormat === "auto"
                          ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                          : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                      }`}
                    >
                      {dict.detail.exportTokenAuto}
                    </button>

                    {quickTokenFormats.map((tf) => {
                      const active = tokenFormat === tf.id;
                      const isShadcn = (tf.id as string) === "shadcn-css";
                      return (
                        <button
                          key={tf.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setTokenFormat(tf.id)}
                          className={`font-spec min-h-[44px] rounded-[10px] border px-3 text-xs font-medium transition-colors md:min-h-[34px] ${
                            active
                              ? "border-transparent bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                              : adoptionMode === "existing" && isShadcn
                                ? "border-[var(--accent)] bg-[var(--glass-tile-bg)] font-semibold text-[var(--ink)] hover:bg-[var(--glass-tile-hover)]"
                                : "border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink-muted)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                          }`}
                        >
                          {tf.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="export-token-select"
                    className="font-spec block text-[11px] uppercase tracking-wider text-[var(--ink-muted)]"
                  >
                    {dict.detail.exportTokenLabel}
                  </label>
                  <select
                    id="export-token-select"
                    value={tokenFormat}
                    onChange={(e) =>
                      setTokenFormat(e.target.value as TokenFormat | "auto")
                    }
                    className="min-h-[44px] w-full rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-3 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:outline-none md:min-h-[38px]"
                  >
                    <option
                      value="auto"
                      className="bg-[var(--surface)] text-[var(--ink)]"
                    >
                      {dict.detail.exportTokenAuto}
                    </option>
                    {TOKEN_FORMATS.map((tf) => (
                      <option
                        key={tf.id}
                        value={tf.id}
                        className="bg-[var(--surface)] text-[var(--ink)]"
                      >
                        {tf.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {resolvedTokenFormat !== "none" && (
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void copyText("tokens-main", compiledTokens)}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-xs transition-all active:scale-[0.97] md:min-h-[38px] ${
                      adoptionMode === "existing"
                        ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)] hover:opacity-90"
                        : "rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] font-medium text-[var(--ink)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)]"
                    }`}
                  >
                    {copiedId === "tokens-main" ? (
                      <CheckIcon size={15} />
                    ) : (
                      <CopyIcon size={15} />
                    )}
                    <span>
                      {copiedId === "tokens-main"
                        ? dict.catalog.copied
                        : `${dict.detail.copyTokens} (${tokenFilename})`}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(tokenFilename, compiledTokens)
                    }
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] md:min-h-[38px]"
                  >
                    <DownloadIcon size={15} />
                    <span>
                      {dict.detail.downloadTokens} ({tokenFilename})
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Rule / Prompt & HTML Export Actions */}
            <div className="flex flex-wrap items-center gap-2.5 border-y border-[var(--hairline)] py-3.5">
              <button
                type="button"
                disabled={!compiled.content}
                onClick={() => void copyText("compiled-main", compiled.content)}
                className={`inline-flex min-h-[44px] items-center gap-2 px-5 text-xs transition-all active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[38px] ${
                  adoptionMode === "greenfield"
                    ? "rounded-full bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)] hover:opacity-90"
                    : "rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] font-medium text-[var(--ink)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)]"
                }`}
              >
                {copiedId === "compiled-main" ? (
                  <CheckIcon size={15} />
                ) : (
                  <CopyIcon size={15} />
                )}
                <span>
                  {copiedId === "compiled-main"
                    ? dict.catalog.copied
                    : `${dict.detail.copyOutput}${compiled.filename ? ` (${compiled.filename})` : ""}`}
                </span>
              </button>

              <button
                type="button"
                disabled={!compiled.filename || !compiled.content}
                onClick={() =>
                  triggerDownload(compiled.filename, compiled.content)
                }
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[38px]"
              >
                <DownloadIcon size={15} />
                <span>
                  {dict.detail.downloadFile}
                  {compiled.filename ? ` (${compiled.filename})` : ""}
                </span>
              </button>

              <button
                type="button"
                disabled={downloadingHtml}
                onClick={handleDownloadSourceHtml}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] md:min-h-[38px]"
              >
                <DownloadIcon size={15} />
                <span>
                  {downloadingHtml
                    ? dict.detail.loadingPreview
                    : dict.detail.downloadSource}
                </span>
              </button>

              <button
                type="button"
                disabled={downloadingBundle}
                onClick={handleDownloadBundle}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-4 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[38px]"
              >
                <DownloadIcon size={15} />
                <span>
                  {downloadingBundle
                    ? dict.detail.downloadingBundle
                    : dict.detail.downloadBundle}
                </span>
              </button>
            </div>

            {downloadError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[var(--warn)] bg-[var(--warn-soft)] px-4 py-3 text-xs text-[var(--warn)]"
              >
                <span>{downloadError}</span>
                <button
                  type="button"
                  onClick={() => setDownloadError(null)}
                  className="font-spec min-h-[44px] px-2 underline underline-offset-4 md:min-h-[32px]"
                >
                  {dict.detail.dismissLabel}
                </button>
              </div>
            )}

            {/* CLI Quick Install One-Liner + Pre-Install File Preview */}
            <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
              <div className="min-w-0 space-y-2.5 rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)]/55 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                    {dict.detail.cliLabel}
                  </div>
                  <div
                    className="inline-flex flex-wrap gap-1 rounded-[8px] border border-[var(--hairline)] bg-[var(--surface)]/70 p-0.5"
                    role="group"
                    aria-label={dict.detail.cliLabel}
                  >
                    {(
                      [
                        { id: "curl", label: "cURL" },
                        { id: "ps", label: "PowerShell" },
                        { id: "node", label: "Node" },
                      ] as const
                    ).map((runner) => (
                      <button
                        key={runner.id}
                        type="button"
                        aria-pressed={cliRunner === runner.id}
                        onClick={() => setCliRunner(runner.id)}
                        className={`font-spec min-h-[36px] rounded-[6px] px-2.5 text-[11px] font-medium transition-colors md:min-h-[30px] ${
                          cliRunner === runner.id
                            ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                            : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                        }`}
                      >
                        {runner.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <code className="font-spec block max-w-full min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-xs text-[var(--ink)]">
                    {cliCommand}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyText("cli-cmd", cliCommand)}
                    className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 px-4 text-xs transition-all active:scale-[0.97] md:min-h-[38px] ${
                      adoptionMode === "existing"
                        ? "rounded-full bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)] hover:opacity-90"
                        : "rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] font-medium text-[var(--ink)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)]"
                    }`}
                  >
                    {copiedId === "cli-cmd" ? (
                      <CheckIcon size={14} />
                    ) : (
                      <CopyIcon size={14} />
                    )}
                    <span>
                      {copiedId === "cli-cmd"
                        ? dict.catalog.copied
                        : dict.detail.copyCli}
                    </span>
                  </button>
                </div>

                <div className="font-spec text-[11px] text-[var(--ink-muted)]">
                  {dict.detail.cliImpactPrefix}: {fileImpactLabel}
                </div>
              </div>

              {/* Pre-Install File Preview + Starter Pack Download */}
              <div className="min-w-0 space-y-3 rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)]/55 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="font-spec text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
                      {dict.detail.packPreviewTitle}
                    </div>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {dict.detail.packPreviewSubtitle}
                    </p>
                  </div>

                  <span className="font-spec text-[11px] text-[var(--ink-muted)] tabular-nums">
                    {packManifest.length} {dict.detail.packFilesCountLabel} ·{" "}
                    {formatBytes(packTotalBytes)}
                  </span>
                </div>

                <ul className="divide-y divide-[var(--hairline)] rounded-[10px] border border-[var(--hairline)] bg-[var(--surface)]/65">
                  {packManifest.map((file) => (
                    <li
                      key={file.path}
                      className="flex flex-col gap-1 px-3 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                    >
                      <div className="min-w-0">
                        <div className="font-spec break-all text-xs font-medium text-[var(--ink)]">
                          {file.path}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {getLocalizedPackFileDescription(file)}
                        </div>
                      </div>
                      <span className="font-spec shrink-0 text-[11px] text-[var(--ink-muted)] tabular-nums">
                        {formatBytes(file.bytes)}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={downloadingBundle}
                  onClick={handleDownloadBundle}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] px-4 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] disabled:cursor-not-allowed disabled:opacity-50 md:min-h-[38px]"
                >
                  <DownloadIcon size={15} />
                  <span>
                    {downloadingBundle
                      ? dict.detail.downloadingBundle
                      : dict.detail.downloadBundle}
                  </span>
                </button>
              </div>
            </div>

            {adoptionMode === "existing" && screenComposerCard}

            {/* Output Preview Switcher (Rule vs Tokens) */}
            {tokenFilename && (
              <div
                className="inline-flex gap-1 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] p-1"
                role="group"
                aria-label={dict.detail.exportTitle}
              >
                <button
                  type="button"
                  aria-pressed={outputPreviewTab === "rule"}
                  onClick={() => setOutputPreviewTab("rule")}
                  className={`font-spec min-h-[36px] rounded-[7px] px-3 text-xs font-medium transition-colors md:min-h-[30px] ${
                    outputPreviewTab === "rule"
                      ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {compiled.filename}
                </button>
                <button
                  type="button"
                  aria-pressed={outputPreviewTab === "tokens"}
                  onClick={() => setOutputPreviewTab("tokens")}
                  className={`font-spec min-h-[36px] rounded-[7px] px-3 text-xs font-medium transition-colors md:min-h-[30px] ${
                    outputPreviewTab === "tokens"
                      ? "bg-[var(--primary-pill-bg)] font-semibold text-[var(--primary-pill-ink)]"
                      : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {tokenFilename}
                </button>
              </div>
            )}

            {/* Full Compiled Output */}
            <pre className="font-spec max-h-[440px] overflow-auto rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)]/70 p-4 text-xs leading-relaxed text-[var(--ink)]">
              {outputPreviewTab === "tokens" && compiledTokens
                ? compiledTokens
                : compiled.content}
            </pre>
          </div>
        )}

        {/* TAB 2: Design DNA X-Ray */}
        {activeTab === "dna" && (
          <div
            id="workbench-panel-dna"
            role="tabpanel"
            aria-labelledby="workbench-tab-dna"
          >
            <DesignDnaXray design={design} resolved={resolved} dict={dict} />
          </div>
        )}

        {/* TAB 3: Section Breakdown */}
        {activeTab === "sections" && (
          <div
            id="workbench-panel-sections"
            role="tabpanel"
            aria-labelledby="workbench-tab-sections"
            className="grid gap-4 lg:grid-cols-2"
          >
            {design.sections.map((section) => {
              const compiledSection = compileSectionPrompt(
                design,
                section.content,
                stack,
                remix,
                adoptionMode
              );
              const copyKey = `sec-${section.id}`;
              return (
                <article
                  key={section.id}
                  className="glass-surface flex flex-col justify-between gap-3 rounded-[16px] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-[var(--ink)]">
                      {section.label}
                    </h3>
                    <button
                      type="button"
                      onClick={() => void copyText(copyKey, compiledSection)}
                      aria-label={`${dict.detail.copySection}: ${section.label}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--primary-pill-bg)] px-4 text-xs font-semibold text-[var(--primary-pill-ink)] transition-opacity hover:opacity-90 active:scale-[0.97] md:min-h-[36px]"
                    >
                      {copiedId === copyKey ? (
                        <CheckIcon size={13} />
                      ) : (
                        <CopyIcon size={13} />
                      )}
                      <span>
                        {copiedId === copyKey
                          ? dict.catalog.copied
                          : dict.detail.copySection}
                      </span>
                    </button>
                  </div>
                  <pre className="font-spec max-h-56 overflow-auto rounded-[12px] border border-[var(--hairline)] bg-[var(--bg)]/70 p-3.5 text-xs leading-relaxed text-[var(--ink-muted)]">
                    {compiledSection}
                  </pre>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Fullscreen Sandbox Modal with Focus Trap, Scroll Lock & Viewport Switcher */}
      {fullscreen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={fullscreenModalRef}
            className="fixed inset-0 z-[80] flex flex-col bg-[var(--bg)]"
            role="dialog"
            aria-modal="true"
            aria-label={`${design.meta.title} (${dict.detail.fullscreen})`}
          >
          <div className="glass-popover flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] px-4 py-2.5">
            <span className="text-sm font-semibold text-[var(--ink)]">
              {resolved.brandName} ({design.meta.title})
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {previewModeToggle}

              <div
                className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] p-1"
                role="group"
                aria-label={viewportGroupLabel}
              >
                {viewportOptions.map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={viewport === id}
                    aria-label={label}
                    title={label}
                    onClick={() => setViewport(id)}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-[7px] transition-colors md:h-8 md:w-8 ${
                      viewport === id
                        ? "bg-[var(--primary-pill-bg)] text-[var(--primary-pill-ink)]"
                        : "text-[var(--ink-muted)] hover:bg-[var(--glass-tile-hover)] hover:text-[var(--ink)]"
                    }`}
                  >
                    <Icon size={16} />
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleReplay}
                aria-label={dict.detail.replayMotion}
                title={dict.detail.replayMotion}
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-[var(--glass-tile-border)] bg-[var(--glass-tile-bg)] text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--glass-tile-hover)] md:h-9 md:w-9"
              >
                <ReplayIcon size={15} />
              </button>
              <button
                ref={fullscreenCloseRef}
                type="button"
                onClick={closeFullscreen}
                aria-label={dict.detail.exitFullscreen}
                title={dict.detail.exitFullscreen}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--primary-pill-bg)] text-[var(--primary-pill-ink)] transition-opacity hover:opacity-90 md:h-9 md:w-9"
              >
                <CloseIcon size={15} />
              </button>
            </div>
          </div>

          <div
            className={`relative flex-1 overflow-auto bg-[var(--surface)] ${
              viewport === "desktop" ? "" : "flex justify-center p-4 sm:p-6"
            }`}
          >
            {!fullscreenLoaded && (
              <div
                role="status"
                aria-live="polite"
                className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--surface)]"
              >
                <p className="font-spec text-xs text-[var(--ink-muted)]">
                  {dict.detail.loadingPreview}
                </p>
              </div>
            )}
            <iframe
              key={previewMode}
              ref={fullscreenIframeRef}
              src={previewMode === "page" ? previewSrc : undefined}
              srcDoc={previewMode === "uikit" ? uiKitHtml : undefined}
              title={`${design.meta.title} (${dict.detail.fullscreen} - ${previewMode === "uikit" ? dict.detail.previewModeUiKit : dict.detail.previewModePage})`}
              sandbox="allow-scripts"
              allow="clipboard-write"
              width={viewport === "mobile" ? 390 : viewport === "tablet" ? 768 : 1440}
              height={900}
              onLoad={() => {
                setFullscreenLoaded(true);
                pushRemixToIframe(fullscreenIframeRef.current);
              }}
              className={
                viewport === "desktop"
                  ? "h-full w-full border-0"
                  : viewport === "tablet"
                    ? "h-full w-full max-w-[768px] rounded-[12px] border border-[var(--hairline)] shadow-2xl"
                    : "h-full w-full max-w-[390px] rounded-[12px] border border-[var(--hairline)] shadow-2xl"
              }
            />
          </div>
        </div>,
          document.body
        )}
    </div>
  );
}
