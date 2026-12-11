# History

What changed in this project and why — newest first. Add an entry with every
change (see `CLAUDE.md` → Commits & history).

## 2026-12-11 — Scenes can play a looping video

A scene can now have an optional `video` (MP4 / WebM): it plays muted, on a loop,
over the scene image in the editor canvas and in the viewer / preview, with the
areas drawn on top. Made for façade clips from a fixed camera (the POC site's
Lumen Ridge towers), where the image is the clip's first frame and the areas
are traced on it. *Scene settings → Video* adds, replaces or removes it; the
hosted editor stores it in the browser like images, and backups include it.

Files: `lib/types.ts` (`Scene.video`), `lib/browser-store.ts` (videos counted
with a project's stored files), `lib/scene-image.ts` (`uploadVideo`),
`app/api/upload/route.ts` (accepts .mp4 / .webm), `components/atoms/scene-video.tsx`,
`components/organisms/editor/scene-video-field.tsx`, `project-panel.tsx`,
`canvas.tsx`, `viewer/scene-viewer.tsx`, README.

## 2026-12-04 — Azure Marina: real photos for the master plan and towers

The master plan and the four tower scenes were drawn illustrations; they now use
real, free-licensed photos from Wikimedia Commons. `fetch-assets.mjs` can pin an
exact `File:` title; the build script places the 4 building outlines on the Dubai
Marina skyline and 8 floor bands per tower photo (slanted to follow each building).
Old drawn master plan / tower images and the master plan trace image were removed.
Floor plans and layouts stay drawn (no usable free real ones exist). Pin spots
are indicative. Credits are in `licenses/asset-sources.csv`.

Also removed committed scene images no project references (cluster1, al-metlaa, icons, screenshots, 2048 / dubai / Unsplash pictures) and the unused hero / aerial / interior photos (and their fetch entries and credits).

Files: `scripts/fetch-assets.mjs`, `scripts/build-azure-marina.mjs`,
`docs/azure-marina.md`, `licenses/asset-sources.csv`, `public/media/masterplan/`,
`public/media/buildings/`, `data/projects/azure-marina-residences.json`.

## 2026-12-04 — "Azure Marina (editor build)": a project made in the editor, tested with Playwright
Built through the editor UI itself (Playwright-driven, not generated): new project,
all 37 scenes added from images (master plan, 4 tower elevations, 32 floor plans),
12 categories with colours / built-in icons, 4 tower polygons (3 drawn, 1 wand),
5 amenity pins, a promenade line, 4 × 8 floor bands, 192 unit polygons, 36 scene links,
then `data/azure-marina-units.xlsx` uploaded in *Plot details* (plots matched by
label and renamed to hotspot IDs `A-03-01…06`, status categories added, 192 rows
saved; 192 units match). It is now the open project; the full 37-scene generated project is filed
as `data/projects/azure-marina-residences.json` (open it from Project → Switch).
Files: `data/project.json`, `data/plot-details/azure-marina-editor-build.json`,
`public/scenes/eb-*.webp`. No source code changed.

## 2026-12-04 — Azure Marina Residences demo project (assets, data, Excel)
A complete, fictional property explorer built from the ICTReD-style brief:
master plan → 4 towers → 8 floors each (32 floor plans) → 6 units per floor
(192 units, 12 layout types). Original artwork is drawn by
`scripts/build-azure-marina.mjs` (SVG → sharp) from one geometry model, so
images, shapes and records agree; it also writes the project JSON, the unit
details JSON (keyed by hotspot ID, e.g. `A-03-05`) and `data/azure-marina-units.xlsx`.
`scripts/fetch-assets.mjs` downloads 11 free-licensed photos from Wikimedia
Commons (no API key) into `public/media/` and records creator / source / licence
in `licenses/asset-sources.csv`. The plot-details Excel upload now accepts
apartment typologies (Studio … Penthouse) besides villas. Docs:
`docs/azure-marina.md`. `exceljs` added as a dev dependency (generator only).
Files: `scripts/build-azure-marina.mjs`, `scripts/fetch-assets.mjs`,
`lib/plot-details.ts`, `data/**`, `public/media/**`, `licenses/`, `package.json`.

## 2026-12-04 — Shape labels no longer squeezed to one letter
Labels on the editor canvas were boxed to their shape, but the max width was
`w * k` percent of an already shape-sized box, so they collapsed to a sliver
showing only the first letter ("N"). The max width is now the shape's width
(`k * 100%` before the zoom cancel), so the ID shows in full and only ellipsizes
when it truly doesn't fit. Files: `components/organisms/editor/canvas.tsx`.

## 2026-12-04 — Dropdowns open next to their field
The browser's native `<select>` popup could open far from the field (bottom
right of the window, oversized). Replaced all seven with a new `Select`
molecule: a button that opens a listbox positioned under the field (flips above
near the bottom edge), with a tick on the current value and arrow / Home / End /
Enter / Escape keys. Files: `components/molecules/select.tsx` (new),
`shape-panel.tsx`, `tool-panels.tsx`, `plot-look.tsx`, `project-panel.tsx`,
`templates/editor/editor.tsx`.

