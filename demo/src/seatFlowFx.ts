/** Hover preview: seat badges for production buildings. */

import * as THREE from "three";
import { CARD_TYPE_TINT } from "./cardFrame";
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

const FILL_Y = 0.03;
const RING_Y = 0.034;
const ICON_Y = 0.038;
const BADGE_SIZE = 0.186;
const EDGE_CLEARANCE = 0.128;
const LANE = 0.194;
const NONE_COLOR = 0xe6dece;
const NONE_INK = 0x6f5a45;
const FILL_COLOR = 0xe6dece;

type BadgeKind = "worker" | "in" | "out" | "none";

type BadgeFx = {
  fill: THREE.Mesh;
  ring: THREE.Mesh;
  icon: THREE.Mesh;
};

type SeatFx = {
  worker: BadgeFx;
  inn: BadgeFx;
  out: BadgeFx;
  none: BadgeFx;
};

function hexFromTint(tint: { r: number; g: number; b: number }): number {
  return (tint.r << 16) | (tint.g << 8) | tint.b;
}

const WORKER_COLOR = hexFromTint(CARD_TYPE_TINT.character);
const IN_COLOR = hexFromTint(CARD_TYPE_TINT.item);
const OUT_COLOR = hexFromTint(CARD_TYPE_TINT.location);

const ARROW_SRC = "/art/icons/seat-arrow-circle.png";
const CIRCLE_SRC = "/art/icons/seat-circle.png";
const CRATE_SRC = "/art/icons/seat-crate.png";
const PERSON_SRC = "/art/icons/seat-person.png";
const NONE_SRC = "/art/icons/seat-none.png";
const DISK_SRC = "/art/icons/seat-disk.png";

function loadIcon(src: string): THREE.Texture {
  const texture = new THREE.TextureLoader().load(src);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function cardEdge(
  cx: number,
  cz: number,
  towardX: number,
  towardZ: number,
  halfW: number,
  halfH: number,
): { x: number; z: number } {
  const dx = towardX - cx;
  const dz = towardZ - cz;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.001) return { x: cx, z: cz };
  const ux = dx / dist;
  const uz = dz / dist;
  const tx = Math.abs(ux) < 1e-6 ? Number.POSITIVE_INFINITY : halfW / Math.abs(ux);
  const tz = Math.abs(uz) < 1e-6 ? Number.POSITIVE_INFINITY : halfH / Math.abs(uz);
  const t = Math.min(tx, tz);
  return { x: cx + ux * t, z: cz + uz * t };
}

