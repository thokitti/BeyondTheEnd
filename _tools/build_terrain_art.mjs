// Builds the living terrain art: seamless grounds, the layers a working building leaves, and one sheet of
// plants, stones and loose pieces. Paintings: art/approved/terrain. Output: demo/public/art/terrain.
// Loose things are painted on plain white. Sawdust is painted on black.
// Run: node _tools/build_terrain_art.mjs   (needs playwright-core and Chrome)
// The sheets are 8 x 8 cells of 256 px: see ATLAS and PATH_HINTS in demo/src/liveTerrain.ts. Keep them in step.
import { chromium } from "playwright-core";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const SRC = (process.env.SRC || ROOT + "art/approved/terrain") + "/";
const OUT = (process.env.OUT || ROOT + "demo/public/art/terrain") + "/";
/** Output name: painting, and whether black turns transparent. */
const TILES = {
  "ground-dirt": ["dirt", false],
  "ground-concrete": ["concrete", false],
  meadow: ["meadow1", false],
  sawdust: ["sawdust", true],
  ash: ["ash", false],
};
/** Sheets of loose things, and how many of each go in the atlas, and whether a shadow is painted on the white. */
const SHEETS = [
  ["plants", 9, false],
  ["stones", 9, false],
  ["wood-pieces", 14, true],
  ["coal-pieces", 14, true],
  ["metal-pieces", 14, true],
];
/** Ground of the paths out of the camp. Smaller tiles, without the darker rim of the painting. */
const PATHS = { "path-mine": "path-mine", "path-forest": "path-forest", "path-city": "path-city", "path-suburbs": "path-suburbs" };
/** Things dropped along the paths, one row per place: sheet, and where on it the thing lies (0 to 1). */
const PICKS = [
  // Mine: rocks, ore, planks, rail, spike, pickaxe
  ["path-things-mine", 0.11, 0.12], ["path-things-mine", 0.71, 0.1], ["path-things-mine", 0.32, 0.24], ["path-things-mine", 0.38, 0.54],
  ["path-things-mine", 0.945, 0.49], ["path-things-mine", 0.1, 0.52], ["path-things-mine", 0.51, 0.7], ["path-things-mine", 0.58, 0.31],
  // Forest: cones, twig, branches, bark, leaf, log
  ["path-things-forest", 0.076, 0.1], ["path-things-forest", 0.26, 0.145], ["path-things-forest", 0.21, 0.29], ["path-things-forest", 0.75, 0.096],
  ["path-things-forest", 0.586, 0.36], ["path-things-forest", 0.685, 0.72], ["path-things-forest", 0.254, 0.91], ["path-things-forest", 0.49, 0.29],
  // City: concrete, brick, can, rebar, glass, hubcap, paper
  ["path-things-city", 0.12, 0.12], ["path-things-city", 0.537, 0.094], ["path-things-city", 0.485, 0.517], ["path-things-city", 0.31, 0.48],
  ["path-things-city", 0.29, 0.28], ["path-things-city", 0.85, 0.85], ["path-things-city", 0.28, 0.695], ["path-things-city", 0.658, 0.6],
  // Rural: straw, fence board, horseshoe, rope, bucket, field stones
  ["path-things-country", 0.094, 0.103], ["path-things-country", 0.276, 0.19], ["path-things-country", 0.367, 0.35], ["path-things-country", 0.59, 0.29],
  ["path-things-country", 0.85, 0.25], ["path-things-country", 0.756, 0.416], ["path-things-country", 0.38, 0.756], ["path-things-country", 0.22, 0.83],
  // Suburbs: ball, flowerpots, hose, stone, can, brick, paper
  ["path-things-country", 0.42, 0.584], ["path-things-country", 0.665, 0.554], ["path-things-country", 0.214, 0.67], ["path-things-country", 0.83, 0.72],
  ["path-things-country", 0.5, 0.82], ["path-things-city", 0.485, 0.517], ["path-things-city", 0.74, 0.245], ["path-things-city", 0.48, 0.75],
];
const names = [...new Set([...Object.values(TILES).map((t) => t[0]), ...SHEETS.map((s) => s[0]), ...Object.values(PATHS), ...PICKS.map((p) => p[0])])];
const load = (n) => `data:image/webp;base64,${fs.readFileSync(SRC + n + ".webp").toString("base64")}`;
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--disable-gpu", "--disable-accelerated-2d-canvas"],
});
const page = await browser.newPage();
const out = await page.evaluate(
  async ({ src, TILES, SHEETS, PATHS, PICKS }) => {
    const img = {};
    await Promise.all(
      Object.entries(src).map(async ([k, s]) => {
        const i = new Image();
        i.src = s;
        await i.decode();
        img[k] = i;
      }),
    );
    const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });

    /** Every separate thing on a white sheet, largest first, each with only its own pixels. */
    const pieces = (source, shadow) => {
      const w = source.width, h = source.height;
      const c = canvas(w, h);
      const x = c.getContext("2d");
      x.drawImage(source, 0, 0);
      const q = x.getImageData(0, 0, w, h).data;
      const alpha = new Float32Array(w * h);
      for (let i = 0; i < alpha.length; i++) {
        alpha[i] = Math.max(0, Math.min(1, (238 - Math.min(q[i * 4], q[i * 4 + 1], q[i * 4 + 2])) / 50));
      }
      const label = new Int32Array(w * h);
      const found = [];
      for (let start = 0; start < alpha.length; start++) {
        if (label[start] || alpha[start] < 0.15) continue;
        const id = found.length + 1;
        const list = [start];
        label[start] = id;
        let x0 = w, y0 = h, x1 = 0, y1 = 0;
        for (let k = 0; k < list.length; k++) {
          const at = list[k], X = at % w, Y = (at - X) / w;
          x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
            const nx = X + dx, ny = Y + dy, n = ny * w + nx;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h || label[n] || alpha[n] < 0.15) continue;
            label[n] = id;
            list.push(n);
          }
        }
        found.push({ list, x0, y0, x1, y1, whole: x0 > 2 && y0 > 2 && x1 < w - 3 && y1 < h - 3 });
      }
      return found
        .filter((f) => f.whole && f.list.length > 700)
        .sort((a, b) => b.list.length - a.list.length)
        .map((f) => {
          const o = canvas(f.x1 - f.x0 + 1, f.y1 - f.y0 + 1);
          const g = o.getContext("2d");
          const data = g.createImageData(o.width, o.height);
          for (const at of f.list) {
            const X = at % w, Y = (at - X) / w, a = alpha[at];
            const to = ((Y - f.y0) * o.width + X - f.x0) * 4;
            for (let k = 0; k < 3; k++) data.data[to + k] = Math.max(0, (q[at * 4 + k] - (1 - a) * 250) / a);
            data.data[to + 3] = a * 255;
            if (!shadow) continue;
            // Bright and colourless is white paper in shade: make it a dark, see-through shadow.
            const top = Math.max(q[at * 4], q[at * 4 + 1], q[at * 4 + 2]);
            const low = Math.min(q[at * 4], q[at * 4 + 1], q[at * 4 + 2]);
            const grey = 1 - Math.max(0, Math.min(1, ((top - low) / top - 0.1) / 0.1));
            const shade = grey * Math.max(0, Math.min(1, (top - 125) / 45));
            for (let k = 0; k < 3; k++) data.data[to + k] *= 1 - shade;
            data.data[to + 3] = 255 * (a * (1 - shade) + Math.max(0, 1 - top / 246) * shade);
          }
          g.putImageData(data, 0, 0);
          o.at = [(f.x0 + f.x1) / 2 / w, (f.y0 + f.y1) / 2 / h];
          return o;
        });
    };

    const atlas = canvas(2048, 2048);
    const a = atlas.getContext("2d");
    a.imageSmoothingQuality = "high";
    const counts = {};
    let n = 0;
    for (const [sheet, count, shadow] of SHEETS) {
      const all = pieces(img[sheet], shadow);
      counts[sheet] = all.length;
      if (all.length < count) throw new Error(`${sheet}: ${all.length} pieces, needs ${count}`);
      // Evenly through the sizes, so small bits come along too.
      for (let i = 0; i < count; i++, n++) {
        const s = all[Math.floor((i * all.length) / count)];
        const k = 240 / Math.max(s.width, s.height);
        const x = (n % 8) * 256 + 128, y = Math.floor(n / 8) * 256 + 128;
        a.drawImage(s, x - (s.width * k) / 2, y - (s.height * k) / 2, s.width * k, s.height * k);
      }
    }
    const res = { atlas: atlas.toDataURL("image/webp", 0.92) };

    /** White paper shines through at the rim of a thing. Pale, colourless rim pixels turn into soft shade. */
    const shadeRim = (o) => {
      const g = o.getContext("2d"), w = o.width, h = o.height;
      const data = g.getImageData(0, 0, w, h), q = data.data;
      let out = new Uint8Array(w * h).map((_, i) => (q[i * 4 + 3] < 128 ? 1 : 0));
      for (let step = 0; step < 6; step++) {
        const next = out.slice();
        for (let i = 0; i < out.length; i++) {
          if (out[i]) continue;
          const X = i % w;
          if (X === 0 || X === w - 1 || i < w || i >= w * (h - 1) || out[i - 1] || out[i + 1] || out[i - w] || out[i + w]) next[i] = 1;
        }
        out = next;
      }
      for (let i = 0; i < out.length; i++) {
        if (!out[i]) continue;
        const top = Math.max(q[i * 4], q[i * 4 + 1], q[i * 4 + 2]), low = Math.min(q[i * 4], q[i * 4 + 1], q[i * 4 + 2]);
        const pale = Math.max(0, Math.min(1, (top - 110) / 50)) * Math.max(0, Math.min(1, 1.6 - ((top - low) / Math.max(top, 1)) * 6));
        for (let k = 0; k < 3; k++) q[i * 4 + k] *= 1 - 0.75 * pale;
        q[i * 4 + 3] *= 1 - 0.5 * pale;
      }
      g.putImageData(data, 0, 0);
      return o;
    };

    const paths = canvas(2048, 2048);
    const pa = paths.getContext("2d");
    pa.imageSmoothingQuality = "high";
    const sorted = {};
    PICKS.forEach(([sheet, px, py], i) => {
      sorted[sheet] ??= pieces(img[sheet], false).map(shadeRim);
      const far = (s) => Math.hypot(s.at[0] - px, s.at[1] - py);
      const s = sorted[sheet].reduce((best, next) => (far(next) < far(best) ? next : best));
      const k = 240 / Math.max(s.width, s.height);
      const x = (i % 8) * 256 + 128, y = Math.floor(i / 8) * 256 + 128;
      pa.drawImage(s, x - (s.width * k) / 2, y - (s.height * k) / 2, s.width * k, s.height * k);
    });
    res.paths = paths.toDataURL("image/webp", 0.9);

    const crops = {};
    for (const [name, from] of Object.entries(PATHS)) {
      const s = img[from], c = canvas(s.width * 0.76, s.height * 0.76);
      c.getContext("2d").drawImage(s, -s.width * 0.12, -s.height * 0.12);
      crops[name] = c;
    }
    const tiles = [...Object.entries(TILES).map(([name, [from, blackOut]]) => [name, img[from], blackOut, 1]), ...Object.entries(crops).map(([name, c]) => [name, c, false, 0.5])];
    for (const [name, source, blackOut, scale] of tiles) {
      // The far edge is faded over the near edge, first sideways, then up and down, so the tile repeats.
      const wrap = (s, dx, dy) => {
        const c = canvas(s.width - dx, s.height - dy);
        const x = c.getContext("2d");
        x.drawImage(s, 0, 0);
        const band = canvas(dx || c.width, dy || c.height);
        const b = band.getContext("2d");
        b.drawImage(s, dx ? -c.width : 0, dy ? -c.height : 0);
        const fade = b.createLinearGradient(0, 0, dx, dy);
        fade.addColorStop(0, "#000");
        fade.addColorStop(1, "transparent");
        b.globalCompositeOperation = "destination-in";
        b.fillStyle = fade;
        b.fillRect(0, 0, band.width, band.height);
        x.drawImage(band, 0, 0);
        return c;
      };
      const tile = wrap(wrap(source, 300 * scale, 0), 0, 240 * scale);
      const c = canvas(2048 * scale, 1536 * scale);
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(tile, 0, 0, c.width, c.height);
      if (blackOut) {
        const data = g.getImageData(0, 0, 2048, 1536);
        const q = data.data;
        for (let i = 0; i < q.length; i += 4) {
          const top = Math.max(q[i], q[i + 1], q[i + 2]);
          const al = Math.max(0, Math.min(1, (top - 48) / 120));
          // Dark fringes take the wood colour, so grains keep clean edges.
          const lift = Math.max(1, 150 / Math.max(top, 40));
          for (let k = 0; k < 3; k++) q[i + k] = Math.min(255, q[i + k] * lift);
          q[i + 3] = al * 255;
        }
        g.putImageData(data, 0, 0);
      }
      res[name] = c.toDataURL("image/webp", 0.9);
    }
    return { res, counts };
  },
  { src: Object.fromEntries(names.map((n) => [n, load(n)])), TILES, SHEETS, PATHS, PICKS },
);
await browser.close();
fs.mkdirSync(OUT, { recursive: true });
console.log("pieces found", out.counts);
for (const [name, data] of Object.entries(out.res)) {
  const bytes = Buffer.from(data.split(",")[1], "base64");
  fs.writeFileSync(OUT + name + ".webp", bytes);
  console.log(name, Math.round(bytes.length / 1024) + " kB");
}
