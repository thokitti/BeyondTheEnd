import { FRAME_FACE, FRAME_LAYOUT, frameSrc, paperSrc } from "../cardFrame";
import {
  CHARACTER_GLYPHS,
  CHARACTER_SKILL_GROUPS,
  FRONT_SKILLS,
  type CharacterCard,
} from "../characterData";
import { CARD_FONTS, CARD_INK } from "../locationData";
import { cardBoldText, cardContentSizeCqw } from "./cardTextStyle";
import {
  FACE_PAINT_SCALE,
  bleedTransparentRgb,
  ensureCardFonts,
} from "./paintLocationFace";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const cq = (n: number) => (FACE_W * n) / 100;
const FONT_DISPLAY = `"${CARD_FONTS.display}", sans-serif`;
const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;
const INK_SOFT = "#5c4834";
const TYPE_MARK_BOX = { left: 80, top: 92, size: 52 };
/** Open-kit stamp, mirrored from the type mark onto the right of the name. */
export const CHARACTER_OPEN_ICON = {
  left: FACE_W - TYPE_MARK_BOX.left - TYPE_MARK_BOX.size,
  top: TYPE_MARK_BOX.top,
  size: TYPE_MARK_BOX.size,
};

export function characterOpenIconHit(u: number, v: number): boolean {
  const x = u * FACE_W;
  const y = (1 - v) * FACE_H;
  const box = CHARACTER_OPEN_ICON;
  const pad = 8;
  return (
    x >= box.left - pad &&
    x <= box.left + box.size + pad &&
    y >= box.top - pad &&
    y <= box.top + box.size + pad
  );
}
/** Inner parchment that covers the front's punched windows and divider bars. */
const BACK_FIELD = { left: 50, top: 62, right: 718, bottom: 950 };

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const hit = imageCache.get(src);
  if (hit?.complete && hit.naturalWidth > 0) return Promise.resolve(hit);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
    imageCache.set(src, img);
  });
}

function coverCropTop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  box: { left: number; top: number; right: number; bottom: number },
): void {
  const tw = box.right - box.left;
  const th = box.bottom - box.top;
  const scale = Math.max(tw / img.naturalWidth, th / img.naturalHeight);
  const sw = tw / scale;
  const sh = th / scale;
  const sx = (img.naturalWidth - sw) / 2;
  const sy = 0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.left, box.top, tw, th);
  ctx.clip();
  ctx.drawImage(img, sx, sy, sw, sh, box.left, box.top, tw, th);
  ctx.restore();
}

function drawFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number,
  alpha = 1,
): void {
  const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, x + (size - w) / 2, y + (size - h) / 2, w, h);
  ctx.restore();
}

