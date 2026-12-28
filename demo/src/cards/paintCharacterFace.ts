import {
  FRAME_FACE,
  FRAME_LAYOUT,
  frameSrc,
  paperSrc,
  type CardQuality,
} from "../cardFrame";
import {
  armorBackField,
  armorBackFrameSrc,
  armorBackPaperSrc,
  armorStaticFrameSrc,
  armorStaticLayout,
  armorStaticPaperSrc,
  armorStaticWell,
  armorXpFrameSrc,
  armorXpLayout,
  armorXpOverlaySrc,
  armorXpPaperSrc,
  armorXpRing,
  armorXpTrackSrc,
  armorXpWell,
  isArmorStatic,
} from "../armorFrame";
import {
  CHARACTER_GLYPHS,
  CHARACTER_SKILL_GROUPS,
  FRONT_SKILLS,
  type CharacterCard,
  type CharacterGroupId,
  type CharacterSkillId,
} from "../characterData";
import { CARD_FONTS, CARD_INK } from "../locationData";
import { paintCardHeading, paintCardTitle } from "./paintCardTitle";
import {
  CRUDE_XP_NAME_BOX,
  loadCrudeXpArt,
  loadLevelArt,
  paintCharacterLevel,
  paintCrudeXpFill,
  paintCrudeXpLevel,
  paintCrudeXpTrack,
  paintXpWellLevel,
  type CrudeXpArt,
  type LevelArt,
} from "./paintCardLevel";
import { cardBoldText, cardContentSizeCqw } from "./cardTextStyle";
import {
  FACE_PAINT_SCALE,
  bleedTransparentRgb,
  ensureCardFonts,
} from "./paintLocationFace";

const FACE_W = FRAME_FACE.width;
const FACE_H = FRAME_FACE.height;
const cq = (n: number) => (FACE_W * n) / 100;
const FONT_BODY = `"${CARD_FONTS.body}", sans-serif`;
const INK_SOFT = "#5c4834";
const TYPE_MARK_BOX = { left: 80, top: 92, size: 52 };
/** Open-kit 3×3 slot grid on the top-right of the portrait window. */
export const CHARACTER_OPEN_ICON = {
  left: FRAME_LAYOUT.art.right - 90,
  top: FRAME_LAYOUT.art.top + 10,
  size: 80,
};

export type CharacterFacePaintOpts = {
  openIconHover?: boolean;
  /** Nine kit slots, row-major, matching the open-character 3×3. */
  kitFilled?: readonly boolean[];
};

export function characterOpenIconHit(u: number, v: number): boolean {
  const x = u * FACE_W;
  const y = (1 - v) * FACE_H;
  const box = CHARACTER_OPEN_ICON;
  const pad = 10;
  return (
    x >= box.left - pad &&
    x <= box.left + box.size + pad &&
    y >= box.top - pad &&
    y <= box.top + box.size + pad
  );
}
/** Inner parchment that covers the front's punched windows and divider bars. */
const BACK_FIELD = { left: 50, top: 62, right: 718, bottom: 950 };

type BackField = { left: number; top: number; right: number; bottom: number };

function backSkillLayout(field: BackField) {
  const pairCount = 3;
  const rowsPerGroup = 4;
  const groupGap = 36;
  const fieldPadY = 42;
  const contentTop = field.top + fieldPadY;
  const contentBottom = field.bottom - fieldPadY;
  const lineStep =
    (contentBottom - contentTop - groupGap * (pairCount - 1)) /
    (pairCount * rowsPerGroup);
  const left = field.left + 36;
  const right = field.right - 36;
  const mid = (left + right) / 2;
  const colGap = 34;
  return {
    pairCount,
    rowsPerGroup,
    groupGap,
    contentTop,
    lineStep,
    left,
    right,
    mid,
    colGap,
    contentBottom: field.bottom - 42,
  };
}

