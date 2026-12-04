"use client";

import { useState } from "react";
import { BUILTIN_ICONS, BUILTIN_PREFIX } from "@/lib/icons";
import { PinIcon } from "@/components/atoms/pin-icon";
import { BUTTON, LINK, SURFACE } from "@/components/atoms/styles";
import { uploadImage } from "@/lib/scene-image";

interface Props {
  /** Current icon ("builtin:<name>", an image path / URL) or none. */
  value?: string;
  /** Colour the built-in symbols are drawn on (the category's / pin's colour). */
  color: string;
  onChange: (icon: string | undefined) => void;
  onStatus: (message: string, error?: boolean) => void;
  /** Size of the button showing the current icon. */
  size?: number;
  /** Which side the menu opens towards. */
  align?: "left" | "right";
}

/**
 * Pick a pin icon: one of the built-in symbols (no files needed), your own
 * image, or none (the pin shows its label instead).
 */
export function IconPicker({ value, color, onChange, onStatus, size = 32, align = "left" }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const pick = (icon: string | undefined) => {
    onChange(icon);
    setOpen(false);
  };
  return (
    <div className="relative shrink-0">
      <button
        type="button"
        className="flex cursor-pointer items-center justify-center rounded-full hover:ring-2 hover:ring-action-focus"
        style={{ width: size, height: size }}
        onClick={() => setOpen((o) => !o)}
        aria-label="Choose an icon"
        aria-expanded={open}
        title="Choose an icon"
      >
        {value ? (
          <PinIcon icon={value} color={color} size={size} />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full border border-dashed border-hairline-strong text-[10px] text-ink-48">icon</span>
        )}
      </button>
      {open && (
        <div className={`absolute top-full z-40 mt-1.5 w-64 space-y-2.5 p-3 ${align === "right" ? "right-0" : "left-0"} ${SURFACE}`}>
          <div className="text-[11px] font-semibold text-ink">Built-in icons</div>
          <div className="grid grid-cols-6 gap-1.5">
            {Object.entries(BUILTIN_ICONS).map(([name, { label }]) => {
              const icon = BUILTIN_PREFIX + name;
              return (
                <button
                  key={name}
                  type="button"
                  title={label}
                  aria-label={label}
                  className={`flex cursor-pointer items-center justify-center rounded-full p-0.5 hover:bg-black/5 ${value === icon ? "ring-2 ring-action-focus" : ""}`}
                  onClick={() => pick(icon)}
                >
                  <PinIcon icon={icon} color={color} size={28} />
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 border-t border-hairline pt-2.5 text-xs">
            <label className={`${BUTTON} flex-1 ${busy ? "opacity-50" : ""}`}>
              {busy ? "Uploading…" : "Upload your own…"}
              <input
                type="file"
                accept="image/*"
                hidden
                disabled={busy}
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setBusy(true);
                  try {
                    pick((await uploadImage(file)).src);
                  } catch (err) {
                    onStatus((err as Error).message, true);
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
            <button type="button" className={LINK} onClick={() => pick(undefined)}>
              No icon
            </button>
          </div>
          <p className="text-[11px] leading-snug text-ink-48">Built-in symbols use this colour. No icon: the pin shows its name.</p>
        </div>
      )}
    </div>
  );
}
