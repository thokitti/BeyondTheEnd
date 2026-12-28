import { ARMOR_PRISTINE_TRACK_SRC, isArmorSeries } from "../armorFrame";
import { frameBoxCss } from "../cardFrame";
import { layoutForSeries, seriesById, templatePaperSrc } from "../cardLibrary";
import type { TemplateCard } from "../templateData";

/** Runtime DOM template card: layered standard set, or a paper-face series. */
export function assembleTemplateCard(card: TemplateCard): HTMLElement {
  const root = document.createElement("article");
  root.className = "loc-card";
  root.dataset.templateId = card.id;
  root.dataset.seriesId = card.seriesId;

  const series = seriesById(card.seriesId);
  const layout = layoutForSeries(series, card.quality);
  const artCss = frameBoxCss(layout.art);
  const nameCss = frameBoxCss(layout.name);
  const rulesCss = frameBoxCss(layout.rules);

  if (card.compose === "paper-face") {
    root.innerHTML = `
      <div class="loc-card-visual">
        <img class="loc-card-frame" alt="" draggable="false" />
      </div>
      <div class="loc-card-nameplate loc-card-nameplate-center">
        <h2 class="loc-card-name loc-card-name-center"></h2>
      </div>
      <p class="loc-card-theme loc-card-item-rules"></p>
    `;
  } else {
    root.innerHTML = `
      <div class="loc-card-visual">
        <img class="loc-card-paper" alt="" draggable="false" />
        <div class="loc-card-art-window"></div>
        <img class="loc-card-xp-track" alt="" draggable="false" hidden />
        <img class="loc-card-frame" alt="" draggable="false" />
      </div>
      <div class="loc-card-nameplate loc-card-nameplate-center">
        <h2 class="loc-card-name loc-card-name-center"></h2>
      </div>
      <p class="loc-card-theme loc-card-item-rules"></p>
    `;
  }

  const nameplate = root.querySelector<HTMLElement>(".loc-card-nameplate");
  const nameEl = root.querySelector(".loc-card-name");
  const rulesEl = root.querySelector<HTMLElement>(".loc-card-item-rules");
  const frame = root.querySelector<HTMLImageElement>(".loc-card-frame");
  if (!nameplate || !nameEl || !rulesEl || !frame) {
    throw new Error("template-card markup incomplete");
  }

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

  if (card.compose === "standard") {
    const artWindow = root.querySelector<HTMLElement>(".loc-card-art-window");
    const paper = root.querySelector<HTMLImageElement>(".loc-card-paper");
    if (!artWindow || !paper) {
      throw new Error("template-card markup incomplete");
    }
    Object.assign(artWindow.style, {
      left: artCss.left,
      top: artCss.top,
      width: artCss.width,
      height: artCss.height,
    });
    paper.src = templatePaperSrc(series, card.quality);
    const track = root.querySelector<HTMLImageElement>(".loc-card-xp-track");
    if (track && isArmorSeries(series.id)) {
      track.hidden = false;
      track.src = ARMOR_PRISTINE_TRACK_SRC;
    }
  }

  frame.src = card.frameSrc;
  nameEl.textContent = card.cardLabel;
  rulesEl.textContent = `${card.qualityLabel} · ${card.seriesName}`;
  if (
    card.seriesId === "blueprint.cyanotype" ||
    card.seriesId === "blueprint.found" ||
    card.seriesId === "blueprint.soft"
  ) {
    root.style.setProperty("--card-ink-title", "#e8f2f6");
    root.style.setProperty("--card-ink-theme", "#d5e6ee");
  }

  return root;
}
