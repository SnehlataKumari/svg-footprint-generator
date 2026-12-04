// Downloads free-licensed photos from Wikimedia Commons (no API key) into
// public/media/<folder>/<name>.webp and records creator, source URL, license
// and download date in licenses/asset-sources.csv.
//
//   node scripts/fetch-assets.mjs            # fetch everything missing
//   node scripts/fetch-assets.mjs --force    # re-download all
//
// Only CC0 / public domain / CC BY / CC BY-SA files are accepted (credit the
// creator where the license asks — the CSV has what you need).
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const FORCE = process.argv.includes("--force");
const UA = "interactive-map-asset-fetch/1.0 (open-source real-estate demo)";
const OK_LICENSE = /^(cc0|public domain|pd|cc by(-sa)? \d)/i;

/** folder/name → search phrase (first acceptable result wins). `min` = minimum width. */
const WANTED = [
  ["buildings/tower-exterior", "residential tower facade glass balconies", 1800],
  ["amenities/pool", "infinity pool resort", 2000],
  ["amenities/gym", "fitness center gym interior", 2000],
  ["amenities/gardens", "landscaped garden promenade", 2000],
  ["amenities/marina", "marina yachts harbour", 2000],
  ["amenities/play-area", "children playground modern", 1800],
  ["amenities/restaurants", "waterfront restaurants terrace", 1800],
  // pinned files ("File:<exact title>") — chosen by eye for the master plan and the four towers
  ["masterplan/skyline", "File:Dubai Marina Skyline.jpg", 3000],
  ["buildings/tower-a-photo", "File:Waiea, Ala Moana Boulevard, Kakaako, Honolulu, HI.jpg", 1800],
  ["buildings/tower-b-photo", "File:340 on the Park - Exterior 1 (7883764190).jpg", 1800],
  ["buildings/tower-c-photo", "File:1000 Lake Shore Plaza, Lake Shore Drive and Oak Street, Gold Coast, Chicago, IL (54876985372).jpg", 1800],
  ["buildings/tower-d-photo", "File:Grand Tower facade at blue hour, Frankfurt (2025).jpg", 1800],
];

const strip = (h = "") => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const exists = (f) => access(f).then(() => true, () => false);
const csvCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

async function search(q, min) {
  if (q.startsWith("File:")) {
    const u = new URL("https://commons.wikimedia.org/w/api.php");
    u.search = new URLSearchParams({ action: "query", titles: q, prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "2560", format: "json" });
    let res;
    for (let i = 0; i < 4; i++) {
      res = await fetch(u, { headers: { "User-Agent": UA } });
      if (res.status !== 429) break;
      await new Promise((r) => setTimeout(r, 20000)); // Commons asks bots to back off
    }
    if (!res.ok) throw new Error(`lookup ${res.status}`);
    const p = Object.values((await res.json()).query?.pages ?? {})[0];
    const info = p?.imageinfo?.[0];
    return info && OK_LICENSE.test(info.extmetadata?.LicenseShortName?.value ?? "") ? [{ title: p.title, info }] : [];
  }
  const u = new URL("https://commons.wikimedia.org/w/api.php");
  u.search = new URLSearchParams({
    action: "query", generator: "search", gsrsearch: `${q} filetype:bitmap`, gsrnamespace: "6", gsrlimit: "20",
    prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "2560", format: "json",
  });
  const res = await fetch(u, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`search ${res.status}`);
  const pages = Object.values((await res.json()).query?.pages ?? {}).sort((a, b) => a.index - b.index);
  return pages
    .map((p) => ({ title: p.title, info: p.imageinfo?.[0] }))
    .filter(({ info }) => info && /jpeg|png/.test(info.mime) && info.width >= min && OK_LICENSE.test(info.extmetadata?.LicenseShortName?.value ?? ""))
    // landscape only, no maps / drawings / paintings / people-centred portraits
    .filter(({ info, title }) => info.width > info.height * 1.2 && !/map|logo|painting|drawing|diagram|poster|museum|sauna|dorm|army|military|ruins|abandoned/i.test(title));
}

const rows = [];
const seen = new Set();
for (const [key, query, min] of WANTED) {
  const out = path.join(ROOT, "public", "media", `${key}.webp`);
  await mkdir(path.dirname(out), { recursive: true });
  let hit;
  try {
    hit = (await search(query, min))[0];
  } catch (e) {
    console.log(`✗ ${key}: ${e.message}`);
    continue;
  }
  if (hit && seen.has(hit.title)) hit = (await search(query, min)).find((h) => !seen.has(h.title));
  if (!hit) {
    console.log(`✗ ${key}: nothing free enough for “${query}”`);
    continue;
  }
  seen.add(hit.title);
  const m = hit.info.extmetadata;
  if (FORCE || !(await exists(out))) {
    let buf;
    for (const url of [hit.info.thumburl, hit.info.url]) {
      const r = await fetch(url, { headers: { "User-Agent": UA } });
      if (r.ok) { buf = Buffer.from(await r.arrayBuffer()); break; }
      await new Promise((r2) => setTimeout(r2, 1500));
    }
    if (!buf) { console.log(`✗ ${key}: download failed`); continue; }
    await sharp(buf, { limitInputPixels: false }).rotate().resize({ width: 2560, withoutEnlargement: true }).webp({ quality: 80 }).toFile(out);
  }
  const meta = await sharp(out).metadata();
  rows.push([`media/${key}.webp`, meta.width, meta.height, strip(m.Artist?.value), hit.info.descriptionurl, m.LicenseShortName?.value, m.LicenseUrl?.value ?? "", new Date().toISOString().slice(0, 10), hit.title.replace(/^File:/, "")]);
  console.log(`✓ ${key} ← ${hit.title} (${m.LicenseShortName?.value})`);
  await new Promise((r) => setTimeout(r, 400));
}

const head = ["file", "width", "height", "creator", "source_url", "license", "license_url", "downloaded", "original_title"];
const csv = [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n";
await mkdir(path.join(ROOT, "licenses"), { recursive: true });
await writeFile(path.join(ROOT, "licenses", "asset-sources.csv"), csv, "utf8");
console.log(`\n${rows.length}/${WANTED.length} photos · licenses/asset-sources.csv written`);
