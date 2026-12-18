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
      <article class="intro-card" tabindex="0" role="button" aria-label="Advance story">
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
      </article>
    </div>
  `;
  document.querySelector("#app")?.appendChild(root);

  const card = root.querySelector<HTMLElement>(".intro-card");
  if (!card) return;

  card.addEventListener("click", () => advance());
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      advance();
    }
  });

  window.addEventListener("keydown", onGlobalKey);
  fillCard(INTRO_CARDS[0], card);
  requestAnimationFrame(() => {
    card.classList.add("is-in");
  });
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
  }
}

function fillCard(data: IntroCard, card: HTMLElement): void {
  const progress = card.querySelector(".intro-card-progress");
  const title = card.querySelector(".intro-card-title");
  const img = card.querySelector<HTMLImageElement>(".intro-card-image");
  const text = card.querySelector(".intro-card-text");
  if (!progress || !title || !img || !text) return;

  progress.textContent = `${index + 1} / ${INTRO_CARDS.length}`;
  title.textContent = data.year ? `${data.title} (${data.year})` : data.title;
  img.src = data.image;
  img.alt = data.title;
  text.textContent = data.text;
}

function advance(): void {
  if (!root || animating || !callbacks) return;
  const card = root.querySelector<HTMLElement>(".intro-card");
  if (!card) return;

  animating = true;
  const token = ++advanceToken;
  card.classList.remove("is-in");
  card.classList.add("is-out");

  let settled = false;
  const finishSlide = () => {
    if (settled || token !== advanceToken) return;
    settled = true;
    card.removeEventListener("transitionend", onEnd);

    index += 1;

    if (index >= INTRO_CARDS.length) {
      const cb = callbacks;
      stopIntro();
      cb?.onComplete();
      return;
    }

    fillCard(INTRO_CARDS[index], card);
    card.classList.remove("is-out");
    card.classList.add("is-enter-ready");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (token !== advanceToken) return;
        card.classList.remove("is-enter-ready");
        card.classList.add("is-in");
        animating = false;
      });
    });
  };

  const onEnd = (e: TransitionEvent) => {
    if (e.propertyName !== "transform") return;
    finishSlide();
  };
  card.addEventListener("transitionend", onEnd);
  window.setTimeout(finishSlide, 520);
}
