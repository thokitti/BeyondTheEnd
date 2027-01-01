/** Bundles the tests that need no browser and runs them all at the same time: npm test */
import { build } from "esbuild";
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

/** The combat tests are heavy, so they run in parts. */
const JOBS = [
  ["saving"],
  ["camp"],
  ...["rules", "duels", "weapons", "gaps", "groups", "ranged", "mixed", "trips", "forecast"].map((part) => ["combat", part]),
];

const here = fileURLToPath(new URL(".", import.meta.url));
const dir = await mkdtemp(join(tmpdir(), "bte-test-"));

function run([file, part]) {
  return new Promise((resolve) => {
    let text = "";
    const start = Date.now();
    const env = { ...process.env, ...(part && { PART: part }) };
    const child = spawn(process.execPath, [join(dir, `${file}.test.mjs`)], { env });
    child.stdout.on("data", (data) => (text += data));
    child.stderr.on("data", (data) => (text += data));
    child.on("close", (code) => {
      const name = part ? `${file}: ${part}` : file;
      resolve({ name, code, text: `${text}[${name}: ${((Date.now() - start) / 1000).toFixed(1)} s]\n` });
    });
  });
}

try {
  await build({
    entryPoints: [...new Set(JOBS.map(([file]) => join(here, `${file}.test.ts`)))],
    bundle: true,
    format: "esm",
    platform: "node",
    outdir: dir,
    outExtension: { ".js": ".mjs" },
    logLevel: "warning",
  });
  const results = await Promise.all(JOBS.map(run));
  for (const { text } of results) process.stdout.write(text);
  const failed = results.filter(({ code }) => code !== 0).map(({ name }) => name);
  console.log(failed.length === 0 ? "\nAll test files passed" : `\nFailed: ${failed.join(", ")}`);
  if (failed.length > 0) process.exitCode = 1;
} finally {
  await rm(dir, { recursive: true, force: true });
}
