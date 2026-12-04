// Builds the "Azure Marina Residences" demo project from one geometry model, so
// every picture and every record agree:
//
//   (master plan + tower scenes use the real photos fetched by scripts/fetch-assets.mjs)
//   public/media/plans/floor-{a..d}-{01..08}.webp   32 floor plans
//   public/media/plans/layout-<template>.webp       12 apartment layouts
//   data/projects/azure-marina-residences.json      the editor / viewer project
//   data/plot-details/azure-marina-residences.json  unit details by hotspot ID
//   data/azure-marina-units.xlsx                    the same details as Excel
//
//   node scripts/build-azure-marina.mjs
//
// Floor plans and layouts are original drawings (SVG, rendered with sharp); the master
// plan and towers are real photos (credits in licenses/asset-sources.csv). The inventory is fictional demo data.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import ExcelJS from "exceljs";

const ROOT = process.cwd();
const TITLE = "Azure Marina Residences";
const SLUG = "azure-marina-residences";
const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";
const out = (...p) => path.join(ROOT, ...p);
const pct = (v, total) => Math.round((v / total) * 10000) / 100;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

async function writeImage(file, svg, w, h, { png = false } = {}) {
  await mkdir(path.dirname(file), { recursive: true });
  const img = sharp(Buffer.from(svg), { density: 72 }).resize(w, h);
  await (png ? img.png() : img.webp({ quality: 84 })).toFile(file);
}

// ───────────────────────────── model ─────────────────────────────
const TOWERS = [
  { key: "a", name: "Tower A", accent: "#2b7de9", facade: "Type1", name2: "Azure" },
  { key: "b", name: "Tower B", accent: "#e8743b", facade: "Type2", name2: "Coral" },
  { key: "c", name: "Tower C", accent: "#d4a537", facade: "Type3", name2: "Dune" },
  { key: "d", name: "Tower D", accent: "#1f9d8b", facade: "Type4", name2: "Pearl" },
];
const FLOORS = 8;

/** Apartment templates: class decides the room layout, `pos` which footprint it sits in. */
const TEMPLATES = [
  { id: "ST-A", cls: "ST", pos: "mid", typ: "Studio", beds: 0, baths: 1, area: 46 },
  { id: "1B-A", cls: "1B", pos: "mid", typ: "1 Bedroom", beds: 1, baths: 1, area: 68 },
  { id: "1B-B", cls: "1B", pos: "mid", typ: "1 Bedroom", beds: 1, baths: 2, area: 74, flip: true },
  { id: "2B-A", cls: "2B", pos: "mid", typ: "2 Bedroom", beds: 2, baths: 2, area: 104 },
  { id: "2B-B", cls: "2B", pos: "corner", typ: "2 Bedroom", beds: 2, baths: 2, area: 118 },
  { id: "2B-C", cls: "2B", pos: "corner", typ: "2 Bedroom", beds: 2, baths: 2, area: 126, flip: true },
  { id: "2B-D", cls: "2B", pos: "corner", typ: "2 Bedroom", beds: 2, baths: 3, area: 134, swap: true },
  { id: "3B-A", cls: "3B", pos: "corner", typ: "3 Bedroom", beds: 3, baths: 3, area: 168 },
  { id: "3B-B", cls: "3B", pos: "corner", typ: "3 Bedroom", beds: 3, baths: 3, area: 176, flip: true },
  { id: "3B-C", cls: "3B", pos: "corner", typ: "3 Bedroom", beds: 3, baths: 4, area: 188, swap: true },
  { id: "PH-1", cls: "PH", pos: "corner", typ: "Penthouse", beds: 3, baths: 4, area: 232 },
  { id: "PH-2", cls: "PH", pos: "corner", typ: "Penthouse", beds: 4, baths: 5, area: 268, flip: true },
];
const TPL = Object.fromEntries(TEMPLATES.map((t) => [t.id, t]));

