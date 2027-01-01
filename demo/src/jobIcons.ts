/** White icons shown inside the job ring. The art is used as a mask, so any dark icon works. */

const SOURCES = {
  eat: "/art/icons/character-hunger.webp?v=2",
  reload: "/art/icons/weapon-reload.webp?v=2",
  melee: "/art/icons/weapon-melee.webp?v=3",
  ranged: "/art/icons/weapon-ranged.webp?v=3",
  engineer: "/art/characters/glyphs/engineering.webp",
  work: "/art/characters/glyphs/industry.webp",
  scavenge: "/art/icons/job-scavenge.webp?v=1",
  chop: "/art/icons/job-chop.webp?v=1",
  mine: "/art/icons/job-mine.webp?v=1",
  smelt: "/art/icons/job-smelt.webp?v=1",
  saw: "/art/icons/job-saw.webp?v=1",
  heal: "/art/icons/job-heal.webp?v=1",
  down: "/art/icons/job-down.webp?v=1",
  escape: "/art/icons/job-escape.webp?v=1",
  away: "/art/icons/job-away.webp?v=1",
  steal: "/art/icons/job-steal.webp?v=1",
} as const;

export type JobIcon = keyof typeof SOURCES;

const MASK_PX = 192;
const masks = new Map<string, HTMLCanvasElement>();
const loading = new Set<JobIcon>();
const images = new Map<JobIcon, HTMLImageElement>();

function load(icon: JobIcon): void {
  if (loading.has(icon)) return;
  loading.add(icon);
  const img = new Image();
  img.onload = () => images.set(icon, img);
  img.onerror = () => console.error(`Job icon missing: ${SOURCES[icon]}`);
  img.src = SOURCES[icon];
}

export function preloadJobIcons(): void {
  for (const icon of Object.keys(SOURCES) as JobIcon[]) load(icon);
}

/** The icon in one flat color, or null until its art has loaded. */
export function jobIconMask(icon: JobIcon, color: string): HTMLCanvasElement | null {
  const key = `${icon}:${color}`;
  const hit = masks.get(key);
  if (hit) return hit;
  const img = images.get(icon);
  if (!img) {
    load(icon);
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = MASK_PX;
  canvas.height = MASK_PX;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const scale = MASK_PX / Math.max(img.naturalWidth, img.naturalHeight);
  const width = img.naturalWidth * scale;
  const height = img.naturalHeight * scale;
  ctx.drawImage(img, (MASK_PX - width) / 2, (MASK_PX - height) / 2, width, height);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, MASK_PX, MASK_PX);
  masks.set(key, canvas);
  return canvas;
}
