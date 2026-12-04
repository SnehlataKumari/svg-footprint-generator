import { Skeleton } from "@/components/atoms/skeleton";
import { Spinner } from "@/components/atoms/spinner";

/** The editor's frame as grey blocks: shown while the project loads, so the page
 *  doesn't jump when the real editor appears. */
export function EditorSkeleton({ label = "Loading editor…" }: { label?: string }) {
  return (
    <div className="apple-ui fixed inset-0 flex flex-col bg-canvas text-ink" aria-busy="true">
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-hairline bg-surface px-3">
        <Skeleton className="size-7" />
        <Skeleton className="h-4 w-24" />
        <div className="flex-1" />
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-20" />
        <Skeleton className="h-6 w-14" />
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="hidden w-[272px] shrink-0 space-y-2 border-r border-hairline bg-surface p-3 md:block">
          <Skeleton className="mb-3 h-5 w-32" />
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="h-7 w-full" />
          ))}
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-center">
          <div className="animate-fade flex items-center gap-2 text-xs text-ink-48">
            <Spinner />
            {label}
          </div>
        </div>
        <div className="hidden w-72 shrink-0 space-y-2 border-l border-hairline bg-surface p-3 md:block">
          <Skeleton className="mb-3 h-5 w-28" />
          <Skeleton className="h-7 w-full" />
          <Skeleton className="h-7 w-full" />
          <Skeleton className="h-7 w-2/3" />
        </div>
      </div>
    </div>
  );
}
