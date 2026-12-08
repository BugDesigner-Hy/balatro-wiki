import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(root, "data");

const EXPECTED = {
  jokers: 150,
  tarots: 22,
  planets: 12,
  spectrals: 18,
  vouchers: 32,
  decks: 15,
  enhancements: 8,
  editions: 5,
  seals: 4,
  boosters: 32,
  blinds: 30,
  tags: 24,
  hands: 12,
};

const REQUIRED = ["id", "slug", "nameZh", "nameEn", "effectZh", "image", "category"];

let failed = false;

for (const [file, min] of Object.entries(EXPECTED)) {
  const full = path.join(dataDir, `${file}.json`);
  if (!fs.existsSync(full)) {
    console.error(`Missing ${file}.json`);
    failed = true;
    continue;
  }
  const rows = JSON.parse(fs.readFileSync(full, "utf8"));
  if (!Array.isArray(rows) || rows.length < min) {
    console.error(`${file}: expected >= ${min}, got ${rows?.length}`);
    failed = true;
  }
  const slugs = new Set();
  for (const row of rows) {
    for (const key of REQUIRED) {
      if (row[key] == null || row[key] === "") {
        console.error(`${file}/${row.id || "?"}: missing ${key}`);
        failed = true;
      }
    }
    if (slugs.has(row.slug)) {
      console.error(`${file}: duplicate slug ${row.slug}`);
      failed = true;
    }
    slugs.add(row.slug);
  }
  console.log(`OK ${file}: ${rows.length}`);
}

if (failed) {
  process.exit(1);
}
console.log("All data valid.");
