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
  type CharacterCard,
  type CharacterGroupId,
  type CharacterSkillId,
} from "../characterData";
import { groupProgress, skillProgress } from "../growth";
import {
  CHARACTER_FACE_STAT_ROWS,
  CHARACTER_STAT_ICON_SRC,
  characterFaceStats,
  characterMaxHealth,
  type CharacterFaceStat,
  type CharacterFaceVitals,
} from "../characterFace";
import type { ItemCard } from "../itemData";
import { characterAmmoRuns, paintAmmoRuns } from "./ammoEmptyInk";
import { CARD_FONTS, CARD_INK } from "../locationData";
import { cardContentSize, paintCardHeading, paintCardTitle } from "./paintCardTitle";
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
import {
  cardBoldText,
  cardContentSizeCqw,
  itemContentTopInset,
} from "./cardTextStyle";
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
  /** Equipped kit items in the same slot order. Empty slots are null. */
  kitItems?: readonly (ItemCard | null)[];
  /** Ammo packs in the Ammo slot, bottom to top. */
  kitAmmoPacks?: readonly ItemCard[];
  vitals?: CharacterFaceVitals;
  /** An enemy is in reach: this icon is a button now. */
  attack?: FaceAttackButton | null;
};

export type FaceAttackButton = {
  kind: "melee" | "ranged";
  /** Under the pointer, or waiting for the player to choose a target. */
  lit: boolean;
};

type FaceBox = { left: number; top: number; right: number; bottom: number };

