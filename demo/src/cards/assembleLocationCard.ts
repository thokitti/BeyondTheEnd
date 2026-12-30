import { FRAME_FACE, frameBoxCss } from "../cardFrame";
import {
  seriesStaticFrameSrc,
  seriesStaticLayout,
  seriesStaticPaperSrc,
  seriesStaticWell,
  seriesWellBox,
} from "../seriesFrame";
import {
  ICON_META,
  faceRecipeSlots,
  plateSrc,
  type ChanceOutput,
  type RecipeOutput,
  type StarterLocation,
} from "../locationData";
import {
  LOCATION_SEATS_TIP,
  locationChanceTip,
  locationInputTip,
  locationOutputTip,
} from "./cardIconTips";
import { locationLevelTooltip } from "./cardLevelHover";
import { bindHotZone } from "./tooltip";
import { locationOpenIconBox } from "./paintLocationFace";
import { locationHasSeatConfig } from "../productionSeats";

/**
 * Runtime DOM Location card: frame regions as separate content boxes
 * (art / name / theme band / fixed icon band).
 * Recipe face: up to 3 icons total (typically 1 IN + 2 OUT).
 */
export function assembleLocationCard(loc: StarterLocation): HTMLElement {
  const root = document.createElement("article");
  root.className = "loc-card";
  root.dataset.locationId = loc.id;
  root.style.setProperty("--loc-bg", loc.faceBg);
  root.style.setProperty("--loc-fg", loc.faceFg);

  const layout = seriesStaticLayout("location", loc.quality);
  const well = seriesStaticWell("location", loc.quality);
  const artCss = frameBoxCss(layout.art);
  const nameCss = frameBoxCss(layout.name);
  const levelCss = frameBoxCss(seriesWellBox(well));
  const themeCss = frameBoxCss(layout.theme);
  const ioCss = frameBoxCss(layout.io);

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
    <p class="loc-card-theme"></p>
    <div class="loc-card-io">
      <div class="loc-card-col loc-card-in">
        <div class="loc-card-grid loc-card-inputs"></div>
      </div>
      <span class="loc-card-arrow" aria-hidden="true">➜</span>
      <div class="loc-card-col loc-card-out">
        <div class="loc-card-grid loc-card-outputs"></div>
      </div>
    </div>
  `;

  const artWindow = root.querySelector<HTMLElement>(".loc-card-art-window");
  const plate = root.querySelector<HTMLImageElement>(".loc-card-plate");
  const paper = root.querySelector<HTMLImageElement>(".loc-card-paper");
  const frame = root.querySelector<HTMLImageElement>(".loc-card-frame");
  const nameplate = root.querySelector<HTMLElement>(".loc-card-nameplate");
  const levelEl = root.querySelector<HTMLElement>(".loc-card-level");
  const themeEl = root.querySelector<HTMLElement>(".loc-card-theme");
  const ioEl = root.querySelector<HTMLElement>(".loc-card-io");
  const nameEl = root.querySelector(".loc-card-name");
  const inputsEl = root.querySelector(".loc-card-inputs");
  const outputsEl = root.querySelector(".loc-card-outputs");

  if (
    !artWindow ||
    !plate ||
    !paper ||
    !frame ||
    !nameplate ||
    !levelEl ||
    !themeEl ||
    !ioEl ||
    !nameEl ||
    !inputsEl ||
    !outputsEl
  ) {
    throw new Error("loc-card markup incomplete");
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
  Object.assign(levelEl.style, {
    left: levelCss.left,
    top: levelCss.top,
    width: levelCss.width,
    height: levelCss.height,
  });
  Object.assign(themeEl.style, {
    left: themeCss.left,
    top: themeCss.top,
    width: themeCss.width,
    height: themeCss.height,
  });
  Object.assign(ioEl.style, {
    left: ioCss.left,
    top: ioCss.top,
    width: ioCss.width,
    height: ioCss.height,
  });

  paper.src = seriesStaticPaperSrc("location", loc.quality);
  plate.src = plateSrc(loc);
  frame.src = seriesStaticFrameSrc("location", loc.quality);
  nameEl.textContent = loc.cardLabel;
  levelEl.hidden = false;
  levelEl.textContent = String(loc.level);
  levelEl.classList.toggle("loc-card-level-wide", String(loc.level).length > 1);
  levelEl.classList.add("hotzone");
  levelEl.tabIndex = 0;
  const levelTip = locationLevelTooltip(loc);
  bindHotZone(levelEl, levelTip.title, levelTip.detail);
  root.classList.add("loc-card-has-level", "loc-card-level-well");
  themeEl.textContent = loc.theme;
  if (locationHasSeatConfig(loc.id)) {
    const box = locationOpenIconBox(loc);
    const mark = document.createElement("div");
    mark.className = "loc-card-open-mark hotzone";
    mark.tabIndex = 0;
    mark.setAttribute("role", "img");
    bindHotZone(mark, LOCATION_SEATS_TIP.title, LOCATION_SEATS_TIP.detail);
    mark.style.left = `${(box.left / FRAME_FACE.width) * 100}%`;
    mark.style.top = `${(box.top / FRAME_FACE.height) * 100}%`;
    mark.style.width = `${(box.size / FRAME_FACE.width) * 100}%`;
    mark.style.height = `${(box.size / FRAME_FACE.height) * 100}%`;
    for (let i = 0; i < 9; i++) {
      mark.appendChild(document.createElement("span"));
    }
    root.appendChild(mark);
  }

  const { inputs, emptyIn, outs } = faceRecipeSlots(loc);
  const inCol = root.querySelector<HTMLElement>(".loc-card-in");
  const arrow = root.querySelector<HTMLElement>(".loc-card-arrow");

  if (emptyIn) {
    // Free work: outputs only — no blank IN slot, no arrow
    inCol?.remove();
    arrow?.remove();
  } else {
    for (const inp of inputs) {
      inputsEl.appendChild(makeInputChip(inp));
    }
  }
  for (const slot of outs) {
    outputsEl.appendChild(
      slot.kind === "always"
        ? makeAlwaysChip(slot.out)
        : makeChancePoolChip(slot.chances),
    );
  }

  return root;
}

function makeInputChip(inp: RecipeOutput): HTMLElement {
  const el = document.createElement("span");
  el.className = "loc-icon-chip loc-icon-input hotzone";
  el.tabIndex = 0;
  el.setAttribute("role", "img");
  el.innerHTML = `
    <img src="${ICON_META[inp.icon].src}" alt="" draggable="false" />
    ${countBadge(inp.count, inp.icon)}
  `;
  const tip = locationInputTip(inp);
  bindHotZone(el, tip.title, tip.detail);
  return el;
}

function countBadge(count: number, icon: string): string {
  if (icon === "item") return `<span class="loc-icon-count">?</span>`;
  if (count <= 1) return "";
  return `<span class="loc-icon-count">×${count}</span>`;
}

function makeAlwaysChip(out: RecipeOutput): HTMLElement {
  const el = document.createElement("span");
  el.className = "loc-icon-chip loc-icon-always hotzone";
  el.tabIndex = 0;
  el.setAttribute("role", "img");
  el.innerHTML = `
    <img src="${ICON_META[out.icon].src}" alt="" draggable="false" />
    ${countBadge(out.count, out.icon)}
  `;
  const tip = locationOutputTip(out);
  bindHotZone(el, tip.title, tip.detail);
  return el;
}

/** One dotted random/? chip for all independent chance outputs. */
function makeChancePoolChip(chances: ChanceOutput[]): HTMLElement {
  const el = document.createElement("span");
  el.className = "loc-icon-chip loc-icon-chance hotzone";
  el.tabIndex = 0;
  el.setAttribute("role", "img");
  el.innerHTML = `
    <img src="${ICON_META.item.src}" alt="" draggable="false" />
  `;
  const tip = locationChanceTip(chances);
  bindHotZone(el, tip.title, tip.detail);
  return el;
}
