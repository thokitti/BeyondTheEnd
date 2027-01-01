/** Live contribution links between working cards, tinted from the source card. */

import * as THREE from "three";
import { FRAME_FACE } from "./cardFrame";

export const CONTRIB_STYLES = [
  "off",
  "warmth",
  "breath",
  "mote",
  "sheen",
  "chevrons",
] as const;

export type ContribStyle = (typeof CONTRIB_STYLES)[number];

export type ContribLink = {
  fromId: number;
  toId: number;
};

export type ContribInset = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export type ContribTint = {
  r: number;
  g: number;
  b: number;
};

export type ContribCard = {
  id: number;
  group: THREE.Group;
  held: boolean;
  inset: ContribInset;
  face: HTMLCanvasElement | null;
  faceSerial: number;
  /** The face belongs to several cards, and is never painted over. */
  sharedFace: boolean;
  tint: ContribTint;
};

export type ContribFxHandles = {
  setStyle: (style: ContribStyle) => void;
  style: () => ContribStyle;
  cycleStyle: () => ContribStyle;
  sync: (opts: {
    cards: readonly ContribCard[];
    links: readonly ContribLink[];
    nowMs: number;
    paused: boolean;
    visible: boolean;
  }) => void;
  unmount: () => void;
};

const WARMTH_PX_W = 192;
const WARMTH_PX_H = 256;
const TRAVEL_Y = 0.055;
const LOOP_MS = 1800;

type WarmthOverlay = {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  key: string;
};

type Traveler = {
  group: THREE.Group;
  mote: THREE.Mesh;
  moteMat: THREE.MeshBasicMaterial;
  sheen: THREE.Mesh;
  sheenMat: THREE.MeshBasicMaterial;
  chevrons: { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial }[];
};

type ContactPaint = {
  u: number;
  v: number;
  tint: ContribTint;
};

const FALLBACK_TINT: ContribTint = { r: 255, g: 184, b: 80 };

function liftTint(tint: ContribTint, towardWhite: number): ContribTint {
  return {
    r: Math.round(tint.r + (255 - tint.r) * towardWhite),
    g: Math.round(tint.g + (255 - tint.g) * towardWhite),
    b: Math.round(tint.b + (255 - tint.b) * towardWhite),
  };
}

function glowTint(tint: ContribTint): ContribTint {
  return liftTint(tint, 0.28);
}

function applyTint(material: THREE.MeshBasicMaterial, tint: ContribTint): void {
  const glow = glowTint(tint);
  material.color.setRGB(
    glow.r / 255,
    glow.g / 255,
    glow.b / 255,
    THREE.SRGBColorSpace,
  );
}

function cycleLabel(style: ContribStyle): string {
  return style;
}

export function contribStyleLabel(style: ContribStyle): string {
  return cycleLabel(style);
}

export function nextContribStyle(style: ContribStyle): ContribStyle {
  const index = CONTRIB_STYLES.indexOf(style);
  return CONTRIB_STYLES[(index + 1) % CONTRIB_STYLES.length] ?? "off";
}

function makeCanvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function makeGlowMaterial(
  map: THREE.Texture,
  opacity: number,
  additive: boolean,
): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    opacity,
    side: THREE.DoubleSide,
  });
}

function paintMoteCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const glow = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  glow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
  glow.addColorStop(0.35, "rgba(255, 255, 255, 0.7)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return canvas;
}

function paintSheenCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const glow = ctx.createLinearGradient(0, 0, 128, 0);
  glow.addColorStop(0, "rgba(255, 255, 255, 0)");
  glow.addColorStop(0.35, "rgba(255, 255, 255, 0.15)");
  glow.addColorStop(0.5, "rgba(255, 255, 255, 0.9)");
  glow.addColorStop(0.65, "rgba(255, 255, 255, 0.15)");
  glow.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 32);
  const fade = ctx.createLinearGradient(0, 0, 0, 32);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(0.5, "rgba(0,0,0,0)");
  fade.addColorStop(1, "rgba(0,0,0,1)");
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 128, 32);
  return canvas;
}

function paintChevronCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(255, 255, 255, 0.32)";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.moveTo(18, 14);
  ctx.lineTo(42, 32);
  ctx.lineTo(18, 50);
  ctx.stroke();
  return canvas;
}

