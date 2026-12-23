import { FRAME_LAYOUT, frameBoxCss, frameSrc, paperSrc } from "../cardFrame";
import {
  ICON_META,
  chancePoolTooltipDetail,
  faceRecipeSlots,
  plateSrc,
  type ChanceOutput,
  type RecipeOutput,
  type StarterLocation,
} from "../locationData";
import { bindHotZone } from "./tooltip";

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

  const artCss = frameBoxCss(FRAME_LAYOUT.art);
  const nameCss = frameBoxCss(FRAME_LAYOUT.name);
  const themeCss = frameBoxCss(FRAME_LAYOUT.theme);
  const ioCss = frameBoxCss(FRAME_LAYOUT.io);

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

  paper.src = paperSrc(loc.quality);
  plate.src = plateSrc(loc);
  frame.src = frameSrc("location", loc.quality);
  nameEl.textContent = loc.cardLabel;
  themeEl.textContent = loc.theme;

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
  bindHotZone(el, inp.title, inp.detail);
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
  bindHotZone(el, out.title, out.detail);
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
  bindHotZone(
    el,
    "Random finds",
    chancePoolTooltipDetail(chances),
  );
  return el;
}