/** Unit slots on a floor: footprint in floor-plan pixels (2000 × 1200 canvas). */
const FP = { W: 2000, H: 1200 };
const SLOTS = [
  { n: 1, x: 160, y: 200, w: 620, h: 340, pos: "corner", side: "north", mirror: false },
  { n: 2, x: 780, y: 200, w: 440, h: 340, pos: "mid", side: "north", mirror: false },
  { n: 3, x: 1220, y: 200, w: 620, h: 340, pos: "corner", side: "north", mirror: true },
  { n: 4, x: 160, y: 660, w: 620, h: 340, pos: "corner", side: "south", mirror: false },
  { n: 5, x: 780, y: 660, w: 440, h: 340, pos: "mid", side: "south", mirror: false },
  { n: 6, x: 1220, y: 660, w: 620, h: 340, pos: "corner", side: "south", mirror: true },
];

/** Which template sits in which slot on which floor. */
function templateFor(floor, slot) {
  if (slot.pos === "mid") return ["ST-A", "ST-A", "1B-A", "1B-A", "1B-B", "1B-B", "2B-A", "2B-A"][floor - 1];
  const north = slot.side === "north";
  if (floor === 8) return north ? "PH-1" : "PH-2";
  if (floor <= 2) return north ? "2B-B" : "2B-C";
  if (floor <= 4) return north ? "2B-D" : "3B-A";
  return north ? "3B-B" : "3B-C";
}

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n) => String(n).padStart(2, "0");
const unitId = (t, f, n) => `${t.key.toUpperCase()}-${pad(f)}-${pad(n)}`;

const UNITS = [];
{
  const rand = rng(20260412);
  for (const t of TOWERS)
    for (let f = 1; f <= FLOORS; f++)
      for (const s of SLOTS) {
        const tpl = TPL[templateFor(f, s)];
        const r = rand();
        // lower floors sell first; a few holds; everything above floor 6 mostly open
        const soldBias = 0.34 - f * 0.03;
        const status = r < soldBias ? "Sold" : r < soldBias + 0.14 ? "Booked" : r < soldBias + 0.18 ? "Blocked" : "Available";
        const seaView = s.side === "south";
        const rate = 17500 + f * 520 + (seaView ? 1900 : 0) + TOWERS.indexOf(t) * 250;
        UNITS.push({
          id: unitId(t, f, s.n),
          tower: t, floor: f, slot: s, tpl, status,
          price: Math.round((tpl.area * rate) / 5000) * 5000,
          view: seaView ? "Marina & sea" : "Courtyard & city",
          handover: "Q4 2028",
        });
      }
}

// ───────────────────────────── layouts ─────────────────────────────
// Rooms as columns × rows of fractions of the unit footprint. y = 0 is the corridor
// side (entry), y = 1 the facade (balcony). Kinds: "bal" balcony, "wet" bathroom.
const ROOM_SPECS = {
  ST: { mid: [
    { w: 0.3, rows: [["ENTRY", 0.25], ["BATH", 0.3, "wet"], ["KITCHEN", 0.45]] },
    { w: 0.7, rows: [["STUDIO LIVING / SLEEP", 0.76], ["BALCONY", 0.24, "bal"]] },
  ] },
  "1B": { mid: [
    { w: 0.32, rows: [["ENTRY", 0.2], ["BATH", 0.28, "wet"], ["KITCHEN", 0.52]] },
    { w: 0.68, rows: [["LIVING / DINING", 0.46], ["BEDROOM", 0.32], ["BALCONY", 0.22, "bal"]] },
  ] },
  "2B": {
    mid: [
      { w: 0.28, rows: [["ENTRY", 0.18], ["BATH", 0.27, "wet"], ["BED 2", 0.55]] },
      { w: 0.4, rows: [["KITCHEN", 0.28], ["LIVING / DINING", 0.5], ["BALCONY", 0.22, "bal"]] },
      { w: 0.32, rows: [["BATH", 0.25, "wet"], ["MASTER", 0.53], ["BALCONY", 0.22, "bal"]] },
    ],
    corner: [
      { w: 0.22, rows: [["ENTRY", 0.2], ["BATH", 0.3, "wet"], ["KITCHEN", 0.5]] },
      { w: 0.3, rows: [["LIVING / DINING", 0.72], ["BALCONY", 0.28, "bal"]] },
      { w: 0.24, rows: [["BED 2", 0.72], ["BALCONY", 0.28, "bal"]] },
      { w: 0.24, rows: [["BATH", 0.25, "wet"], ["MASTER", 0.5], ["BALCONY", 0.25, "bal"]] },
    ],
  },
  "3B": { corner: [
    { w: 0.17, rows: [["ENTRY", 0.2], ["BATH", 0.3, "wet"], ["KITCHEN", 0.5]] },
    { w: 0.26, rows: [["LIVING / DINING", 0.72], ["BALCONY", 0.28, "bal"]] },
    { w: 0.19, rows: [["BED 2", 0.72], ["BALCONY", 0.28, "bal"]] },
    { w: 0.17, rows: [["BED 3", 0.72], ["BALCONY", 0.28, "bal"]] },
    { w: 0.21, rows: [["BATH", 0.25, "wet"], ["MASTER", 0.5], ["BALCONY", 0.25, "bal"]] },
  ] },
  PH: { corner: [
    { w: 0.16, rows: [["ENTRY", 0.2], ["BATH", 0.3, "wet"], ["KITCHEN", 0.5]] },
    { w: 0.28, rows: [["LIVING / DINING", 0.6], ["SKY TERRACE", 0.4, "bal"]] },
    { w: 0.19, rows: [["BED 2", 0.6], ["SKY TERRACE", 0.4, "bal"]] },
    { w: 0.17, rows: [["STUDY / BED 3", 0.6], ["SKY TERRACE", 0.4, "bal"]] },
    { w: 0.2, rows: [["BATH", 0.25, "wet"], ["MASTER", 0.45], ["SKY TERRACE", 0.3, "bal"]] },
  ] },
};