function paintName(
  ctx: CanvasRenderingContext2D,
  label: string,
  shiftX = 0,
): void {
  const nameSize = cq(7.4);
  const nameCx =
    (FRAME_LAYOUT.name.left + FRAME_LAYOUT.name.right) / 2 + shiftX;
  const nameCy =
    (FRAME_LAYOUT.name.top + FRAME_LAYOUT.name.bottom) / 2 + nameSize * 0.08;
  ctx.fillStyle = CARD_INK.title;
  ctx.font = `400 ${nameSize}px ${FONT_DISPLAY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(
    label,
    nameCx,
    nameCy,
    FRAME_LAYOUT.name.right - FRAME_LAYOUT.name.left,
  );
}

function paintTypeMark(
  ctx: CanvasRenderingContext2D,
  person: HTMLImageElement,
): void {
  const { left, top, size } = TYPE_MARK_BOX;
  ctx.save();
  ctx.strokeStyle = CARD_INK.title;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(left + size / 2, top + size / 2, size / 2 - 1, 0, Math.PI * 2);
  ctx.stroke();
  drawFitted(ctx, person, left + 7, top + 7, size - 14);
  ctx.restore();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function paintOpenMark(
  ctx: CanvasRenderingContext2D,
  hover = false,
): void {
  const { left, top, size } = CHARACTER_OPEN_ICON;
  const lift = hover ? 1.5 : 0;
  const x = left;
  const y = top - lift;
  ctx.save();

  if (hover) {
    ctx.shadowColor = "rgba(255, 214, 96, 0.95)";
    ctx.shadowBlur = 14;
    ctx.strokeStyle = "#f0c14a";
    ctx.lineWidth = 3.2;
    roundRectPath(ctx, x - 4, y - 4, size + 8, size + 8, 11);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.fillStyle = hover ? "rgba(18, 14, 10, 0.4)" : "rgba(18, 14, 10, 0.28)";
  roundRectPath(ctx, x + 1.6, y + 2.2, size, size, 8);
  ctx.fill();

  const face = ctx.createLinearGradient(x, y, x, y + size);
  if (hover) {
    face.addColorStop(0, "#fff6d8");
    face.addColorStop(0.45, "#f0d48a");
    face.addColorStop(1, "#d4a84a");
  } else {
    face.addColorStop(0, "#efe4cc");
    face.addColorStop(0.45, "#d9c7a4");
    face.addColorStop(1, "#b89a6e");
  }
  ctx.fillStyle = face;
  roundRectPath(ctx, x, y, size, size, 8);
  ctx.fill();

  ctx.strokeStyle = hover ? "rgba(255, 252, 230, 0.98)" : "rgba(255, 248, 230, 0.85)";
  ctx.lineWidth = hover ? 2 : 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 2.2);
  ctx.lineTo(x + size - 8, y + 2.2);
  ctx.stroke();

  ctx.strokeStyle = hover ? "#6a4a12" : "#3d2c1c";
  ctx.lineWidth = hover ? 2.6 : 2;
  roundRectPath(ctx, x + 0.8, y + 0.8, size - 1.6, size - 1.6, 7.4);
  ctx.stroke();

  ctx.strokeStyle = "#2f5428";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(x + 10, y + 11, 20, 15);
  ctx.fillStyle = "rgba(47, 84, 40, 0.16)";
  ctx.fillRect(x + 11.2, y + 12.2, 17.6, 12.6);

  ctx.fillStyle = "#f4ead4";
  ctx.fillRect(x + 20, y + 22, 22, 17);
  ctx.strokeStyle = CARD_INK.title;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 20, y + 22, 22, 17);
  ctx.strokeStyle = "#2f5428";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 22, y + 27);
  ctx.lineTo(x + 40, y + 27);
  ctx.stroke();

  ctx.restore();
}

function paintPips(
  ctx: CanvasRenderingContext2D,
  icon: HTMLImageElement,
  value: number,
  maximum: number,
  x: number,
  y: number,
  pip: number,
  gap: number,
): number {
  for (let i = 0; i < maximum; i++) {
    drawFitted(ctx, icon, x + i * (pip + gap), y, pip, i < value ? 1 : 0.26);
  }
  return x + maximum * pip + (maximum - 1) * gap;
}

function paintFrontRules(
  ctx: CanvasRenderingContext2D,
  card: CharacterCard,
  glyphs: Record<keyof typeof CHARACTER_GLYPHS, HTMLImageElement>,
): void {
  const left = FRAME_LAYOUT.rules.left;
  const top = FRAME_LAYOUT.rules.top;
  const right = FRAME_LAYOUT.rules.right;
  const vitalFont = cq(3.6);
  const skillFont = cq(5.2);

  const healthEnd = paintPips(
    ctx,
    glyphs.health,
    card.health,
    8,
    left + 8,
    top + 10,
    26,
    5,
  );
  ctx.fillStyle = CARD_INK.title;
  ctx.font = `700 ${vitalFont}px ${FONT_BODY}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(String(card.health), healthEnd + 14, top + 23);

  const ammoEnd = paintPips(
    ctx,
    glyphs.ammo,
    card.ammo,
    6,
    left + 8,
    top + 46,
    22,
    5,
  );
  ctx.fillText(String(card.ammo), ammoEnd + 12, top + 57);

  const rationEnd = paintPips(
    ctx,
    glyphs.rations,
    card.rations,
    5,
    left + 250,
    top + 46,
    22,
    5,
  );
  ctx.fillText(String(card.rations), rationEnd + 12, top + 57);

  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left + 16, top + 80);
  ctx.lineTo(right - 16, top + 80);
  ctx.stroke();

  const cols = 3;
  const cellW = (right - left) / cols;
  const iconSize = 76;
  const rowH = 100;
  const row0 = top + 132;
  ctx.font = `700 ${skillFont}px ${FONT_BODY}`;
  FRONT_SKILLS.forEach((skill, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = left + cellW * col + cellW / 2;
    const cy = row0 + row * rowH;
    const value = String(card.frontSkills[skill.id]);
    const numW = ctx.measureText(value).width;
    const pairW = iconSize + 8 + numW;
    const ix = cx - pairW / 2;
    const iy = cy - iconSize / 2;
    drawFitted(ctx, glyphs[skill.id], ix, iy, iconSize);
    ctx.fillStyle = CARD_INK.title;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(value, ix + iconSize + 8, cy);
  });
}

