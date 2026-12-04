/** A small count / tag next to a label ("12", "optional"). */
export function Badge({ children }: { children: React.ReactNode }) {
  return <span className="rounded bg-parchment px-1.5 text-[10px] font-medium text-ink-48">{children}</span>;
}
