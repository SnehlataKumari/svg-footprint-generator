"use client";

/** Label on the left, slider in the middle, value on the right. */
export function Slider(props: { label: string; min: number; max: number; step?: number; value: number; format?: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <label className="grid grid-cols-[108px_minmax(0,1fr)_36px] items-center gap-2">
      <span className="truncate text-[11px] font-medium text-ink-48" title={props.label}>
        {props.label}
      </span>
      <input type="range" min={props.min} max={props.max} step={props.step ?? 1} value={props.value} onChange={(e) => props.onChange(Number(e.target.value))} className="min-w-0" />
      <span className="text-right text-[11px] font-medium text-ink tabular-nums">{props.format ? props.format(props.value) : props.value}</span>
    </label>
  );
}