type VisualRect = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

function visualRect(
  card: ContribCard,
  cardWidth: number,
  cardHeight: number,
): VisualRect {
  const x = card.group.position.x;
  const z = card.group.position.z;
  return {
    minX: x - cardWidth * 0.5 + cardWidth * (card.inset.left / FRAME_FACE.width),
    maxX: x + cardWidth * 0.5 - cardWidth * (card.inset.right / FRAME_FACE.width),
    minZ: z - cardHeight * 0.5 + cardHeight * (card.inset.top / FRAME_FACE.height),
    maxZ:
      z + cardHeight * 0.5 - cardHeight * (card.inset.bottom / FRAME_FACE.height),
  };
}

function rayRectExit(
  originX: number,
  originZ: number,
  dirX: number,
  dirZ: number,
  rect: VisualRect,
): { x: number; z: number } | null {
  let tMin = Number.NEGATIVE_INFINITY;
  let tMax = Number.POSITIVE_INFINITY;

  const slabs: Array<[number, number, number, number]> = [
    [originX, dirX, rect.minX, rect.maxX],
    [originZ, dirZ, rect.minZ, rect.maxZ],
  ];
  for (const [origin, dir, min, max] of slabs) {
    if (Math.abs(dir) < 1e-8) {
      if (origin < min || origin > max) return null;
      continue;
    }
    let t1 = (min - origin) / dir;
    let t2 = (max - origin) / dir;
    if (t1 > t2) {
      const swap = t1;
      t1 = t2;
      t2 = swap;
    }
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  if (tMax < 0) return null;
  const t = tMax;
  return { x: originX + dirX * t, z: originZ + dirZ * t };
}

const CONTACT_LOCAL = new THREE.Vector3();
const CONTACT_WORLD = new THREE.Vector3();
const FACE_ALPHA_EDGE = 102;

type FaceSample = {
  serial: number;
  width: number;
  height: number;
  data: Uint8ClampedArray;
};

const faceSamples = new WeakMap<HTMLCanvasElement, FaceSample>();
/** Only the outline is read, so a small copy is enough. */
const SAMPLE_W = 384;
const SAMPLE_H = 512;
let sampleCtx: CanvasRenderingContext2D | null = null;

function newSampleContext(): CanvasRenderingContext2D {
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_W;
  canvas.height = SAMPLE_H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas context unavailable");
  return ctx;
}

function sampleFace(card: ContribCard): FaceSample | null {
  const face = card.face;
  if (!face) return null;
  const cached = faceSamples.get(face);
  // A shared face is never painted over, so one reading serves every card that shows it.
  if (cached && (card.sharedFace || cached.serial === card.faceSerial)) return cached;
  sampleCtx ??= newSampleContext();
  sampleCtx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
  sampleCtx.drawImage(face, 0, 0, SAMPLE_W, SAMPLE_H);
  const sample = {
    serial: card.faceSerial,
    width: SAMPLE_W,
    height: SAMPLE_H,
    data: sampleCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data,
  };
  faceSamples.set(face, sample);
  return sample;
}

function faceAlphaAt(sample: FaceSample, u: number, v: number): number {
  if (u < 0 || u > 1 || v < 0 || v > 1) return 0;
  const x = Math.min(sample.width - 1, Math.max(0, Math.floor(u * sample.width)));
  const y = Math.min(sample.height - 1, Math.max(0, Math.floor(v * sample.height)));
  return sample.data[(y * sample.width + x) * 4 + 3] ?? 0;
}

function silhouetteHit(
  from: ContribCard,
  to: ContribCard,
  cardWidth: number,
  cardHeight: number,
): { x: number; z: number; u: number; v: number } | null {
  const sample = sampleFace(from);
  if (!sample) return null;
  CONTACT_LOCAL.set(
    to.group.position.x,
    from.group.position.y,
    to.group.position.z,
  );
  from.group.worldToLocal(CONTACT_LOCAL);
  const dist = Math.hypot(CONTACT_LOCAL.x, CONTACT_LOCAL.z);
  if (dist < 0.05) return null;
  const ux = CONTACT_LOCAL.x / dist;
  const uz = CONTACT_LOCAL.z / dist;
  const opaqueAt = (t: number): boolean => {
    const u = (ux * t) / cardWidth + 0.5;
    const v = (uz * t) / cardHeight + 0.5;
    return faceAlphaAt(sample, u, v) >= FACE_ALPHA_EDGE;
  };
  if (!opaqueAt(0)) return null;
  let lo = 0;
  let hi = Math.hypot(cardWidth, cardHeight);
  for (let i = 0; i < 18; i += 1) {
    const mid = (lo + hi) * 0.5;
    if (opaqueAt(mid)) lo = mid;
    else hi = mid;
  }
  const u = (ux * lo) / cardWidth + 0.5;
  const v = (uz * lo) / cardHeight + 0.5;
  CONTACT_WORLD.set(ux * lo, 0, uz * lo);
  from.group.localToWorld(CONTACT_WORLD);
  return { x: CONTACT_WORLD.x, z: CONTACT_WORLD.z, u, v };
}

function contactHit(
  from: ContribCard,
  to: ContribCard,
  cardWidth: number,
  cardHeight: number,
): { x: number; z: number; u: number; v: number } | null {
  const silhouette = silhouetteHit(from, to, cardWidth, cardHeight);
  if (silhouette) return silhouette;
  const dx = to.group.position.x - from.group.position.x;
  const dz = to.group.position.z - from.group.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.05) return null;
  const hit = rayRectExit(
    from.group.position.x,
    from.group.position.z,
    dx / dist,
    dz / dist,
    visualRect(from, cardWidth, cardHeight),
  );
  if (!hit) return null;
  return {
    x: hit.x,
    z: hit.z,
    u: (hit.x - from.group.position.x) / cardWidth + 0.5,
    v: (hit.z - from.group.position.z) / cardHeight + 0.5,
  };
}

