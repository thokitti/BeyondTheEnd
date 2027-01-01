// Builds the painted Location frames (4 looks) and Item frames (3 looks): 5 tiers, front and back.
// Paintings and cut positions: art/approved/{location,item}-frames. Output: demo/public/art/frame/{location,item}-*.png
// Run: node _tools/build_card_frames.mjs location|item [look]   (needs playwright-core and Chrome)
// Sizes are fixed in design/frames.md. Check them afterwards with measure_card_frames.mjs.
import { chromium } from "playwright-core";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const [, , kind, only] = process.argv;
if (kind !== "location" && kind !== "item") throw new Error("Say which frames to build: location or item");
const SRC = (process.env.SRC || ROOT + `art/approved/${kind}-frames`) + "/";
const OUT = (process.env.OUT || ROOT + "demo/public/art/frame") + "/";
// Per frame: zone = painted rail width folded into the thin rail, divider = painted strip [top, bottom],
// rim and slot = outer edge and hole of the painted level badge [x, y, radius].
// Optional: top and bottom = rail height there when it differs from zone, pad = side trim of the divider, fold = corner size on the card, inset = trim of a rough outer edge, filter = CSS filter on the painting,
// solid = clean outer edge, so skip the backdrop fill (it eats into light metal),
// mirror = copy the whole left half to the right, for shiny frames where the light changes from side to side.
const CUTS = JSON.parse(fs.readFileSync(SRC + "cuts.json", "utf8"));

const METAL = {
  crude: ["#8a5f40", "#5b4a3c", "#241c17"],
  plain: ["#a4a6a8", "#6f7174", "#2a2b2d"],
  good: ["#9b9c98", "#55585a", "#212325"],
  superior: ["#dfe3e4", "#8d9296", "#33373a"],
  pristine: ["#a9b4ae", "#454c49", "#141716"],
};
// The thin line around every window: matte paint up to Good, light on Superior and Pristine.
const EXTERNAL = { paint: "#4b7350", light: "#35e08c" };
const BUILDING = { paint: "#8a5c34", light: "#ff9d33" };
const LINE = {
  contours: EXTERNAL,
  anomaly: EXTERNAL,
  reactor: BUILDING,
  blastdoor: BUILDING,
  plasma: { paint: "#6f4c94", light: "#a86bff" },
  cryo: { paint: "#40807f", light: "#6fe9ec" },
  ingot: { paint: "#7d6a38", light: "#e9d27a" },
};
const GLOW = { superior: 4, pristine: 9 };

const browser = await chromium.launch({ channel: "chrome", headless: true });

async function build(key) {
  const [look, tier] = key.split("-");
  const cut = CUTS[key];
  const page = await browser.newPage();
  const src = "data:image/webp;base64," + fs.readFileSync(`${SRC}${key}.webp`).toString("base64");
  const res = await page.evaluate(drawFrame, {
    src,
    cut,
    metal: METAL[tier],
    line: LINE[look][GLOW[tier] ? "light" : "paint"],
    glow: GLOW[tier] || 0,
  });
  for (const part of ["front", "back"]) {
    fs.writeFileSync(`${OUT}${kind}-${key}-${part}.png`, Buffer.from(res[part].split(",")[1], "base64"));
  }
  await page.close();
  console.log(key, "card at", res.card.join(","));
}

