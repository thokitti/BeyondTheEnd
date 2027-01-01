/** Full-screen story pages for a finished quest. Looks like the intro cards. */

import type { QuestScene } from "./questData";

/** The card seen exactly from the side: the middle of that line on screen, and its height. */
export type CardEdge = { x: number; y: number; height: number };

/** The second half of the card's turn. The board does the first half. */
const TURN_MS = 280;
/** From just above the mat to right in front of the camera. */
const RUSH_MS = 430;
const CARD_ASPECT = 3 / 4;

const lerp = (from: number, to: number, t: number): number => from + (to - from) * t;
const LEAVE_MS = 500;

let close: (() => void) | null = null;

/** Remove the cutscene at once, for when the board goes away. */
export function stopQuestCutscene(): void {
  close?.();
}

const nextFrame = (): Promise<unknown> => new Promise(requestAnimationFrame);

function buildRoot(pages: readonly HTMLElement[]): { root: HTMLElement; stack: HTMLElement } {
  const root = document.createElement("div");
  root.className = "intro-root quest-cutscene";
  root.innerHTML = `<div class="intro-stage"><div class="intro-stack"></div></div>`;
  const stack = root.querySelector<HTMLElement>(".intro-stack")!;
  stack.append(...pages.slice().reverse());
  return { root, stack };
}

function buildPage(scene: QuestScene, hint: string): HTMLElement {
  const page = document.createElement("article");
  page.className = "intro-card is-under";
  page.innerHTML = `
    <header class="intro-card-header"><h2 class="intro-card-title"></h2></header>
    <div class="intro-card-image-wrap"><img class="intro-card-image" alt="" /></div>
    <div class="intro-card-body"><p class="intro-card-text"></p></div>
    <p class="quest-gain"></p>
    <p class="intro-card-hint"></p>
  `;
  page.querySelector(".intro-card-title")!.textContent = scene.title;
  page.querySelector(".intro-card-text")!.textContent = scene.text;
  page.querySelector(".intro-card-hint")!.textContent = hint;
  const gain = page.querySelector<HTMLElement>(".quest-gain")!;
  gain.textContent = scene.gain ?? "";
  gain.hidden = !scene.gain;
  const picture = page.querySelector<HTMLImageElement>(".intro-card-image")!;
  picture.decoding = "sync";
  picture.src = scene.image;
  return page;
}

const WARM_MS = 400;
const warmed = new Set<string>();

/**
 * Show the pages once, too faint to see, while the quest lies on the mat. The first
 * drawing of a page takes a fifth of a second, which would freeze the card mid-turn.
 */
export function warmQuestScenes(scenes: readonly QuestScene[]): void {
  const host = document.querySelector("#app");
  const key = scenes.map((scene) => scene.image).join();
  if (!host || scenes.length === 0 || warmed.has(key)) return;
  warmed.add(key);
  const pages = scenes.map((scene) => buildPage(scene, "Click to continue"));
  const { root, stack } = buildRoot(pages);
  root.classList.add("is-warming");
  root.inert = true;
  const pictures = [...root.querySelectorAll("img")].map((img) => img.decode());
  void Promise.allSettled(pictures).then(async () => {
    host.appendChild(root);
    const turn = (degrees: number) => `perspective(1600px) rotateX(2deg) rotateY(${degrees}deg)`;
    await stack
      .animate([{ transform: turn(40) }, { transform: turn(0) }], WARM_MS)
      .finished.catch(() => undefined);
    root.remove();
  });
}

/**
 * Starts as the other side of a card that is edge-on, turns to face the player, and
 * rushes up to the camera. Goes back the same way after the last page.
 * `lift` brings the card up until it is edge-on. The page is already there by then, unseen.
 * `opened` runs once the first page is in place, and the way back waits for it.
 */
