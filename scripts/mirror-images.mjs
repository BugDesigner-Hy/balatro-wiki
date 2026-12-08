import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { IMAGE_ALIASES } from "../lib/image-aliases.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "public", "cards");
const dataDir = path.join(root, "data");

const CATALOGS = [
  "jokers",
  "tarots",
  "planets",
  "spectrals",
  "vouchers",
  "decks",
  "enhancements",
  "editions",
  "seals",
  "boosters",
  "blinds",
  "tags",
  "hands",
];

function localFileName(image) {
  return String(image).replace(/\s+/g, "_");
}

function remoteFileName(localName) {
  return IMAGE_ALIASES[localName] || localName;
}

function collectImages() {
  const set = new Map();
  for (const name of CATALOGS) {
    const file = path.join(dataDir, `${name}.json`);
    if (!fs.existsSync(file)) continue;
    const items = JSON.parse(fs.readFileSync(file, "utf8"));
    for (const item of items) {
      if (!item?.image) continue;
      const fileName = localFileName(item.image);
      if (!set.has(fileName)) {
        const remote = remoteFileName(fileName);
        set.set(
          fileName,
          `https://balatrowiki.org/images/${encodeURIComponent(remote)}`
        );
      }
    }
  }
  return [...set.entries()];
}

async function downloadOne(fileName, url, retries = 2) {
  const dest = path.join(outDir, fileName);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    return "skip";
  }
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "balatro-wiki-mirror/1.0",
          Accept: "image/png,image/*;q=0.8,*/*;q=0.5",
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 32) throw new Error("empty image");
      fs.writeFileSync(dest, buf);
      return "ok";
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  return "fail";
}

async function mapPool(items, concurrency, worker) {
  let i = 0;
  const results = new Array(items.length);
  async function run() {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => run()));
  return results;
}

fs.mkdirSync(outDir, { recursive: true });
const images = collectImages();
console.log(`Mirroring ${images.length} card images → public/cards`);

let ok = 0;
let skip = 0;
let fail = 0;

await mapPool(images, 8, async ([fileName, url]) => {
  try {
    const status = await downloadOne(fileName, url);
    if (status === "ok") {
      ok++;
      process.stdout.write(`✓ ${fileName}\n`);
    } else if (status === "skip") {
      skip++;
    }
  } catch (err) {
    fail++;
    process.stderr.write(`✗ ${fileName}: ${err.message}\n`);
  }
});

console.log(`Done. downloaded=${ok} cached=${skip} failed=${fail}`);
if (fail > 0) process.exitCode = 1;
