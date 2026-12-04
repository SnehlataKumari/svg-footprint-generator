"use client";

import { CloseButton } from "@/components/atoms/close-button";
import { SURFACE } from "@/components/atoms/styles";
import type { IconType } from "@/components/atoms/types";

/** Floating tool panel over the canvas; scrolls inside it when taller than it. */
export const PANEL = `absolute top-3 left-3 z-10 max-h-[calc(100%-8rem)] w-72 space-y-3 overflow-y-auto overscroll-contain px-3 pb-3 text-xs ${SURFACE}`;

/** Header band of a floating panel: icon, title, optional close. Spans the panel's full width. */
export function PanelHeader({ icon: Icon, title, onClose, children }: { icon: IconType; title: string; onClose?: () => void; children?: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-10 -mx-3 flex items-center gap-2 rounded-t-xl border-b border-hairline bg-surface px-3 py-2.5">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-selected text-action">
        <Icon className="size-3.5" />
      </span>
      <h2 className="min-w-0 flex-1 truncate text-xs font-semibold text-ink">{title}</h2>
      {children}
      {onClose && <CloseButton size="sm" onClick={onClose} className="-mr-1" />}
    </div>
  );
}
