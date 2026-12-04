"use client";

/** An on/off switch. Children (icon + label) render before the track; the whole thing is one button. */
export function Switch({ checked, onChange, children, className = "" }: { checked: boolean; onChange: (v: boolean) => void; children?: React.ReactNode; className?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`flex h-7 shrink-0 cursor-pointer items-center gap-2 rounded-md px-2 text-xs font-medium hover:bg-black/5 ${className}`}
    >
      {children}
      <span className={`relative h-4 w-7 rounded-full transition-colors duration-150 ${checked ? "bg-action" : "bg-black/20"}`} aria-hidden>
        <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${checked ? "left-[14px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}
