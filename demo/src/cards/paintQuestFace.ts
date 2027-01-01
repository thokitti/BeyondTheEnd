/**
 * Quest faces. One picture covers the whole card, and holes torn in it hold the
 * name and the content — design/player_drive.md.
 */

import { blueprintGoodIconSrc, type BlueprintGoods } from "../blueprintData";
import { FRAME_FACE } from "../cardFrame";
import { formatJobTime } from "../clock";
import { CARD_FONTS, CARD_INK } from "../locationData";
import type { QuestCard } from "../questData";
import { fitCardTitleSize, paintCardTitle } from "./paintCardTitle";
import {
  FACE_PAINT_SCALE,
  bleedTransparentRgb,
  ensureCardFonts,
} from "./paintLocationFace";

type Box = { left: number; top: number; right: number; bottom: number };

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;
const READY_INK = "#2f7a3a";
const FAINT_INK = "#6e5540";
const EDGE = 10;
const CORNER = 34;

/** The same two holes on every quest. The lower one also holds the story. */
const NAME_HOLE: Box = { left: 62, top: 44, right: 706, bottom: 152 };
const TASK_HOLE: Box = { left: 48, top: 640, right: 720, bottom: 980 };
/** Open picture between the holes. The job ring sits here. */
export const QUEST_ART: Box = { left: 62, top: 170, right: 706, bottom: 620 };

const GOOD_ICON = 124;
const GOODS_TOP = 726;
const WORK_BAR: Box = { left: 404, top: 812, right: 672, bottom: 842 };

/** Where each reward lies on the third side, in face pixels. */
export function questRewardSpots(count: number): { cx: number; cy: number; scale: number }[] {
  const scale = count > 2 ? 0.27 : count > 1 ? 0.43 : 0.6;
  const step = FACE_W * scale + 28;
  return Array.from({ length: count }, (_, i) => ({
    cx: FACE_W / 2 + (i - (count - 1) / 2) * step,
    cy: 540,
    scale,
  }));
}

export function questGoodSpots(
  quest: QuestCard,
): { good: BlueprintGoods; cx: number; cy: number; size: number }[] {
  return quest.goods.map((good, i) => ({
    good,
    cx: 148 + i * 132,
    cy: GOODS_TOP + GOOD_ICON / 2,
    size: GOOD_ICON,
  }));
}

const images = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  let pending = images.get(src);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        images.delete(src);
        reject(new Error(`Failed to load ${src}`));
      };
      img.src = src;
    });
    images.set(src, pending);
  }
  return pending;
}

/** Same tears every time a card is painted, so they do not jump between repaints. */
function seeded(text: string): () => number {
  let state = 2166136261;
  for (const char of text) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    return (state >>> 0) / 4294967296;
  };
}

function tornPath(box: Box, random: () => number): Path2D {
  const corners = [
    [box.left, box.top],
    [box.right, box.top],
    [box.right, box.bottom],
    [box.left, box.bottom],
  ] as const;
  const path = new Path2D();
  let drift = 0;
  let first = true;
  corners.forEach(([x1, y1], side) => {
    const [x2, y2] = corners[(side + 1) % 4]!;
    const length = Math.hypot(x2 - x1, y2 - y1);
    const nx = -(y2 - y1) / length;
    const ny = (x2 - x1) / length;
    const steps = Math.round(length / 13);
    for (let i = 0; i < steps; i += 1) {
      const t = (i + random() * 0.7) / steps;
      drift = drift * 0.72 + (random() - 0.5) * 9;
      // Corners round off, the way torn paper does.
      const fromCorner = Math.min(t, 1 - t) * length;
      const round = Math.max(0, 1 - fromCorner / 26) ** 2 * 15;
      const inset = drift + round + (random() < 0.07 ? 8 : 0);
      const x = x1 + (x2 - x1) * t + nx * inset;
      const y = y1 + (y2 - y1) * t + ny * inset;
      if (first) path.moveTo(x, y);
      else path.lineTo(x, y);
      first = false;
    }
  });
  path.closePath();
  return path;
}