/** SVG group drawing a template's rooms inside (x, y, w, h). `facadeDown`: facade at the bottom. */
function drawUnit(tpl, x, y, w, h, { facadeDown = true, mirror = false, labels = true, fs = 16 } = {}) {
  let cols = ROOM_SPECS[tpl.cls][tpl.pos] ?? ROOM_SPECS[tpl.cls].corner;
  if (tpl.swap) cols = [...cols].reverse();
  const flipX = (tpl.flip ? 1 : 0) ^ (mirror ? 1 : 0);
  if (flipX) cols = [...cols].reverse();
  let g = "";
  let cx = 0;
  for (const col of cols) {
    const cw = col.w * w;
    let cy = 0;
    for (const [name, fh, kind] of col.rows) {
      const rh = fh * h;
      const rx = x + cx;
      const ry = facadeDown ? y + cy : y + h - cy - rh;
      const fill = kind === "bal" ? "#dbeaf5" : kind === "wet" ? "#e6e1d8" : "#f7f4ee";
      g += `<rect x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${cw.toFixed(1)}" height="${rh.toFixed(1)}" fill="${fill}" stroke="#6b665c" stroke-width="2"${kind === "bal" ? ' stroke-dasharray="8 5"' : ""}/>`;
      if (labels && cw > fs * 3 && rh > fs * 1.4) {
        const words = name.split(" ");
        const line = words.length > 2 && cw < fs * 9 ? [words.slice(0, 2).join(" "), words.slice(2).join(" ")] : [name];
        line.forEach((t, i) => {
          g += `<text x="${(rx + cw / 2).toFixed(1)}" y="${(ry + rh / 2 + fs * 0.35 + (i - (line.length - 1) / 2) * fs * 1.1).toFixed(1)}" font-family="${FONT}" font-size="${fs}" letter-spacing="1" text-anchor="middle" fill="#5d584e">${esc(t)}</text>`;
        });
      }
      // a door swing on the entry / a fixture on bathrooms keeps it looking like a plan
      if (name === "ENTRY") g += `<path d="M${rx + 8} ${ry + rh * (facadeDown ? 0.15 : 0.85)} h${cw * 0.5}" stroke="#b55a3c" stroke-width="5"/>`;
      if (kind === "wet" && cw > 60 && rh > 50) g += `<circle cx="${rx + cw * 0.3}" cy="${ry + rh * 0.55}" r="${Math.min(cw, rh) * 0.12}" fill="none" stroke="#9a948a" stroke-width="2"/><rect x="${rx + cw * 0.5}" y="${ry + rh * 0.25}" width="${cw * 0.35}" height="${rh * 0.5}" rx="4" fill="none" stroke="#9a948a" stroke-width="2"/>`;
      cy += rh;
    }
    cx += cw;
  }
  return g + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2f2c27" stroke-width="7"/>`;
}

