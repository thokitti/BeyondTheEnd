import {
  type CharacterCard,
} from "../characterData";
import { characterSkillTip } from "../growth";
import { FRAME_FACE } from "../cardFrame";
import {
  characterBackSkillAtFace,
  paintCharacterBack,
  paintCharacterFace,
} from "./paintCharacterFace";
import { characterIconZones, iconTipAt } from "./cardIconHover";
import {
  canvasFacePoint,
  characterLevelHitFace,
  characterLevelTooltip,
} from "./cardLevelHover";
import { hideCardTooltip, showCardTooltipAt } from "./tooltip";

function makeFaceCard(
  card: CharacterCard,
  face: "front" | "back",
): HTMLElement {
  const root = document.createElement("article");
  root.className = "loc-card loc-card-canvas";
  root.dataset.characterId = card.id;
  root.dataset.face = face;
  const canvas = document.createElement("canvas");
  canvas.className = "loc-card-canvas-face";
  root.appendChild(canvas);
  const paint = face === "back" ? paintCharacterBack : paintCharacterFace;
  void paint(card, canvas);
  if (face === "back") bindBackSkillTips(root, canvas, card);
  else bindFrontTips(root, canvas, card);
  return root;
}

function bindFrontTips(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  card: CharacterCard,
): void {
  const sync = (event: PointerEvent) => {
    const point = canvasFacePoint(canvas, event.clientX, event.clientY);
    const tip = !point
      ? null
      : characterLevelHitFace(point.x, point.y, card)
        ? characterLevelTooltip(card)
        : iconTipAt(characterIconZones(card), point.x, point.y);
    if (!tip) {
      hideCardTooltip();
      return;
    }
    showCardTooltipAt(event.clientX, event.clientY, tip.title, tip.detail);
  };
  root.addEventListener("pointermove", sync);
  root.addEventListener("pointerleave", () => hideCardTooltip());
}

function bindBackSkillTips(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  card: CharacterCard,
): void {
  const sync = (event: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      hideCardTooltip(0);
      return;
    }
    const x = ((event.clientX - rect.left) / rect.width) * FRAME_FACE.width;
    const y = ((event.clientY - rect.top) / rect.height) * FRAME_FACE.height;
    const hit = characterBackSkillAtFace(x, y, card);
    const tip = hit ? characterSkillTip(card, hit.skillId) : null;
    if (!tip) {
      hideCardTooltip();
      return;
    }
    showCardTooltipAt(event.clientX, event.clientY, tip.title, tip.detail);
  };
  root.addEventListener("pointermove", sync);
  root.addEventListener("pointerleave", () => hideCardTooltip());
}

/** Runtime character front: paper, portrait, frame, health, armor, and combat stats. */
export function assembleCharacterCard(card: CharacterCard): HTMLElement {
  return makeFaceCard(card, "front");
}

/** Repaint a gallery character face after XP or other live test changes. */
export function repaintCharacterCard(
  root: HTMLElement,
  card: CharacterCard,
): void {
  const canvas = root.querySelector<HTMLCanvasElement>("canvas");
  if (!canvas) return;
  void paintCharacterFace(card, canvas);
}

/** Runtime character back: same outer frame, one parchment field, grouped skills. */
export function assembleCharacterBack(card: CharacterCard): HTMLElement {
  return makeFaceCard(card, "back");
}
