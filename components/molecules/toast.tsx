"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { CloseButton } from "@/components/atoms/close-button";

export interface ToastMessage {
  message: string;
  error: boolean;
}

/**
 * A transient message at the bottom of the editor. The live region stays mounted
 * so screen readers announce each message (assertively for errors).
 */
export function Toast({ status, onDismiss }: { status: ToastMessage | null; onDismiss: () => void }) {
  return (
    <div role={status?.error ? "alert" : "status"} aria-live={status?.error ? "assertive" : "polite"} aria-atomic="true">
      {status && (
        <div
          key={status.message}
          className={`animate-toast fixed bottom-40 left-1/2 z-50 flex max-w-xl items-start gap-2.5 rounded-xl py-2.5 pr-2 pl-3.5 text-xs font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.25)] ${status.error ? "bg-danger" : "bg-tile"}`}
        >
          {status.error ? <CircleAlert className="mt-px size-4 shrink-0" aria-hidden /> : <CircleCheck className="mt-px size-4 shrink-0" aria-hidden />}
          <span className="min-w-0 py-px leading-snug break-words">{status.message}</span>
          <CloseButton size="sm" tone="inverse" label="Dismiss message" onClick={onDismiss} />
        </div>
      )}
    </div>
  );
}
