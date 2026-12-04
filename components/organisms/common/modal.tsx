"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Renders a dialog at the top of the editor (inside `.apple-ui`, for its styles),
 * outside whatever panel opened it. Otherwise an ancestor that animates, clips or
 * stacks (side panels, tab content) traps the dim backdrop below the toolbar.
 * Only mount it after a user action (it needs the DOM).
 *
 * Keyboard: focus moves into the dialog, Tab stays inside it, Escape calls
 * `onClose`, and focus goes back to the control that opened it.
 */
export function Modal({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const items = () => Array.from(box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter((el) => el.offsetParent !== null);
    // The dialog's own autofocus wins; otherwise the first control.
    if (!box.current?.contains(document.activeElement)) items()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && close.current) {
        e.stopPropagation();
        close.current();
      } else if (e.key === "Tab") {
        const list = items();
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        const inside = box.current?.contains(document.activeElement);
        if (e.shiftKey && (document.activeElement === first || !inside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      opener?.focus?.();
    };
  }, []);

  if (typeof document === "undefined") return null;
  return createPortal(<div ref={box} className="contents">{children}</div>, document.querySelector(".apple-ui") ?? document.body);
}
