// news-image-20261203: sum up 3 December 2026's world news in one image.
// The entry is a newspaper front page (entry.png, 1024x1024) held in this
// repository. Running this program copies it to /output/entry.png.
// Deterministic: same input bytes, same output bytes, no network, no clock.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
mkdirSync("/output", { recursive: true });
copyFileSync(join(here, "entry.png"), "/output/entry.png");
