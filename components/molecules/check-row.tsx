"use client";

/** A labelled checkbox or radio that's a whole clickable row, tinted when on. */
export function CheckRow({
  checked,
  onChange,
  disabled,
  type = "checkbox",
  tone = "action",
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  type?: "checkbox" | "radio";
  tone?: "action" | "success";
  children: React.ReactNode;
}) {
  const on = tone === "success" ? "border-success/40 bg-success/5" : "border-action/40 bg-selected/60";
  return (
    <label
      className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs leading-snug text-ink ${disabled ? "cursor-default opacity-60" : "cursor-pointer"} ${checked && type === "radio" ? on : "border-hairline hover:bg-parchment/60"}`}
    >
      <input type={type} className="mt-0.5 shrink-0" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span className="min-w-0">{children}</span>
    </label>
  );
}
