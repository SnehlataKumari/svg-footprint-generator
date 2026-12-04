"use client";

import { useId, useState } from "react";
import { INPUT, LABEL, ROW } from "@/components/atoms/styles";

/**
 * Text input that commits on blur / Enter instead of on every keystroke, so
 * typing a label is one undo step (and an id isn't renamed letter by letter).
 * Remount it (`key`) when the thing it edits changes.
 */
export function Field(props: {
  label: string;
  value: string;
  onCommit: (value: string) => void;
  multiline?: boolean;
  placeholder?: string;
  hint?: string;
}) {
  const [draft, setDraft] = useState(props.value);
  const [prev, setPrev] = useState(props.value);
  if (prev !== props.value) {
    // Changed from outside (undo, rename…): show the new value.
    setPrev(props.value);
    setDraft(props.value);
  }
  const commit = () => draft !== props.value && props.onCommit(draft);
  const common = {
    value: draft,
    placeholder: props.placeholder,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDraft(e.target.value),
    onBlur: commit,
  };
  const hintId = useId();
  const described = props.hint ? { "aria-describedby": hintId } : {};
  const hint = props.hint && (
    <span id={hintId} className={`block text-[11px] leading-snug text-ink-48 ${props.multiline ? "" : "pl-[72px]"}`}>
      {props.hint}
    </span>
  );
  if (props.multiline) {
    return (
      <div className="space-y-1">
        <label className="block space-y-1">
          <span className={LABEL}>{props.label}</span>
          <textarea {...common} {...described} rows={3} className={`${INPUT} h-auto resize-none py-1.5`} />
        </label>
        {hint}
      </div>
    );
  }
  return (
    <div className="space-y-1">
      <label className={ROW}>
        <span className={LABEL}>{props.label}</span>
        <input {...common} {...described} onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()} className={INPUT} />
      </label>
      {hint}
    </div>
  );
}
