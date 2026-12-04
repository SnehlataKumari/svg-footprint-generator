/** Shared class recipes, so every floating control looks the same. Change the
 *  look of the whole app here. Colour tokens live in app/globals.css (@theme):
 *  black primary action, white / off-white surfaces, black ink, hairlines.
 *  Rounding: full pill = buttons, lg (8px) = inputs, xl (12px) = cards and panels. 1px borders, only very light shadows. */

export const SURFACE =
  "rounded-xl border border-hairline bg-surface text-ink shadow-[0_4px_16px_rgba(0,0,0,0.06)]";
export const PILL = `${SURFACE} flex h-9 items-center gap-2 px-3 text-sm`;
export const ICON_BUTTON =
  "flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-lg hover:bg-black/5 disabled:opacity-40";
export const BUTTON =
  "inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md border whitespace-nowrap border-hairline-strong bg-surface px-2.5 text-xs font-medium text-ink hover:bg-parchment disabled:cursor-default disabled:opacity-40 disabled:hover:bg-surface";
export const PRIMARY_BUTTON =
  "inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md whitespace-nowrap bg-action px-3 text-xs font-medium text-white hover:bg-action-focus disabled:cursor-default disabled:opacity-40 disabled:hover:bg-action";
/** Figma-style field: soft fill, no border until hovered, a 1px black border when focused. */
export const INPUT =
  "h-7 w-full min-w-0 rounded-md border border-transparent bg-parchment px-2 text-xs text-ink outline-none placeholder:text-ink-48 hover:border-hairline-strong focus:border-action focus:bg-surface focus:shadow-[0_0_0_3px_rgba(8,114,201,0.15)]";
export const LABEL = "text-[11px] font-medium text-ink-48";
/** Panel section: flat, divided by a hairline, never a nested card. */
export const SECTION = "space-y-2 border-b border-hairline px-3 py-3";
export const SECTION_TITLE = "text-xs font-semibold text-ink";
/** One property: label on the left, control on the right. */
export const ROW = "grid grid-cols-[64px_minmax(0,1fr)] items-center gap-2";
/** Segmented control (tool pickers, view switchers): soft track, raised white thumb. */
export const SEGMENTED = "inline-flex gap-0.5 rounded-md bg-parchment p-0.5";
export const SEGMENT = "cursor-pointer rounded px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-ink-48 hover:text-ink";
export const SEGMENT_ON = "cursor-pointer rounded bg-surface px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-ink shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.08)]";
/** Quiet toolbar button: no border until hovered. */
export const GHOST =
  "inline-flex h-7 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-xs font-medium text-ink hover:bg-black/5 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent";
/** Modal dialog panel: solid (no see-through), one soft shadow to lift it off the dimmed page. */
export const DIALOG =
  "animate-pop rounded-xl border border-hairline bg-surface text-ink shadow-[0_16px_48px_rgba(0,0,0,0.18)]";
/** Inline text action ("clear", "restart", "Download JSON"): blue, underlined on hover. */
export const LINK = "cursor-pointer text-xs font-semibold text-action hover:underline disabled:cursor-default disabled:opacity-40 disabled:no-underline";
/** The same, for a secondary action next to a primary one. */
export const LINK_MUTED = "cursor-pointer text-xs font-medium text-ink-48 hover:text-ink hover:underline disabled:cursor-default disabled:opacity-40";
/** Small explanatory text under a control. */
export const HINT = "text-[11px] leading-snug text-ink-48";
