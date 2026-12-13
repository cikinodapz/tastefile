"use client";

import React, { useState } from "react";

interface FaqItem {
  q: string;
  a: string;
}

export function FaqAccordion({ items }: { items: readonly FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="border-t border-[var(--border)]">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.q} className="border-b border-[var(--border)]">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-base font-medium text-[var(--ink)] hover:text-[var(--accent)]"
            >
              <span>{item.q}</span>
              <span className="font-spec shrink-0 text-sm text-[var(--ink-muted)]">
                {isOpen ? "-" : "+"}
              </span>
            </button>
            {isOpen && (
              <div className="pb-5 pr-8 text-sm leading-relaxed text-[var(--ink-muted)]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
