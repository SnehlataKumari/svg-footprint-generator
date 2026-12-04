/** A keyboard key. `inverse` for dark surfaces (tooltips, hints), `light` for keycap on white (docs). */
export function Kbd({ children, tone = "light" }: { children: React.ReactNode; tone?: "light" | "inverse" }) {
  return (
    <kbd
      className={
        tone === "inverse"
          ? "rounded bg-white/15 px-1.5 py-px font-sans text-[11px] text-white/80"
          : "rounded border border-b-2 border-hairline bg-parchment px-1.5 py-px font-mono text-xs text-ink-80"
      }
    >
      {children}
    </kbd>
  );
}
