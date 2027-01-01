/** Bundles the combat tests and runs their parts at the same time: npm test */
import { build } from "esbuild";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const entry = fileURLToPath(new URL("./combat.test.ts", import.meta.url));
const dir = await mkdtemp(join(tmpdir(), "bte-test-"));
const outfile = join(dir, "combat.mjs");

function runPart(part) {
  return new Promise((resolve) => {
    let text = "";
    const start = Date.now();
    const child = spawn(process.execPath, [outfile], { env: { ...process.env, PART: part } });
    child.stdout.on("data", (data) => (text += data));
    child.stderr.on("data", (data) => (text += data));
    child.on("close", (code) => resolve({ text: `${text}[${part}: ${((Date.now() - start) / 1000).toFixed(1)} s]\n`, code }));
  });
}

try {
  await build({ entryPoints: [entry], bundle: true, format: "esm", platform: "node", outfile, logLevel: "warning" });
  const results = await Promise.all(["rules", "duels", "weapons", "gaps", "groups", "ranged", "mixed", "trips", "forecast"].map(runPart));
  for (const { text } of results) process.stdout.write(text);
  if (results.some(({ code }) => code !== 0)) process.exitCode = 1;
} finally {
  await rm(dir, { recursive: true, force: true });
}
