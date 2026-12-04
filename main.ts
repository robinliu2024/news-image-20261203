// news-image-20261203: sum up 3 December 2026's world news in one image.
// The entry is a newspaper front page (entry.png, 1024x1024) held in this
// repository. Running this program validates it, then copies it to
// $OUTPUT_DIR/entry.png (default /output).
// Deterministic: same input bytes, same output bytes, no network, no clock.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "entry.png");
const outDir = process.env.OUTPUT_DIR ?? "/output";
const dest = join(outDir, "entry.png");

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_BYTES = 1024 * 1024; // 1 MiB
const MAX_DIMENSION = 1024;

// 1. Must exist and be a file.
const srcStat = statSync(src); // throws if missing
if (!srcStat.isFile()) {
  throw new Error(`entry.png is not a file: ${src}`);
}

// 2. Must be <= 1 MiB.
if (srcStat.size > MAX_BYTES) {
  throw new Error(`entry.png is ${srcStat.size} bytes, over the 1 MiB limit`);
}

// 3. Must start with the PNG signature and carry a valid IHDR.
const data = readFileSync(src);
if (data.length < 24 || !data.subarray(0, 8).equals(PNG_SIGNATURE)) {
  throw new Error("entry.png is not a PNG (bad signature)");
}
const ihdrLength = data.readUInt32BE(8);
const ihdrType = data.toString("ascii", 12, 16);
if (ihdrLength !== 13 || ihdrType !== "IHDR") {
  throw new Error("entry.png has no valid IHDR chunk");
}
const width = data.readUInt32BE(16);
const height = data.readUInt32BE(20);
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  throw new Error(`entry.png is ${width}x${height}, over the ${MAX_DIMENSION}px limit`);
}

// 4. Copy, then verify the copy byte-for-byte.
mkdirSync(outDir, { recursive: true });
copyFileSync(src, dest);
const copied = readFileSync(dest);
if (!copied.equals(data)) {
  throw new Error("copied entry.png does not match the source byte-for-byte");
}
console.log(`OK: copied ${width}x${height} PNG (${data.length} bytes) to ${dest}`);
