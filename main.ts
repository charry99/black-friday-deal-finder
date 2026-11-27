// BargainBeacon hand-in program (Node 22, standard library only).
//
// The entry is the static site in app/ next to this file: plain HTML, CSS and ES modules,
// no build step, no network loads. Deals live in app/data.js; each links out to its store.
// This program does the hand-in the grader expects:
//   1. sanity-check the repo layout (app/index.html present, 3-4 screenshots, vendor library in place)
//   2. copy app/ and screenshots/ into the output directory (/output, or MAKEFUN_OUTPUT_DIR outside the grader)
//   3. write output/dossier.json with buildDossier from vendor/makefun-frontend.ts, using the scorer's caps
//      so the dossier matches the scorer's own rebuild byte for byte.
//
// Run it the way the grader does:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the site locally with `node serve.ts` and open http://localhost:8080.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function fail(message: string): never {
  console.error(`hand-in aborted: ${message}`);
  process.exit(1);
}

// --- 1. Layout checks -------------------------------------------------------
const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");
const vendorFile = join(repoRoot, "vendor", "makefun-frontend.ts");

if (!existsSync(join(appDir, "index.html"))) fail("app/index.html is missing");
if (!existsSync(vendorFile)) fail("vendor/makefun-frontend.ts is missing (it must ship unchanged)");

const shotFiles = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((name) => !name.startsWith(".") && statSync(join(shotsDir, name)).isFile())
  : [];
if (shotFiles.length < 3 || shotFiles.length > 4) {
  fail(`screenshots/ must hold 3 or 4 images, found ${shotFiles.length}`);
}
for (const name of shotFiles) {
  if (!/\.(png|jpe?g)$/i.test(name)) fail(`screenshots/${name} is not a PNG or JPEG`);
  if (statSync(join(shotsDir, name)).size > 262144) fail(`screenshots/${name} is over 256 KiB`);
}

// --- 2. Copy the site into the output directory -----------------------------
mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

// --- 3. Build the dossier with the scorer's caps ----------------------------
// text_max_bytes is the only option that shapes the bytes; the rest mirror the gate's limits
// (4 screenshots max at 256 KiB; app/ at most 993 entries and 16 MiB) so an over-limit entry
// is refused here with the same words the scorer would use.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

console.log(`BargainBeacon handed in: app/ + ${shotFiles.length} screenshots copied, dossier.json written (${dossier.length} bytes).`);