/** Tear a hole: scorched picture around it, pale paper edge, shaded paper inside. */
function tearHole(ctx: CanvasRenderingContext2D, box: Box, random: () => number): void {
  const path = tornPath(box, random);
  ctx.save();
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(18, 9, 3, 0.95)";
  ctx.shadowBlur = 34 * FACE_PAINT_SCALE;
  ctx.strokeStyle = "rgba(24, 12, 5, 0.8)";
  ctx.lineWidth = 15;
  ctx.stroke(path);
  ctx.restore();

  ctx.save();
  ctx.clip(path);
  const paper = ctx.createLinearGradient(0, box.top, 0, box.bottom);
  paper.addColorStop(0, "#dccfb2");
  paper.addColorStop(0.5, "#e6dbc2");
  paper.addColorStop(1, "#d2c3a2");
  ctx.fillStyle = paper;
  ctx.fillRect(box.left - 30, box.top - 30, box.right - box.left + 60, box.bottom - box.top + 60);
  for (let i = 0; i < 260; i += 1) {
    ctx.fillStyle = random() < 0.5 ? "rgba(90, 66, 36, 0.07)" : "rgba(255, 250, 232, 0.13)";
    const size = 1 + random() * 5;
    ctx.fillRect(
      box.left + random() * (box.right - box.left),
      box.top + random() * (box.bottom - box.top),
      size * 3,
      size * 0.6,
    );
  }
  // The picture lies above the paper, so it throws a shadow in.
  ctx.shadowColor = "rgba(20, 10, 4, 0.85)";
  ctx.shadowBlur = 20 * FACE_PAINT_SCALE;
  ctx.shadowOffsetY = 7 * FACE_PAINT_SCALE;
  ctx.strokeStyle = "#1c0f06";
  ctx.lineWidth = 5;
  ctx.stroke(path);
  ctx.restore();

  ctx.save();
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#f3ead4";
  ctx.lineWidth = 5;
  ctx.stroke(path);
  ctx.strokeStyle = "rgba(92, 54, 22, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.stroke(path);
  ctx.restore();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  return line ? [...lines, line] : lines;
}

function paintText(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: Box,
  size: number,
  opts: { ink?: string; weight?: number; italic?: boolean } = {},
): void {
  const width = box.right - box.left;
  let drawSize = size;
  let lines: string[] = [];
  for (; drawSize > size * 0.6; drawSize -= 1) {
    ctx.font = `${opts.italic ? "italic " : ""}${opts.weight ?? 700} ${drawSize}px ${FONT_BODY}`;
    lines = wrap(ctx, text, width);
    if (lines.length * drawSize * 1.28 <= box.bottom - box.top) break;
  }
  ctx.fillStyle = opts.ink ?? CARD_INK.theme;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const lineH = drawSize * 1.28;
  const top = (box.top + box.bottom) / 2 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, (box.left + box.right) / 2, top + i * lineH));
}

