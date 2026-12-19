import { INTRO_CARDS, type IntroCard } from "./introData";

export type IntroCallbacks = {
  onComplete: () => void;
  onAbort?: () => void;
};

let root: HTMLElement | null = null;
let index = 0;
let animating = false;
let callbacks: IntroCallbacks | null = null;
let advanceToken = 0;

export function startIntro(cb: IntroCallbacks): void {
  stopIntro();
  callbacks = cb;
  index = 0;
  animating = false;
  advanceToken = 0;

  root = document.createElement("div");
  root.id = "intro";
  root.className = "intro-root";
  root.innerHTML = `
    <div class="intro-stage">
      <div class="intro-stack"></div>
    </div>
    <button type="button" class="intro-skip" id="intro-skip">Skip intro</button>
  `;
  document.querySelector("#app")?.appendChild(root);
  root.querySelector("#intro-skip")?.addEventListener("click", (e) => {
    e.stopPropagation();
    skipToEnd();
  });
  window.addEventListener("keydown", onGlobalKey);

  rebuildStack();
}

function skipToEnd(): void {
  if (!callbacks) return;
  const cb = callbacks;
  stopIntro();
  cb.onComplete();
}

export function stopIntro(): void {
  window.removeEventListener("keydown", onGlobalKey);
  root?.remove();
  root = null;
  callbacks = null;
  animating = false;
  advanceToken += 1;
}

function onGlobalKey(e: KeyboardEvent): void {
  if (e.key === "Escape") {
    const cb = callbacks;
    stopIntro();
    cb?.onAbort?.();
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    advance();
  }
}

function stackEl(): HTMLElement | null {
  return root?.querySelector(".intro-stack") ?? null;
}

function createCardEl(data: IntroCard, cardIndex: number): HTMLElement {
  const card = document.createElement("article");
  card.className = "intro-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", "Advance story");
  card.dataset.index = String(cardIndex);
  card.innerHTML = `
    <header class="intro-card-header">
      <p class="intro-card-progress"></p>
      <h2 class="intro-card-title"></h2>
    </header>
    <div class="intro-card-image-wrap">
      <img class="intro-card-image" alt="" />
    </div>
    <div class="intro-card-body">
      <p class="intro-card-text"></p>
    </div>
    <p class="intro-card-hint">Click to continue</p>
  `;
  fillCard(data, card, cardIndex);
  card.addEventListener("click", () => advance());
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      advance();
    }
  });
  return card;
}

function fillCard(
  data: IntroCard,
  card: HTMLElement,
  cardIndex: number,
): void {
  const progress = card.querySelector(".intro-card-progress");
  const title = card.querySelector(".intro-card-title");
  const img = card.querySelector<HTMLImageElement>(".intro-card-image");
  const text = card.querySelector(".intro-card-text");
  if (!progress || !title || !img || !text) return;

  progress.textContent = `${cardIndex + 1} / ${INTRO_CARDS.length}`;
  title.textContent = data.year ? `${data.title} (${data.year})` : data.title;
  img.src = data.image;
  img.alt = data.title;
  text.textContent = data.text;
}

/** Keep current card on top and next card already underneath. */
function rebuildStack(): void {
  const stack = stackEl();
  if (!stack) return;
  stack.replaceChildren();

  if (index >= INTRO_CARDS.length) return;

  // Bottom first (next), then top (current) so current paints above
  if (index + 1 < INTRO_CARDS.length) {
    const under = createCardEl(INTRO_CARDS[index + 1], index + 1);
    under.classList.add("is-under");
    stack.appendChild(under);
  }

  const top = createCardEl(INTRO_CARDS[index], index);
  top.classList.add("is-top");
  stack.appendChild(top);
  top.focus({ preventScroll: true });
}

function waitAnimation(el: HTMLElement, token: number): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done || token !== advanceToken) return;
      done = true;
      el.removeEventListener("animationend", onEnd);
      resolve();
    };
    const onEnd = (e: AnimationEvent) => {
      if (e.target !== el) return;
      finish();
    };
    el.addEventListener("animationend", onEnd);
    window.setTimeout(finish, 650);
  });
}

async function advance(): Promise<void> {
  if (!root || animating || !callbacks) return;
  const stack = stackEl();
  const top = stack?.querySelector<HTMLElement>(".intro-card.is-top");
  if (!stack || !top) return;

  animating = true;
  const token = ++advanceToken;

  top.classList.add("is-leaving");
  await waitAnimation(top, token);
  if (token !== advanceToken) return;

  top.remove();
  index += 1;

  if (index >= INTRO_CARDS.length) {
    const cb = callbacks;
    stopIntro();
    cb?.onComplete();
    return;
  }

  // Former under card becomes the new top; preload the following card beneath
  const formerUnder = stack.querySelector<HTMLElement>(".intro-card.is-under");
  if (formerUnder) {
    formerUnder.classList.remove("is-under");
    formerUnder.classList.add("is-top");
    formerUnder.focus({ preventScroll: true });
  }

  if (index + 1 < INTRO_CARDS.length) {
    const under = createCardEl(INTRO_CARDS[index + 1], index + 1);
    under.classList.add("is-under");
    stack.insertBefore(under, stack.firstChild);
  }

  animating = false;
}
