"use client";

import { Hash, type LucideIcon, MapPin, MousePointer2, Pentagon, ScanSearch, Spline, WandSparkles } from "lucide-react";
import { Tip } from "@/components/molecules/tooltip";
import type { Tool } from "@/components/organisms/editor/canvas";

export const TOOLS: { id: Tool; label: string; key: string; title: string }[] = [
  { id: "select", label: "Select", key: "V", title: "Select / move / edit shapes" },
  { id: "detect", label: "Auto-detect", key: "D", title: "Click one plot → find every similar plot" },
  { id: "number", label: "Number", key: "N", title: "Give shapes ids by clicking them in order, or automatically" },
  { id: "wand", label: "Wand", key: "W", title: "Click inside one area to trace it" },
  { id: "polygon", label: "Polygon", key: "P", title: "Draw a polygon point by point" },
  { id: "line", label: "Line", key: "L", title: "Draw a road / path" },
  { id: "pin", label: "Pin", key: "I", title: "Drop a labelled marker" },
];

const ICONS: Record<Tool, LucideIcon> = {
  select: MousePointer2,
  detect: ScanSearch,
  number: Hash,
  wand: WandSparkles,
  polygon: Pentagon,
  line: Spline,
  pin: MapPin,
};

/** Floating tool bar over the canvas (icon-only; tooltips carry name + shortcut). */
export function FloatingTools({ tool, onTool }: { tool: Tool; onTool: (t: Tool) => void }) {
  return (
    <nav aria-label="Tools" className="animate-rise absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-xl bg-tile p-1 shadow-[0_8px_24px_rgba(0,0,0,0.25)]">
      {TOOLS.map((t) => (
        <Tip key={t.id} label={t.label} keys={t.key} side="top">
        <button
          type="button"
          onClick={() => onTool(t.id)}
          aria-label={t.label}
          aria-pressed={tool === t.id}
          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg ${tool === t.id ? "bg-white text-ink" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
        >
          {(() => { const Icon = ICONS[t.id]; return <Icon className="size-4" aria-hidden />; })()}
        </button>
        </Tip>
      ))}
    </nav>
  );
}
