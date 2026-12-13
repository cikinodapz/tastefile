"use client";

import React, { useState } from "react";

interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({ items }: { items: readonly FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="glass-surface divide-y divide-[var(--hairline)] overflow-hidden rounded-[18px]">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex min-h-[58px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-medium text-[var(--ink)] transition-colors hover:bg-[var(--glass-tile-hover)]"
            >
              <span>{item.q}</span>
              <span
                aria-hidden="true"
                className="font-spec glass-tile inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm text-[var(--ink-muted)]"
              >
                {isOpen ? "-" : "+"}
              </span>
            </button>
            {isOpen && (
              <div className="px-5 pb-5 pr-10 text-sm leading-relaxed text-[var(--ink-muted)]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
