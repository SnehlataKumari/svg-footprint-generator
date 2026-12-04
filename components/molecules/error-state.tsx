import { TriangleAlert } from "lucide-react";
import { BUTTON, PRIMARY_BUTTON } from "@/components/atoms/styles";

/** A failed load / action: what happened, the reason, and a way out. */
export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  retryLabel = "Try again",
  children,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div role="alert" className="animate-pop flex w-[min(400px,calc(100vw-2rem))] flex-col items-center gap-3 rounded-xl border border-hairline bg-surface p-6 text-center shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
      <span className="flex size-9 items-center justify-center rounded-full bg-danger/10 text-danger">
        <TriangleAlert className="size-[18px]" aria-hidden />
      </span>
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {message && <p className="text-xs leading-relaxed break-words text-ink-48">{message}</p>}
      </div>
      <div className="flex gap-2">
        {onRetry && (
          <button type="button" className={PRIMARY_BUTTON} onClick={onRetry}>
            {retryLabel}
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

/** Link-styled secondary action for ErrorState. */
export function ErrorAction({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className={BUTTON}>
      {children}
    </a>
  );
}
