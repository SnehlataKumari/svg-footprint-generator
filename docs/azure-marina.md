# Azure Marina Residences — demo project

Fictional property explorer: **master plan → tower → floor → apartment**.
4 towers (A–D) × 8 floors × 6 apartments = 192 units, 12 layout types, 7 amenity pins.
Inventory, prices and statuses are demo data — label it as such on a public site.

## What is where

| Thing | Path |
|---|---|
| Project (scenes, shapes, categories) | `data/project.json` (open one; filed copies live in `data/projects/`) |
| Unit details by hotspot ID | `data/plot-details/azure-marina-residences.json` |
| **Excel — edit this** | `data/azure-marina-units.xlsx` (sheet *Units* is the one the editor reads) |
| Drawn artwork (original) | `public/media/plans` (32 floor plans + 12 layouts) |
| Photos (free licences) | `public/media/{masterplan,buildings,amenities}` — master plan = `masterplan/skyline.webp`, towers = `buildings/tower-{a..d}-photo.webp` |
| Credits / licences | `licenses/asset-sources.csv` |

IDs: building `BLDG-A`, floor band `A-F03`, unit `A-03-05` (tower, floor, unit).
The **hotspot ID is the only link** between a drawn shape and its Excel row.

## Run it

```bash
npm run dev            # editor at /editor, visitors at /   (port 3001; `next dev -p <port>` if taken)
npm run build && npm start   # production: viewer only, editor and write APIs off
```

## Change the inventory (Excel → map)

1. Edit `data/azure-marina-units.xlsx` (Units sheet). Statuses: Available, Booked, Blocked, Sold, Unassigned.
   Keep the `hotspotId` column. Extra columns (View, Price (AED)…) show on the unit card.
2. `/editor` → open any floor scene → *Plot details (Excel → Contentful)* → upload the file → *Save to local JSON*.
   (The file holds all 192 rows; rows for other floors are kept.)
3. The map colours and unit cards update. No project Save is needed for details.

Bulk editing without the UI also works: edit the JSON in `data/plot-details/`.

## Replace the demo images with real renders

Keep the shape IDs; in the editor use *Replace image* on a scene, then adjust outlines
(Select / Polygon / Wand / Auto-detect, or *Place reference…* + *Generate from reference…*).
Photos: `npm run assets:fetch -- --force` re-downloads; swap files in `public/media/` freely.
`npm run project:azure-marina` **regenerates everything** (artwork, project, details, Excel) and overwrites hand edits.

## Connect to a real system

- **CRM / Contentful:** each Excel row = one Contentful `unit` entry keyed by `hotspotId`
  (see README → *Plot details from Excel → Contentful*; env vars in `.example.env`). `GET /api/plot-details` returns the merged JSON for other front ends.
- **Hosting:** `npm run build` output is a normal Next.js app (Vercel etc.). Details JSON ships with it;
  with Contentful set up, status changes appear within a minute without a redeploy.
- **Embedding:** `<InteractiveMap>` (see `/examples`).

## Licences before you publish

The master plan and tower scenes are real photos of other places (Dubai Marina, Honolulu, Chicago, Frankfurt) with outlines placed by eye. Floor plans and layouts are still drawings — no free real ones exist.
Photos are CC0 / CC BY / CC BY-SA from Wikimedia Commons: show the creator credit (see the CSV)
and, for BY-SA, share adaptations alike. They depict unrelated places — do not present them as this project.
