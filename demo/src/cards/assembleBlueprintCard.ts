import { frameBoxCss } from "../cardFrame";
import {
  whitepaperCornerSrcs,
  whitepaperPaperSrc,
} from "../cardLibrary";
import {
  BLUEPRINT_FLAVOUR_BOX,
  BLUEPRINT_GOODS_BOX,
  BLUEPRINT_KIND_BOX,
  BLUEPRINT_LEVEL_BOX,
  BLUEPRINT_NAME_BOX,
  BLUEPRINT_USES_BOX,
  blueprintGoodIconSrc,
  blueprintPlateBox,
  blueprintUsesText,
  type BlueprintCard,
} from "../blueprintData";
import { blueprintGoodTip } from "./cardIconTips";
import { blueprintLevelTooltip } from "./cardLevelHover";
import { bindHotZone } from "./tooltip";

const CORNER_SEATS = ["tl", "tr", "bl", "br"] as const;

export type BlueprintGoodsHave = Readonly<Record<string, number>>;

/** Runtime DOM Blueprint card: whitepaper sheet, quality corners, name, plan rules. */
export function assembleBlueprintCard(
  card: BlueprintCard,
  goodsHave: BlueprintGoodsHave = {},
): HTMLElement {
  const root = document.createElement("article");
  root.className = "loc-card";
  root.dataset.blueprintId = card.id;

  const nameCss = frameBoxCss(BLUEPRINT_NAME_BOX);
  const kindCss = frameBoxCss(BLUEPRINT_KIND_BOX);
  const levelCss = frameBoxCss(BLUEPRINT_LEVEL_BOX);
  const flavourCss = frameBoxCss(BLUEPRINT_FLAVOUR_BOX);
  const goodsCss = frameBoxCss(BLUEPRINT_GOODS_BOX);
  const usesCss = frameBoxCss(BLUEPRINT_USES_BOX);
  const plateCss = frameBoxCss(blueprintPlateBox(card));

  root.innerHTML = `
    <div class="loc-card-visual">
      <img class="loc-card-paper" alt="" draggable="false" />
      <div class="loc-card-blueprint-art" hidden>
        <img class="loc-card-plate" alt="" draggable="false" />
      </div>
      <img class="loc-card-corner" data-seat="tl" alt="" draggable="false" hidden />
      <img class="loc-card-corner" data-seat="tr" alt="" draggable="false" hidden />
      <img class="loc-card-corner" data-seat="bl" alt="" draggable="false" hidden />
      <img class="loc-card-corner" data-seat="br" alt="" draggable="false" hidden />
    </div>
    <div class="loc-card-nameplate loc-card-nameplate-center">
      <h2 class="loc-card-name loc-card-name-center"></h2>
    </div>
    <p class="loc-card-blueprint-kind">blueprint</p>
    <span class="loc-card-level loc-card-blueprint-level" hidden></span>
    <p class="loc-card-blueprint-flavour" hidden></p>
    <div class="loc-card-blueprint-goods" hidden></div>
    <p class="loc-card-theme loc-card-item-rules"></p>
    <p class="loc-card-blueprint-uses"></p>
  `;

  const paper = root.querySelector<HTMLImageElement>(".loc-card-paper");
  const artWindow = root.querySelector<HTMLElement>(".loc-card-blueprint-art");
  const plate = root.querySelector<HTMLImageElement>(".loc-card-plate");
  const nameplate = root.querySelector<HTMLElement>(".loc-card-nameplate");
  const nameEl = root.querySelector(".loc-card-name");
  const kindEl = root.querySelector<HTMLElement>(".loc-card-blueprint-kind");
  const levelEl = root.querySelector<HTMLElement>(".loc-card-level");
  const flavourEl = root.querySelector<HTMLElement>(".loc-card-blueprint-flavour");
  const goodsEl = root.querySelector<HTMLElement>(".loc-card-blueprint-goods");
  const rulesEl = root.querySelector<HTMLElement>(".loc-card-item-rules");
  const usesEl = root.querySelector<HTMLElement>(".loc-card-blueprint-uses");

  if (
    !paper ||
    !artWindow ||
    !plate ||
    !nameplate ||
    !nameEl ||
    !kindEl ||
    !levelEl ||
    !flavourEl ||
    !goodsEl ||
    !rulesEl ||
    !usesEl
  ) {
    throw new Error("blueprint-card markup incomplete");
  }

  Object.assign(nameplate.style, {
    left: nameCss.left,
    top: nameCss.top,
    width: nameCss.width,
    height: nameCss.height,
  });
  Object.assign(kindEl.style, {
    left: kindCss.left,
    top: kindCss.top,
    width: kindCss.width,
    height: kindCss.height,
  });
  Object.assign(levelEl.style, {
    left: levelCss.left,
    top: levelCss.top,
    width: levelCss.width,
    height: levelCss.height,
  });
  Object.assign(flavourEl.style, {
    left: flavourCss.left,
    top: flavourCss.top,
    width: flavourCss.width,
    height: flavourCss.height,
  });
  Object.assign(rulesEl.style, {
    left: goodsCss.left,
    top: goodsCss.top,
    width: goodsCss.width,
    height: goodsCss.height,
  });
  Object.assign(goodsEl.style, {
    left: goodsCss.left,
    top: goodsCss.top,
    width: goodsCss.width,
    height: goodsCss.height,
  });
  Object.assign(usesEl.style, {
    left: usesCss.left,
    top: usesCss.top,
    width: usesCss.width,
    height: usesCss.height,
  });
  Object.assign(artWindow.style, {
    left: plateCss.left,
    top: plateCss.top,
    width: plateCss.width,
    height: plateCss.height,
  });
  paper.src = whitepaperPaperSrc();
  if (card.plateSrc) {
    artWindow.hidden = false;
    plate.src = card.plateSrc;
  } else {
    artWindow.hidden = true;
    plate.removeAttribute("src");
  }
  const corners = whitepaperCornerSrcs(card.quality);
  CORNER_SEATS.forEach((seat, index) => {
    const img = root.querySelector<HTMLImageElement>(
      `.loc-card-corner[data-seat="${seat}"]`,
    );
    if (!img) throw new Error("blueprint-card markup incomplete");
    const src = corners[index];
    if (!src) {
      img.hidden = true;
      img.removeAttribute("src");
      return;
    }
    img.hidden = false;
    img.src = src;
  });
  nameEl.textContent = card.cardLabel;
  levelEl.hidden = false;
  levelEl.textContent = String(card.level);
  levelEl.classList.toggle("loc-card-level-wide", String(card.level).length > 1);
  levelEl.classList.add("hotzone");
  levelEl.tabIndex = 0;
  const tip = blueprintLevelTooltip(card);
  bindHotZone(levelEl, tip.title, tip.detail);
  root.classList.add("loc-card-has-level");
  if (card.flavour) {
    flavourEl.hidden = false;
    flavourEl.textContent = card.flavour;
  } else {
    flavourEl.hidden = true;
    flavourEl.textContent = "";
  }
  if (card.goods.length > 0) {
    goodsEl.hidden = false;
    rulesEl.hidden = true;
    goodsEl.replaceChildren(
      ...card.goods.map((good) => {
        const have = goodsHave[good.itemId] ?? 0;
        const chip = document.createElement("div");
        chip.className = "loc-card-blueprint-good hotzone";
        chip.tabIndex = 0;
        const goodTip = blueprintGoodTip(good, have);
        bindHotZone(chip, goodTip.title, goodTip.detail);
        if (have >= good.count) chip.classList.add("is-ready");
        chip.innerHTML = `
          <img src="${blueprintGoodIconSrc(good)}" alt="" draggable="false" />
          <span>${have} (${good.count})</span>
        `;
        return chip;
      }),
    );
  } else {
    goodsEl.hidden = true;
    rulesEl.hidden = false;
    rulesEl.textContent = card.rules;
  }
  usesEl.textContent = blueprintUsesText(card);

  return root;
}