async function drawFrame({ src, cut, metal, line, glow }) {
  const photo = new Image();
  photo.src = src;
  await photo.decode();
  const W = 1152, H = 1536, K = 1.5;
  const canvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d", { willReadFrequently: true });
    x.imageSmoothingQuality = "high";
    return x;
  };

  // Find the card: the first strong edge from each side.
  const probe = canvas(W, H);
  probe.drawImage(photo, 0, 0);
  const pixels = probe.getImageData(0, 0, W, H);
  const d = pixels.data;
  const step = (x, y, u, v) => {
    const a = (y * W + x) * 4, b = (v * W + u) * 4;
    return Math.abs(d[a] - d[b]) + Math.abs(d[a + 1] - d[b + 1]) + Math.abs(d[a + 2] - d[b + 2]);
  };
  const median = (v) => v.sort((a, b) => a - b)[v.length >> 1];
  const L = [], R = [], T = [], B = [];
  for (let y = 300; y < 1250; y += 10) {
    let x = 4;
    while (x < 400 && step(x, y, x + 4, y) < 60) x++;
    L.push(x + 3);
    x = W - 5;
    while (x > 750 && step(x, y, x - 4, y) < 60) x--;
    R.push(x - 3);
  }
  for (let x = 300; x < 850; x += 10) {
    let y = 4;
    while (y < 400 && step(x, y, x, y + 4) < 60) y++;
    T.push(y + 3);
    y = H - 5;
    while (y > 1100 && step(x, y, x, y - 4) < 60) y--;
    B.push(y - 3);
  }
  const inset = cut.inset ?? 6;
  const l = median(L) + inset, t = median(T) + inset;
  const w = median(R) - inset - l, h = median(B) - inset - t;

  // Chipped edges let the light backdrop through. Fill everything outside the painted card with near-black.
  const seen = new Uint8Array(W * H);
  const queue = cut.solid ? [] : [0, W - 1, (H - 1) * W, H * W - 1];
  while (queue.length) {
    const i = queue.pop();
    if (seen[i]) continue;
    const o = i * 4, hi = Math.max(d[o], d[o + 1], d[o + 2]), lo = Math.min(d[o], d[o + 1], d[o + 2]);
    if (hi < 105 || hi - lo > 26) continue;
    seen[i] = 1;
    const x = i % W;
    if (x > 0) queue.push(i - 1);
    if (x < W - 1) queue.push(i + 1);
    if (i >= W) queue.push(i - W);
    if (i < W * (H - 1)) queue.push(i + W);
  }
  for (let i = 0; i < seen.length; i++) {
    if (seen[i]) d.set([16, 16, 15, 255], i * 4);
  }
  probe.putImageData(pixels, 0, 0);
  const lit = canvas(W, H);
  lit.filter = cut.filter ?? "none";
  lit.drawImage(probe.canvas, 0, 0);
  const img = lit.canvas;

  const { zone, divider, rim, slot } = cut;
  const top = cut.top ?? zone, bottom = cut.bottom ?? zone;
  const fold = cut.fold ?? 46;
  const CARD = { x: 17, y: 22, w: 734, h: 979 };

  const chamfer = (x, [a, b, c, e], q) => {
    x.beginPath();
    for (const [X, Y] of [[a + q, b], [c - q, b], [c, b + q], [c, e - q], [c - q, e], [a + q, e], [a, e - q], [a, b + q]]) x.lineTo(X, Y);
    x.closePath();
  };
  // The rails: corners keep their shape, long sides keep their length, the width is folded in.
  const rails = (x) => {
    const sx = [l, l + zone, l + w - zone], sw = [zone, w - 2 * zone, zone];
    const sy = [t, t + top, t + h - bottom], sh = [top, h - top - bottom, bottom];
    const dx = [CARD.x, CARD.x + fold, CARD.x + CARD.w - fold], dw = [fold, CARD.w - 2 * fold, fold];
    const dy = [CARD.y, CARD.y + fold, CARD.y + CARD.h - fold], dh = [fold, CARD.h - 2 * fold, fold];
    for (let m = 0; m < 3; m++) {
      for (let n = 0; n < 3; n++) {
        if (m === 1 && n === 1) continue;
        x.drawImage(img, sx[m], sy[n], sw[m], sh[n], dx[m], dy[n], dw[m] + 0.5, dh[n] + 0.5);
      }
    }
    if (cut.mirror) {
      const half = canvas(W / 2, H);
      half.drawImage(x.canvas, 0, 0);
      x.save();
      x.translate(768, 0);
      x.scale(-1, 1);
      x.drawImage(half.canvas, 0, 0, 384, 1024);
      x.restore();
      return;
    }
    // The painted badge covers the top right, so lay a mirrored copy of the clean top left there and fade it out.
    const patch = canvas(W, H);
    patch.scale(K, K);
    patch.drawImage(img, l, t, zone, top, CARD.x, CARD.y, fold, fold);
    patch.drawImage(img, l + zone, t, w * 0.35, top, CARD.x + fold, CARD.y, 230, fold);
    patch.drawImage(img, l, t + top, zone, 230, CARD.x, CARD.y + fold, fold, 155);
    patch.globalCompositeOperation = "destination-in";
    const fade = patch.createRadialGradient(CARD.x, CARD.y, 130, CARD.x, CARD.y, 200);
    fade.addColorStop(0, "#000");
    fade.addColorStop(1, "transparent");
    patch.fillStyle = fade;
    patch.fillRect(0, 0, 768, 1024);
    x.save();
    x.translate(768, 0);
    x.scale(-1, 1);
    x.drawImage(patch.canvas, 0, 0, 768, 1024);
    x.restore();
  };
  const cardClip = (x) => {
    x.beginPath();
    x.roundRect(CARD.x, CARD.y, CARD.w, CARD.h, 20);
    x.clip();
  };
  const lips = (x, windows) => {
    for (const box of windows) {
      const [a, b, c, e] = box;
      const ring = (o, width, style) => {
        chamfer(x, [a - o, b - o, c + o, e + o], 9 + o * 0.4);
        x.lineWidth = width;
        x.strokeStyle = style;
        x.stroke();
      };
      ring(4, 8, "rgba(5,5,5,.88)");
      const g = x.createLinearGradient(a, b, c, e);
      g.addColorStop(0, metal[0]);
      g.addColorStop(0.35, metal[1]);
      g.addColorStop(0.7, metal[2]);
      g.addColorStop(1, metal[0]);
      ring(2.4, 3.2, g);
      ring(0.8, 1.2, "rgba(0,0,0,.8)");
      x.save();
      x.shadowColor = line;
      x.shadowBlur = glow;
      ring(6.6, 1.4, line);
      x.restore();
    }
  };
  const open = (x, windows) => {
    x.save();
    x.globalCompositeOperation = "destination-out";
    x.fillStyle = "#000";
    for (const box of windows) {
      chamfer(x, box, 9);
      x.fill();
    }
    x.restore();
  };

  const front = canvas(W, H);
  front.scale(K, K);
  front.save();
  cardClip(front);
  front.fillStyle = "#0b0b0b";
  front.fillRect(50, 60, 668, 132);
  front.drawImage(img, l + zone, t + 4, w * 0.35, top * 0.7, 560, 58, 158, 136);
  front.fillStyle = "rgba(0,0,0,.45)";
  front.fillRect(560, 58, 158, 136);
  front.drawImage(img, l + zone, t + 4, w * 0.55, top * 0.45, 50, 161, 668, 32);
  rails(front);
  const pad = cut.pad ?? zone * 0.9;
  front.drawImage(img, l + pad, divider[0], w - pad * 2, divider[1] - divider[0], 50, 546, 668, 46);
  front.restore();
  const windows = [[56, 66, 604, 164], [56, 190, 712, 546], [56, 592, 712, 968]];
  lips(front, windows);
  open(front, windows);

  const C = [668, 102], radius = 68;
  const disc = (r, style) => {
    front.beginPath();
    front.arc(...C, r, 0, 7);
    front.fillStyle = style;
    front.fill();
  };
  front.save();
  front.shadowColor = "rgba(0,0,0,.85)";
  front.shadowBlur = 9;
  disc(radius, "#0d0d0d");
  front.restore();
  // Painted badges are never perfectly round or centered. Pull the rim and the hole onto one shared center,
  // so the slot, its light, and the level number always line up.
  const hole = Math.min(57, Math.max(47, (radius * slot[2]) / rim[2]));
  const paint = img.getContext("2d").getImageData(0, 0, W, H).data;
  const size = Math.ceil(radius * K) * 2 + 4;
  const ring = canvas(size, size);
  const px = ring.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (x + 0.5 - size / 2) / K, dy = (y + 0.5 - size / 2) / K;
      const dist = Math.hypot(dx, dy);
      if (dist > radius + 1 || dist < hole - 3) continue;
      const at = (dist - hole) / (radius - hole);
      const mix = (n) => slot[n] + (rim[n] - slot[n]) * at;
      const sx = mix(0) + (dx / dist) * mix(2), sy = mix(1) + (dy / dist) * mix(2);
      const x0 = Math.floor(sx), y0 = Math.floor(sy), fx = sx - x0, fy = sy - y0;
      const o = (y * size + x) * 4;
      for (let n = 0; n < 3; n++) {
        const s = (a, b) => paint[((y0 + b) * W + x0 + a) * 4 + n];
        px.data[o + n] = (s(0, 0) * (1 - fx) + s(1, 0) * fx) * (1 - fy) + (s(0, 1) * (1 - fx) + s(1, 1) * fx) * fy;
      }
      px.data[o + 3] = 255 * Math.min(1, Math.max(0, (radius - dist) * K + 0.5));
    }
  }
  ring.putImageData(px, 0, 0);
  front.drawImage(ring.canvas, C[0] - size / 2 / K, C[1] - size / 2 / K, size / K, size / K);
  const well = front.createRadialGradient(C[0], C[1] - 12, 4, ...C, hole);
  well.addColorStop(0, "#1c1d1d");
  well.addColorStop(1, "#070707");
  disc(hole, well);
  front.save();
  front.lineWidth = 2;
  front.strokeStyle = line;
  front.shadowColor = line;
  front.shadowBlur = glow;
  front.beginPath();
  front.arc(...C, hole, 0, 7);
  front.stroke();
  front.restore();

  const back = canvas(W, H);
  back.scale(K, K);
  back.save();
  cardClip(back);
  rails(back);
  back.restore();
  const field = [[56, 66, 712, 968]];
  lips(back, field);
  open(back, field);

  const png = (x) => {
    const s = canvas(768, 1024);
    s.drawImage(x.canvas, 0, 0, 768, 1024);
    return s.canvas.toDataURL("image/png");
  };
  return { front: png(front), back: png(back), card: [l, t, w, h].map(Math.round) };
}

const keys = Object.keys(CUTS).filter((key) => !only || key.startsWith(only + "-"));
for (let i = 0; i < keys.length; i += 4) await Promise.all(keys.slice(i, i + 4).map(build));

// The shared card paper only has texture behind the name and the text. Stretch the text part into one sheet for the backs. Items use it too.
if (kind === "location" && !only) {
  const page = await browser.newPage();
  const src = "data:image/png;base64," + fs.readFileSync(ROOT + "demo/public/art/frame/character-side-paper.png").toString("base64");
  const png = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = Object.assign(document.createElement("canvas"), { width: 768, height: 1024 });
    const x = c.getContext("2d");
    x.beginPath();
    x.roundRect(30, 34, 708, 956, 24);
    x.clip();
    x.drawImage(img, 90, 625, 590, 330, 20, 20, 728, 984);
    return c.toDataURL("image/png");
  }, src);
  fs.writeFileSync(OUT + "location-back-paper.png", Buffer.from(png.split(",")[1], "base64"));
}
await browser.close();
