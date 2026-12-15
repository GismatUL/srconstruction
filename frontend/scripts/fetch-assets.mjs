#!/usr/bin/env node
/**
 * Downloads the site's images into /public:
 *   1. Photos, plans and tour thumbnails from the Figma file (needs FIGMA_TOKEN).
 *   2. Equirectangular 360° panoramas from Poly Haven (CC0, no key needed).
 *
 * Usage:  FIGMA_TOKEN=xxx npm run assets      (or put it in .env.local)
 * Re-running skips files that already exist; pass --force to re-download.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const force = process.argv.includes("--force");

// Minimal .env / .env.local loader (no dependency).
for (const file of [".env", ".env.local"]) {
  const p = join(root, file);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

/** Figma imageRef → file name in public/images (from the "SR / Source image library" and tour frames). */
const FIGMA_IMAGES = {
  d61c7b1c5e7062a1e87caa8b51ac7852741e29ea: "building.jpg",
  c8c05d78075d3f359285868ec1e2c5bc11e5e66e: "oscar.jpg",
  f50bc2d18a32a3c5e3ef79dc8b42456418495e44: "oscar2.jpg",
  "90fc186d9babcaf2d6592eebba6c727bcb1bef23": "oscar3.jpg",
  c5b447a4c026ec2bc5010c32d5ea8ccc92c3fe15: "central.jpg",
  "6362356b1fc694f28298094d6047a8d6e4de0c29": "central2.jpg",
  "0e6563ec08dd552e694b2077044e7c54c7a7ba0f": "ahmadli.jpg",
  "7cc269e54af9bd7053b00309077bcf18a90abd5e": "teras.jpg",
  "196a582adc29904ee43782679e0d59cd1faa79e9": "studio.jpg",
  f6097fd4068faf0ed34b65e6bb97aac65d8f9a9d: "news1.jpg",
  "1d249ab8ab7adf825a0a44201cf7affcaf1079b3": "news2.jpg",
  "8386422df69ff9961d00e3e000e00adb161b243b": "news3.jpg",
  "97a290b255b072498ab846c6dace74418272e4ad": "news4.jpg",
  edde17a0520f2a1e69c2102152816928899c4c81: "plans/floor2.png",
  eb6c700ae51326a476f4eaa5e9c926ac357e5d81: "plans/floor3.png",
  "4fef96a833a99c3f65e46a22f18a1f1e015cac65": "plans/floor4.png",
  "6dc7a9daa6703035d76af31cfa91b81f4520513f": "plans/floor5.png",
  "66237cd6e8b4608d7aaedf24e7bb965eac8cff08": "plans/floor6.png",
  "580ab45897f01a134f6562c4eeb06084b6da8a8a": "plans/floor7.png",
  a330419d8a1a7bad5763a3d727306990ec8abf62: "plans/floor8.png",
  "09fae4cf9ae3d206f66a26d81c1d88b769ea47f2": "plans/floor9.png",
  "037c1f5825e935c7777d7568c25ac72c6788ec90": "plans/apt33.png",
  "1773ff8c160e6abc4b5dde8d3dceb3c82b43d016": "plans/apt34.png",
  e7b891a3c1c2fabbe46361f04894d2bf9722a915: "plans/apt35.png",
  f35bee6fca082ff9ea2ce4413b688effa983e718: "plans/apt36.png",
  "47d11a450b92644c1387d904c0e87059487733e6": "plans/apt37.png",
  "14d13690c17d51f7e61350bf7dc66f9f7df49609": "plans/apt38.png",
  e40dfdfb3b0cca55c0d1df5120bc7cb251721557: "plans/apt39.png",
  "53833557afaf2668b3e2c616bed7cdbde355d175": "plans/apt40.png",
  "1193ad8f1cda0ee792819d670eb63bc0b84ef56a": "plans/a38-minimap.png",
  "3790c935d65a3db30f5c6260205c21aa9981ff68": "tour/zal.jpg",
  "6181bc4df3f79fc4889d3899edaf7b4783d78b46": "tour/metbex.jpg",
  "5b0145670da4c63d47dd5a48736941679bde7b9f": "tour/yataq-1.jpg",
  "98e1e12ed14c8c92cf361f6f3896d7b5b25ed482": "tour/sq.jpg",
  "0adb6b67a5c65014bb294593a9827c536058b793": "tour/eyvan.jpg",
  "9ef32a674f0c2c52eecd9b88b7470ef50236a848": "tour/yataq-2.jpg",
  ba6e27aea67413ffe5fbbe83a1dc64c43a5531f2: "tour/yataq-3.jpg",
  "67235fe47239425f1a47a1f44adb5aa2eff5cb4e": "tour/holl.jpg",
  "907c9aed4103f782e570317805f4288043e019b4": "tour/height-study.jpg",
};

/** Poly Haven HDRI ids (CC0) used as equirectangular panoramas. Keep in sync with src/lib/data/tour.ts. */
const POLY_HAVEN = [
  "lythwood_lounge",
  "kiara_interior",
  "lythwood_room",
  "modern_bathroom",
  "illovo_beach_balcony",
  "small_empty_house",
  "hotel_rooftop_balcony",
  "homecoming_center_rooftop",
];

async function download(url, dest, headers = {}) {
  const target = join(root, "public", dest);
  if (!force && existsSync(target)) return "skipped";
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, Buffer.from(await res.arrayBuffer()));
  return "saved";
}

async function figma() {
  const token = process.env.FIGMA_TOKEN;
  const key = process.env.FIGMA_FILE_KEY || "bqPyhdko5Y3aKIniSSDb8o";
  if (!token) {
    console.warn("! FIGMA_TOKEN not set — skipping Figma images (see .env.example).");
    return;
  }
  const res = await fetch(`https://api.figma.com/v1/files/${key}/images`, {
    headers: { "X-Figma-Token": token },
  });
  if (!res.ok) throw new Error(`Figma API ${res.status}: ${await res.text()}`);
  const { meta } = await res.json();
  const urls = meta?.images ?? {};
  for (const [ref, name] of Object.entries(FIGMA_IMAGES)) {
    const url = urls[ref];
    if (!url) {
      console.warn(`! ${name}: image not found in Figma file`);
      continue;
    }
    try {
      console.log(`  images/${name}: ${await download(url, `images/${name}`)}`);
    } catch (e) {
      console.warn(`! images/${name}: ${e.message}`);
    }
  }
}

async function polyHaven() {
  for (const id of POLY_HAVEN) {
    let url = `https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/${id}.jpg`;
    try {
      const info = await fetch(`https://api.polyhaven.com/files/${id}`).then((r) => (r.ok ? r.json() : null));
      if (info?.tonemapped?.url) url = info.tonemapped.url;
      console.log(`  panoramas/${id}.jpg: ${await download(url, `panoramas/${id}.jpg`)}`);
    } catch (e) {
      console.warn(`! panoramas/${id}.jpg: ${e.message} — replace the id in src/lib/data/tour.ts`);
    }
  }
}

console.log("Figma images → public/images");
await figma();
console.log("Poly Haven panoramas (CC0) → public/panoramas");
await polyHaven();
console.log("Done.");