function makeSprite(
  geo: THREE.PlaneGeometry,
  map: THREE.Texture,
  renderOrder: number,
  color = 0xffffff,
): THREE.Mesh {
  const material = new THREE.MeshBasicMaterial({
    map,
    color,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    opacity: 1,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.rotation.order = "YXZ";
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = renderOrder;
  mesh.raycast = () => {};
  mesh.visible = false;
  return mesh;
}

function hideBadge(badge: BadgeFx): void {
  badge.fill.visible = false;
  badge.ring.visible = false;
  badge.icon.visible = false;
}

function placeBadge(
  badge: BadgeFx,
  x: number,
  z: number,
  dirX: number,
  dirZ: number,
  rotateRing: boolean,
): void {
  badge.fill.visible = true;
  badge.ring.visible = true;
  badge.icon.visible = true;
  badge.fill.position.set(x, FILL_Y, z);
  badge.ring.position.set(x, RING_Y, z);
  badge.icon.position.set(x, ICON_Y, z);
  badge.fill.rotation.set(-Math.PI / 2, 0, 0);
  badge.ring.rotation.set(
    -Math.PI / 2,
    rotateRing ? Math.atan2(-dirZ, dirX) : 0,
    0,
  );
  badge.icon.rotation.set(-Math.PI / 2, 0, 0);
  badge.fill.scale.set(BADGE_SIZE, BADGE_SIZE, 1);
  badge.ring.scale.set(BADGE_SIZE, BADGE_SIZE, 1);
  badge.icon.scale.set(BADGE_SIZE, BADGE_SIZE, 1);
}

export function createSeatFlowFx(
  scene: THREE.Scene,
  cardWidth: number,
  cardHeight: number,
): SeatFlowFxHandles {
  const seats: SeatFx[] = [];
  const halfW = cardWidth * 0.5;
  const halfH = cardHeight * 0.5;
  const arrowTex = loadIcon(ARROW_SRC);
  const circleTex = loadIcon(CIRCLE_SRC);
  const crateTex = loadIcon(CRATE_SRC);
  const personTex = loadIcon(PERSON_SRC);
  const noneTex = loadIcon(NONE_SRC);
  const diskTex = loadIcon(DISK_SRC);
  const planeGeo = new THREE.PlaneGeometry(1, 1);

  function makeBadge(
    ringMap: THREE.Texture,
    iconMap: THREE.Texture,
    color: number,
    iconColor = color,
  ): BadgeFx {
    const fill = makeSprite(planeGeo, diskTex, 3499, FILL_COLOR);
    const ring = makeSprite(planeGeo, ringMap, 3500, color);
    const icon = makeSprite(planeGeo, iconMap, 3501, iconColor);
    scene.add(fill, ring, icon);
    return { fill, ring, icon };
  }

  function ensureSeat(index: number): SeatFx {
    const existing = seats[index];
    if (existing) return existing;
    const seat = {
      worker: makeBadge(arrowTex, personTex, WORKER_COLOR),
      inn: makeBadge(arrowTex, crateTex, IN_COLOR),
      out: makeBadge(arrowTex, crateTex, OUT_COLOR),
      none: makeBadge(circleTex, noneTex, NONE_COLOR, NONE_INK),
    };
    seats[index] = seat;
    return seat;
  }

  function hideSeat(seat: SeatFx): void {
    hideBadge(seat.worker);
    hideBadge(seat.inn);
    hideBadge(seat.out);
    hideBadge(seat.none);
  }

  return {
    sync: ({ marks, visible }) => {
      if (!visible || marks.length === 0) {
        for (const seat of seats) hideSeat(seat);
        return;
      }

      marks.forEach((mark, index) => {
        const seat = ensureSeat(index);
        hideSeat(seat);
        const pathX = mark.seatX - mark.buildingX;
        const pathZ = mark.seatZ - mark.buildingZ;
        const pathLen = Math.hypot(pathX, pathZ) || 1;
        const ux = pathX / pathLen;
        const uz = pathZ / pathLen;
        const px = -uz;
        const pz = ux;

        const buildingEdge = cardEdge(
          mark.buildingX,
          mark.buildingZ,
          mark.seatX,
          mark.seatZ,
          halfW,
          halfH,
        );
        const anchorX = buildingEdge.x + ux * EDGE_CLEARANCE;
        const anchorZ = buildingEdge.z + uz * EDGE_CLEARANCE;

        const kinds: BadgeKind[] = [];
        if (mark.worker) kinds.push("worker");
        if (mark.mode === "input" || mark.mode === "both") kinds.push("in");
        if (mark.mode === "output" || mark.mode === "both") kinds.push("out");
        if (mark.mode === "none") kinds.push("none");

        kinds.forEach((kind, badgeIndex) => {
          const shift = (badgeIndex - (kinds.length - 1) / 2) * LANE;
          const x = anchorX + px * shift;
          const z = anchorZ + pz * shift;
          if (kind === "worker") {
            placeBadge(seat.worker, x, z, -ux, -uz, true);
          } else if (kind === "in") {
            placeBadge(seat.inn, x, z, -ux, -uz, true);
          } else if (kind === "out") {
            placeBadge(seat.out, x, z, ux, uz, true);
          } else {
            placeBadge(seat.none, x, z, 0, 0, false);
          }
        });
      });

      for (let i = marks.length; i < seats.length; i += 1) {
        const seat = seats[i];
        if (seat) hideSeat(seat);
      }
    },
    unmount: () => {
      for (const seat of seats) {
        for (const badge of [seat.worker, seat.inn, seat.out, seat.none]) {
          badge.fill.removeFromParent();
          badge.ring.removeFromParent();
          badge.icon.removeFromParent();
          (badge.fill.material as THREE.Material).dispose();
          (badge.ring.material as THREE.Material).dispose();
          (badge.icon.material as THREE.Material).dispose();
        }
      }
      seats.length = 0;
      arrowTex.dispose();
      circleTex.dispose();
      crateTex.dispose();
      personTex.dispose();
      noneTex.dispose();
      diskTex.dispose();
      planeGeo.dispose();
    },
  };
}