const BACK_SKILL_LAYOUT = backSkillLayout(BACK_FIELD);

function backLayoutFor(card?: CharacterCard) {
  return card?.frameSeries === "character.armor"
    ? backSkillLayout(armorBackField(card.quality))
    : BACK_SKILL_LAYOUT;
}

export type CharacterBackSkillHit = {
  skillId: CharacterSkillId;
  groupId: CharacterGroupId;
};

/** Skill row under the pointer, in face pixels from the top-left of the back. */
export function characterBackSkillAtFace(
  x: number,
  y: number,
  card?: CharacterCard,
): CharacterBackSkillHit | null {
  const layout = backLayoutFor(card);
  const leftGroups = CHARACTER_SKILL_GROUPS.filter((group) => group.column === 0);
  const rightGroups = CHARACTER_SKILL_GROUPS.filter((group) => group.column === 1);
  for (let i = 0; i < layout.pairCount; i++) {
    const blockTop =
      layout.contentTop + i * (layout.rowsPerGroup * layout.lineStep + layout.groupGap);
    for (let s = 0; s < 3; s++) {
      const rowTop = blockTop + (s + 1) * layout.lineStep;
      const rowBottom = rowTop + layout.lineStep;
      if (y < rowTop || y > rowBottom) continue;
      const leftSkill = leftGroups[i]?.skills[s];
      const rightSkill = rightGroups[i]?.skills[s];
      if (
        leftSkill &&
        x >= layout.left &&
        x <= layout.mid - layout.colGap
      ) {
        return { skillId: leftSkill.id, groupId: leftGroups[i].id };
      }
      if (
        rightSkill &&
        x >= layout.mid + layout.colGap &&
        x <= layout.right
      ) {
        return { skillId: rightSkill.id, groupId: rightGroups[i].id };
      }
    }
  }
  return null;
}

/** Same hit test from a mesh UV. Back faces use the same upright mapping as the front. */
export function characterBackSkillAtUv(
  u: number,
  v: number,
  card?: CharacterCard,
): CharacterBackSkillHit | null {
  return characterBackSkillAtFace(u * FACE_W, (1 - v) * FACE_H, card);
}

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

function paintArmorXpFill(
  ctx: CanvasRenderingContext2D,
  xpProgress: number,
  overlay: HTMLImageElement,
  quality: CardQuality,
): void {
  const progress = Math.max(0, Math.min(1, xpProgress));
  if (progress <= 0) return;
  const { cx, cy, outer } = armorXpRing(quality);
  const start = -Math.PI / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, outer + 1.2, start, start + progress * Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(overlay, 0, 0);
  ctx.restore();
}