## 2026-12-04 — Canvas labels stay inside their shapes
Shape labels (Labels switch / Number tool) were fixed-size pills centred on the
shape, so on small or closely packed plots they ran into each other. Each label
now sits in a box matching its shape's bounds and ellipsizes when the shape is
narrower than the text; zooming in reveals the full ID. Files: `components/organisms/editor/canvas.tsx`.

## 2026-12-04 — Top bar extracted into its own organism
The editor's top bar (brand, panel toggles, project / scene name and saved
chip, Labels switch, Align SVG, Facilities, undo / redo, JSON menu, preview,
save) moved out of `editor.tsx` into `components/organisms/editor/top-bar.tsx`.
It owns its hidden SVG file input and a small `PanelToggle`; the editor passes
state and callbacks, and the JSON menu's 17 handlers travel as one `jsonMenu`
object (`ComponentProps<typeof JsonMenu>`) instead of 17 props. `editor.tsx`
1,281 → 1,203 lines. Behaviour unchanged: the 43-step Playwright run and the
axe scan pass as before.
Files: `components/organisms/editor/top-bar.tsx` (new),
`components/templates/editor/editor.tsx`.

## 2026-12-04 — Playwright testing fixes + atomic-design folder structure
**Testing.** Drove the editor, viewer and docs in real Chromium with Playwright
(43 steps: load, scenes, tabs, sections, dialogs + focus trap, drawing, inspector,
tools, JSON, save / reload, missing-image error, responsive widths, viewer) and
scanned every page with axe. Fixed what it found: selected-row text below WCAG AA
contrast (now `text-action-focus`); the docs page (version pill and code-label
contrast, no `<h1>`, scrollable code blocks not keyboard-focusable); the
"Getting started" hint outside any landmark; field hints inside the `<label>`
(accessible name read "ID Unique in the scene…" — now `aria-describedby`);
preview button `aria-label` not matching its visible text; the inspector title
("4 Pt") and its Outline row; **narrow windows** (side panels now start closed
below 1100 / 800 px, the top bar compacts, so the canvas stays usable); `/preview`
loading and empty states now in a `<main>`.
**Structure.** `components/` is now atomic design — `atoms/` (styles, spinner,
skeleton, badge, kbd, hint, close-button, switch, pin-icon, copy-button),
`molecules/` (field, section, empty-state, panel-tabs, tooltip, toast, notice,
step, check-row, file-picker, slider, block, panel-header, error-state,
busy-note, doc-blocks), `organisms/` (`editor/`, `viewer/`, `common/` with modal
and dialog-shell), `templates/` (editor + wrappers, docs-shell, editor-skeleton).
Mixed files were split (feedback, fields, dialog, tool-ui, section); `uploadImage`
/ `slugify` moved to `lib/scene-image.ts`, `use-history` to `lib/`. All imports
rewritten (the embed paths are now `@/components/organisms/viewer/…`). ESLint
`no-restricted-imports` enforces the layering (a layer imports only from below).
Reuse: one `CloseButton`, `Kbd`, `Switch`, `Badge`, `Toast`, `BusyNote` instead of
copies; `FloatingTools` pulled out of the 1,250-line editor; link styles use the
`LINK` constants. CLAUDE.md, README and the docs page describe the new layout.