function paintWarmth(
  canvas: HTMLCanvasElement,
  contacts: readonly ContactPaint[],
  pulse: number,
  inset: ContribInset,
  face: HTMLCanvasElement | null,
): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const w = canvas.width;
  const h = canvas.height;
  const radius = Math.min(w, h) * 0.22;
  const alpha = 0.38 + 0.34 * pulse;

  ctx.save();
  if (!face) {
    const clipX = (inset.left / FRAME_FACE.width) * w;
    const clipY = (inset.top / FRAME_FACE.height) * h;
    const clipW = w - clipX - (inset.right / FRAME_FACE.width) * w;
    const clipH = h - clipY - (inset.bottom / FRAME_FACE.height) * h;
    ctx.beginPath();
    ctx.rect(clipX, clipY, clipW, clipH);
    ctx.clip();
  }
  for (const contact of contacts) {
    const cx = contact.u * w;
    const cy = contact.v * h;
    const core = liftTint(contact.tint, 0.5);
    const mid = liftTint(contact.tint, 0.18);
    const gradient = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
    gradient.addColorStop(
      0,
      `rgba(${core.r}, ${core.g}, ${core.b}, ${Math.min(0.92, alpha + 0.22)})`,
    );
    gradient.addColorStop(
      0.35,
      `rgba(${mid.r}, ${mid.g}, ${mid.b}, ${alpha * 0.55})`,
    );
    gradient.addColorStop(1, `rgba(${contact.tint.r}, ${contact.tint.g}, ${contact.tint.b}, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }
  if (face) {
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(face, 0, 0, w, h);
  }
  ctx.restore();
}

export function createContribFx(options: {
  scene: THREE.Scene;
  cardWidth: number;
  cardHeight: number;
}): ContribFxHandles {
  const { scene, cardWidth, cardHeight } = options;
  let style: ContribStyle = "chevrons";
  let frozenMs = 0;
  let lastNow = 0;

  const warmth = new Map<number, WarmthOverlay>();
  const travelers: Traveler[] = [];
  const moteTex = makeCanvasTexture(paintMoteCanvas());
  const sheenTex = makeCanvasTexture(paintSheenCanvas());
  const chevronTex = makeCanvasTexture(paintChevronCanvas());
  const moteGeo = new THREE.PlaneGeometry(0.2, 0.2);
  const sheenGeo = new THREE.PlaneGeometry(1, 0.16);
  const chevronGeo = new THREE.PlaneGeometry(0.16, 0.16);
  const warmthGeo = new THREE.PlaneGeometry(cardWidth, cardHeight);

  function ensureWarmth(card: ContribCard): WarmthOverlay {
    const existing = warmth.get(card.id);
    if (existing) return existing;
    const canvas = document.createElement("canvas");
    canvas.width = WARMTH_PX_W;
    canvas.height = WARMTH_PX_H;
    const texture = makeCanvasTexture(canvas);
    const material = makeGlowMaterial(texture, 0.92, false);
    const mesh = new THREE.Mesh(warmthGeo, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.008;
    mesh.renderOrder = 3400;
    mesh.raycast = () => {};
    mesh.visible = false;
    card.group.add(mesh);
    const overlay = { mesh, material, canvas, texture, key: "" };
    warmth.set(card.id, overlay);
    return overlay;
  }

  function ensureTraveler(index: number): Traveler {
    const existing = travelers[index];
    if (existing) return existing;
    const group = new THREE.Group();
    scene.add(group);
    const moteMat = makeGlowMaterial(moteTex, 0.95, true);
    const mote = new THREE.Mesh(moteGeo, moteMat);
    mote.rotation.x = -Math.PI / 2;
    mote.renderOrder = 3600;
    mote.raycast = () => {};
    const sheenMat = makeGlowMaterial(sheenTex, 0.9, true);
    const sheen = new THREE.Mesh(sheenGeo, sheenMat);
    sheen.rotation.order = "YXZ";
    sheen.rotation.x = -Math.PI / 2;
    sheen.renderOrder = 3550;
    sheen.raycast = () => {};
    const chevrons = [0, 1, 2].map(() => {
      const material = makeGlowMaterial(chevronTex, 0.22, true);
      const mesh = new THREE.Mesh(chevronGeo, material);
      mesh.rotation.order = "YXZ";
      mesh.rotation.x = -Math.PI / 2;
      mesh.renderOrder = 3600;
      mesh.raycast = () => {};
      group.add(mesh);
      return { mesh, material };
    });
    group.add(mote);
    group.add(sheen);
    const traveler = { group, mote, moteMat, sheen, sheenMat, chevrons };
    travelers[index] = traveler;
    return traveler;
  }

  function hideTraveler(traveler: Traveler): void {
    traveler.group.visible = false;
  }

  function disposeWarmth(id: number): void {
    const overlay = warmth.get(id);
    if (!overlay) return;
    overlay.mesh.removeFromParent();
    overlay.material.dispose();
    overlay.texture.dispose();
    warmth.delete(id);
  }

  return {
    setStyle: (next) => {
      style = next;
    },
    style: () => style,
    cycleStyle: () => {
      style = nextContribStyle(style);
      return style;
    },
    sync: ({ cards, links, nowMs, paused, visible }) => {
      if (!paused) {
        frozenMs += lastNow === 0 ? 0 : Math.max(0, nowMs - lastNow);
      }
      lastNow = nowMs;
      const time = frozenMs;
      const show = visible && style !== "off";
      const pulse =
        style === "breath" ? 0.5 + 0.5 * Math.sin(time / 520) : 0.72;
      const cardById = new Map(cards.map((card) => [card.id, card]));
      const liveIds = new Set(cards.map((card) => card.id));
      for (const id of [...warmth.keys()]) {
        if (!liveIds.has(id)) disposeWarmth(id);
      }

      const paints = new Map<number, ContactPaint[]>();
      const liveLinks: { from: ContribCard; to: ContribCard }[] = [];
      if (show) {
        for (const link of links) {
          const from = cardById.get(link.fromId);
          const to = cardById.get(link.toId);
          if (!from || !to || from.held || to.held) continue;
          liveLinks.push({ from, to });
          const fromContact = contactHit(from, to, cardWidth, cardHeight);
          if (fromContact) {
            const fromPaint = paints.get(from.id) ?? [];
            fromPaint.push({
              u: fromContact.u,
              v: fromContact.v,
              tint: from.tint ?? FALLBACK_TINT,
            });
            paints.set(from.id, fromPaint);
          }
          const toContact = contactHit(to, from, cardWidth, cardHeight);
          if (toContact) {
            const toPaint = paints.get(to.id) ?? [];
            toPaint.push({
              u: toContact.u,
              v: toContact.v,
              tint: from.tint ?? FALLBACK_TINT,
            });
            paints.set(to.id, toPaint);
          }
        }
      }

      for (const card of cards) {
        const paint = paints.get(card.id);
        const overlay = paint ? ensureWarmth(card) : warmth.get(card.id);
        if (!overlay) continue;
        if (!paint || card.held) {
          overlay.mesh.visible = false;
          continue;
        }
        const key =
          JSON.stringify(paint) +
          pulse.toFixed(2) +
          JSON.stringify(card.inset) +
          card.faceSerial;
        if (overlay.key !== key) {
          paintWarmth(overlay.canvas, paint, pulse, card.inset, card.face);
          overlay.texture.needsUpdate = true;
          overlay.key = key;
        }
        overlay.mesh.visible = true;
        overlay.material.opacity = style === "breath" ? 0.7 + 0.3 * pulse : 1;
      }

      const travelerOn =
        show && (style === "mote" || style === "sheen" || style === "chevrons");
      liveLinks.forEach((link, index) => {
        const traveler = ensureTraveler(index);
        if (!travelerOn) {
          hideTraveler(traveler);
          return;
        }
        const dx = link.to.group.position.x - link.from.group.position.x;
        const dz = link.to.group.position.z - link.from.group.position.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.05) {
          hideTraveler(traveler);
          return;
        }
        const fromHit = contactHit(link.from, link.to, cardWidth, cardHeight);
        const toHit = contactHit(link.to, link.from, cardWidth, cardHeight);
        if (!fromHit || !toHit) {
          hideTraveler(traveler);
          return;
        }
        const startX = fromHit.x;
        const startZ = fromHit.z;
        const endX = toHit.x;
        const endZ = toHit.z;
        const gap = Math.hypot(endX - startX, endZ - startZ);
        const yaw = Math.atan2(-dz, dx);
        const phase = (time % LOOP_MS) / LOOP_MS;
        traveler.group.visible = true;
        traveler.group.position.set(0, TRAVEL_Y, 0);

        const linkTint = link.from.tint ?? FALLBACK_TINT;
        applyTint(traveler.moteMat, linkTint);
        applyTint(traveler.sheenMat, linkTint);

        traveler.mote.visible = style === "mote";
        if (traveler.mote.visible) {
          traveler.mote.position.set(
            startX + (endX - startX) * phase,
            0,
            startZ + (endZ - startZ) * phase,
          );
          traveler.mote.rotation.z = 0;
        }

        traveler.sheen.visible = style === "sheen";
        if (traveler.sheen.visible) {
          const sheenPhase = phase;
          traveler.sheen.position.set(
            startX + (endX - startX) * sheenPhase,
            0,
            startZ + (endZ - startZ) * sheenPhase,
          );
          traveler.sheen.scale.set(Math.max(0.28, gap * 1.15), 1.15, 1);
          traveler.sheen.rotation.set(-Math.PI / 2, yaw, 0);
        }

        traveler.chevrons.forEach((chevron, chevronIndex) => {
          chevron.mesh.visible = style === "chevrons";
          if (!chevron.mesh.visible) return;
          applyTint(chevron.material, linkTint);
          const t = (phase + chevronIndex / traveler.chevrons.length) % 1;
          chevron.mesh.position.set(
            startX + (endX - startX) * t,
            0,
            startZ + (endZ - startZ) * t,
          );
          chevron.mesh.rotation.set(-Math.PI / 2, yaw, 0);
          const fade = 0.25 + 0.75 * Math.sin(t * Math.PI);
          chevron.material.opacity = 0.08 + 0.12 * fade;
        });
      });

      for (let i = liveLinks.length; i < travelers.length; i += 1) {
        const traveler = travelers[i];
        if (traveler) hideTraveler(traveler);
      }
    },
    unmount: () => {
      for (const id of [...warmth.keys()]) disposeWarmth(id);
      for (const traveler of travelers) {
        traveler.group.removeFromParent();
        traveler.moteMat.dispose();
        traveler.sheenMat.dispose();
        for (const chevron of traveler.chevrons) chevron.material.dispose();
      }
      travelers.length = 0;
      moteTex.dispose();
      sheenTex.dispose();
      chevronTex.dispose();
      moteGeo.dispose();
      sheenGeo.dispose();
      chevronGeo.dispose();
      warmthGeo.dispose();
    },
  };
}
