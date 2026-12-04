/** A bordered group inside a panel, with a numbered or lettered badge. */
export function Block({ badge, title, tone = "plain", children }: { badge?: string; title: string; tone?: "plain" | "success" | "action"; children: React.ReactNode }) {
  const bg = tone === "success" ? "border-success/30 bg-success/5" : tone === "action" ? "border-action/25 bg-selected/50" : "border-hairline bg-parchment/50";
  return (
    <section className={`space-y-2 rounded-xl border p-3 ${bg}`}>
      <h3 className="flex items-center gap-2 text-xs font-semibold text-ink">
        {badge && (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-semibold text-white" aria-hidden>
            {badge}
          </span>
        )}
        {title}
      </h3>
      {children}
    </section>
  );
}
