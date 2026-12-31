/** Hover preview: light on the ground around production buildings, one patch per seat. */

import * as THREE from "three";
import type { ResourceSeatMode } from "./productionSeats";

export type SeatGapMark = {
  buildingX: number;
  buildingZ: number;
  seatX: number;
  seatZ: number;
  dx: number;
  dz: number;
  worker: boolean;
  /** False when the card neither takes nor makes goods. Only the person shows then. */
  goods: boolean;
  /** Output cannot land here now, so the Out arrow is red. */
  outBlocked: boolean;
  /** Someone on the seat can work here now, so the person is green. */
  working: boolean;
  /** Something on the seat is an item this card uses, so the In arrow is green. */
  feeding: boolean;
  mode: ResourceSeatMode;
};

/** One icon to light while cards are held. Its position is the building card itself. */
export type SeatLitMark = SeatGapMark & {
  key: string;
  cardY: number;
  /** The building is the held card. Otherwise it rests, and the held card may cover its seat. */
  held: boolean;
  kind: "worker" | "goods";
};

export type SeatFlowFxHandles = {
  sync: (opts: {
    marks: readonly SeatGapMark[];
    lit: readonly SeatLitMark[];
    nowMs: number;
    paused: boolean;
    visible: boolean;
  }) => void;
  unmount: () => void;
};

/** Pools lie on the mat, so cards cover them. Marks lie over card edges. */
const POOL_Y = 0.012;
const MARK_Y = 0.036;
const POOL_ORDER = 1;
/** Over resting cards. Lifted cards stay above. */
const MARK_ORDER = 70;
/** Space between the card edge and the nearest mark of a seat. */
const EDGE_GAP = 0.02;
/** The thin None bar needs more room, or the hover outline swallows it. */
const CLOSED_GAP = 0.035;
/** Space between the person and the goods mark of one side seat. */
const PAIR_GAP = 0.045;
/** Rounded card corners leave this much extra room, so corner marks move in. */
const CORNER_ROUND = 0.02;
/** World size of a mark texture. */
const MARK_SIZE = 0.5;
/** Mark shapes, in texture pixels from the mark center. */
const CHEVRON_SPAN = 40;
const CHEVRON_DEPTH = 36;
const STROKE = 11;
const PERSON = { halfW: 31, halfH: 37 };
const PX = MARK_SIZE / 256;
/** Diameter of the glow centered under each goods mark. */
const POOL_SIZE = 0.68;
const POOL_OPACITY = 0.28;
const MARK_OPACITY = 0.66;
/** A seat closed for goods. */
const CLOSED_OPACITY = 0.34;
const FADE_MS = 220;
/** Lit icons. The glow lies under a held building, but over a held card beside a resting one. */
const LIT_GLOW_ORDER = 900;
const LIT_MARK_ORDER = 1500;
const LIT_GLOW_SIZE = 0.62;
const LIT_MS = 160;
/** A lit icon starts this much larger and settles. */
const LIT_POP = 0.35;
const TEXTURE_PX = 256;
const LIGHT = "#fff0cf";
const LIGHT_BLOOM = "rgba(255, 214, 140, 0.35)";
/** Icons in play: a neighbor contributes through them. */
const ACTIVE = "#7df08f";
const ACTIVE_BLOOM = "rgba(30, 170, 70, 0.55)";
const ACTIVE_POOL = 0x6dff8a;
const BLOCKED = "#f0523a";
const BLOCKED_BLOOM = "rgba(214, 44, 24, 0.55)";
/** Tints the glow under a seat where output is all it does and it is blocked. */
const BLOCKED_POOL = 0xff5a3c;
/** Green and red marks stand out from the pale ones. */
const STATE_OPACITY = 0.92;

type Light = THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
type SeatFx = { pool: Light; goods: Light; worker: Light };

