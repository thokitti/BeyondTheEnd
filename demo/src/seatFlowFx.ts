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
  mode: ResourceSeatMode;
};

export type SeatFlowFxHandles = {
  sync: (opts: {
    marks: readonly SeatGapMark[];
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
const TEXTURE_PX = 256;
const LIGHT = "#fff0cf";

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
function drawLit(ctx: CanvasRenderingContext2D, shape: () => void): void {
  ctx.fillStyle = LIGHT;
  ctx.strokeStyle = LIGHT;
  ctx.shadowColor = "rgba(255, 214, 140, 0.35)";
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
function drawGoods(ctx: CanvasRenderingContext2D, mode: ResourceSeatMode): void {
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
  drawLit(ctx, () => {
    if (mode === "none") {
      ctx.beginPath();
      ctx.moveTo(0, -span * 0.7);
      ctx.lineTo(0, span * 0.7);
      ctx.stroke();
      return;
    }
    const tip = chevronTip(mode);
    if (mode !== "input") chevron(tip, 1);
    if (mode !== "output") chevron(-tip, -1);
  });
}

function drawWorker(ctx: CanvasRenderingContext2D): void {
  drawLit(ctx, () => {
    ctx.beginPath();
    ctx.arc(0, -21, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-31, 37);
    ctx.bezierCurveTo(-31, 0, 31, 0, 31, 37);
    ctx.closePath();
    ctx.fill();
  });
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
  scene.add(pools, marksGroup);
  const planeGeo = new THREE.PlaneGeometry(1, 1);
  const poolTexture = drawTexture(drawPool);
  const workerTexture = drawTexture(drawWorker);
  const goodsTextures: Record<ResourceSeatMode, THREE.Texture> = {
    both: drawTexture((ctx) => drawGoods(ctx, "both")),
    input: drawTexture((ctx) => drawGoods(ctx, "input")),
    output: drawTexture((ctx) => drawGoods(ctx, "output")),
    none: drawTexture((ctx) => drawGoods(ctx, "none")),
  };
  let shownFor = "";
  let shownAtMs = 0;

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
      goods: makeLight(goodsTextures.both, marksGroup),
      worker: makeLight(workerTexture, marksGroup),
    });
  }

  return {
    sync: ({ marks, nowMs, visible }) => {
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
        const sx = Math.sign(mark.seatX - mark.buildingX);
        const sz = Math.sign(mark.seatZ - mark.buildingZ);
        const corner = sx !== 0 && sz !== 0;
        const outward = Math.atan2(-sz, sx);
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
        const reach = mark.worker ? Math.max(goodsOut, EDGE_GAP + personOut) : goodsOut;
        const goodsSpot = spot(
          reach,
          mark.worker ? personAlong + PAIR_GAP / 2 : 0,
        );
        const workerSpot = spot(reach, -goodsAlong - PAIR_GAP / 2);

        // A closed seat gets no pool, so it reads as a dark gap in the ring.
        pool.position.set(goodsSpot.x, POOL_Y, goodsSpot.z);
        pool.material.opacity = POOL_OPACITY * fade;
        pool.visible = mark.mode !== "none";

        goods.material.map = goodsTextures[mark.mode];
        goods.position.set(goodsSpot.x, MARK_Y, goodsSpot.z);
        goods.rotation.y = outward;
        goods.material.opacity =
          (mark.mode === "none" ? CLOSED_OPACITY : MARK_OPACITY) * fade;
        goods.visible = true;

        worker.position.set(workerSpot.x, MARK_Y, workerSpot.z);
        worker.material.opacity = MARK_OPACITY * fade;
        worker.visible = mark.worker;
      });
    },
    unmount: () => {
      for (const seat of seats) {
        for (const light of Object.values(seat)) light.material.dispose();
      }
      seats.length = 0;
      pools.removeFromParent();
      marksGroup.removeFromParent();
      for (const texture of [
        poolTexture,
        workerTexture,
        ...Object.values(goodsTextures),
      ]) {
        texture.dispose();
      }
      planeGeo.dispose();
    },
  };
}
