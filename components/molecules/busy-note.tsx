import { Spinner } from "@/components/atoms/spinner";

/** "Doing something…" status text with a spinner, for a footer or toolbar. */
export function BusyNote({ children }: { children: React.ReactNode }) {
  return (
    <span className="mr-auto flex items-center gap-2 text-xs text-ink-48">
      <Spinner className="size-3.5" />
      {children}
    </span>
  );
}
