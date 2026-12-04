"use client";

import gsap from "gsap";
import { useEffect, useRef } from "react";
import type { Category, Shape } from "@/lib/types";
import { CloseButton } from "@/components/atoms/close-button";
import { SURFACE } from "@/components/atoms/styles";

interface Props {
  shape: Shape;
  category?: Category;
  /** Title of the linked scene, if the shape links somewhere. */
  linkTitle?: string;
  onClose: () => void;
  onEnter: () => void;
}

/** Non-modal details panel for a clicked shape. Focus moves into it on open
 *  and back to the clicked shape on close; Escape closes (SceneViewer). */
export function DetailsCard({ shape, category, linkTitle, onClose, onEnter }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    if (ref.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.from(ref.current, { y: 16, opacity: 0, duration: 0.25, ease: "power2.out" });
    }
    return () => opener?.focus?.();
  }, [shape.id]);

  const info = Object.entries(shape.info ?? {});

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={shape.label || shape.id}
      tabIndex={-1}
      className={`absolute top-16 right-4 z-30 w-[min(22rem,calc(100%-2rem))] max-h-[calc(100%-5rem)] overflow-y-auto outline-none ${SURFACE}`}
    >
      {shape.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shape.image} alt="" className="h-40 w-full object-cover" />
      )}
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base leading-snug font-semibold">{shape.label || shape.id}</h2>
            {category && (
              <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-ink-48">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: category.color }} />
                {category.label}
              </span>
            )}
          </div>
          <CloseButton onClick={onClose} className="-mt-1 -mr-1" />
        </div>

        {shape.description && <p className="text-sm whitespace-pre-line text-ink-80">{shape.description}</p>}

        {info.length > 0 && (
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
            {info.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-ink-48">{k}</dt>
                <dd className="text-right font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="flex gap-2 pt-1">
          {shape.url && (
            <a href={shape.url} target="_blank" rel="noreferrer" className="flex-1 rounded-lg border border-hairline-strong px-3 py-2 text-center text-sm font-medium hover:bg-parchment">
              Open link ↗
            </a>
          )}
          {shape.link && (
            <button type="button" onClick={onEnter} className="flex-1 cursor-pointer rounded-lg bg-action px-3 py-2 text-sm font-medium text-white hover:bg-action-focus">
              {linkTitle ? `View ${linkTitle} →` : "View →"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
