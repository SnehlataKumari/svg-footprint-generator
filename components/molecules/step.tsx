/** A numbered group in a multi-step dialog. */
export function Step({ n, title, hint, children }: { n: number; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5">
      <div className="flex items-center gap-2.5">
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white" aria-hidden>
          {n}
        </span>
        <h3 className="text-xs font-semibold text-ink">{title}</h3>
        {hint && <span className="text-[11px] text-ink-48">{hint}</span>}
      </div>
      <div className="space-y-2.5 pl-[30px]">{children}</div>
    </section>
  );
}
