"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";
import { INPUT } from "@/components/atoms/styles";

export type SelectOption = { value: string; label: string };

type Menu = { left: number; width: number; top?: number; bottom?: number; maxHeight: number };

/**
 * Dropdown that opens right under (or over) its field. Replaces the browser's
 * native <select>, whose popup can land far from the field and in a different
 * size. Arrow keys / Home / End / Enter / Escape work as on a native select.
 */
export function Select({
  value,
  options,
  onChange,
  disabled,
  className = "",
  placeholder = "Select…",
  "aria-label": ariaLabel,
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  "aria-label"?: string;
}) {
  const [menu, setMenu] = useState<Menu | null>(null);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const selected = options.find((o) => o.value === value);

  const open = () => {
    const r = button.current?.getBoundingClientRect();
    if (!r || disabled) return;
    const below = window.innerHeight - r.bottom - 8;
    const above = r.top - 8;
    const flip = below < 160 && above > below;
    setMenu({
      left: r.left,
      width: r.width,
      ...(flip ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }),
      maxHeight: Math.max(120, Math.min(280, flip ? above : below)),
    });
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
  };
  const close = () => {
    setMenu(null);
    button.current?.focus();
  };
  const pick = (v: string) => {
    if (v !== value) onChange(v);
    close();
  };

  // Close when the page scrolls / resizes (the menu is positioned in viewport
  // coordinates) or when clicking anywhere else.
  useEffect(() => {
    if (!menu) return;
    const away = (e: Event) => {
      if (e.target instanceof Node && (list.current?.contains(e.target) || button.current?.contains(e.target))) return;
      setMenu(null);
    };
    document.addEventListener("pointerdown", away);
    window.addEventListener("resize", away);
    window.addEventListener("scroll", away, true);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("resize", away);
      window.removeEventListener("scroll", away, true);
    };
  }, [menu]);

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active, menu]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!menu) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(options.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (options[active]) pick(options[active].value);
    } else if (e.key === "Tab") {
      setMenu(null);
    }
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={!!menu}
        aria-controls={menu ? listId : undefined}
        disabled={disabled}
        onClick={() => (menu ? close() : open())}
        onKeyDown={onKeyDown}
        className={`${INPUT} flex cursor-pointer items-center justify-between gap-1 text-left disabled:cursor-default disabled:opacity-40 ${className}`}
      >
        <span className={`truncate ${selected ? "" : "text-ink-48"}`}>{selected?.label ?? placeholder}</span>
        <ChevronDown className="size-3.5 shrink-0 text-ink-48" aria-hidden />
      </button>
      {menu &&
        createPortal(
          <ul
            ref={list}
            id={listId}
            role="listbox"
            // The portal still bubbles to a wrapping <label>; keep clicks here.
            onClick={(e) => e.stopPropagation()}
            className="apple-ui animate-fade fixed z-[100] overflow-y-auto rounded-lg border border-hairline-strong bg-surface p-1 text-xs text-ink shadow-[0_6px_20px_rgba(0,0,0,0.15)]"
            style={{ left: menu.left, top: menu.top, bottom: menu.bottom, minWidth: menu.width, maxWidth: 320, maxHeight: menu.maxHeight }}
          >
            {options.map((o, i) => (
              <li
                key={o.value}
                role="option"
                aria-selected={o.value === value}
                onPointerEnter={() => setActive(i)}
                onClick={() => pick(o.value)}
                className={`flex cursor-pointer items-center gap-1.5 rounded-md py-1.5 pr-2 pl-6 whitespace-nowrap ${i === active ? "bg-selected" : ""} relative`}
              >
                {o.value === value && <Check className="absolute left-1.5 size-3.5 text-action" aria-hidden />}
                {o.label}
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </>
  );
}
