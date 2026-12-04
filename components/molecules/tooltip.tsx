"use client";

import type { ReactNode } from "react";
import { Kbd } from "@/components/atoms/kbd";

const SIDE = {
  top: "bottom-full mb-2",
  bottom: "top-full mt-2",
  left: "right-full mr-2 top-1/2 -translate-y-1/2",
  right: "left-full ml-2 top-1/2 -translate-y-1/2",
};
const ALIGN = { center: "left-1/2 -translate-x-1/2", start: "left-0", end: "right-0" };

/**
 * Tooltip for a control: name + optional keyboard shortcut. Shows on hover
 * (after a short delay, so it doesn't flicker while moving across the bar)
 * and on keyboard focus. Wrap the control; keep its own aria-label.
 */
export function Tip({
  label,
  keys,
  side = "bottom",
  align = "center",
  children,
}: {
  label: string;
  keys?: string;
  side?: keyof typeof SIDE;
  align?: keyof typeof ALIGN;
  children: ReactNode;
}) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip" aria-hidden="true"
        className={`pointer-events-none absolute z-[60] flex items-center gap-2 rounded-lg bg-tile px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-[0_6px_20px_rgba(0,0,0,0.25)] transition-[opacity,transform] duration-150 ${side === "top" || side === "bottom" ? ALIGN[align] : ""} ${SIDE[side]} ${side === "top" ? "translate-y-1" : side === "bottom" ? "-translate-y-1" : ""} group-focus-within/tip:opacity-100 group-hover/tip:opacity-100 group-hover/tip:delay-500 group-hover/tip:translate-y-0 group-focus-within/tip:translate-y-0`}
      >
        {label}
        {keys && <Kbd tone="inverse">{keys}</Kbd>}
      </span>
    </span>
  );
}