/** Picture from edge to edge. `color` 0 is gray and faded, 1 is the full picture. */
async function startFace(quest: QuestCard, color: number) {
  const [picture] = await Promise.all([loadImage(quest.picture.src), ensureCardFonts()]);
  const canvas = document.createElement("canvas");
  canvas.width = FACE_W * FACE_PAINT_SCALE;
  canvas.height = FACE_H * FACE_PAINT_SCALE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.scale(FACE_PAINT_SCALE, FACE_PAINT_SCALE);
  ctx.imageSmoothingQuality = "high";

  const shape = new Path2D();
  shape.roundRect(EDGE, EDGE, FACE_W - EDGE * 2, FACE_H - EDGE * 2, CORNER);
  ctx.save();
  ctx.clip(shape);
  const { focusX, focusY, zoom = 1 } = quest.picture;
  const scale =
    Math.max(FACE_W / picture.naturalWidth, FACE_H / picture.naturalHeight) * zoom;
  const sw = FACE_W / scale;
  const sh = FACE_H / scale;
  const keep = (at: number, size: number, full: number) =>
    Math.min(full - size, Math.max(0, at * full - size / 2));
  ctx.drawImage(
    picture,
    keep(focusX, sw, picture.naturalWidth),
    keep(focusY, sh, picture.naturalHeight),
    sw,
    sh,
    0,
    0,
    FACE_W,
    FACE_H,
  );
  const faded = 1 - color;
  if (faded > 0) {
    ctx.globalCompositeOperation = "saturation";
    ctx.fillStyle = `rgba(128, 128, 128, ${faded * 0.95})`;
    ctx.fillRect(0, 0, FACE_W, FACE_H);
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = `rgba(150, 142, 128, ${faded * 0.28})`;
    ctx.fillRect(0, 0, FACE_W, FACE_H);
  }
  ctx.restore();

  ctx.strokeStyle = "rgba(20, 12, 6, 0.9)";
  ctx.lineWidth = 5;
  ctx.stroke(shape);
  return { canvas, ctx, shape, random: seeded(quest.id) };
}

function finishFace(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): HTMLCanvasElement {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, canvas.width, canvas.height, 4);
  return canvas;
}

function paintName(
  ctx: CanvasRenderingContext2D,
  label: string,
  random: () => number,
): void {
  tearHole(ctx, NAME_HOLE, random);
  const width = NAME_HOLE.right - NAME_HOLE.left - 60;
  paintCardTitle(
    ctx,
    label,
    (NAME_HOLE.left + NAME_HOLE.right) / 2,
    (NAME_HOLE.top + NAME_HOLE.bottom) / 2,
    width,
    fitCardTitleSize(ctx, label, width, 58),
  );
}

export type QuestProgress = {
  goodsHave: Readonly<Record<string, number>>;
  /** Share of the work that is done, 0–1. */
  work: number;
};

/** Goods and work count half each. Without goods, work is everything. */
function questShare(quest: QuestCard, progress: QuestProgress): number {
  const need = quest.goods.reduce((sum, good) => sum + good.count, 0);
  if (need === 0) return progress.work;
  const have = quest.goods.reduce(
    (sum, good) => sum + Math.min(good.count, progress.goodsHave[good.itemId] ?? 0),
    0,
  );
  return (have / need) * 0.5 + progress.work * 0.5;
}