async function buildLayouts() {
  for (const t of TEMPLATES) {
    const slot = SLOTS.find((s) => s.pos === t.pos);
    const k = 1000 / slot.w; // draw bigger than the floor plan
    const w = slot.w * k, h = Math.round(slot.h * k);
    const x = (1200 - w) / 2, y = 130;
    const specs = [`${t.beds === 0 ? "Studio" : t.beds + " bed"}`, `${t.baths} bath`, `${t.area} m² internal`];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${y + h + 150}" viewBox="0 0 1200 ${y + h + 150}">
<rect width="1200" height="100%" fill="#fbfaf7"/>
<text x="${x}" y="62" font-family="${FONT}" font-size="38" font-weight="700" fill="#24211c">${esc(t.typ)} · Type ${esc(t.id)}</text>
<text x="${x}" y="98" font-family="${FONT}" font-size="22" fill="#7a746a" letter-spacing="2">${specs.map(esc).join("   ·   ")}</text>
${drawUnit(t, x, y, w, h, { fs: Math.round(20 * k * 0.8) })}
<text x="${x}" y="${y + h + 44}" font-family="${FONT}" font-size="18" fill="#7a746a">▲ Entry from corridor</text>
<text x="${x + w}" y="${y + h + 44}" font-family="${FONT}" font-size="18" fill="#7a746a" text-anchor="end">Balcony / terrace on the facade ▼</text>
<text x="${x}" y="${y + h + 100}" font-family="${FONT}" font-size="16" fill="#a39d92">Illustrative layout. Dimensions, finishes and furniture are indicative and subject to change.</text>
</svg>`;
    // layout draws entry at the top, facade at the bottom
    await writeImage(out("public/media/plans", `layout-${t.id.toLowerCase()}.webp`), svg, 1200, y + h + 150);
  }
}

// ───────────────────────────── floor plans ─────────────────────────────
async function buildFloorPlans() {
  for (const t of TOWERS)
    for (let f = 1; f <= FLOORS; f++) {
      let units = "";
      for (const s of SLOTS) {
        const tpl = TPL[templateFor(f, s)];
        units += drawUnit(tpl, s.x, s.y, s.w, s.h, { facadeDown: s.side === "south", mirror: s.mirror, fs: 17 });
      }
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${FP.W}" height="${FP.H}" viewBox="0 0 ${FP.W} ${FP.H}">
<defs><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ebe7de" stroke-width="1"/></pattern>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe0ee"/><stop offset="1" stop-color="#7fbcd6"/></linearGradient></defs>
<rect width="100%" height="100%" fill="#fbfaf7"/><rect width="100%" height="100%" fill="url(#g)"/>
<rect x="0" y="1060" width="${FP.W}" height="140" fill="url(#sea)"/>
<text x="${FP.W / 2}" y="1140" font-family="${FONT}" font-size="26" fill="#3b7f9c" letter-spacing="8" text-anchor="middle">MARINA · SEA VIEW SIDE</text>
<rect x="150" y="190" width="1700" height="820" fill="#fff" stroke="#2f2c27" stroke-width="12"/>
<rect x="160" y="540" width="1680" height="120" fill="#efece4" stroke="#6b665c" stroke-width="2"/>
<text x="400" y="610" font-family="${FONT}" font-size="22" letter-spacing="6" fill="#9a948a">CORRIDOR</text>
<text x="1600" y="610" font-family="${FONT}" font-size="22" letter-spacing="6" fill="#9a948a" text-anchor="end">CORRIDOR</text>
<rect x="880" y="548" width="110" height="104" fill="#d9d4c8" stroke="#6b665c" stroke-width="3"/><text x="935" y="608" font-family="${FONT}" font-size="20" text-anchor="middle" fill="#5d584e">LIFTS</text>
<rect x="1010" y="548" width="110" height="104" fill="#e3dfd5" stroke="#6b665c" stroke-width="3"/><text x="1065" y="608" font-family="${FONT}" font-size="20" text-anchor="middle" fill="#5d584e">STAIRS</text>
${units}
<rect x="0" y="0" width="${FP.W}" height="120" fill="${t.accent}"/>
<text x="1000" y="78" font-family="${FONT}" font-size="46" font-weight="700" fill="#fff" text-anchor="middle">${esc(t.name)} — Floor ${f}</text>
<text x="160" y="1140" font-family="${FONT}" font-size="22" fill="#3b7f9c" letter-spacing="4">${esc(TITLE.toUpperCase())}</text>
<g transform="translate(1900 250)"><circle r="42" fill="#fff" stroke="#2f2c27" stroke-width="3"/><path d="M0 -30 L12 12 L0 4 L-12 12 Z" fill="#2f2c27"/><text y="-50" font-family="${FONT}" font-size="20" text-anchor="middle" fill="#2f2c27">N</text></g>
</svg>`;
      await writeImage(out("public/media/plans", `floor-${t.key}-${pad(f)}.webp`), svg, FP.W, FP.H);
    }
}

