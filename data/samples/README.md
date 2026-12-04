# Sample data for testing the editor

Open the editor in your browser (`/editor?browser`) so nothing touches `data/project.json`.

1. Projects → New project, then **Add scene** → `masterplan.jpg` (the scene image).
2. **Add reference image** → `masterplan-reference.png` (same render + lines + white "MT01-V1-001" labels).
3. **Place reference…** → Auto-align (or type X 50, Y 50, Width 100, Height 100) → Done.
4. **Generate from reference…** → tick *Numbered plots* → Generate → *Add 12 plots*.
5. **Add scene** → `villa-plan.jpg`; link a plot to it (Inspector → Opens scene).
6. Scene settings → **Plot details** → `plot-details.csv` (values match the allowed typologies / statuses).

`make-sample.mjs` regenerates the images: `node data/samples/make-sample.mjs data/samples` (needs `sharp`).