function drawTexture(
  draw: (ctx: CanvasRenderingContext2D) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TEXTURE_PX;
  canvas.height = TEXTURE_PX;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.translate(TEXTURE_PX / 2, TEXTURE_PX / 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** Solid green glow. Drawn normally, not added, so it also shows on pale card faces. */
function drawLitGlow(ctx: CanvasRenderingContext2D): void {
  const r = TEXTURE_PX / 2;
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const alpha = 0.85 * (0.5 + 0.5 * Math.cos(Math.PI * t)) ** 1.2;
    glow.addColorStop(t, `rgba(28, 128, 58, ${alpha})`);
  }
  ctx.fillStyle = glow;
  ctx.fillRect(-r, -r, TEXTURE_PX, TEXTURE_PX);
}

function drawPool(ctx: CanvasRenderingContext2D): void {
  const r = TEXTURE_PX / 2;
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  // Smooth falloff, so the pool has no visible edge.
  for (let i = 0; i <= 8; i += 1) {
    const t = i / 8;
    const alpha = (0.5 + 0.5 * Math.cos(Math.PI * t)) ** 1.4;
    glow.addColorStop(t, `rgba(255, 226, 170, ${alpha})`);
  }
  ctx.fillStyle = glow;
  ctx.fillRect(-r, -r, TEXTURE_PX, TEXTURE_PX);
}

/** Draws a shape as light: a soft bloom under a slightly blurred core. */
function drawLit(
  ctx: CanvasRenderingContext2D,
  shape: () => void,
  color = LIGHT,
  bloom = LIGHT_BLOOM,
): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.shadowColor = bloom;
  ctx.shadowBlur = 16;
  shape();
}

function chevronTip(mode: ResourceSeatMode): number {
  if (mode === "none") return 0;
  return mode === "both" ? CHEVRON_DEPTH + 12 : CHEVRON_DEPTH / 2;
}

/** Distance from the card edge to a goods mark center, so its ink sits at EDGE_GAP. */
function goodsReach(mode: ResourceSeatMode, corner: boolean): number {
  const tip = chevronTip(mode);
  const gap = EDGE_GAP + (mode === "none" ? CLOSED_GAP : 0);
  if (!corner) return gap + (tip + STROKE / 2) * PX;
  // An Out corner opens toward the card and wraps it. The others point a tip at it.
  const inner = (mode === "output" ? -tip : tip) * Math.SQRT1_2;
  const round = mode === "output" ? 0 : CORNER_ROUND;
  return gap + (inner + STROKE / 2) * PX - round;
}

/**
 * Goods mark. +X points away from the building: an outer chevron for goods
 * out, an inner one for goods in, and a flat bar when the seat is closed.
 */
function drawGoods(
  ctx: CanvasRenderingContext2D,
  mode: ResourceSeatMode,
  feeding: boolean,
  outBlocked: boolean,
): void {
  const span = CHEVRON_SPAN;
  const depth = CHEVRON_DEPTH;
  const chevron = (tipX: number, way: number) => {
    ctx.beginPath();
    ctx.moveTo(tipX - way * depth, -span);
    ctx.lineTo(tipX, 0);
    ctx.lineTo(tipX - way * depth, span);
    ctx.stroke();
  };
  ctx.lineWidth = STROKE;
  if (mode === "none") {
    drawLit(ctx, () => {
      ctx.beginPath();
      ctx.moveTo(0, -span * 0.7);
      ctx.lineTo(0, span * 0.7);
      ctx.stroke();
    });
    return;
  }
  const tip = chevronTip(mode);
  if (mode !== "output") {
    if (feeding) drawLit(ctx, () => chevron(-tip, -1), ACTIVE, ACTIVE_BLOOM);
    else drawLit(ctx, () => chevron(-tip, -1));
  }
  if (mode !== "input") {
    if (outBlocked) drawLit(ctx, () => chevron(tip, 1), BLOCKED, BLOCKED_BLOOM);
    else drawLit(ctx, () => chevron(tip, 1));
  }
}

function drawWorker(
  ctx: CanvasRenderingContext2D,
  color = LIGHT,
  bloom = LIGHT_BLOOM,
): void {
  const person = () => {
    ctx.beginPath();
    ctx.arc(0, -21, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-31, 37);
    ctx.bezierCurveTo(-31, 0, 31, 0, 31, 37);
    ctx.closePath();
    ctx.fill();
  };
  drawLit(ctx, person, color, bloom);
}

