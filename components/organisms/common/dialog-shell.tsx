"use client";

import { useEffect } from "react";
import { CloseButton } from "@/components/atoms/close-button";
import { DIALOG } from "@/components/atoms/styles";
import type { IconType } from "@/components/atoms/types";

/**
 * The frame every editor dialog shares: icon + title + one line of context in a
 * header, a scrolling body, and a footer for the status and the buttons.
 * Escape / backdrop click / ✕ close it, except while `busy` (a running import
 * would be lost).
 */
export function DialogShell({
  titleId,
  icon: Icon,
  title,
  subtitle,
  onClose,
  busy = false,
  size = "md",
  footer,
  children,
}: {
  titleId: string;
  icon: IconType;
  title: string;
  subtitle?: React.ReactNode;
  onClose: () => void;
  busy?: boolean;
  size?: "md" | "lg";
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  // Runs before Modal's own Escape handler (child effects first), so it can veto it.
  useEffect(() => {
    if (!busy) return;
    const block = (e: KeyboardEvent) => {
      if (e.key === "Escape") e.stopImmediatePropagation();
    };
    document.addEventListener("keydown", block, true);
    return () => document.removeEventListener("keydown", block, true);
  }, [busy]);

  return (
    <div
      className="animate-fade fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-busy={busy}
      onMouseDown={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <div className={`${DIALOG} flex max-h-full w-full flex-col overflow-hidden ${size === "lg" ? "max-w-2xl" : "max-w-xl"}`}>
        <header className="flex shrink-0 items-start gap-3 border-b border-hairline px-5 py-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-selected text-action">
            <Icon className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-sm font-semibold text-ink">
              {title}
            </h2>
            {subtitle && <p className="mt-0.5 text-xs leading-relaxed text-ink-48">{subtitle}</p>}
          </div>
          <CloseButton onClick={onClose} disabled={busy} className="-mt-1 -mr-1.5" />
        </header>
        <div className={`indeterminate h-0.5 shrink-0 ${busy ? "" : "invisible"}`} aria-hidden />
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">{children}</div>
        <footer className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-hairline bg-parchment/70 px-5 py-3 sm:flex-nowrap [&>button]:shrink-0 [&>span:first-child]:min-w-0 [&>span:first-child]:flex-1">{footer}</footer>
      </div>
    </div>
  );
}
