import { ARMOR_PRISTINE_TRACK_SRC, isArmorSeries } from "../armorFrame";
import { frameBoxCss } from "../cardFrame";
import {
  layoutForSeries,
  seriesById,
  templatePaperSrc,
  whitepaperCornerSrcs,
  whitepaperPaperSrc,
} from "../cardLibrary";
import type { TemplateCard } from "../templateData";

/** Runtime DOM template card: layered standard set, paper-face, or whitepaper corners. */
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
  } else if (card.compose === "paper-corners") {
    root.innerHTML = `
      <div class="loc-card-visual">
        <img class="loc-card-paper" alt="" draggable="false" />
        <img class="loc-card-corner" data-seat="tl" alt="" draggable="false" hidden />
        <img class="loc-card-corner" data-seat="tr" alt="" draggable="false" hidden />
        <img class="loc-card-corner" data-seat="bl" alt="" draggable="false" hidden />
        <img class="loc-card-corner" data-seat="br" alt="" draggable="false" hidden />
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
  if (!nameplate || !nameEl || !rulesEl) {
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
    const frame = root.querySelector<HTMLImageElement>(".loc-card-frame");
    if (!artWindow || !paper || !frame) {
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
    frame.src = card.frameSrc;
  } else if (card.compose === "paper-corners") {
    const paper = root.querySelector<HTMLImageElement>(".loc-card-paper");
    if (!paper) throw new Error("template-card markup incomplete");
    paper.src = whitepaperPaperSrc();
    const corners = whitepaperCornerSrcs(card.quality);
    const seats = ["tl", "tr", "bl", "br"] as const;
    seats.forEach((seat, index) => {
      const img = root.querySelector<HTMLImageElement>(
        `.loc-card-corner[data-seat="${seat}"]`,
      );
      if (!img) throw new Error("template-card markup incomplete");
      const src = corners[index];
      if (!src) {
        img.hidden = true;
        img.removeAttribute("src");
        return;
      }
      img.hidden = false;
      img.src = src;
    });
  } else {
    const frame = root.querySelector<HTMLImageElement>(".loc-card-frame");
    if (!frame) throw new Error("template-card markup incomplete");
    frame.src = card.frameSrc;
  }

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
