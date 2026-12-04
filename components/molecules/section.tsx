"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

/**
 * A titled, collapsible group of controls (Figma's inspector sections).
 * Flat, divided from its neighbours by a hairline; the header is a real button
 * so the whole row is keyboard- and screen-reader-operable.
 */
export function Section({
  title,
  action,
  defaultOpen = true,
  children,
}: {
  title: string;
  /** Small control shown at the right of the header (a + button, a count…). */
  action?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <section className="border-b border-hairline last:border-b-0">
      <div className="flex h-10 items-center gap-1 pr-3 pl-1.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="flex h-7 min-w-0 flex-1 cursor-pointer items-center gap-1 rounded-md px-1.5 text-left text-xs font-semibold text-ink hover:bg-black/5"
        >
          <ChevronDown className={`size-3.5 shrink-0 text-ink-48 transition-transform duration-150 ${open ? "" : "-rotate-90"}`} aria-hidden />
          <span className="truncate">{title}</span>
        </button>
        {action}
      </div>
      {open && (
        <div id={id} className="animate-fade space-y-2.5 px-3 pb-3.5">
          {children}
        </div>
      )}
    </section>
  );
}
