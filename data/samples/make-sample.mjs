import sharp from "sharp";
import fs from "node:fs";
const out = process.argv[2];
const W = 1600, H = 1000;
// 3 columns x 3 rows of villa plots + a park + a clubhouse, with roads between.
const plots = [];
let n = 1;
for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
  const x = 90 + c * 270, y = 90 + r * 210;
  plots.push({ id: `MT01-V${(n % 3) + 1}-${String(n++).padStart(3, "0")}`, x, y, w: 210, h: 150 });
}
const park = { x: 90, y: 740, w: 520, h: 200, label: "Park" };
const club = { x: 700, y: 740, w: 360, h: 200, label: "Clubhouse" };
const fills = ["#9bc79a", "#a7c8e0", "#e6c88f", "#d9a3a3"];
const dev = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#e9e3d3"/>
<rect x="0" y="${80}" width="${W}" height="14" fill="#c9c2b0"/>
${plots.map((p, i) => `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="10" fill="${fills[i % 4]}" stroke="#7d8a72" stroke-width="2"/>`).join("")}
<rect x="${park.x}" y="${park.y}" width="${park.w}" height="${park.h}" rx="14" fill="#7fb77e" stroke="#4f8a4e" stroke-width="3"/>
<rect x="${club.x}" y="${club.y}" width="${club.w}" height="${club.h}" rx="14" fill="#cfc3e6" stroke="#8a7bb0" stroke-width="3"/>
</svg>`;
const ref = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<rect width="${W}" height="${H}" fill="#e9e3d3"/>
<rect x="0" y="${80}" width="${W}" height="14" fill="#c9c2b0"/>
${plots.map((p, i) => `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="10" fill="${fills[i % 4]}" stroke="#222" stroke-width="4"/><rect x="${p.x + p.w / 2 - 62}" y="${p.y + p.h / 2 - 15}" width="124" height="30" rx="15" fill="#fff"/><text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 6}" font-family="Arial" font-weight="bold" font-size="17" text-anchor="middle" fill="#111">${p.id}</text>`).join("")}
<rect x="${park.x}" y="${park.y}" width="${park.w}" height="${park.h}" rx="14" fill="#7fb77e" stroke="#222" stroke-width="4"/>
<rect x="${club.x}" y="${club.y}" width="${club.w}" height="${club.h}" rx="14" fill="#cfc3e6" stroke="#222" stroke-width="4"/>
</svg>`;
await sharp(Buffer.from(dev)).jpeg({ quality: 90 }).toFile(`${out}/masterplan.jpg`);
await sharp(Buffer.from(ref)).png().toFile(`${out}/masterplan-reference.png`);
// a second scene (villa floor plan style)
const villa = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#f1ede2"/><rect x="120" y="100" width="960" height="600" fill="#fff" stroke="#555" stroke-width="6"/><rect x="120" y="100" width="480" height="300" fill="#e3eef7" stroke="#555" stroke-width="4"/><rect x="600" y="100" width="480" height="300" fill="#f7e9d4" stroke="#555" stroke-width="4"/><rect x="120" y="400" width="360" height="300" fill="#e8f3e3" stroke="#555" stroke-width="4"/></svg>`;
await sharp(Buffer.from(villa)).jpeg({ quality: 90 }).toFile(`${out}/villa-plan.jpg`);
// plot details CSV (hotspotId keyed)
const rows = ["hotspotId,zone,plotLabel,mdTypology,facadeOption,status,mdPlotArea,gfa,parking,confirmed"];
plots.forEach((p, i) => rows.push(`${p.id},Zone A,${p.id},${["4BR Villa","5BR Villa","3BR Townhouse"][i % 3]},Type${(i % 2) + 1},${["Available","Reserved","Sold"][i % 3]},${420 + i * 12},${310 + i * 8},${2 + (i % 2)},TRUE`));
fs.writeFileSync(`${out}/plot-details.csv`, rows.join("\n"));
fs.writeFileSync(`${out}/plots.json`, JSON.stringify([...plots, { id: "PARK", ...park }, { id: "CLUB", ...club }], null, 1));
console.log("ok");