## 2026-12-04 — Consistency pass over every screen
Audited all editor panels, dialogs, popovers and the viewer / docs / examples
and brought them onto the same recipes. New shared pieces: `LINK`, `LINK_MUTED`
and `HINT` (components/ui.ts); `tool-ui.tsx` (`PanelHeader`, `Block`, `Hint`,
`Slider`, floating `PANEL`); `CheckRow` now also does radios and tints the
chosen one. Redone with them: the Wand, Auto-detect, Number and Generate panels
(icon header, numbered / lettered blocks, option rows instead of bare radios and
checkboxes, a labelled-slider grid), the Place-the-reference panel, Edit JSON
(now a `DialogShell` dialog inside `Modal`, so it traps focus and closes on
Escape), the icon picker popover and the JSON menu. Swept the whole app:
`border-black/…` → hairline tokens, text-[13px] → text-xs in the editor, every
underlined text button → one blue "link" style. Viewer details card: icon close
button, blue primary / outlined secondary buttons, tuned legend and tooltip.
Files: `components/ui.ts`, `components/editor/{tool-ui,dialog,tool-panels,
reference-panel,json-editor,icon-picker,editor,shape-panel,project-panel,canvas,
reference-pane}.tsx`, `components/viewer/{details-card,scene-viewer}.tsx`.

## 2026-12-04 — Import, plot details and scene facilities dialogs redesigned
The three GIS / plot dialogs were long unstructured forms with native file
inputs. They now share one system (`components/editor/dialog.tsx`):
`DialogShell` (icon + title + one-line context, scrolling body, footer with
status and buttons, a sliding progress bar while working; Escape / backdrop /
✕ close it except mid-import), `FilePicker` (drop-zone cards: dashed when empty,
green with file name and size once filled, red with the reason when wrong;
click, keyboard or drop), `Notice` (error / success / warning / info),
`Step` (numbered groups) and `CheckRow`. Import: name + 2×2 grid of files +
"carry over plots" + "N of 4 files added" counter. Plot details: three numbered
steps, a "What we found" panel with coloured counts, collapsible error list,
the row count on the save button. Same logic and API calls as before.
Files: `components/editor/dialog.tsx` (new), `import-facilities.tsx`,
`plot-details.tsx`, `scene-facilities.tsx`, `app/globals.css`.

## 2026-12-04 — Project tab cleaned up
The Project tab still had the old layout: Plot look ran flush against the panel
edge in its old styling, and the project switcher was a cramped card inside the
panel. Now: Project (title, start scene), Plot look (collapsed, with a proper
segmented control), Categories, and "Switch or import project" (collapsed) as
sections. The switcher is a list with an Open link and a hover-only delete
button per project, an inline "New project name + Create" row, and an "Import
from GIS files" button. Start scene is disabled with a hint when there are no
scenes; dropdown text no longer runs into its arrow.
Files: `components/editor/project-switcher.tsx`, `plot-look.tsx`,
`project-panel.tsx`, `app/globals.css`.

