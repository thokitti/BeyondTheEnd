// Checks every painted Location and Item frame, front and back, against the size limits in design/frames.md.
// Run: node _tools/measure_card_frames.mjs   (needs playwright-core and Chrome)
import { chromium } from "playwright-core";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const DIR = fileURLToPath(new URL("../", import.meta.url)) + "demo/public/art/frame/";
const LOOKS = [
  ...["contours", "anomaly", "reactor", "blastdoor"].map((look) => "location-" + look),
  ...["plasma", "cryo", "ingot"].map((look) => "item-" + look),
];
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
let bad = 0;
for (const look of LOOKS) {
  for (const tier of ["crude", "plain", "good", "superior", "pristine"]) {
    for (const part of ["front", "back"]) {
      const url = "data:image/png;base64," + fs.readFileSync(`${DIR}${look}-${tier}-${part}.png`).toString("base64");
      const m = await page.evaluate(async (src) => {
        const img = new Image();
        img.src = src;
        await img.decode();
        const x = Object.assign(document.createElement("canvas"), { width: 768, height: 1024 }).getContext("2d");
        x.drawImage(img, 0, 0);
        const a = x.getImageData(0, 0, 768, 1024).data;
        const solid = (X, Y) => a[(Y * 768 + X) * 4 + 3] > 128;
        const run = (X, Y, dx, dy, want) => {
          let n = 0;
          while (X >= 0 && Y >= 0 && X < 768 && Y < 1024 && solid(X, Y) !== want) (X += dx), (Y += dy), n++;
          return n;
        };
        const left = run(0, 360, 1, 0, true), right = 767 - run(767, 360, -1, 0, true);
        const top = run(300, 0, 0, 1, true), bottom = 1023 - run(300, 1023, 0, -1, true);
        const inL = 384 - run(384, 360, -1, 0, true), inR = 384 + run(384, 360, 1, 0, true);
        return { rails: [inL - left + 1, right - inR + 1], picture: (inR - inL - 1) / (right - left + 1), ratio: (right - left + 1) / (bottom - top + 1) };
      }, url);
      const ok = Math.max(...m.rails) <= 40 && m.picture > 0.885 && Math.abs(m.ratio - 0.75) < 0.012;
      if (!ok) bad++;
      console.log(look, tier, part, m.rails.join("/"), (m.picture * 100).toFixed(1) + "%", m.ratio.toFixed(3), ok ? "ok" : "FAIL");
    }
  }
}
console.log("failed:", bad);
await browser.close();
process.exitCode = bad ? 1 : 0;
