/**
 * Makes the pictures the game loads: art-src/**.png -> public/art/**.webp
 * Runs before `npm run dev` and `npm run build`, and only redoes pictures that changed.
 * By hand, also while the game runs: npm run art
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SOURCE = join(ROOT, "art-src");
const OUT = join(ROOT, "public/art");
/** What every picture was made from, so a fresh clone has nothing to do. */
const LIST = join(SOURCE, "made.json");
/** The alpha is kept exactly: card outlines are read from it. */
const WEBP = { quality: 92, alphaQuality: 100, smartSubsample: true, effort: 5 };

const before = existsSync(LIST) ? JSON.parse(await readFile(LIST, "utf8")) : {};
const settings = JSON.stringify(WEBP);
const names = (await readdir(SOURCE, { recursive: true }))
  .map((name) => name.replaceAll("\\", "/"))
  .filter((name) => name.endsWith(".png") || (name.endsWith(".json") && name !== "made.json"))
  .sort();
const outOf = (name) => join(OUT, name.replace(/\.png$/, ".webp"));
/** Lists of pictures keep their contents, with the new names. */
const convert = (name, file) =>
  name.endsWith(".json")
    ? file.toString().replaceAll(".png", ".webp")
    : sharp(file).webp(WEBP).toBuffer();

const made = {};
let changed = 0;
const queue = [...names];
await Promise.all(
  Array.from({ length: Math.max(1, Math.min(8, availableParallelism() - 2)) }, async () => {
    for (let name = queue.shift(); name; name = queue.shift()) {
      let file = await readFile(join(SOURCE, name));
      // Git may change the line ends of text.
      if (name.endsWith(".json")) file = Buffer.from(file.toString().replaceAll("\r\n", "\n"));
      made[name] = createHash("sha1").update(settings).update(file).digest("hex").slice(0, 16);
      if (made[name] === before[name] && existsSync(outOf(name))) continue;
      await mkdir(dirname(outOf(name)), { recursive: true });
      await writeFile(outOf(name), await convert(name, file));
      changed += 1;
    }
  }),
);

/** A picture whose PNG is gone goes too. Only pictures this script made are on the list. */
const gone = Object.keys(before).filter((name) => !(name in made));
for (const name of gone) await rm(outOf(name), { force: true });

if (changed > 0 || gone.length > 0) {
  const sorted = Object.fromEntries(names.map((name) => [name, made[name]]));
  await writeFile(LIST, `${JSON.stringify(sorted, null, 1)}\n`);
  console.log(`Art: ${changed} made, ${gone.length} removed, ${names.length} in all`);
}
