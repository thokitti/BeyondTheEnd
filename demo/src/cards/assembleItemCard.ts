import { FRAME_FACE, frameBoxCss } from "../cardFrame";
import {
  seriesStaticFrameSrc,
  seriesStaticLayout,
  seriesStaticPaperSrc,
  seriesStaticWell,
  seriesWellBox,
} from "../seriesFrame";
import {
  ammoPackSize,
  ammoRemaining,
  isAmmoItem,
  isWeaponItem,
  itemRulesLines,
  weaponCaption,
  weaponFaceStats,
  type ItemCard,
} from "../itemData";
import { ammoPackRuns, fillAmmoRuns, weaponAmmoRuns } from "./ammoEmptyInk";
import { CARD_FONTS } from "../locationData";
import { weaponStatTip } from "./cardIconTips";
import { itemLevelTooltip } from "./cardLevelHover";
import { bindHotZone } from "./tooltip";

/** Runtime DOM Item card: quality paper, punched frame, plate, name, rules readout. */
export function assembleItemCard(item: ItemCard): HTMLElement {
  const root = document.createElement("article");
  root.className = "loc-card";
  root.dataset.itemId = item.id;

  const layout = seriesStaticLayout("item", item.quality);
  const well = seriesStaticWell("item", item.quality);
  const artCss = frameBoxCss(layout.art);
  const nameCss = frameBoxCss(layout.name);
  const levelCss = frameBoxCss(seriesWellBox(well));
  const rulesCss = frameBoxCss(layout.rules);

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
    <span class="loc-card-level" hidden></span>
    <p class="loc-card-theme loc-card-item-rules"></p>
  `;

  const artWindow = root.querySelector<HTMLElement>(".loc-card-art-window");
  const plate = root.querySelector<HTMLImageElement>(".loc-card-plate");
  const paper = root.querySelector<HTMLImageElement>(".loc-card-paper");
  const frame = root.querySelector<HTMLImageElement>(".loc-card-frame");
  const nameplate = root.querySelector<HTMLElement>(".loc-card-nameplate");
  const nameEl = root.querySelector(".loc-card-name");
  const levelEl = root.querySelector<HTMLElement>(".loc-card-level");
  const rulesEl = root.querySelector<HTMLElement>(".loc-card-item-rules");

  if (
    !artWindow ||
    !plate ||
    !paper ||
    !frame ||
    !nameplate ||
    !nameEl ||
    !levelEl ||
    !rulesEl
  ) {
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
    width: `${(((layout.name.right - layout.name.left) / FRAME_FACE.width) * 100).toFixed(3)}%`,
    height: nameCss.height,
  });
  Object.assign(levelEl.style, {
    left: levelCss.left,
    top: levelCss.top,
    width: levelCss.width,
    height: levelCss.height,
  });
  Object.assign(rulesEl.style, {
    left: rulesCss.left,
    top: rulesCss.top,
    width: rulesCss.width,
    height: rulesCss.height,
  });

  paper.src = seriesStaticPaperSrc("item", item.quality);
  plate.src = item.plateSrc;
  frame.src = seriesStaticFrameSrc("item", item.quality);
  nameEl.textContent = item.cardLabel;
  levelEl.hidden = false;
  levelEl.textContent = String(item.level);
  levelEl.classList.toggle("loc-card-level-wide", String(item.level).length > 1);
  levelEl.classList.add("hotzone");
  levelEl.tabIndex = 0;
  const tip = itemLevelTooltip(item);
  bindHotZone(levelEl, tip.title, tip.detail);
  root.classList.add("loc-card-has-level", "loc-card-level-well");
  if (isWeaponItem(item)) {
    rulesEl.classList.add("is-weapon");
    const caption = document.createElement("span");
    caption.className = "loc-card-weapon-caption";
    caption.textContent = weaponCaption(item);
    const stats = document.createElement("div");
    stats.className = "loc-card-weapon-stats";
    for (const stat of weaponFaceStats(item)) {
      const group = document.createElement("span");
      group.className = "loc-card-weapon-stat";
      group.classList.add("hotzone");
      group.tabIndex = 0;
      const statTip = weaponStatTip(item, stat);
      bindHotZone(group, statTip.title, statTip.detail);
      const icon = document.createElement("img");
      icon.src = stat.iconSrc;
      icon.alt = "";
      icon.draggable = false;
      const value = document.createElement("span");
      if (stat.key === "ammo" && stat.empty) {
        fillAmmoRuns(value, weaponAmmoRuns(stat.value, true));
      } else {
        value.textContent = stat.value;
      }
      group.append(icon, value);
      stats.append(group);
    }
    rulesEl.replaceChildren(caption, stats);
  } else {
    rulesEl.replaceChildren(
      ...itemRulesLines(item).map((line) => {
        const span = document.createElement("span");
        if (isAmmoItem(item) && ammoRemaining(item) === 0) {
          fillAmmoRuns(span, ammoPackRuns(0, ammoPackSize(item)));
        } else {
          span.textContent = line;
        }
        return span;
      }),
    );
  }
  fitDomCardTitle(nameEl as HTMLElement);

  return root;
}

const titleMeasure = document.createElement("canvas").getContext("2d");

function measureDomTitleWidth(nameEl: HTMLElement, size: number): number {
  if (!titleMeasure) return nameEl.scrollWidth;
  const family = getComputedStyle(nameEl).fontFamily || `"${CARD_FONTS.body}", sans-serif`;
  titleMeasure.font = `700 ${size}px ${family}`;
  titleMeasure.letterSpacing = `${size * 0.05}px`;
  const width = titleMeasure.measureText((nameEl.textContent || "").toUpperCase()).width;
  titleMeasure.letterSpacing = "0px";
  return width;
}

function fitDomCardTitle(nameEl: HTMLElement): void {
  const fit = () => {
    nameEl.style.fontSize = "";
    const plate = nameEl.parentElement;
    const maxWidth = (plate?.clientWidth ?? nameEl.clientWidth) - 2;
    let size = Number.parseFloat(getComputedStyle(nameEl).fontSize);
    const min = size * 0.58;
    while (measureDomTitleWidth(nameEl, size) > maxWidth && size > min) {
      size -= 0.25;
      nameEl.style.fontSize = `${size}px`;
    }
  };
  fit();
  requestAnimationFrame(fit);
  void document.fonts?.ready.then(fit);
}