export function playQuestCutscene(
  scenes: readonly QuestScene[],
  cardEdge: () => CardEdge,
  lift: () => Promise<void>,
  opened: () => Promise<unknown>,
): Promise<void> {
  stopQuestCutscene();
  const host = document.querySelector("#app");
  if (!host || scenes.length === 0) return Promise.resolve();

  return new Promise((resolve) => {
    let index = 0;
    let busy = true;
    let ready: Promise<unknown> = Promise.resolve();

    const pages = scenes.map((scene, i) => {
      const page = buildPage(
        scene,
        i < scenes.length - 1 ? "Click to continue" : "Click to return to the camp",
      );
      page.addEventListener("click", next);
      return page;
    });
    const { root, stack } = buildRoot(pages);
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "intro-skip";
    skip.textContent = "Skip";
    root.appendChild(skip);

    const showTop = () => {
      pages.forEach((page, i) => {
        page.classList.toggle("is-top", i === index);
        page.classList.toggle("is-under", i > index);
        // Only the next page peeks out from under the top one.
        page.hidden = i > index + 1;
        page.inert = i !== index;
      });
    };

    const showOnly = () => pages.forEach((page, i) => (page.hidden = i !== index));

    const fly = async (back: boolean): Promise<void> => {
      const edge = cardEdge();
      const to = stack.getBoundingClientRect();
      const x = edge.x - (to.left + to.width / 2);
      const y = edge.y - (to.top + to.height / 2);
      const pose = (at: number, tiltX: number, tiltY: number, size: number) => {
        // Card-shaped down on the mat, page-shaped up here.
        const height = lerp(edge.height / to.height, 1, size);
        const width = lerp((edge.height * CARD_ASPECT) / to.width, 1, size);
        return `translate(${x * (1 - at)}px, ${y * (1 - at)}px) perspective(1600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${width}, ${height})`;
      };
      const total = TURN_MS + RUSH_MS;
      const turned = TURN_MS / total;
      const timing: KeyframeAnimationOptions = {
        duration: total,
        fill: "both",
        direction: back ? "reverse" : "normal",
      };
      const moves = [
        stack.animate(
          [
            // Takes over at the speed the card had on the board, and eases out.
            { transform: pose(0, 0, 90, 0), easing: "cubic-bezier(0.33, 0.66, 0.66, 1)" },
            { transform: pose(0.03, 0, 0, 0.05), offset: turned, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
            { transform: pose(0.6, 9, 0, 0.55), offset: turned + (1 - turned) * 0.5, easing: "cubic-bezier(0.2, 0.6, 0.3, 1)" },
            { transform: pose(1, 0, 0, 1) },
          ],
          timing,
        ),
        root.animate(
          [
            { backgroundColor: "rgba(12, 12, 12, 0)" },
            { backgroundColor: "rgba(12, 12, 12, 0)", offset: turned },
            { backgroundColor: "rgba(12, 12, 12, 1)" },
          ],
          timing,
        ),
      ];
      await Promise.all(moves.map((move) => move.finished)).catch(() => undefined);
      // On the way back the last frame stays until the board has the card again.
      if (!back) for (const move of moves) move.cancel();
    };

    async function leave(): Promise<void> {
      busy = true;
      skip.hidden = true;
      await ready.catch(() => undefined);
      showOnly();
      await fly(true);
      close?.();
    }

    function next(): void {
      if (busy) return;
      if (index >= pages.length - 1) {
        void leave();
        return;
      }
      busy = true;
      const page = pages[index]!;
      page.classList.add("is-leaving");
      window.setTimeout(() => {
        page.remove();
        index += 1;
        showTop();
        busy = false;
      }, LEAVE_MS);
    }

    const onKey = (event: KeyboardEvent) => {
      if (!["Enter", " ", "Escape", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (event.repeat || busy) return;
      if (event.key === "Escape") void leave();
      else next();
    };

    skip.addEventListener("click", () => {
      if (!busy) void leave();
    });
    close = () => {
      close = null;
      window.removeEventListener("keydown", onKey, true);
      root.remove();
      resolve();
    };
    window.addEventListener("keydown", onKey, true);
    root.classList.add("is-warming");
    host.appendChild(root);
    showTop();
    showOnly();
    skip.hidden = true;
    void (async () => {
      await nextFrame();
      await nextFrame();
      await lift();
      if (!root.isConnected) return;
      const landed = fly(false);
      root.classList.remove("is-warming");
      await landed;
      if (!root.isConnected) return;
      showTop();
      skip.hidden = false;
      busy = false;
      ready = opened();
      // Whoever asked for it deals with a failure.
      ready.catch(() => undefined);
    })();
  });
}