function paintName(
  ctx: CanvasRenderingContext2D,
  label: string,
  nameBox: { left: number; top: number; right: number; bottom: number } = FRAME_LAYOUT.name,
): void {
  const titleRight =
    nameBox === FRAME_LAYOUT.name
      ? FRAME_LAYOUT.characterLevel.left - 12
      : nameBox.right;
  const nameSize = cq(7.4);
  const nameCx = (nameBox.left + titleRight) / 2;
  const nameCy = (nameBox.top + nameBox.bottom) / 2;
  paintCardTitle(
    ctx,
    label,
    nameCx,
    nameCy,
    titleRight - nameBox.left,
    nameSize,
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

function paintOpenDot(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  filled: boolean,
  hover: boolean,
): void {
  const radius = hover ? 5.4 : 5;
  if (filled) {
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 2.45);
    halo.addColorStop(0, "rgba(168, 232, 255, 0.98)");
    halo.addColorStop(0.38, "rgba(64, 176, 255, 0.72)");
    halo.addColorStop(0.72, "rgba(28, 118, 255, 0.28)");
    halo.addColorStop(1, "rgba(16, 72, 220, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hover ? "#d8f6ff" : "#9fe4ff";
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  ctx.fillStyle = hover ? "#ffffff" : "rgba(244, 246, 250, 0.94)";
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
}

function paintOpenMark(
  ctx: CanvasRenderingContext2D,
  hover = false,
  kitFilled: readonly boolean[] = [],
): void {
  const { left, top, size } = CHARACTER_OPEN_ICON;
  const lift = hover ? 1.5 : 0;
  const x = left;
  const y = top - lift;
  ctx.save();

  if (hover) {
    ctx.shadowColor = "rgba(140, 214, 255, 0.7)";
    ctx.shadowBlur = 12;
    ctx.strokeStyle = "rgba(186, 230, 255, 0.9)";
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, x - 3, y - 3, size + 6, size + 6, 12);
    ctx.stroke();
    ctx.shadowBlur = 0;
  }

  ctx.fillStyle = hover ? "rgba(10, 12, 16, 0.62)" : "rgba(10, 12, 16, 0.5)";
  roundRectPath(ctx, x, y, size, size, 10);
  ctx.fill();

  ctx.strokeStyle = hover ? "rgba(226, 240, 255, 0.55)" : "rgba(220, 228, 236, 0.28)";
  ctx.lineWidth = 1.4;
  roundRectPath(ctx, x + 0.7, y + 0.7, size - 1.4, size - 1.4, 9.4);
  ctx.stroke();

  const inset = 16;
  const step = (size - inset * 2) / 2;
  for (let i = 0; i < 9; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    paintOpenDot(
      ctx,
      x + inset + col * step,
      y + inset + row * step,
      Boolean(kitFilled[i]),
      hover,
    );
  }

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
  rulesBox: { left: number; top: number; right: number; bottom: number } = FRAME_LAYOUT.rules,
): void {
  const left = rulesBox.left;
  const top = rulesBox.top;
  const right = rulesBox.right;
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
  dest: BackField = BACK_FIELD,
): void {
  const src = FRAME_LAYOUT.rules;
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
  const {
    pairCount,
    rowsPerGroup,
    groupGap,
    contentTop,
    lineStep,
    left,
    right,
    mid,
    colGap,
    contentBottom,
  } = backLayoutFor(card);
  const skillIndent = 18;

  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mid, contentTop + 6);
  ctx.lineTo(mid, contentBottom - 6);
  ctx.stroke();

  ctx.textBaseline = "middle";

  const headingGap = 14;
  const columnWidth = mid - colGap - left;
  const fitHeading = (label: string, score: string, maxWidth: number) => {
    let drawSize = fontSize;
    let tracking = drawSize * 0.08;
    const headingFits = () => {
      ctx.font = `700 ${drawSize}px ${FONT_BODY}`;
      ctx.letterSpacing = `${tracking}px`;
      const labelW = ctx.measureText(label).width;
      ctx.letterSpacing = "0px";
      const scoreW = ctx.measureText(score).width;
      return labelW + headingGap + scoreW <= maxWidth;
    };
    // Titillium Bold is wider than the old Bebas headers, so tighten tracking
    // first and only drop size if the score still will not fit.
    while (!headingFits() && tracking > 0) {
      tracking = Math.max(0, tracking - drawSize * 0.004);
    }
    while (!headingFits() && drawSize > fontSize * 0.72) {
      drawSize -= 0.5;
      tracking = drawSize * 0.08;
      while (!headingFits() && tracking > 0) {
        tracking = Math.max(0, tracking - drawSize * 0.004);
      }
    }
    return { drawSize, tracking };
  };
  let headingSize = fontSize;
  for (const group of CHARACTER_SKILL_GROUPS) {
    const fitted = fitHeading(
      group.label.toUpperCase(),
      String(card.groups[group.id]),
      columnWidth,
    );
    headingSize = Math.min(headingSize, fitted.drawSize);
  }
  let headingTracking = headingSize * 0.08;
  const headingsFit = () => {
    ctx.font = `700 ${headingSize}px ${FONT_BODY}`;
    ctx.letterSpacing = `${headingTracking}px`;
    for (const group of CHARACTER_SKILL_GROUPS) {
      const labelW = ctx.measureText(group.label.toUpperCase()).width;
      ctx.letterSpacing = "0px";
      const scoreW = ctx.measureText(String(card.groups[group.id])).width;
      ctx.letterSpacing = `${headingTracking}px`;
      if (labelW + headingGap + scoreW > columnWidth) return false;
    }
    ctx.letterSpacing = "0px";
    return true;
  };
  while (!headingsFit() && headingTracking > 0) {
    headingTracking = Math.max(0, headingTracking - headingSize * 0.004);
  }

  const paintHeader = (
    group: (typeof CHARACTER_SKILL_GROUPS)[number],
    x0: number,
    x1: number,
    y: number,
  ) => {
    paintCardHeading(
      ctx,
      group.label.toUpperCase(),
      x0,
      y,
      headingSize,
      headingTracking,
    );
    ctx.font = `700 ${headingSize}px ${FONT_BODY}`;
    ctx.fillStyle = CARD_INK.title;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.letterSpacing = "0px";
    ctx.fillText(String(card.groups[group.id]), x1, y);
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x0, y + headingSize * 0.5);
    ctx.lineTo(x1, y + headingSize * 0.5);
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

type ArmorXpArt = {
  frame: HTMLImageElement;
  paper: HTMLImageElement;
  track: HTMLImageElement;
  overlay: HTMLImageElement;
  quality: CardQuality;
};

type ArmorStaticArt = {
  frame: HTMLImageElement;
  paper: HTMLImageElement;
  quality: CardQuality;
};

async function loadArmorXpArt(quality: CardQuality): Promise<ArmorXpArt> {
  const [frame, paper, track, overlay] = await Promise.all([
    loadImage(armorXpFrameSrc(quality)),
    loadImage(armorXpPaperSrc(quality)),
    loadImage(armorXpTrackSrc(quality)),
    loadImage(armorXpOverlaySrc(quality)),
  ]);
  return { frame, paper, track, overlay, quality };
}

async function loadArmorStaticArt(quality: CardQuality): Promise<ArmorStaticArt> {
  const [frame, paper] = await Promise.all([
    loadImage(armorStaticFrameSrc(quality)),
    loadImage(armorStaticPaperSrc(quality)),
  ]);
  return { frame, paper, quality };
}

async function loadCharacterArt(card: CharacterCard): Promise<{
  frame: HTMLImageElement;
  paper: HTMLImageElement;
  portrait: HTMLImageElement;
  glyphs: Record<keyof typeof CHARACTER_GLYPHS, HTMLImageElement>;
  levelArt: LevelArt | null;
  crudeXp: CrudeXpArt | null;
  armorXp: ArmorXpArt | null;
  armorStatic: ArmorStaticArt | null;
}> {
  const useArmor = card.frameSeries === "character.armor";
  const useArmorStatic = useArmor && isArmorStatic(card.armorHardware);
  const useArmorXp = useArmor && !useArmorStatic;
  const useCrudeXp = !useArmor && card.quality === "crude";
  const glyphKeys = Object.keys(CHARACTER_GLYPHS) as (keyof typeof CHARACTER_GLYPHS)[];
  const [frame, paper, portrait, levelArt, crudeXp, armorXp, armorStatic, ...glyphImgs] =
    await Promise.all([
      useCrudeXp || useArmor
        ? Promise.resolve(null)
        : loadImage(frameSrc("character", card.quality)),
      useArmor ? Promise.resolve(null) : loadImage(paperSrc(card.quality)),
      loadImage(card.portraitSrc),
      useCrudeXp || useArmor ? Promise.resolve(null) : loadLevelArt(),
      useCrudeXp ? loadCrudeXpArt() : Promise.resolve(null),
      useArmorXp ? loadArmorXpArt(card.quality) : Promise.resolve(null),
      useArmorStatic ? loadArmorStaticArt(card.quality) : Promise.resolve(null),
      ...glyphKeys.map((key) => loadImage(CHARACTER_GLYPHS[key])),
    ]);
  const glyphs = {} as Record<keyof typeof CHARACTER_GLYPHS, HTMLImageElement>;
  glyphKeys.forEach((key, i) => {
    glyphs[key] = glyphImgs[i];
  });
  return {
    frame: armorStatic?.frame ?? armorXp?.frame ?? crudeXp?.frame ?? frame!,
    paper: armorStatic?.paper ?? armorXp?.paper ?? paper!,
    portrait,
    glyphs,
    levelArt,
    crudeXp,
    armorXp,
    armorStatic,
  };
}

export async function paintCharacterFace(
  card: CharacterCard,
  canvas?: HTMLCanvasElement,
  opts?: CharacterFacePaintOpts,
): Promise<HTMLCanvasElement> {
  const { canvas: c, ctx } = await prepareFace(canvas);
  const { frame, paper, portrait, glyphs, levelArt, crudeXp, armorXp, armorStatic } =
    await loadCharacterArt(card);
  const armorLayout = armorStatic
    ? armorStaticLayout(armorStatic.quality)
    : armorXp
      ? armorXpLayout(armorXp.quality)
      : null;
  const artBox = armorLayout ? armorLayout.art : FRAME_LAYOUT.art;
  const nameBox = armorLayout
    ? armorLayout.name
    : crudeXp
      ? CRUDE_XP_NAME_BOX
      : FRAME_LAYOUT.name;
  const rulesBox = armorLayout ? armorLayout.rules : FRAME_LAYOUT.rules;

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
  coverCropTop(ctx, portrait, artBox);
  if (crudeXp) {
    paintCrudeXpTrack(ctx, crudeXp);
    paintCrudeXpFill(ctx, card.xpProgress, crudeXp.overlay);
  }
  if (armorXp) {
    ctx.drawImage(armorXp.track, 0, 0, FACE_W, FACE_H);
    paintArmorXpFill(ctx, card.xpProgress, armorXp.overlay, armorXp.quality);
  }
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  if (!crudeXp && !armorXp && !armorStatic) paintTypeMark(ctx, glyphs.character);
  paintName(ctx, card.cardLabel, nameBox);
  paintOpenMark(ctx, Boolean(opts?.openIconHover), opts?.kitFilled);
  if (crudeXp) {
    paintCrudeXpLevel(ctx, card.level);
  } else if (armorXp) {
    paintXpWellLevel(ctx, card.level, armorXpWell(armorXp.quality), 42);
  } else if (armorStatic) {
    paintXpWellLevel(ctx, card.level, armorStaticWell(armorStatic.quality), 42);
  } else if (levelArt) {
    paintCharacterLevel(
      ctx,
      card.level,
      card.xpProgress,
      FRAME_LAYOUT.characterLevel,
      levelArt,
    );
  }
  paintFrontRules(ctx, card, glyphs, rulesBox);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}

export async function paintCharacterBack(
  card: CharacterCard,
  canvas?: HTMLCanvasElement,
): Promise<HTMLCanvasElement> {
  const { canvas: c, ctx } = await prepareFace(canvas);
  const useArmor = card.frameSeries === "character.armor";
  const [frame, paper] = await Promise.all([
    loadImage(
      useArmor ? armorBackFrameSrc(card.quality) : frameSrc("character", card.quality),
    ),
    loadImage(useArmor ? armorBackPaperSrc(card.quality) : paperSrc(card.quality)),
  ]);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  if (useArmor) {
    ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
    ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  } else {
    fillBackParchment(ctx, paper);
    ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
    fillBackParchment(ctx, paper);
  }
  paintBackSkills(ctx, card);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
