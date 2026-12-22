import { frameBoxCss } from "../locationData";
import {
  QUALITY_ART_BOX,
  QUALITY_NAME_BOX,
  QUALITY_RULES_BOX,
  type WeaponItem,
} from "../itemData";

/** Runtime DOM Item card: quality frame, plate, name, quality readout. */
export function assembleItemCard(item: WeaponItem): HTMLElement {
  const root = document.createElement("article");
  root.className = "loc-card";
  root.dataset.itemId = item.id;

  const artCss = frameBoxCss(QUALITY_ART_BOX);
  const nameCss = frameBoxCss(QUALITY_NAME_BOX);
  const rulesCss = frameBoxCss(QUALITY_RULES_BOX);

  root.innerHTML = `
    <div class="loc-card-visual">
      <div class="loc-card-art-window">
        <img class="loc-card-plate" alt="" draggable="false" />
      </div>
      <img class="loc-card-frame" alt="" draggable="false" />
    </div>
    <div class="loc-card-nameplate loc-card-nameplate-center">
      <h2 class="loc-card-name loc-card-name-center"></h2>
    </div>
    <p class="loc-card-theme loc-card-item-rules"></p>
  `;

  const artWindow = root.querySelector<HTMLElement>(".loc-card-art-window");
  const plate = root.querySelector<HTMLImageElement>(".loc-card-plate");
  const frame = root.querySelector<HTMLImageElement>(".loc-card-frame");
  const nameplate = root.querySelector<HTMLElement>(".loc-card-nameplate");
  const nameEl = root.querySelector(".loc-card-name");
  const rulesEl = root.querySelector<HTMLElement>(".loc-card-item-rules");

  if (!artWindow || !plate || !frame || !nameplate || !nameEl || !rulesEl) {
    throw new Error("item-card markup incomplete");
  }

  Object.assign(artWindow.style, {
    left: artCss.left,
    top: artCss.top,
    width: artCss.width,
    height: artCss.height,
  });
  Object.assign(nameplate.style, {
    left: nameCss.left,
    top: nameCss.top,
    width: nameCss.width,
    height: nameCss.height,
  });
  Object.assign(rulesEl.style, {
    left: rulesCss.left,
    top: rulesCss.top,
    width: rulesCss.width,
    height: rulesCss.height,
  });

  plate.src = item.plateSrc;
  frame.src = item.frameSrc;
  nameEl.textContent = item.cardLabel;
  rulesEl.textContent = `${item.qualityLabel} · ${item.slotLabel}`;

  return root;
}