function fillBackParchment(
  ctx: CanvasRenderingContext2D,
  paper: HTMLImageElement,
): void {
  const src = FRAME_LAYOUT.rules;
  const dest = BACK_FIELD;
  ctx.save();
  ctx.beginPath();
  ctx.rect(
    dest.left,
    dest.top,
    dest.right - dest.left,
    dest.bottom - dest.top,
  );
  ctx.clip();
  ctx.drawImage(
    paper,
    src.left,
    src.top,
    src.right - src.left,
    src.bottom - src.top,
    dest.left,
    dest.top,
    dest.right - dest.left,
    dest.bottom - dest.top,
  );
  ctx.restore();
}

function paintBackSkills(
  ctx: CanvasRenderingContext2D,
  card: CharacterCard,
): void {
  const fontSize = cq(cardContentSizeCqw());
  const leftGroups = CHARACTER_SKILL_GROUPS.filter((group) => group.column === 0);
  const rightGroups = CHARACTER_SKILL_GROUPS.filter((group) => group.column === 1);
  const pairCount = Math.min(leftGroups.length, rightGroups.length);
  const rowsPerGroup = 4;
  const groupGap = 36;
  const fieldPadY = 42;
  const contentTop = BACK_FIELD.top + fieldPadY;
  const contentBottom = BACK_FIELD.bottom - fieldPadY;
  const lineStep =
    (contentBottom - contentTop - groupGap * (pairCount - 1)) /
    (pairCount * rowsPerGroup);
  const left = BACK_FIELD.left + 36;
  const right = BACK_FIELD.right - 36;
  const mid = (left + right) / 2;
  const colGap = 34;
  const skillIndent = 18;

  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mid, contentTop + 6);
  ctx.lineTo(mid, contentBottom - 6);
  ctx.stroke();

  ctx.textBaseline = "middle";

  const paintHeader = (
    group: (typeof CHARACTER_SKILL_GROUPS)[number],
    x0: number,
    x1: number,
    y: number,
  ) => {
    ctx.font = `400 ${fontSize}px ${FONT_DISPLAY}`;
    ctx.fillStyle = INK_SOFT;
    ctx.textAlign = "left";
    ctx.fillText(group.label, x0, y + fontSize * 0.06, x1 - x0 - 40);
    ctx.fillStyle = CARD_INK.title;
    ctx.textAlign = "right";
    ctx.fillText(String(card.groups[group.id]), x1, y + fontSize * 0.06);
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y + fontSize * 0.5);
    ctx.lineTo(x1, y + fontSize * 0.5);
    ctx.stroke();
  };

  const paintSkill = (
    skill: { id: keyof CharacterCard["skills"]; label: string },
    x0: number,
    x1: number,
    y: number,
  ) => {
    ctx.font = `${cardBoldText() ? 700 : 600} ${fontSize}px ${FONT_BODY}`;
    ctx.fillStyle = CARD_INK.theme;
    ctx.textAlign = "left";
    ctx.fillText(skill.label, x0 + skillIndent, y, x1 - x0 - skillIndent - 36);
    ctx.fillStyle = CARD_INK.title;
    ctx.textAlign = "right";
    ctx.fillText(String(card.skills[skill.id]), x1, y);
  };

  for (let i = 0; i < pairCount; i++) {
    const leftGroup = leftGroups[i];
    const rightGroup = rightGroups[i];
    const blockTop = contentTop + i * (rowsPerGroup * lineStep + groupGap);
    const headerY = blockTop + lineStep / 2;
    paintHeader(leftGroup, left, mid - colGap, headerY);
    paintHeader(rightGroup, mid + colGap, right, headerY);

    const skillRows = Math.max(
      leftGroup.skills.length,
      rightGroup.skills.length,
    );
    for (let s = 0; s < skillRows; s++) {
      const y = blockTop + (s + 1) * lineStep + lineStep / 2;
      const leftSkill = leftGroup.skills[s];
      const rightSkill = rightGroup.skills[s];
      if (leftSkill) paintSkill(leftSkill, left, mid - colGap, y);
      if (rightSkill) paintSkill(rightSkill, mid + colGap, right, y);
    }
  }
}