/** First side: the name, what it needs, and sometimes a hint. */
export async function paintQuestTask(
  quest: QuestCard,
  progress: QuestProgress = { goodsHave: {}, work: 0 },
): Promise<HTMLCanvasElement> {
  const [face, ...icons] = await Promise.all([
    startFace(quest, quest.done ? 1 : questShare(quest, progress)),
    ...quest.goods.map((good) => loadImage(blueprintGoodIconSrc(good))),
  ]);
  const { canvas, ctx, shape, random } = face;
  paintName(ctx, quest.cardLabel, random);
  tearHole(ctx, TASK_HOLE, random);
  const inner = { left: TASK_HOLE.left + 34, right: TASK_HOLE.right - 34 };

  if (quest.done) {
    ctx.save();
    ctx.shadowColor = "rgba(255, 196, 92, 0.95)";
    ctx.shadowBlur = 26 * FACE_PAINT_SCALE;
    ctx.strokeStyle = "#ffd98a";
    ctx.lineWidth = 9;
    ctx.stroke(shape);
    ctx.restore();
    paintText(ctx, "It is done.", { ...inner, top: 690, bottom: 810 }, 74);
    paintText(ctx, "Click to open", { ...inner, top: 820, bottom: 930 }, 56, { ink: FAINT_INK });
    return finishFace(canvas, ctx);
  }

  paintText(ctx, quest.task, { ...inner, top: 656, bottom: 722 }, 48);

  questGoodSpots(quest).forEach(({ good, cx, cy, size }, i) => {
    const icon = icons[i]!;
    const fit = size / Math.max(icon.naturalWidth, icon.naturalHeight);
    const w = icon.naturalWidth * fit;
    const h = icon.naturalHeight * fit;
    ctx.drawImage(icon, cx - w / 2, cy - h / 2, w, h);
    const have = progress.goodsHave[good.itemId] ?? 0;
    ctx.font = `700 48px ${FONT_BODY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = have >= good.count ? READY_INK : CARD_INK.theme;
    ctx.fillText(`${have} (${good.count})`, cx, cy + size / 2 + 24);
  });

  paintText(
    ctx,
    `Work: ${formatJobTime(quest.effortCostMs * (1 - progress.work))}`,
    { left: WORK_BAR.left - 10, right: WORK_BAR.right + 10, top: 738, bottom: 804 },
    50,
  );
  ctx.fillStyle = "rgba(74, 52, 32, 0.28)";
  ctx.beginPath();
  ctx.roundRect(
    WORK_BAR.left,
    WORK_BAR.top,
    WORK_BAR.right - WORK_BAR.left,
    WORK_BAR.bottom - WORK_BAR.top,
    12,
  );
  ctx.fill();
  if (progress.work > 0) {
    ctx.fillStyle = READY_INK;
    ctx.beginPath();
    ctx.roundRect(
      WORK_BAR.left,
      WORK_BAR.top,
      Math.max(24, (WORK_BAR.right - WORK_BAR.left) * progress.work),
      WORK_BAR.bottom - WORK_BAR.top,
      12,
    );
    ctx.fill();
  }

  if (quest.hint) {
    paintText(ctx, quest.hint, { ...inner, top: 898, bottom: 968 }, 41, {
      ink: FAINT_INK,
      weight: 600,
      italic: true,
    });
  }
  return finishFace(canvas, ctx);
}

/** Second side: what happened. */
export async function paintQuestStory(quest: QuestCard): Promise<HTMLCanvasElement> {
  const { canvas, ctx, random } = await startFace(quest, 1);
  tearHole(ctx, TASK_HOLE, random);
  paintText(
    ctx,
    quest.story ?? "",
    { left: TASK_HOLE.left + 40, right: TASK_HOLE.right - 40, top: 660, bottom: 960 },
    50,
  );
  return finishFace(canvas, ctx);
}

/** Third side. Without cards it shows the empty places they jumped from. */
export async function paintQuestReward(
  quest: QuestCard,
  rewards: readonly (HTMLCanvasElement | null)[],
): Promise<HTMLCanvasElement> {
  const { canvas, ctx, random } = await startFace(quest, 1);
  ctx.fillStyle = "rgba(14, 9, 4, 0.42)";
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillRect(0, 0, FACE_W, FACE_H);
  ctx.restore();
  paintName(ctx, rewards.length > 1 ? "Rewards" : "Reward", random);
  questRewardSpots(rewards.length).forEach(({ cx, cy, scale }, i) => {
    const face = rewards[i];
    if (!face) return;
    const w = FACE_W * scale;
    const h = FACE_H * scale;
    ctx.save();
    ctx.shadowColor = "rgba(255, 206, 120, 0.85)";
    ctx.shadowBlur = 30 * FACE_PAINT_SCALE;
    ctx.drawImage(face, cx - w / 2, cy - h / 2, w, h);
    ctx.restore();
  });
  return finishFace(canvas, ctx);
}

/** The back while the quest is still open: only the picture, in the dark. */
export async function paintQuestBack(quest: QuestCard): Promise<HTMLCanvasElement> {
  const { canvas, ctx, random } = await startFace(quest, 0);
  ctx.save();
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = "rgba(12, 9, 6, 0.55)";
  ctx.fillRect(0, 0, FACE_W, FACE_H);
  ctx.restore();
  paintName(ctx, "Quest", random);
  return finishFace(canvas, ctx);
}
