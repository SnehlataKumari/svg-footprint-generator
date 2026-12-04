"use client";

import { Check, CircleAlert } from "lucide-react";
import { Badge } from "@/components/atoms/badge";
import type { IconType } from "@/components/atoms/types";

/**
 * A file slot that looks like what it is: dashed and inviting when empty, green
 * with the file's name once filled, red with the reason when it's wrong.
 * Click, keyboard (Enter / Space on the hidden input) or drop a file on it.
 */
export function FilePicker({
  icon: Icon,
  label,
  hint,
  accept,
  folder = false,
  disabled = false,
  optional = false,
  value,
  detail,
  problem,
  onFiles,
}: {
  icon: IconType;
  label: string;
  hint: string;
  accept?: string;
  /** Pick a whole folder instead of one file. */
  folder?: boolean;
  disabled?: boolean;
  optional?: boolean;
  /** What was picked ("plots.xlsx"); undefined while empty. */
  value?: string | null;
  detail?: string | null;
  problem?: string;
  onFiles: (files: File[]) => void;
}) {
  const state = problem ? "error" : value ? "ok" : "empty";
  return (
    <label
      onDragOver={(e) => !folder && !disabled && e.preventDefault()}
      onDrop={(e) => {
        if (folder || disabled) return;
        e.preventDefault();
        const files = [...e.dataTransfer.files];
        if (files.length) onFiles(files.slice(0, 1));
      }}
      className={`flex min-h-[88px] cursor-pointer flex-col gap-1.5 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-action/40 ${
        state === "error"
          ? "border-danger/60 bg-danger/5"
          : state === "ok"
            ? "border-success/40 bg-success/5"
            : "border-dashed border-hairline-strong hover:border-action hover:bg-selected/40"
      } ${disabled ? "pointer-events-none opacity-60" : ""}`}
    >
      <span className="flex items-center gap-2">
        <span
          className={`flex size-6 shrink-0 items-center justify-center rounded-md ${state === "error" ? "bg-danger/10 text-danger" : state === "ok" ? "bg-success/15 text-success" : "bg-parchment text-ink-48"}`}
        >
          {state === "ok" ? <Check className="size-3.5" aria-hidden /> : state === "error" ? <CircleAlert className="size-3.5" aria-hidden /> : <Icon className="size-3.5" />}
        </span>
        <span className="min-w-0 truncate text-xs font-semibold text-ink">{label}</span>
        {optional && <Badge>optional</Badge>}
        <span className="ml-auto shrink-0 text-[11px] font-semibold text-action">{value ? "Change" : folder ? "Choose folder" : "Choose file"}</span>
      </span>
      <span className={`text-[11px] leading-snug break-words ${problem ? "text-danger" : "text-ink-48"}`}>
        {problem ? (
          problem
        ) : value ? (
          <>
            <b className="font-semibold text-ink">{value}</b>
            {detail && <> · {detail}</>}
          </>
        ) : (
          hint
        )}
      </span>
      <input
        type="file"
        className="sr-only"
        accept={accept}
        multiple={folder}
        disabled={disabled}
        {...(folder ? { webkitdirectory: "", directory: "" } : {})}
        onClick={(e) => (e.currentTarget.value = "")}
        onChange={(e) => onFiles([...(e.target.files ?? [])])}
      />
    </label>
  );
}