// ───────────────────────────── master plan + towers (real photos) ─────────────────────────────
// Photos from Wikimedia Commons (scripts/fetch-assets.mjs, credits in licenses/asset-sources.csv).
// Outlines were placed by eye on those photos; adjust them in the editor if you swap an image.
const MP = { W: 2560, H: 1707, image: "/media/masterplan/skyline.webp" };
/** point measured on a 1400 × 934 preview of the skyline → percent */
const mp = (x, y) => [pct(x, 1400), pct(y, 934)];
// the four towers on the skyline: [left, top, right, bottom] in preview px
const FOOT = { a: [190, 95, 255, 600], b: [777, 68, 852, 635], c: [1005, 192, 1075, 635], d: [852, 283, 915, 630] };
// amenity pins (preview px) — indicative spots at the foot of the towers and along the shore
const AMEN = [
  { id: "amenity-pool", label: "Infinity pool & sun deck", x: 180, y: 625, cat: "leisure", img: "amenities/pool", text: "Resort-style infinity pool with sun deck, cabanas and a children's splash zone." },
  { id: "amenity-gym", label: "Fitness club", x: 345, y: 600, cat: "fitness", img: "amenities/gym", text: "Fully equipped gym, studio and sauna. Open 5 am – 11 pm for residents." },
  { id: "amenity-gardens", label: "Courtyard gardens", x: 560, y: 650, cat: "park", img: "amenities/gardens", text: "Landscaped courtyard with water features and shaded seating between the towers." },
  { id: "amenity-play", label: "Children's play area", x: 1180, y: 660, cat: "play", img: "amenities/play-area", text: "Safe, shaded play area with climbing frames and soft landscaping." },
  { id: "amenity-dining", label: "Waterfront restaurants", x: 700, y: 668, cat: "dining", img: "amenities/restaurants", text: "A row of cafés and restaurants on the waterfront promenade." },
  { id: "amenity-marina", label: "Marina & yacht berths", x: 420, y: 695, cat: "marina", img: "amenities/marina", text: "Private marina with berths for residents' yachts and a water-taxi stop." },
  { id: "amenity-arrival", label: "Arrival plaza & lobby", x: 815, y: 648, cat: "arrival", img: "buildings/tower-exterior", text: "Drop-off plaza, concierge and the residents' lobby serving all four towers." },
];

