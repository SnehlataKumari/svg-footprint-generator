import type { IconType } from "@/components/atoms/types";

/** Centered "nothing here yet" block: an icon, what it is, what to do next. */
export function EmptyState({ icon: Icon, title, children }: { icon: IconType; title: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-parchment text-ink-48">
        <Icon className="size-5" />
      </span>
      <p className="text-xs font-semibold text-ink">{title}</p>
      {children && <p className="text-xs leading-relaxed text-ink-48">{children}</p>}
    </div>
  );
}
