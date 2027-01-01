/** Runs every browser test, each with a browser of its own: npm run test:browser */
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const files = readdirSync(here).filter((name) => name.endsWith(".test.mjs"));
const results = await Promise.all(
  files.map(
    (name) =>
      new Promise((resolve) => {
        let text = `\n== ${name} ==\n`;
        const child = spawn(process.execPath, [here + name]);
        child.stdout.on("data", (data) => (text += data));
        child.stderr.on("data", (data) => (text += data));
        child.on("close", (code) => {
          process.stdout.write(text);
          resolve(code);
        });
      }),
  ),
);
if (results.some((code) => code !== 0)) process.exitCode = 1;
