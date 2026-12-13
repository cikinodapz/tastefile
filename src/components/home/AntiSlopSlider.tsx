"use client";

import React, { useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/en";

interface AntiSlopSliderProps {
  dict: Dictionary;
}

export function AntiSlopSlider({ dict }: AntiSlopSliderProps) {
  const [split, setSplit] = useState(50);
  const [dragging, setDragging] = useState(false);

  const updateSplitFromClientX = (
    el: HTMLDivElement,
    clientX: number
  ) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pct = Math.round(((clientX - rect.left) / rect.width) * 100);
    setSplit(Math.max(5, Math.min(95, pct)));
  };

  return (
    <div className="space-y-4">
      <div className="glass-surface overflow-hidden rounded-[20px]">
        <div
          className="relative min-h-[340px] cursor-ew-resize select-none touch-none sm:min-h-[370px]"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateSplitFromClientX(e.currentTarget, e.clientX);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            updateSplitFromClientX(e.currentTarget, e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
        >
          {/* AFTER: Tastefile DESIGN.md Guided Output (full underneath) */}
          <div className="grid h-full min-h-[340px] content-between bg-[#f5f2eb] p-6 text-[#141413] sm:min-h-[370px] sm:p-8">
            <div className="flex items-center justify-between border-b border-[#dcd6c8] pb-3">
              <span className="font-editorial text-lg">Atelier Mono</span>
              <span className="font-spec rounded-[4px] border border-[#141413] px-2.5 py-1 text-[11px] uppercase">
                {dict.home.compareAfterLabel}
              </span>
            </div>

            <div className="my-6 grid gap-5 sm:grid-cols-[1.4fr_1fr] sm:items-end">
              <div>
                <div className="font-editorial text-3xl leading-[1.04] tracking-tight sm:text-4xl">
                  Editorial systems for software that refuses to look interchangeable.
                </div>
              </div>
              <div className="space-y-3 border-l border-[#dcd6c8] pl-4">
                <p className="text-xs leading-relaxed text-[#5a564e]">
                  Contrast-verified charcoal ink on archival paper, sharp 2px geometry, and clear typographic rhythm.
                </p>
                <div className="inline-block rounded-[4px] bg-[#b83227] px-3.5 py-2 text-xs font-semibold text-white">
                  Inspect Capabilities
                </div>
              </div>
            </div>

            <div className="font-spec flex flex-wrap justify-between gap-2 border-t border-[#dcd6c8] pt-3 text-[11px] text-[#5a564e]">
              <span>CONTRAST 17.5:1 AAA</span>
              <span>TOKENS: 6 MEASURED</span>
              <span>ZERO SLOP PATTERNS</span>
            </div>
          </div>

          {/* BEFORE: Generic Default AI Prompt Output (clipped by slider) */}
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
            aria-hidden="true"
          >
            <div
              className="grid h-full min-h-[340px] content-between p-6 text-white sm:min-h-[370px] sm:p-8"
              style={{
                background:
                  "linear-gradient(135deg, #1b1038 0%, #2a1863 48%, #162447 100%)",
              }}
            >
              <div className="flex items-center justify-between border-b border-white/15 pb-3">
                <span className="text-base font-bold tracking-tight">NexaFlow AI</span>
                <span className="rounded-full border border-purple-300/40 bg-purple-500/25 px-3 py-1 text-[11px]">
                  {dict.home.compareBeforeLabel}
                </span>
              </div>

              <div className="my-5 space-y-4 text-center">
                <div className="mx-auto inline-block rounded-full border border-cyan-300/40 bg-white/10 px-3 py-0.5 text-[10px] uppercase tracking-widest text-cyan-200">
                  Generic SaaS Template
                </div>
                <div className="text-2xl font-bold tracking-tight sm:text-3xl">
                  All-in-One Cloud Workspace
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-left">
                  {["Fast", "Smart", "Secure"].map((card) => (
                    <div
                      key={card}
                      className="rounded-2xl border border-white/15 bg-white/10 p-3"
                    >
                      <div className="mb-1.5 h-5 w-5 rounded-full bg-purple-400/50" />
                      <div className="text-xs font-semibold">{card}</div>
                      <div className="text-[10px] text-white/65">
                        Built for modern teams.
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between border-t border-white/15 pt-3 text-[11px] text-purple-200/85">
                <span>Generic Purple Gradient</span>
                <span>3 Identical Cards</span>
                <span>No Identity</span>
              </div>
            </div>
          </div>

          {/* Divider hairline */}
          <div
            className="pointer-events-none absolute inset-y-0 z-10 w-[2px] bg-[var(--accent)]"
            style={{ left: `${split}%` }}
            aria-hidden="true"
          >
            <div
              className={`font-spec absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-btn)] px-2.5 py-1 text-[10px] font-semibold text-[var(--accent-btn-ink)] shadow-lg transition-transform duration-150 ${
                dragging ? "scale-110" : "scale-100"
              }`}
            >
              {split}%
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--hairline)] px-4 py-3">
          <label
            htmlFor="antislop-range"
            className="font-spec text-xs text-[var(--ink)]"
          >
            {dict.home.compareBeforeLabel} / {dict.home.compareAfterLabel}
          </label>
          <div className="flex flex-1 items-center justify-end gap-3 sm:flex-initial">
            <input
              id="antislop-range"
              type="range"
              min={10}
              max={90}
              value={split}
              onChange={(e) => setSplit(Number(e.target.value))}
              className="h-8 w-full max-w-xs accent-[var(--accent)] sm:w-56"
            />
          </div>
        </div>
      </div>

      <div className="grid gap-3 text-xs sm:grid-cols-2">
        <div className="glass-surface rounded-[14px] px-4 py-3.5">
          <div className="font-spec mb-1 text-[11px] uppercase text-[var(--ink-muted)]">
            {dict.home.compareBeforeLabel}
          </div>
          <p className="leading-relaxed text-[var(--ink)]">
            {dict.home.compareBeforeDesc}
          </p>
        </div>
        <div className="glass-surface rounded-[14px] px-4 py-3.5">
          <div className="font-spec mb-1 text-[11px] uppercase text-[var(--accent)]">
            {dict.home.compareAfterLabel}
          </div>
          <p className="leading-relaxed text-[var(--ink)]">
            {dict.home.compareAfterDesc}
          </p>
        </div>
      </div>
    </div>
  );
}
