"use client";

import { useRef } from "react";
import { Badge } from "@/components/atoms/badge";

/** Underlined tab strip shared by the side panels. Arrow keys / Home / End move
 *  between tabs; pair the content with `tabPanelProps(prefix, id)`. */
export function PanelTabs<T extends string>({
  tabs,
  value,
  onChange,
  prefix,
  label,
}: {
  tabs: { id: T; label: string; badge?: number }[];
  value: T;
  onChange: (id: T) => void;
  /** Unique per panel; ties each tab to its panel for screen readers. */
  prefix: string;
  label: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const onKeyDown = (e: React.KeyboardEvent) => {
    const i = tabs.findIndex((t) => t.id === value);
    const next =
      e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
    if (next < 0) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[tabs[next].id]?.focus();
  };
  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex h-10 shrink-0 items-stretch gap-4 border-b border-hairline px-3">
      {tabs.map((t) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[t.id] = el;
          }}
          id={`${prefix}-tab-${t.id}`}
          type="button"
          role="tab"
          aria-selected={value === t.id}
          aria-controls={`${prefix}-panel-${t.id}`}
          tabIndex={value === t.id ? 0 : -1}
          onClick={() => onChange(t.id)}
          className={`-mb-px flex cursor-pointer items-center gap-1.5 border-b-2 text-xs ${value === t.id ? "border-ink font-semibold text-ink" : "border-transparent font-medium text-ink-48 hover:text-ink"}`}
        >
          {t.label}
          {t.badge !== undefined && <Badge>{t.badge}</Badge>}
        </button>
      ))}
    </div>
  );
}

/** Props for the content that belongs to a tab. */
export const tabPanelProps = (prefix: string, id: string) =>
  ({ role: "tabpanel", id: `${prefix}-panel-${id}`, "aria-labelledby": `${prefix}-tab-${id}` }) as const;
