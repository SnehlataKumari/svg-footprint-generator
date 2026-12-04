import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

const TONES = {
  error: { cls: "border-danger/30 bg-danger/5 text-danger", Icon: CircleAlert },
  success: { cls: "border-success/30 bg-success/5 text-success", Icon: CircleCheck },
  warn: { cls: "border-warning/30 bg-warning/5 text-warning", Icon: TriangleAlert },
  info: { cls: "border-hairline bg-parchment text-ink-48", Icon: Info },
} as const;

/** A message in the dialog: what happened, in the right colour, with an icon. */
export function Notice({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  const { cls, Icon } = TONES[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`animate-fade flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-xs leading-relaxed ${cls}`}>
      <Icon className="mt-px size-4 shrink-0" />
      <div className="min-w-0 flex-1 break-words text-ink">{children}</div>
    </div>
  );
}
