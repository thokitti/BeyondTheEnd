import { FRAME_LAYOUT, frameBoxCss, frameSrc, paperSrc } from "../cardFrame";
import { type WeaponItem } from "../itemData";

/** Runtime DOM Item card: quality paper, punched frame, plate, name, quality readout. */
export function assembleItemCard(item: WeaponItem): HTMLElement {
  const root = document.createElement("article");
  root.className = "loc-card";
  root.dataset.itemId = item.id;

  const artCss = frameBoxCss(FRAME_LAYOUT.art);
  const nameCss = frameBoxCss(FRAME_LAYOUT.name);
  const rulesCss = frameBoxCss(FRAME_LAYOUT.rules);

  root.innerHTML = `
    <div class="loc-card-visual">
      <img class="loc-card-paper" alt="" draggable="false" />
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
  const paper = root.querySelector<HTMLImageElement>(".loc-card-paper");
  const frame = root.querySelector<HTMLImageElement>(".loc-card-frame");
  const nameplate = root.querySelector<HTMLElement>(".loc-card-nameplate");
  const nameEl = root.querySelector(".loc-card-name");
  const rulesEl = root.querySelector<HTMLElement>(".loc-card-item-rules");

  if (!artWindow || !plate || !paper || !frame || !nameplate || !nameEl || !rulesEl) {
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

  paper.src = paperSrc(item.quality);
  plate.src = item.plateSrc;
  frame.src = frameSrc("item", item.quality);
  nameEl.textContent = item.cardLabel;
  rulesEl.textContent = `${item.qualityLabel} · ${item.slotLabel}`;

  return root;
}
