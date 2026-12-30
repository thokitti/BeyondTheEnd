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
      : armorXpLayout(card.quality);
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

function paintFrontRules(
  ctx: CanvasRenderingContext2D,
  stats: CharacterFaceStat[],
  icons: Map<string, HTMLImageElement>,
  rulesBox: FaceBox,
): void {
  const { iconSize, iconGap, numSize, columns } = characterRulesLayout(
    ctx,
    stats,
    rulesBox,
  );
  for (const { stat, box } of columns) {
    const cx = (box.left + box.right) / 2;
    const icon = icons.get(stat.iconSrc);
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
  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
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
      useArmorXp ? loadArmorXpArt(card.quality) : Promise.resolve(null),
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
    paintArmorXpFill(ctx, card.xpProgress, armorXp.overlay, armorXp.quality);
  }
  ctx.drawImage(frame, 0, 0, FACE_W, FACE_H);
  if (!crudeXp && !armorXp && !armorStatic) paintTypeMark(ctx, person);
  paintName(ctx, card.cardLabel, nameBox);
  paintOpenMark(
    ctx,
    Boolean(opts?.openIconHover),
    opts?.kitFilled ?? opts?.kitItems?.map((item) => item !== null),
  );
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
    paintXpWellLevel(ctx, card.level, armorXpWell(armorXp.quality));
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
  paintFrontRules(ctx, stats, icons, rulesBox);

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

  ctx.setTransform(FACE_PAINT_SCALE, 0, 0, FACE_PAINT_SCALE, 0, 0);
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