/** Portrait, name, and stat-row boxes for this card's frame. Shared by paint and hover. */
export function characterFaceBoxes(card: CharacterCard): {
  art: FaceBox;
  name: FaceBox;
  rules: FaceBox;
} {
  if (card.frameSeries === "character.armor") {
    return isArmorStatic(card.armorHardware)
      ? armorStaticLayout(card.quality)
      : armorXpLayout(card.quality, card.side);
  }
  return {
    art: FRAME_LAYOUT.art,
    name: card.quality === "crude" ? CRUDE_XP_NAME_BOX : FRAME_LAYOUT.name,
    rules: FRAME_LAYOUT.rules,
  };
}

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
    ? backSkillLayout(armorBackField(card.quality, card.side))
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
  ring: { cx: number; cy: number; outer: number },
): void {
  const progress = Math.max(0, Math.min(1, xpProgress));
  if (progress <= 0) return;
  const { cx, cy, outer } = ring;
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

function paintTintedGlyph(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  const scale = Math.min(size / img.naturalWidth, size / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const dx = x + (size - w) / 2;
  const dy = y + (size - h) / 2;
  const off = document.createElement("canvas");
  off.width = Math.max(1, Math.ceil(w * FACE_PAINT_SCALE));
  off.height = Math.max(1, Math.ceil(h * FACE_PAINT_SCALE));
  const octx = off.getContext("2d");
  if (!octx) return;
  octx.drawImage(img, 0, 0, off.width, off.height);
  octx.globalCompositeOperation = "source-in";
  octx.fillStyle = color;
  octx.fillRect(0, 0, off.width, off.height);
  ctx.save();
  ctx.shadowColor = "rgba(8, 6, 4, 0.72)";
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 1;
  ctx.drawImage(off, dx, dy, w, h);
  ctx.restore();
}

const HEALTH_BAR_SEGMENTS = 10;

function healthBarColor(ratio: number): string {
  const pct = Math.round(ratio * 100);
  if (pct > 50) return "#6fca45";
  if (pct > 25) return "#e0b433";
  return "#d4452a";
}

/** Heart and bar positions on the portrait. Shared by paint and hover. */
export function healthBarLayout(artBox: FaceBox) {
  const heartSize = 42;
  const barW = 22;
  const heartX = artBox.left + 22;
  const heartY = artBox.top + 10;
  const barX = heartX + (heartSize - barW) / 2;
  const barTop = heartY + heartSize + 7;
  const barH = Math.max(80, artBox.bottom - 12 - barTop);
  return {
    heartSize,
    barW,
    heartX,
    heartY,
    barX,
    barTop,
    barH,
    box: {
      left: heartX,
      top: heartY,
      right: heartX + heartSize,
      bottom: barTop + barH,
    },
  };
}

function paintHealthBar(
  ctx: CanvasRenderingContext2D,
  artBox: { left: number; top: number; right: number; bottom: number },
  heart: HTMLImageElement | undefined,
  health: number,
  maxHealth: number,
): void {
  const ratio =
    maxHealth <= 0 ? 0 : Math.max(0, Math.min(1, health / maxHealth));
  const { heartSize, barW, heartX, heartY, barX, barTop, barH } =
    healthBarLayout(artBox);
  const gap = 3.2;
  const segH = (barH - gap * (HEALTH_BAR_SEGMENTS - 1)) / HEALTH_BAR_SEGMENTS;
  const fillTop = barTop + barH * (1 - ratio);
  const color = healthBarColor(ratio);

  ctx.save();
  ctx.globalAlpha = 0.78;

  if (heart) {
    paintTintedGlyph(ctx, heart, heartX, heartY, heartSize, "#f4ead4");
  }

  for (let i = 0; i < HEALTH_BAR_SEGMENTS; i++) {
    const y = barTop + i * (segH + gap);
    roundRectPath(ctx, barX, y, barW, segH, 2.4);
    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.fill();
  }

  if (ratio > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(barX - 1, fillTop, barW + 2, barTop + barH - fillTop + 1);
    ctx.clip();
    for (let i = 0; i < HEALTH_BAR_SEGMENTS; i++) {
      const y = barTop + i * (segH + gap);
      const glow = ctx.createLinearGradient(barX, y, barX + barW, y);
      glow.addColorStop(0, color);
      glow.addColorStop(0.45, color);
      glow.addColorStop(1, "rgba(255, 244, 210, 0.45)");
      roundRectPath(ctx, barX, y, barW, segH, 2.4);
      ctx.fillStyle = glow;
      ctx.shadowColor = color;
      ctx.shadowBlur = 5;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(255, 248, 230, 0.28)";
      roundRectPath(ctx, barX + 2, y + 1.4, barW - 4, Math.max(2, segH * 0.28), 1.4);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore();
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

function paintFaceStatValue(
  ctx: CanvasRenderingContext2D,
  stat: CharacterFaceStat,
  x: number,
  cy: number,
  size: number,
): void {
  if (stat.key === "ammo" && (stat.emptyLoaded || stat.emptyReserve)) {
    paintAmmoRuns(
      ctx,
      characterAmmoRuns(
        stat.value,
        Boolean(stat.emptyLoaded),
        Boolean(stat.emptyReserve),
      ),
      x,
      cy,
      size,
      `${size * 0.04}px`,
      "middle",
    );
    return;
  }
  const shadow = Math.max(1, size / 11);
  ctx.font = `700 ${size}px ${FONT_BODY}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.letterSpacing = `${size * 0.04}px`;
  ctx.fillStyle = "rgba(255, 248, 230, 0.75)";
  ctx.fillText(stat.value, x, cy + shadow);
  ctx.fillStyle = stat.hungry ? "#b42318" : "#4a3420";
  ctx.fillText(stat.value, x, cy);
  ctx.letterSpacing = "0px";
}

/** Stat icon-column positions, both rows. Shared by paint and hover. */
export function characterRulesLayout(
  ctx: CanvasRenderingContext2D,
  stats: CharacterFaceStat[],
  rulesBox: FaceBox,
) {
  const byKey = new Map(stats.map((stat) => [stat.key, stat]));
  const rows = CHARACTER_FACE_STAT_ROWS.map((keys) =>
    keys.map((key) => byKey.get(key)!).filter(Boolean),
  );
  const contentSize = cardContentSize(FACE_W);
  const rulesCx = (rulesBox.left + rulesBox.right) / 2;
  const rulesMax = rulesBox.right - rulesBox.left;
  const rulesH = rulesBox.bottom - rulesBox.top;
  const pad = itemContentTopInset(FACE_W);
  const iconGap = cq(0.6);
  const rowGap = cq(3.2);
  let iconSize = cq(12.6);
  let numSize = contentSize * 1.18;
  let groupGap = cq(7.4);

  const measureRow = (row: CharacterFaceStat[]) => {
    ctx.font = `700 ${numSize}px ${FONT_BODY}`;
    ctx.letterSpacing = `${numSize * 0.04}px`;
    const widths = row.map((stat) =>
      Math.max(iconSize, ctx.measureText(stat.value).width),
    );
    ctx.letterSpacing = "0px";
    return {
      widths,
      total: widths.reduce((sum, w) => sum + w, 0) + groupGap * (row.length - 1),
    };
  };

  const fits = () => {
    const rowH = iconSize + iconGap + numSize;
    const blockH = rowH * rows.length + rowGap * (rows.length - 1);
    if (blockH > rulesH - pad * 2) return false;
    return rows.every((row) => measureRow(row).total <= rulesMax);
  };

  while (!fits()) {
    if (iconSize > cq(8)) {
      iconSize -= cq(0.4);
    } else if (groupGap > cq(3.4)) {
      groupGap = Math.max(cq(3.4), groupGap - cq(0.2));
    } else if (numSize > contentSize * 0.72) {
      numSize = Math.max(contentSize * 0.72, numSize - contentSize * 0.04);
    } else {
      break;
    }
  }

  const measured = rows.map((row) => measureRow(row));
  const rowH = iconSize + iconGap + numSize;
  const blockH = rowH * rows.length + rowGap * (rows.length - 1);
  const blockTop =
    rulesBox.top +
    pad +
    Math.max(0, (rulesH - pad * 2 - blockH) / 2);

  const columns = rows.flatMap((row, rowIndex) => {
    const layout = measured[rowIndex]!;
    const top = blockTop + rowIndex * (rowH + rowGap);
    let x = rulesCx - layout.total / 2;
    return row.map((stat, i) => {
      const left = x;
      const right = left + layout.widths[i]!;
      x = right + groupGap;
      return { stat, box: { left, top, right, bottom: top + rowH } };
    });
  });
  return { iconSize, iconGap, numSize, columns };
}

/** Raised red plate behind the icon that can be pressed. */
function paintAttackButton(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  iconSize: number,
  lit: boolean,
): void {
  const size = iconSize * 1.14;
  // A touch high, so the number below stays clear.
  const box = [cx - size / 2, cy - size * 0.54, size, size, size * 0.2] as const;
  ctx.save();
  ctx.shadowColor = lit ? "rgba(255, 96, 40, 0.95)" : "rgba(60, 16, 8, 0.6)";
  ctx.shadowBlur = size * (lit ? 0.3 : 0.12);
  ctx.shadowOffsetY = lit ? 0 : size * 0.05;
  const fill = ctx.createLinearGradient(0, box[1], 0, box[1] + size);
  fill.addColorStop(0, lit ? "#ffb06a" : "#ef8a62");
  fill.addColorStop(1, lit ? "#f2642e" : "#cf4a2c");
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(...box);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = lit ? "#fff0d0" : "#6d1f12";
  ctx.lineWidth = size * 0.06;
  ctx.beginPath();
  ctx.roundRect(...box);
  ctx.stroke();
}

function paintFrontRules(
  ctx: CanvasRenderingContext2D,
  stats: CharacterFaceStat[],
  icons: Map<string, HTMLImageElement>,
  rulesBox: FaceBox,
  attack?: FaceAttackButton | null,
): void {
  const { iconSize, iconGap, numSize, columns } = characterRulesLayout(
    ctx,
    stats,
    rulesBox,
  );
  for (const { stat, box } of columns) {
    const cx = (box.left + box.right) / 2;
    const icon = icons.get(stat.iconSrc);
    if (attack?.kind === stat.key) paintAttackButton(ctx, cx, box.top + iconSize / 2, iconSize, attack.lit);
    if (icon) {
      const scale = Math.min(
        iconSize / icon.naturalWidth,
        iconSize / icon.naturalHeight,
      );
      const w = icon.naturalWidth * scale;
      const h = icon.naturalHeight * scale;
      ctx.drawImage(icon, cx - w / 2, box.top + (iconSize - h) / 2, w, h);
    }
    paintFaceStatValue(
      ctx,
      stat,
      cx,
      box.top + iconSize + iconGap + numSize / 2,
      numSize,
    );
  }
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

const SKILL_INDENT = 18;
/** Air between a row's text and the ends of the bar behind it. */
const BAR_PAD_X = 10;
/** Gap between the bars of two neighboring rows. */
const BAR_GAP_Y = 6;
const BAR_TRACK = "rgba(74, 52, 32, 0.1)";
const BAR_FILL = { group: "rgba(19, 124, 139, 0.36)", skill: "rgba(38, 176, 192, 0.45)" };

type ProgressBarSpot = {
  /** `skill:<id>` or `group:<id>`. */
  id: string;
  kind: keyof typeof BAR_FILL;
  x0: number;
  x1: number;
  y: number;
  height: number;
  progress: number;
};

/** The bar behind every group and skill row on the back. */
export function characterBackBars(card: CharacterCard): ProgressBarSpot[] {
  const layout = backLayoutFor(card);
  const height = Math.round(layout.lineStep - BAR_GAP_Y);
  const spots: ProgressBarSpot[] = [];
  const rowsIn: [number, number] = [0, 0];
  for (const group of CHARACTER_SKILL_GROUPS) {
    const block = rowsIn[group.column]++;
    const x0 = group.column === 0 ? layout.left : layout.mid + layout.colGap;
    const x1 = group.column === 0 ? layout.mid - layout.colGap : layout.right;
    const blockTop =
      layout.contentTop +
      block * (layout.rowsPerGroup * layout.lineStep + layout.groupGap);
    const rowY = (row: number) =>
      Math.round(blockTop + row * layout.lineStep + BAR_GAP_Y / 2);
    spots.push({
      id: `group:${group.id}`,
      kind: "group",
      x0: x0 - BAR_PAD_X,
      x1: x1 + BAR_PAD_X,
      y: rowY(0),
      height,
      progress: groupProgress(card, group.id),
    });
    group.skills.forEach((skill, index) => {
      spots.push({
        id: `skill:${skill.id}`,
        kind: "skill",
        x0: x0 + SKILL_INDENT - BAR_PAD_X,
        x1: x1 + BAR_PAD_X,
        y: rowY(index + 1),
        height,
        progress: skillProgress(card, skill.id),
      });
    });
  }
  return spots;
}

/** Bar behind a row: how far that skill or group is toward its next level. */
function paintProgressBar(
  ctx: CanvasRenderingContext2D,
  { kind, x0, x1, y, height, progress }: ProgressBarSpot,
): void {
  const fill = Math.max(0, Math.min(1, progress));
  ctx.fillStyle = BAR_TRACK;
  ctx.fillRect(x0, y, x1 - x0, height);
  ctx.fillStyle = BAR_FILL[kind];
  ctx.fillRect(x0, y, (x1 - x0) * fill, height);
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
  const skillIndent = SKILL_INDENT;

  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mid, contentTop + 6);
  ctx.lineTo(mid, contentBottom - 6);
  ctx.stroke();

  for (const spot of characterBackBars(card)) paintProgressBar(ctx, spot);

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
    const score = String(card.skills[skill.id]);
    const scoreRoom = Math.max(36, ctx.measureText(score).width + 12);
    ctx.fillText(
      skill.label,
      x0 + skillIndent,
      y,
      x1 - x0 - skillIndent - scoreRoom,
    );
    ctx.fillStyle = CARD_INK.title;
    ctx.textAlign = "right";
    ctx.fillText(score, x1, y);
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
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  return { canvas: c, ctx };
}

type ArmorXpArt = {
  frame: HTMLImageElement;
  paper: HTMLImageElement;
  track: HTMLImageElement;
  overlay: HTMLImageElement;
};

type ArmorStaticArt = {
  frame: HTMLImageElement;
  paper: HTMLImageElement;
  quality: CardQuality;
};

async function loadArmorXpArt({ quality, side }: CharacterCard): Promise<ArmorXpArt> {
  const [frame, paper, track, overlay] = await Promise.all([
    loadImage(armorXpFrameSrc(quality, side)),
    loadImage(armorXpPaperSrc(quality, side)),
    loadImage(armorXpTrackSrc(quality, side)),
    loadImage(armorXpOverlaySrc(quality, side)),
  ]);
  return { frame, paper, track, overlay };
}

async function loadArmorStaticArt(quality: CardQuality): Promise<ArmorStaticArt> {
  const [frame, paper] = await Promise.all([
    loadImage(armorStaticFrameSrc(quality)),
    loadImage(armorStaticPaperSrc(quality)),
  ]);
  return { frame, paper, quality };
}

async function loadCharacterArt(
  card: CharacterCard,
  stats: CharacterFaceStat[],
): Promise<{
  frame: HTMLImageElement;
  paper: HTMLImageElement;
  portrait: HTMLImageElement;
  person: HTMLImageElement;
  icons: Map<string, HTMLImageElement>;
  levelArt: LevelArt | null;
  crudeXp: CrudeXpArt | null;
  armorXp: ArmorXpArt | null;
  armorStatic: ArmorStaticArt | null;
}> {
  const useArmor = card.frameSeries === "character.armor";
  const useArmorStatic = useArmor && isArmorStatic(card.armorHardware);
  const useArmorXp = useArmor && !useArmorStatic;
  const useCrudeXp = !useArmor && card.quality === "crude";
  const iconSrcs = [...new Set(stats.map((stat) => stat.iconSrc))];
  const [frame, paper, portrait, person, levelArt, crudeXp, armorXp, armorStatic, ...iconImgs] =
    await Promise.all([
      useCrudeXp || useArmor
        ? Promise.resolve(null)
        : loadImage(frameSrc("character", card.quality)),
      useArmor ? Promise.resolve(null) : loadImage(paperSrc(card.quality)),
      loadImage(card.portraitSrc),
      loadImage(CHARACTER_GLYPHS.character),
      useCrudeXp || useArmor ? Promise.resolve(null) : loadLevelArt(),
      useCrudeXp ? loadCrudeXpArt() : Promise.resolve(null),
      useArmorXp ? loadArmorXpArt(card) : Promise.resolve(null),
      useArmorStatic ? loadArmorStaticArt(card.quality) : Promise.resolve(null),
      ...iconSrcs.map((src) => loadImage(src)),
    ]);
  const icons = new Map<string, HTMLImageElement>();
  iconSrcs.forEach((src, i) => {
    icons.set(src, iconImgs[i]!);
  });
  return {
    frame: armorStatic?.frame ?? armorXp?.frame ?? crudeXp?.frame ?? frame!,
    paper: armorStatic?.paper ?? armorXp?.paper ?? paper!,
    portrait,
    person,
    icons,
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
  const stats = characterFaceStats(
    card,
    opts?.kitItems,
    opts?.kitAmmoPacks,
    opts?.vitals,
  );
  const { frame, paper, portrait, person, icons, levelArt, crudeXp, armorXp, armorStatic } =
    await loadCharacterArt(card, stats);
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  const { art: artBox, name: nameBox, rules: rulesBox } = characterFaceBoxes(card);

  ctx.clearRect(0, 0, FACE_W, FACE_H);
  ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
  coverCropTop(ctx, portrait, artBox);
  if (crudeXp) {
    paintCrudeXpTrack(ctx, crudeXp);
    paintCrudeXpFill(ctx, card.xpProgress, crudeXp.overlay);
  }
  if (armorXp) {
    ctx.drawImage(armorXp.track, 0, 0, FACE_W, FACE_H);
    paintArmorXpFill(
      ctx,
      card.xpProgress,
      armorXp.overlay,
      armorXpRing(card.quality, card.side),
    );
  }
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  if (!crudeXp && !armorXp && !armorStatic) paintTypeMark(ctx, person);
  paintName(ctx, card.cardLabel, nameBox);
  // An enemy's kit cannot be opened, so the mark would promise too much.
  if (card.side !== "enemy") {
    paintOpenMark(
      ctx,
      Boolean(opts?.openIconHover),
      opts?.kitFilled ?? opts?.kitItems?.map((item) => item !== null),
    );
  }
  const maxHealth = opts?.vitals?.maxHealth ?? characterMaxHealth(card);
  const health = opts?.vitals?.health ?? maxHealth;
  paintHealthBar(
    ctx,
    artBox,
    icons.get(CHARACTER_STAT_ICON_SRC.health),
    health,
    maxHealth,
  );
  if (crudeXp) {
    paintCrudeXpLevel(ctx, card.level);
  } else if (armorXp) {
    paintXpWellLevel(ctx, card.level, armorXpWell(card.quality, card.side));
  } else if (armorStatic) {
    paintXpWellLevel(ctx, card.level, armorStaticWell(armorStatic.quality));
  } else if (levelArt) {
    paintCharacterLevel(
      ctx,
      card.level,
      card.xpProgress,
      FRAME_LAYOUT.characterLevel,
      levelArt,
    );
  }
  paintFrontRules(ctx, stats, icons, rulesBox, opts?.attack);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}

function finishedFaceContext(
  canvas: HTMLCanvasElement,
): CanvasRenderingContext2D | null {
  if (canvas.width !== FACE_W * FACE_PAINT_SCALE) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  return ctx;
}

/**
 * Redraw only the XP ring and level number on a finished front. XP moves all
 * the time, and a full paint costs about 100 ms. Returns false when this frame
 * needs a full paint instead.
 */
export async function repaintCharacterXp(
  card: CharacterCard,
  canvas: HTMLCanvasElement,
): Promise<boolean> {
  if (card.frameSeries !== "character.armor") return false;
  if (isArmorStatic(card.armorHardware)) return false;
  const [art, portrait] = await Promise.all([
    loadArmorXpArt(card),
    loadImage(card.portraitSrc),
    ensureCardFonts(),
  ]);
  const ctx = finishedFaceContext(canvas);
  if (!ctx) return false;
  const ring = armorXpRing(card.quality, card.side);
  const { cx, cy, outer } = ring;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outer + 2, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(art.paper, 0, 0, FACE_W, FACE_H);
  coverCropTop(ctx, portrait, characterFaceBoxes(card).art);
  ctx.drawImage(art.track, 0, 0, FACE_W, FACE_H);
  paintArmorXpFill(ctx, card.xpProgress, art.overlay, ring);
  ctx.drawImage(art.frame, 0, 0, FACE_W, FACE_H);
  paintXpWellLevel(ctx, card.level, armorXpWell(card.quality, card.side));
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return true;
}

type BackArt = { frame: HTMLImageElement; paper: HTMLImageElement };

/** Art of backs already painted once, so bar updates can run without waiting. */
const backArtCache = new Map<string, BackArt>();

const backArtKey = (card: CharacterCard) => 
  `${card.frameSeries}:${card.quality}:${card.side ?? ""}`;

/** Everything on the back that sits under the skill rows. */
function paintBackBase(
  ctx: CanvasRenderingContext2D,
  card: CharacterCard,
  { frame, paper }: BackArt,
): void {
  if (card.frameSeries === "character.armor") {
    ctx.drawImage(paper, 0, 0, FACE_W, FACE_H);
    ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
    return;
  }
  fillBackParchment(ctx, paper);
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  fillBackParchment(ctx, paper);
}

/**
 * Redraw the skill rows on a finished back. The bars sit behind the text, so
 * the paper, bars and text are all drawn again inside the rows' area. Returns
 * false when this back needs a full paint instead.
 */
export function repaintCharacterBars(
  card: CharacterCard,
  canvas: HTMLCanvasElement,
): boolean {
  const art = backArtCache.get(backArtKey(card));
  if (!art) return false;
  const ctx = finishedFaceContext(canvas);
  if (!ctx) return false;
  const { left, right, contentTop, contentBottom } = backLayoutFor(card);
  const x = Math.floor(left - BAR_PAD_X) - 2;
  const y = Math.floor(contentTop) - 2;
  ctx.save();
  ctx.beginPath();
  ctx.rect(
    x,
    y,
    Math.ceil(right + BAR_PAD_X) + 2 - x,
    Math.ceil(contentBottom) + 2 - y,
  );
  ctx.clip();
  paintBackBase(ctx, card, art);
  paintBackSkills(ctx, card);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  return true;
}

export async function paintCharacterBack(
  card: CharacterCard,
  canvas?: HTMLCanvasElement,
): Promise<HTMLCanvasElement> {
  const { canvas: c, ctx } = await prepareFace(canvas);
  const useArmor = card.frameSeries === "character.armor";
  const [frame, paper] = await Promise.all([
    loadImage(
      useArmor ? armorBackFrameSrc(card.quality, card.side) : frameSrc("character", card.quality),
    ),
    loadImage(useArmor ? armorBackPaperSrc(card.quality, card.side) : paperSrc(card.quality)),
  ]);

  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
  ctx.clearRect(0, 0, FACE_W, FACE_H);
  backArtCache.set(backArtKey(card), { frame, paper });
  paintBackBase(ctx, card, { frame, paper });
  paintBackSkills(ctx, card);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  bleedTransparentRgb(ctx, c.width, c.height, 4);
  return c;
}
