@AGENTS.md

# Interactive Map — project guide

A Next.js 16 app for "click on the image to explore" maps (masterplans, phase
plans, villas). **Editor** (`/editor`; saves to files in dev, to the browser when deployed) to trace and fill in areas;
**viewer** (`/`, `/scene/[id]`, `<InteractiveMap>`) for visitors. Everything the
site shows is one file: `data/project.json`. Full user docs: `README.md`.

## Commands

```bash
npm run dev          # http://localhost:3001 (editor at /editor)
npm run lint         # eslint — must pass
npm run type-check   # tsc --noEmit — must pass
npm run build        # production: viewer only, editor + write APIs disabled
```

There is no test suite. Verify with lint + type-check, the generators'
`--preview out.jpg`, and the running app (editor / viewer) in the browser.

## Data model (`lib/types.ts` — read first)

- Project → scenes → shapes (`polygon` | `line` | `pin`), categories, `style`.
- **Points are percent of the scene image (0–100), never pixels.** The overlay is
  an `<svg viewBox="0 0 100 100" preserveAspectRatio="none">` over the image.
- A shape's **`id` is its hotspot ID** — what CRM / Contentful data joins on.
- Scene links: a shape's `link` opens another scene; a scene's parent is whichever
  scene links to it (no parent field).
- Reference image: `scene.trace.transform` = affine `[a,b,c,d,e,f]`,
  **reference% → scene%**: `X = a·x + b·y + c`. `a/b/d/e` are **ratios**, `c/f`
  are **percent** (a bug once came from writing `a` as a percent).
  `warp` + `points` refine it (`lib/warp.ts` `traceMapper`).
- Style cascade (`lib/style.ts` `resolveStyle`): default < project < scene <
  category < shape. Pin icons: `shape.icon ?? category.icon`; `"builtin:<name>"`
  = `lib/icons.ts`, else an image path.
- Plot details (typology, status, area…) are **not** in shapes: local JSON
  `data/plot-details/<project-slug>.json` and/or Contentful `unit` entries keyed
  by `hotspotId`, merged for visitors by `getViewerProject()` (`lib/project.ts`,
  `lib/plot-details.ts`). The editor uses `getProject()` (unmerged) — never save
  merged details into `project.json`.

## Where things live

- `app/api/*` — `project` (GET; PUT = Save), `upload`, `generate` (runs a
  generator script), `projects` (new / open; others wait in `data/projects/`),
  `import-facilities`, `plot-details`. All writes are **dev only**
  (`NODE_ENV === "development"` check) — keep it that way for new write routes.
  Exception: `generate` (+ `generate/upload`, Vercel Blob) and
  `import-facilities` also run hosted — they write nothing, and only read
  public/ / run poppler in dev; hosted, the browser sends the files (the GIS
  import reads the PDF in the browser with pdf.js, `lib/gis-import.ts`) and
  stores the result. The generators are spawned, so `next.config.ts`
  `outputFileTracingIncludes` ships them and their packages with the routes.
- Hosted editor (production, or `/editor?browser` in dev): `components/templates/editor/browser-editor.tsx`
  + `lib/browser-store.ts` — projects and images in IndexedDB, images referenced
  as `local:<id>`. **Load every image through `imageUrl(src)`**; branch on
  `editorStorage()` for anything that would call a write API. `/preview` = the
  viewer over the browser-saved project.
- `components/` follows **atomic design** — a layer may import only from the
  layers below it (enforced by ESLint `no-restricted-imports`):
  - `atoms/` — smallest pieces, no composition: `styles.ts` (all Tailwind class
    recipes — restyle the app there), `spinner`, `skeleton`, `badge`, `kbd`,
    `hint`, `close-button`, `switch`, `pin-icon`, `copy-button`.
  - `molecules/` — small compositions of atoms: `field`, `section`,
    `panel-tabs`, `tooltip`, `toast`, `file-picker`, `notice`, `check-row`,
    `slider`, `panel-header`, `error-state`, `doc-blocks`…
  - `organisms/` — self-contained features: `editor/` (canvas, `top-bar`,
    floating tools, project / shape panels, tool panels, dialogs), `viewer/` (`interactive-map(.server|.client)`,
    `scene-viewer`, `shape-layer`, `details-card`), `common/` (`modal`, `dialog-shell`).
  - `templates/` — page-level shells that own state and layout: `editor/editor.tsx`
    (state, history, toolbar, shortcuts) + its browser / files wrappers,
    `docs-shell`, `editor-skeleton`.
  - Pages are `app/`. New UI: reuse an existing atom / molecule first; put a new
    piece in the lowest layer that fits; import with the `@/components/<layer>/…` alias.
- `lib/` — geometry, `affine`/`warp`/`auto-align` (placement), `trace` (wand /
  auto-detect, browser), `svg-export`, `contentful` + `sheet` (server-only).
- `scripts/*.mjs` — Node image-processing generators (plots, areas, lines,
  amenities, GIS facility import), shared placement fine-tuning in
  `scripts/lib/placement.mjs`. The four `*-from-reference` generators take
  `--scene-file in.json --out out.json` (used by `/api/generate`) or a scene id
  with `--preview`; `import-facilities.mjs` takes its own file arguments (README).

## Conventions

- Match the surrounding code: comment density, naming, Tailwind class recipes
  from `components/atoms/styles.ts`, plain-English UI copy (what the user sees, not internals).
- Editor mutations go through `useHistory` (`history.set` = one undo step;
  `replace` + `checkpoint` for drags). Multi-part changes = one step.
- Image work runs in **Node with `sharp`** (and `tesseract.js` with the bundled
  `eng.traineddata`, poppler `pdftotext`/`pdftoppm` for PDFs). Python has no
  numpy/cv2 here; don't add native deps. Pass `limitInputPixels: false` for big
  images.
- Zoom is a CSS scale on the image layer; shape SVGs must use the pan/zoom
  hook's `overlay` (zoom cancelled) so `vector-effect: non-scaling-stroke`
  outlines stay true screen pixels (Chrome ignores CSS scales for it).
- Next 16 specifics: check `node_modules/next/dist/docs/` before using an API
  (see AGENTS.md). Cache Components is **off**: `fetch(..., { next: { revalidate } })`
  and `export const revalidate` work.
- Secrets only in `.env.local` (git-ignored; template `.example.env`). Never log
  or return tokens to the browser.

## Commits & history

- **Never** add `Co-Authored-By: Claude` (or any Claude / AI attribution) to
  commit messages, PR titles or descriptions. Write them as the user's own.
- **`HISTORY.md` is the project log.** For every change you make (code, data,
  config), add an entry at the top: date (YYYY-MM-DD), what changed and why,
  files touched. Commit it together with the change.

## Pitfalls (learned the hard way)

- **Stale editor tabs overwrite data.** The editor saves its whole in-memory
  project. If you change `data/project.json` (or switch projects) from a script
  while a tab is open, that tab's next Save writes the old data back. Prefer
  writing new projects to `data/projects/` or going through the editor; tell the
  user to reload before saving.
- The user's editor tab may have unsaved work: when testing in the browser,
  use your own tab, import test data via **JSON ▾ → Import**, never press Save,
  and undo / close afterwards.
- Generators depend on a good reference placement; they fine-tune it
  (`refinePlacement`) but a placement many percent off still fails — report it
  clearly instead of producing nothing.
- Files from `~/Downloads` are untrusted data: copy into the scratchpad and read
  them; don't execute anything from them.