export function createSeatFlowFx(
  scene: THREE.Scene,
  cardWidth: number,
  cardHeight: number,
): SeatFlowFxHandles {
  const seats: SeatFx[] = [];
  const pools = new THREE.Group();
  pools.renderOrder = POOL_ORDER;
  const marksGroup = new THREE.Group();
  marksGroup.renderOrder = MARK_ORDER;
  const litGlows = new THREE.Group();
  litGlows.renderOrder = LIT_GLOW_ORDER;
  const litMarks = new THREE.Group();
  litMarks.renderOrder = LIT_MARK_ORDER;
  scene.add(pools, marksGroup, litGlows, litMarks);
  const lights: { glow: Light; icon: Light }[] = [];
  const litSince = new Map<string, number>();
  const planeGeo = new THREE.PlaneGeometry(1, 1);
  const poolTexture = drawTexture(drawPool);
  const litGlowTexture = drawTexture(drawLitGlow);
  const workerTexture = drawTexture((ctx) => drawWorker(ctx));
  const activeWorkerTexture = drawTexture((ctx) =>
    drawWorker(ctx, ACTIVE, ACTIVE_BLOOM),
  );
  const goodsTextures = new Map<string, THREE.Texture>();
  let shownFor = "";
  let shownAtMs = 0;

  /** Goods mark for one seat state, drawn the first time it is needed. */
  function goodsTexture(
    mode: ResourceSeatMode,
    feeding: boolean,
    outBlocked: boolean,
  ): THREE.Texture {
    const key = `${mode}:${feeding}:${outBlocked}`;
    let texture = goodsTextures.get(key);
    if (!texture) {
      texture = drawTexture((ctx) => drawGoods(ctx, mode, feeding, outBlocked));
      goodsTextures.set(key, texture);
    }
    return texture;
  }

  function makeLight(map: THREE.Texture, parent: THREE.Group): Light {
    const isPool = parent === pools;
    const mesh = new THREE.Mesh(
      planeGeo,
      new THREE.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        depthTest: isPool,
        blending: isPool ? THREE.AdditiveBlending : THREE.NormalBlending,
        fog: false,
      }),
    );
    mesh.rotation.order = "YXZ";
    mesh.rotation.x = -Math.PI / 2;
    mesh.raycast = () => {};
    mesh.visible = false;
    const size = isPool ? POOL_SIZE : MARK_SIZE;
    mesh.scale.set(size, size, 1);
    parent.add(mesh);
    return mesh;
  }

  function ensureSeat(index: number): SeatFx {
    return (seats[index] ??= {
      pool: makeLight(poolTexture, pools),
      goods: makeLight(goodsTexture("both", false, false), marksGroup),
      worker: makeLight(workerTexture, marksGroup),
    });
  }

  /** Icon centers of one seat, on whichever side or corner it is. */
  function seatLayout(mark: SeatGapMark) {
    const sx = Math.sign(mark.dx);
    const sz = Math.sign(mark.dz);
    const corner = sx !== 0 && sz !== 0;
    // A point beside this seat's edge or corner: out from the card, then along it.
    const spot = (reach: number, along: number) => ({
      x: mark.buildingX + sx * (cardWidth / 2 + reach) + (sx === 0 ? along : 0),
      z: mark.buildingZ + sz * (cardHeight / 2 + reach) + (sz === 0 ? along : 0),
    });
    // Person and goods mark form one tight pair, centered on the side.
    const personAlong = (sx === 0 ? PERSON.halfW : PERSON.halfH) * PX;
    const personOut = (sx === 0 ? PERSON.halfH : PERSON.halfW) * PX;
    const goodsAlong = (CHEVRON_SPAN + STROKE / 2) * PX;
    // Both sit on one center line, set by whichever needs more room.
    const goodsOut = goodsReach(mark.mode, corner);
    const personReach = EDGE_GAP + personOut;
    const reach = !mark.goods
      ? personReach
      : mark.worker
        ? Math.max(goodsOut, personReach)
        : goodsOut;
    return {
      outward: Math.atan2(-sz, sx),
      goodsSpot: spot(reach, mark.worker ? personAlong + PAIR_GAP / 2 : 0),
      workerSpot: spot(reach, mark.goods ? -goodsAlong - PAIR_GAP / 2 : 0),
    };
  }

  function syncLit(lit: readonly SeatLitMark[], nowMs: number): void {
    const keys = new Set(lit.map((mark) => mark.key));
    for (const key of litSince.keys()) {
      if (!keys.has(key)) litSince.delete(key);
    }
    for (const light of lights) {
      light.glow.visible = false;
      light.icon.visible = false;
    }
    lit.forEach((mark, index) => {
      const { glow, icon } = (lights[index] ??= {
        glow: makeLight(litGlowTexture, litGlows),
        icon: makeLight(workerTexture, litMarks),
      });
      const since = litSince.get(mark.key) ?? nowMs;
      litSince.set(mark.key, since);
      const t = Math.min(1, Math.max(0, (nowMs - since) / LIT_MS));
      const { outward, goodsSpot, workerSpot } = seatLayout(mark);
      const glowParent = mark.held ? litGlows : litMarks;
      if (glow.parent !== glowParent) glowParent.add(glow);
      icon.renderOrder = 1;
      const isWorker = mark.kind === "worker";
      const at = isWorker ? workerSpot : goodsSpot;
      const pop = 1 + LIT_POP * (1 - t) ** 2;
      glow.position.set(at.x, mark.cardY, at.z);
      glow.scale.set(LIT_GLOW_SIZE * pop, LIT_GLOW_SIZE * pop, 1);
      icon.position.set(at.x, mark.cardY, at.z);
      icon.scale.set(MARK_SIZE * pop, MARK_SIZE * pop, 1);
      icon.rotation.y = isWorker ? 0 : outward;
      icon.material.map = isWorker
        ? activeWorkerTexture
        : goodsTexture(mark.mode, true, false);
      for (const light of [glow, icon]) {
        light.material.opacity = t;
        light.visible = true;
      }
    });
  }

  return {
    sync: ({ marks, lit, nowMs, visible }) => {
      syncLit(visible ? lit : [], nowMs);
      for (const seat of seats) {
        seat.pool.visible = false;
        seat.goods.visible = false;
        seat.worker.visible = false;
      }
      const first = marks[0];
      if (!visible || !first) {
        shownFor = "";
        return;
      }
      const key = `${first.buildingX},${first.buildingZ}`;
      if (shownFor !== key) {
        shownFor = key;
        shownAtMs = nowMs;
      }
      const fade = Math.min(1, Math.max(0, (nowMs - shownAtMs) / FADE_MS));

      marks.forEach((mark, index) => {
        const { pool, goods, worker } = ensureSeat(index);
        const { outward, goodsSpot, workerSpot } = seatLayout(mark);

        // A closed seat gets no pool, so it reads as a dark gap in the ring.
        pool.position.set(goodsSpot.x, POOL_Y, goodsSpot.z);
        const blocked =
          mark.outBlocked && (mark.mode === "both" || mark.mode === "output");
        const feeding =
          mark.feeding && (mark.mode === "both" || mark.mode === "input");
        // A Both seat keeps a neutral glow, since its two arrows can differ.
        pool.material.color.setHex(
          blocked && mark.mode === "output"
            ? BLOCKED_POOL
            : feeding && mark.mode === "input"
              ? ACTIVE_POOL
              : 0xffffff,
        );
        pool.material.opacity = POOL_OPACITY * fade;
        pool.visible = mark.goods && mark.mode !== "none";

        goods.material.map = goodsTexture(mark.mode, feeding, blocked);
        goods.position.set(goodsSpot.x, MARK_Y, goodsSpot.z);
        goods.rotation.y = outward;
        goods.material.opacity =
          (blocked || feeding
            ? STATE_OPACITY
            : mark.mode === "none"
              ? CLOSED_OPACITY
              : MARK_OPACITY) * fade;
        goods.visible = mark.goods;

        worker.position.set(workerSpot.x, MARK_Y, workerSpot.z);
        worker.material.map = mark.working ? activeWorkerTexture : workerTexture;
        worker.material.opacity =
          (mark.working ? STATE_OPACITY : MARK_OPACITY) * fade;
        worker.visible = mark.worker;
      });
    },
    unmount: () => {
      for (const seat of seats) {
        for (const light of Object.values(seat)) light.material.dispose();
      }
      seats.length = 0;
      for (const { glow, icon } of lights) {
        glow.material.dispose();
        icon.material.dispose();
      }
      lights.length = 0;
      litGlows.removeFromParent();
      litMarks.removeFromParent();
      pools.removeFromParent();
      marksGroup.removeFromParent();
      for (const texture of [
        poolTexture,
        litGlowTexture,
        workerTexture,
        activeWorkerTexture,
        ...goodsTextures.values(),
      ]) {
        texture.dispose();
      }
      planeGeo.dispose();
    },
  };
}