async function prepareFace(
  canvas?: HTMLCanvasElement,
): Promise<{
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}> {
  const c = canvas ?? document.createElement("canvas");
  c.width = FACE_W * FACE_PAINT_SCALE;
  c.height = FACE_H * FACE_PAINT_SCALE;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  await ensureCardFonts();
  return { canvas: c, ctx };
}

async function loadCharacterArt(card: CharacterCard): Promise<{
  frame: HTMLImageElement;
  paper: HTMLImageElement;
  portrait: HTMLImageElement;
  glyphs: Record<keyof typeof CHARACTER_GLYPHS, HTMLImageElement>;
}> {
  const glyphKeys = Object.keys(CHARACTER_GLYPHS) as (keyof typeof CHARACTER_GLYPHS)[];
  const [frame, paper, portrait, ...glyphImgs] = await Promise.all([
    loadImage(frameSrc("character", card.quality)),
    loadImage(paperSrc(card.quality)),
    loadImage(card.portraitSrc),
    ...glyphKeys.map((key) => loadImage(CHARACTER_GLYPHS[key])),
  ]);
  const glyphs = {} as Record<keyof typeof CHARACTER_GLYPHS, HTMLImageElement>;
  glyphKeys.forEach((key, i) => {
    glyphs[key] = glyphImgs[i];
  });
  return { frame, paper, portrait, glyphs };
}

export async function paintCharacterFace(
  card: CharacterCard,
  canvas?: HTMLCanvasElement,
  opts?: { openIconHover?: boolean },
): Promise<HTMLCanvasElement> {
  const { canvas: c, ctx } = await prepareFace(canvas);
  const { frame, paper, portrait, glyphs } = await loadCharacterArt(card);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
  coverCropTop(ctx, portrait, FRAME_LAYOUT.art);
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  paintTypeMark(ctx, glyphs.character);
  paintOpenMark(ctx, Boolean(opts?.openIconHover));
  paintName(ctx, card.cardLabel, 8);
  paintFrontRules(ctx, card, glyphs);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}

export async function paintCharacterBack(
  card: CharacterCard,
  canvas?: HTMLCanvasElement,
): Promise<HTMLCanvasElement> {
  const { canvas: c, ctx } = await prepareFace(canvas);
  const [frame, paper] = await Promise.all([
    loadImage(frameSrc("character", card.quality)),
    loadImage(paperSrc(card.quality)),
  ]);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  fillBackParchment(ctx, paper);
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  fillBackParchment(ctx, paper);
  paintBackSkills(ctx, card);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