## 2026-12-04 — Editor redesign: blue accent, scene thumbnails, grouped sections
The black-only look read as harsh and flat, so the editor now follows how
Figma's own editor is organised (researched; Figma's UI3 write-up and user
feedback argued against floating panels that waste canvas, so panels stay
docked): one blue (#0872c9, white text passes AA) for selection, focus and the
primary action; light-blue selected rows; scene list with thumbnails and shape
counts (list scrolls, capped height); collapsible titled sections (`Section`)
instead of one long form — Scene, Tracing & plot data, Project, Categories on
the left; Identity, Appearance, Link & content, Advanced in the inspector; shape
list with a type icon in the shape's colour; real empty states (`EmptyState`);
top bar with icons (Align SVG, Facilities, Labels) and a Saved / Unsaved chip;
dotted canvas background; lighter tool hint pill; inputs get a soft blue focus
ring.
Files: `components/editor/section.tsx` (new), `project-panel.tsx`,
`shape-panel.tsx`, `editor.tsx`, `canvas.tsx`, `components/ui.ts`,
`app/globals.css`.

## 2026-12-04 — Animations, error handling, loaders and accessibility
Loaders: shared `Spinner` / `Skeleton` / `ErrorState` / `EditorSkeleton`
(`components/feedback.tsx`); the hosted editor shows a skeleton of its frame
while the project opens and a proper error card with Retry if browser storage
fails; Save shows a spinner and "Saving…"; "Add scene" shows a spinner while
uploading; the viewer's image fades in and shows a Retry card if the image
fails (the editor canvas does the same — it used to stay blank on a 404).
Errors: `app/error.tsx` (uses Next 16's `retry` prop) and `app/global-error.tsx`;
Save now also catches network failures and says the changes are still there;
the map client's load error uses the same card.
Motion: toast slides in with an icon and a dismiss button, dialogs pop in
(`DIALOG` + `animate-pop`), skeleton shimmer; every animation is switched off
under `prefers-reduced-motion` (rule now global, not just the editor).
Accessibility: dialogs trap focus, close on Escape and give focus back
(`Modal`); tabs use roving tabindex + arrow/Home/End and are tied to their
panels; `header` / `aside` / canvas `region` landmarks and a "Skip to map
canvas" link; the toast is a live region (assertive for errors); labels for the
search box and colour pickers; `aria-current` on the scene list and
`aria-pressed` on the shapes list; visible focus ring on text fields.
Not added: route-level `loading.tsx` — in headless Chromium it kept the
fallback on screen; the editor page loads local data in milliseconds anyway.
Not done: drawing and moving shapes by keyboard (shapes can still be selected
and edited from the Shapes list).
Files: `components/feedback.tsx` (new), `app/error.tsx`, `app/global-error.tsx`
(new), `components/editor/{modal,tabs,editor,canvas,browser-editor,project-panel,
shape-panel,project-switcher}.tsx`, `components/viewer/{scene-viewer,
interactive-map.client}.tsx`, `components/ui.ts`, `app/globals.css`.

## 2026-12-04 — Editor layout and type tuned to Figma's own UI
The editor looked scattered, so panels now follow Figma's editor conventions:
12px / 11px Inter with medium and semibold weights, label-left / control-right
property rows (`ROW`), flat sections divided by hairlines (`SECTION`,
`SECTION_TITLE`) instead of nested cards, soft-fill 28px inputs that get a 1px
black border on focus, 6px-radius buttons (pills dropped inside the tool),
Figma-style segmented controls (soft track, raised white thumb), text tabs, 28px
list rows with a neutral selected state, a dark floating tool bar with a white
active tool, and a 272px left panel. Single-line `Field`s now put the label on
the left; multi-line ones stay stacked.
Files: `components/ui.ts`, `app/globals.css`, `components/editor/fields.tsx`,
`tabs.tsx`, `editor.tsx`, `project-panel.tsx`, `shape-panel.tsx`.

## 2026-12-04 — Figma look from getdesign.md/figma (replaces the Linear dark theme)
Switched from the Linear dark theme to the Figma design system: white
surfaces, off-white panels (#f7f7f5), black ink, black primary action,
1px #e6e6e6 hairlines, pill buttons, 8px inputs, 12px cards/panels, very light
shadows on floating panels and dialogs. Mostly the tokens in `app/globals.css`
(`color-scheme: light`), plus the recipes in `components/ui.ts`; the white
tints added for dark mode were turned back into black tints. Inter kept in
place of figmaSans. Status colours back to the light-theme values.
Files: `app/globals.css`, `components/ui.ts`, editor / docs / examples
components that carry hover and divider tints.

## 2026-12-04 — Dark theme from getdesign.md/linear.app
Moved the whole app to the Linear design system: near-black canvas (#010102), a
surface ladder (#0f1011 / #141516 / #18191a), 1px hairlines (#23252a), light
text (#f7f8f8 / #d0d6e0 / #8a8f98), lavender accent (#5e6ad2, hover #828fff),
8px buttons/inputs, 12px cards/panels, no drop shadows. Done mostly by
re-pointing the colour tokens in `app/globals.css` (+ `color-scheme: dark`),
then swapping hard-coded light classes (`bg-white` → `bg-surface`,
`bg-black/N` and `border-black/N` → white tints, scrims darker). Fonts stay
Inter (a suggested substitute for Linear's own). Status colours lightened for
contrast on dark.
Files: `app/globals.css`, `components/ui.ts`, editor / docs / examples / viewer
components that used white or black tints (`editor.tsx`, `canvas.tsx`,
`shape-panel.tsx`, `project-panel.tsx`, `tool-panels.tsx`, dialogs, `docs-shell.tsx`, …).

## 2026-12-04 — Restyle: Figma + Linear look
Dropped the Apple-style look (pills, frosted glass, big radii) for a flat
editor look: neutral panels, 1px hairlines, 6–8px radii, solid surfaces, one
blue accent, medium-weight labels. Done in the tokens and shared recipes, then
the remaining hard-coded pills / blurs were swapped. Dark mode not done yet.
Files: `app/globals.css`, `components/ui.ts`, and radius / blur class swaps in
`components/editor/*`, `components/viewer/*`, `components/docs/*`, `app/*`.

## 2026-12-04 — Alignment warning and review mode

- **Alignment warning:** after Auto-align the editor now says when the result can't be trusted — the reference landed mostly outside the image, it was matched by edges only (the pictures didn't correlate), or the similarity is low — and points to matching points. `placementWarning()` in `lib/auto-align.ts`, used by `editor.tsx` (shown as a red message). A good match keeps the normal message.
- **Review mode:** when generated shapes are waiting to be added, the banner has a Review row: "Compare on reference" (switches to the Overlay view) and "Nudge all" arrows that shift every pending shape by 0.1% (Shift = 0.5%) before you add them, to fix small offsets.

## 2026-12-04 — End-to-end test with sample data; bug fixes

- **Sample data:** `data/samples/` (master plan, reference with labelled plots, villa plan, plot-details CSV, generator script, README). Ran the whole flow in the browser editor: add scene → reference → auto-align → generate 12 plots → draw polygon / pin / line → link scenes → categories → plot details import → save → viewer (details card + scene link).
- **Fixed:** "Place the reference first" showed forever when the reference fits exactly on top (default transform) — new `trace.placed` flag (`lib/types.ts`, `editor.tsx`); the "N plots found — Add / Discard" banner rendered as a giant circle in side-by-side mode; dialogs opened from a side panel were trapped under the toolbar (new `modal.tsx` portal for Plot details, Facilities, GIS import); re-picking the same fixed spreadsheet did nothing (file inputs now reset on click); duplicate file name and stale `file:` styles in the file pickers; uploaded images are copied into the browser store so editing the original file can't break them (`lib/browser-store.ts`); tooltips hidden from screen readers; "1 plots" plural.

## 2026-12-04 — Editor UI refresh (Apple-style design language)

- **UI:** one blue accent (`#0066cc`) for every interactive element, parchment /
  white surfaces, near-black ink, hairline borders, no card shadows. Pill
  buttons and segmented controls, rounded inputs with a blue focus ring, frosted
  toolbar, pill toasts / banners, press-scale (0.96) on buttons, slim scrollbars.
  Selection outline on the canvas is now the same blue.
- Tokens live in `app/globals.css` (`@theme`, `.apple-ui`, `.frosted`); class
  recipes in `components/ui.ts` (new `SEGMENTED` / `SEGMENT` / `SEGMENT_ON`).
- Follow-up: tightened spacing (smaller buttons, inputs, panel gaps, dialog padding).
- UX restructure (Figma / Photopea style): vertical icon tool rail beside the canvas (tooltips show name + shortcut; replaces the duplicated tool buttons in the toolbar and sub-bar); top bar shows project / scene; the sub-bar is now a context strip (active tool, hint, area count); the Export group moved into the JSON menu (added "Download paths as JSON"). Files: `editor.tsx`, `tool-panels.tsx`.
- Side panels collapse: toggle buttons in the top bar, shortcuts `[` (project panel) and `]` (shapes panel).
- Redesigned from a Claude Design canvas: floating bottom tool bar (replaces the tool rail), white top bar (project / scene, save status, Labels switch, ghost buttons, icon undo/redo), light canvas, dark tool-hint chip top-left, context strip only in reference mode, scene list active row tinted blue. Files: `editor.tsx`, `canvas.tsx`, `reference-pane.tsx`, `project-panel.tsx`, `ui.ts` (new `GHOST`).
- Tabbed side panels: left = Scenes (list + scene settings) | Project (project, look, categories); right = Inspector | Shapes. Selecting a shape opens the Inspector, deselecting returns to the list. New `components/editor/tabs.tsx`; edits in `project-panel.tsx`, `shape-panel.tsx`.
- Proper icons: added `lucide-react` (pure JS) and replaced the hand-drawn SVGs and text glyphs (✎ ⬇ ⧉ ✕ ▾ ⤢ ↶ ↷ ✓ →, emoji) in the tool bar, top bar, JSON menu, zoom controls, dialogs and panels.
- Colour tokens everywhere: every stray Tailwind palette colour (neutral, sky, red, emerald, amber, violet) in the editor, viewer chrome and docs now uses the design tokens (`ink`, `ink-48`, `parchment`, `tile`, `hairline`, `action`); new status tokens `danger` / `success` / `warning` in `app/globals.css`, used only for errors, success and warnings. The on-image markers on the canvas (amber, fuchsia, lime) stay, because they must stand out against any photo.
- Typography, tooltips and motion: Inter (next/font) with tight tracking, 13px editor base, tabular numbers; new `Tip` tooltip (name + shortcut, hover delay, keyboard focus) on the tool bar, top bar and zoom controls; panels collapse with a width animation; dialogs fade + pop, toasts/banners/tool bar slide in, tab content fades; all motion off for `prefers-reduced-motion`. Files: `layout.tsx`, `globals.css`, `components/editor/tooltip.tsx`, `editor.tsx` and the dialogs/panels.
- Header + QA pass: full-width header with the "Map Editor" name and logo mark; solid dialog panels (`DIALOG` in `ui.ts`) instead of see-through; one 13px text size across editor panels; section headings use the label style; viewer zoom / back controls use icons; copy that mentioned the old `JSON ▾` button updated.
- Second QA pass (reference mode, dialogs, tools): buttons never wrap their label; native file pickers styled as pills; "1 plot" plural fixed; reference panel solid white on a parchment column (was muddy on dark); tool bar centred over the whole canvas area (not one pane); tool hint chip moved above the tool bar (was hidden behind panels), toasts above it; tool panels leave room for the tool bar; reference captions use the dark pill style; sub-bar labels no longer wrap.
- Fixed the hydration warning when moving from `/editor?browser` to `/editor` in one tab: the dev editor now resets the storage mode (`components/editor/files-editor.tsx`, used by `app/editor/page.tsx`). Checked the Wand tool in the dev editor (nothing saved).
- **Files:** `app/globals.css`, `components/ui.ts`, `components/editor/*.tsx`.

## 2026-11-19 — Add the project's data spreadsheet for reference

- **Data:** `data/new-project-data.xlsx` added, copied from
  `interactive-al-metlaa-poc/data/`, so the team can see our data. Sheets:
  Areas (one row per clickable area: status, zone type, typology, area,
  price…), Columns, Options (filter values + colours), Scenes. It is the
  website project's `import-excel` format; nothing in this repo reads it.

## 2026-11-19 — Publish the "New project" map; hosted editor opens with it

- **Data:** `data/project.json` is now the "New project" map (12 scenes,
  categories incl. status categories, 2 297 plot details), imported from a
  hosted-editor backup and edited in the editor.
- **Images:** the backup's browser-stored images (`local:…` links, which only
  work in the browser that made them) were saved to `public/scenes/`
  (`city*.jpg/webp`, `building1.jpg`, `floorplan1–3.jpg`, `villa1.jpg`,
  `ncr.webp`, `andrew-stutesman-…-1-.jpg`, `india.jpg`) and the project now
  points at `/scenes/<file>`.
- **Hosted editor:** on a browser with nothing saved yet, `/editor` now opens
  the deployed `data/project.json` instead of an empty project
  (`app/editor/page.tsx`, `components/editor/browser-editor.tsx`,
  `lib/browser-store.ts` `openedProject(starter)`). Browsers that already
  have a saved project keep opening theirs.
- **Known issue:** the plot details are keyed `C3-001`-style, but the shapes
  are named `c1-A-001`-style, so no details show on the map yet.
- **Docs:** `CLAUDE.md` — no Claude co-author lines in commits; keep this file.
