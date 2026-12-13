"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckIcon, CopyIcon, DownloadIcon } from "@/components/ui/Icons";

interface DesignMdRowActionsProps {
  slug: string;
  title: string;
  designMd: string;
  workbenchHref: string;
  labels: {
    copyDesignMd: string;
    downloadMd: string;
    openFile: string;
    copied: string;
  };
}

export function DesignMdRowActions({
  slug,
  title,
  designMd,
  workbenchHref,
  labels,
}: DesignMdRowActionsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(designMd);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = designMd;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([designMd], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${slug}-DESIGN.md`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`${labels.copyDesignMd} (${title})`}
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border px-3.5 text-xs font-medium transition-colors ${
          copied
            ? "border-[var(--ok)] bg-[var(--ok-soft)] text-[var(--ok)]"
            : "border-[var(--border-strong)] bg-[var(--surface-2,var(--surface-subtle))] text-[var(--ink)] hover:border-[var(--ink)]"
        }`}
      >
        {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
        <span>{copied ? labels.copied : labels.copyDesignMd}</span>
      </button>

      <button
        type="button"
        onClick={handleDownload}
        aria-label={`${labels.downloadMd} (${slug}-DESIGN.md)`}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
      >
        <DownloadIcon size={14} />
        <span>{labels.downloadMd}</span>
      </button>

      <Link
        href={workbenchHref}
        className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-90"
      >
        {labels.openFile}
      </Link>
    </div>
  );
}
