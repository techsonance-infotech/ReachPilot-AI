"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS, FaqItem } from "./marketingData";

export function FaqAccordion({ items = FAQ_ITEMS }: { items?: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div style={{ borderTop: "var(--rule-hair) solid var(--color-rule)" }}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
            className="py-5"
            style={{ borderBottom: "var(--rule-hair) solid var(--color-rule)" }}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 text-left">
              <span
                className="text-base font-extrabold"
                style={{ color: "var(--color-ink)" }}>
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
                style={{
                  color: isOpen ? "var(--color-accent)" : "var(--color-muted)",
                  transitionDuration: "var(--dur-micro)",
                }}
              />
            </button>
            {isOpen && (
              <p
                className="mt-3 max-w-3xl text-sm leading-relaxed"
                style={{ color: "var(--color-ink-2)" }}>
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