// tower photos: size, top / bottom of the building and its left / right edge at the top → bottom (all % of the photo);
// `p` > 1 makes the floors taller toward the camera (the shots look up the building)
const PHOTO = {
  a: { W: 2560, H: 3413, top: 10, bottom: 86, l: [33, 29], r: [58, 82], p: 1.2 },
  b: { W: 1944, H: 2592, top: 8, bottom: 88, l: [34, 27], r: [65, 78], p: 1.3 },
  c: { W: 2560, H: 3413, top: 2, bottom: 82, l: [24, 14], r: [53, 49], p: 1.15 },
  d: { W: 2560, H: 3838, top: 8, bottom: 98, l: [54, -16], r: [92, 104], p: 1.6 },
};
const photoUrl = (k) => `/media/buildings/tower-${k}-photo.webp`;
/** outline of floor `f` (1 = lowest) on the tower photo */
function floorBand(k, f) {
  const P = PHOTO[k];
  const yAt = (i) => P.top + (P.bottom - P.top) * Math.pow(i / FLOORS, P.p);
  const edge = ([x0, x1], y) => Math.min(100, Math.max(0, x0 + ((x1 - x0) * (y - P.top)) / (P.bottom - P.top)));
  const i = FLOORS - f, y0 = yAt(i), y1 = yAt(i + 1);
  const r = (v) => Math.round(v * 100) / 100;
  return [[edge(P.l, y0), y0], [edge(P.r, y0), y0], [edge(P.r, y1), y1], [edge(P.l, y1), y1]].map(([x, y]) => [r(x), r(y)]);
}

// ───────────────────────────── project data ─────────────────────────────
const STATUS = [
  ["available", "Available", "#22c55e"],
  ["booked", "Booked", "#f59e0b"],
  ["blocked", "Blocked", "#94a3b8"],
  ["sold", "Sold", "#ef4444"],
  ["unassigned", "Unassigned", "#64748b"],
];

function buildProject() {
  const categories = [
    ...STATUS.map(([id, label, color]) => ({ id, label, color })),
    { id: "tower", label: "Towers", color: "#2b7de9", style: { fillOpacity: 0.12, hoverFillOpacity: 0.5, strokeWidth: 2, label: "always", labelColor: "#ffffff", labelSize: 20 } },
    { id: "floor", label: "Floors", color: "#2b7de9", style: { fillOpacity: 0.04, hoverFillOpacity: 0.42, strokeWidth: 1, label: "hover" } },
    { id: "leisure", label: "Pool & leisure", color: "#0ea5e9", icon: "builtin:water" },
    { id: "fitness", label: "Fitness", color: "#f43f5e", icon: "builtin:gym" },
    { id: "park", label: "Gardens", color: "#16a34a", icon: "builtin:park" },
    { id: "play", label: "Play area", color: "#f59e0b", icon: "builtin:playground" },
    { id: "dining", label: "Dining", color: "#a855f7", icon: "builtin:dining" },
    { id: "marina", label: "Marina", color: "#0891b2", icon: "builtin:info" },
    { id: "arrival", label: "Arrival & lobby", color: "#475569", icon: "builtin:landmark" },
    { id: "road", label: "Roads & promenade", color: "#64748b" },
  ];

  const scenes = [];
  // master plan
  const mpShapes = TOWERS.map((t) => {
    const [x0, y0, x1, y1] = FOOT[t.key];
    return {
      id: `BLDG-${t.key.toUpperCase()}`, label: t.name, kind: "polygon", category: "tower", link: `tower-${t.key}`,
      color: t.accent,
      points: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([px, py]) => mp(px, py)),
      description: `${t.name} (${t.name2}) — ${FLOORS} floors, ${SLOTS.length} apartments per floor, from studios to penthouses.`,
      info: { Floors: String(FLOORS), Apartments: String(FLOORS * SLOTS.length), Facade: t.facade, Handover: "Q4 2028" },
    };
  });
  const pins = AMEN.map((a) => ({
    id: a.id, label: a.label, kind: "pin", category: a.cat, points: [mp(a.x, a.y)],
    description: a.text, image: `/media/${a.img}.webp`,
  }));
  const roads = [
    { id: "promenade", label: "Waterfront promenade", kind: "line", category: "road", points: [[0, 672], [400, 676], [800, 664], [1100, 668], [1400, 672]].map(([x, y]) => mp(x, y)), style: { stroke: "#f6c453", strokeWidth: 4, dash: "10 8", label: "hover" } },
  ];
  scenes.push({
    id: "masterplan", title: "Master plan", image: MP.image, width: MP.W, height: MP.H,
    shapes: [...mpShapes, ...roads, ...pins],
  });

  // towers: floor bands
  for (const t of TOWERS) {
    scenes.push({
      id: `tower-${t.key}`, title: `${t.name} · ${t.name2}`, image: photoUrl(t.key), width: PHOTO[t.key].W, height: PHOTO[t.key].H,
      style: { stroke: t.accent },
      shapes: Array.from({ length: FLOORS }, (_, i) => {
        const f = FLOORS - i; // top floor first
        const open = UNITS.filter((u) => u.tower === t && u.floor === f && u.status === "Available").length;
        return {
          id: `${t.key.toUpperCase()}-F${pad(f)}`, label: `Floor ${f}`, kind: "polygon", category: "floor", link: `tower-${t.key}-f${pad(f)}`, color: t.accent,
          points: floorBand(t.key, f),
          info: { Apartments: String(SLOTS.length), "Available now": String(open) },
        };
      }),
    });
  }

  // floors: units
  for (const t of TOWERS)
    for (let f = 1; f <= FLOORS; f++) {
      scenes.push({
        id: `tower-${t.key}-f${pad(f)}`, title: `${t.name} · Floor ${f}`, image: `/media/plans/floor-${t.key}-${pad(f)}.webp`, width: FP.W, height: FP.H,
        style: { label: "always", labelColor: "#24211c", labelSize: 14, fillOpacity: 0.42, hoverFillOpacity: 0.7, strokeWidth: 2.5 },
        shapes: SLOTS.map((s) => {
          const u = UNITS.find((x) => x.tower === t && x.floor === f && x.slot === s);
          return {
            id: u.id, label: `${t.key.toUpperCase()}-${pad(f)}${pad(s.n)}`, kind: "polygon", category: "available",
            points: [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.h], [s.x, s.y + s.h]].map(([px, py]) => [pct(px, FP.W), pct(py, FP.H)]),
            image: `/media/plans/layout-${u.tpl.id.toLowerCase()}.webp`,
          };
        }),
      });
    }

  return {
    title: TITLE, startScene: "masterplan", categories, scenes,
    style: { fillOpacity: 0.4, hoverFillOpacity: 0.68, strokeWidth: 2, label: "hover", labelSize: 13 },
  };
}

