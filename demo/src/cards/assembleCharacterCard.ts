import type { CharacterCard } from "../characterData";
import { paintCharacterBack, paintCharacterFace } from "./paintCharacterFace";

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
  return root;
}

/** Runtime character front: paper, portrait, frame, vitals, six face skills. */
export function assembleCharacterCard(card: CharacterCard): HTMLElement {
  return makeFaceCard(card, "front");
}

/** Runtime character back: same outer frame, one parchment field, grouped skills. */
export function assembleCharacterBack(card: CharacterCard): HTMLElement {
  return makeFaceCard(card, "back");
}