/** Unit details as the editor / Contentful `unit` model stores them. */
function buildDetails() {
  const d = {};
  for (const u of UNITS) {
    const label = `${u.tower.key.toUpperCase()}-${pad(u.floor)}${pad(u.slot.n)}`;
    d[u.id] = {
      hotspotId: u.id, zone: u.tower.name, plotLabel: label, mdTypology: u.tpl.typ, facadeOption: u.tower.facade, status: u.status,
      mdPlotArea: u.tpl.area, gfa: Math.round(u.tpl.area * 1.12), parking: u.tpl.beds >= 3 ? 2 : 1, confirmed: true,
      extra: {
        Building: u.tower.name, Floor: String(u.floor), "Unit no.": label, Layout: u.tpl.id, Bedrooms: String(u.tpl.beds), Bathrooms: String(u.tpl.baths),
        View: u.view, "Price (AED)": u.price.toLocaleString("en"), Handover: u.handover,
      },
    };
  }
  return d;
}

async function buildExcel(details) {
  const wb = new ExcelJS.Workbook();
  wb.creator = TITLE;
  // Sheet 1 — what the editor reads: Scene settings → Plot details → upload this file.
  const ws = wb.addWorksheet("Units", { views: [{ state: "frozen", ySplit: 1 }] });
  const cols = [
    ["hotspotId", 14], ["zone", 11], ["plotLabel", 10], ["mdTypology", 13], ["facadeOption", 12], ["status", 11], ["mdPlotArea", 11], ["gfa", 8], ["parking", 8], ["confirmed", 10],
    ["Building", 10], ["Floor", 7], ["Unit no.", 9], ["Layout", 8], ["Bedrooms", 10], ["Bathrooms", 10], ["View", 17], ["Price (AED)", 13], ["Handover", 10],
  ];
  ws.columns = cols.map(([header, width]) => ({ header, key: header, width }));
  for (const u of UNITS) {
    const x = details[u.id];
    ws.addRow({ hotspotId: x.hotspotId, zone: x.zone, plotLabel: x.plotLabel, mdTypology: x.mdTypology, facadeOption: x.facadeOption, status: x.status, mdPlotArea: x.mdPlotArea, gfa: x.gfa, parking: x.parking, confirmed: "TRUE", ...x.extra });
  }
  ws.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  ws.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F3A5F" } };
  ws.autoFilter = { from: "A1", to: "S1" };
  ws.getColumn("status").eachCell((c, i) => { if (i > 1) c.dataValidation = { type: "list", allowBlank: false, formulae: ['"Available,Booked,Blocked,Sold,Unassigned"'] }; });

  const t = wb.addWorksheet("Layouts");
  t.columns = [["Layout", 9], ["Typology", 13], ["Bedrooms", 10], ["Bathrooms", 10], ["Area m²", 9], ["Position", 10], ["Image", 34]].map(([header, width]) => ({ header, key: header, width }));
  TEMPLATES.forEach((x) => t.addRow({ Layout: x.id, Typology: x.typ, Bedrooms: x.beds, Bathrooms: x.baths, "Area m²": x.area, Position: x.pos, Image: `/media/plans/layout-${x.id.toLowerCase()}.webp` }));
  t.getRow(1).font = { bold: true };

  const b = wb.addWorksheet("Towers");
  b.columns = [["Tower", 10], ["Name", 10], ["Facade", 9], ["Floors", 8], ["Units", 8], ["Available", 10], ["Booked", 9], ["Sold", 8], ["Blocked", 9]].map(([header, width]) => ({ header, key: header, width }));
  for (const tw of TOWERS) {
    const mine = UNITS.filter((u) => u.tower === tw);
    const n = (s) => mine.filter((u) => u.status === s).length;
    b.addRow({ Tower: tw.name, Name: tw.name2, Facade: tw.facade, Floors: FLOORS, Units: mine.length, Available: n("Available"), Booked: n("Booked"), Sold: n("Sold"), Blocked: n("Blocked") });
  }
  b.getRow(1).font = { bold: true };

  const r = wb.addWorksheet("ReadMe");
  r.columns = [{ width: 110 }];
  [
    `${TITLE} — unit inventory (fictional demo data)`,
    "",
    "Sheet 'Units' is the one the editor reads (first sheet). hotspotId is the link: it must equal the shape ID on the map (e.g. A-03-05 = Tower A, floor 3, unit 5).",
    "Editor: open a floor scene → Scene settings → Plot details → upload this file → Save to local JSON. Colour by status adds/uses the Available / Booked / Blocked / Sold categories.",
    "Statuses: Available, Booked, Blocked, Sold, Unassigned. Typologies: Studio, 1 Bedroom, 2 Bedroom, 3 Bedroom, Penthouse. Facade Type1–Type4 = Tower A–D.",
    "Columns beyond the first ten (Building, Floor, Layout, View, Price…) are kept as extra details and shown on the unit card.",
    "Replace the demo rows with your real inventory — keep the hotspotId values (or rename the shapes in the editor to match).",
  ].forEach((line) => r.addRow([line]));
  r.getRow(1).font = { bold: true, size: 14 };
  await wb.xlsx.writeFile(out("data", "azure-marina-units.xlsx"));
}

// ───────────────────────────── run ─────────────────────────────
console.log("layouts…");
await buildLayouts();
console.log("floor plans…");
await buildFloorPlans();
console.log("data…");
const project = buildProject();
const details = buildDetails();
await mkdir(out("data/projects"), { recursive: true });
await mkdir(out("data/plot-details"), { recursive: true });
await writeFile(out("data/projects", `${SLUG}.json`), JSON.stringify(project, null, 2) + "\n");
await writeFile(out("data/plot-details", `${SLUG}.json`), JSON.stringify(details, null, 2) + "\n");
await buildExcel(details);
console.log(`${project.scenes.length} scenes · ${UNITS.length} units · ${Object.keys(details).length} details`);
