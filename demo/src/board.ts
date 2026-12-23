import * as THREE from "three";
import { catalogCardById, type CatalogCard } from "./cardCatalog";
import { FRAME_FACE, FRAME_VISUAL_INSET, type CardQuality } from "./cardFrame";
import { hideCardZoom, showCardZoomCanvas } from "./cardZoom";
import { resetCardTextStyle } from "./cards/cardTextStyle";
import { paintItemFace } from "./cards/paintItemFace";
import { paintLocationFace } from "./cards/paintLocationFace";
import { paintTemplateFace } from "./cards/paintTemplateFace";
import { mountDebugHud, type DebugHudHandles } from "./debugHud";
import { isActionHeld, subscribeKeybinds } from "./keybinds";
import type { StarterLocation } from "./locationData";
import {
  createPlayMat,
  PLAY_MAT_CELL_X,
  PLAY_MAT_CELL_Z,
  type PlayMatHandles,
} from "./playMat";

const TABLE_Y = 0;
const CARD_THICKNESS = 0.04;
const CARD_REST_Y = TABLE_Y + CARD_THICKNESS / 2;
/** Pickup height for click-hold and drag — high enough for the rounded shade to read. */
const CARD_LIFT_Y = CARD_REST_Y + 0.7;
const CARD_LIFT_LERP = 0.28;
const DRAG_THRESHOLD_PX = 6;
const FLIP_DURATION_MS = 520;
/** Mat card face = portrait 3:4 (same as frame / DOM / paint). See design/gui.md. */
const cardWidth = 1.5;
const cardHeight = 2.0; // 1.5 / 2.0 === 0.75
const CARD_FLIP_Y = TABLE_Y + cardWidth / 2 + 0.08;
/** Playtest cell: one portrait card plus a small gutter. Cards snap to cell centers. */
const GRID_CELL_X = PLAY_MAT_CELL_X;
const GRID_CELL_Z = PLAY_MAT_CELL_Z;
/** Vertical peek so a stack stays countable. */
const STACK_OFFSET_Z = 0.06;
/** Slight yaw so stacked cards fan instead of blending into one silhouette. */
const STACK_FAN_STEP = THREE.MathUtils.degToRad(3.2);
const CARD_LIFT_CLEARANCE = CARD_LIFT_Y - CARD_REST_Y;
/** Illegal drop: card shoots home, then settles onto the origin. */
const SNAP_BACK_MS = 190;
const SNAP_BACK_ARC = 0.52;
const STACK_MAX = 5;
const DROP_EMPTY = 0xffe2a0;
const DROP_STACK_OK = 0x9fd4ff;
const DROP_STACK_BLOCKED = 0xff6d62;
const FACE_STACK_OK = 0xd7f0ff;
const FACE_STACK_BLOCKED = 0xffc4be;

type Sparkle = {
  phase: number;
  speed: number;
  radius: number;
  height: number;
  angle: number;
  orbit: number;
  twinkle: number;
};

type TableCard = {
  instanceId: number;
  group: THREE.Group;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
  frontMat: THREE.MeshBasicMaterial;
  backMat: THREE.MeshBasicMaterial;
  aimRing: THREE.Mesh;
  aimRingMat: THREE.MeshBasicMaterial;
  contactShade: THREE.Mesh;
  contactShadeMat: THREE.MeshBasicMaterial;
  holdLight: THREE.PointLight;
  restY: number;
  stackId: number;
  stackIndex: number;
  stackX: number;
  stackZ: number;
  flipActive: boolean;
  flipStartMs: number;
  flipFromY: number;
  flipFromRotZ: number;
  flipTargetRotZ: number;
  catalogId: string | null;
  paintSerial: number;
  faceSerial: number;
};

type BoardHandles = {
  renderer: THREE.WebGLRenderer;
  animationId: number;
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerUp: (e: PointerEvent) => void;
  onPointerLeave: () => void;
  onContextMenu: (e: Event) => void;
  onWheel: (e: WheelEvent) => void;
  onResize: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
  unsubKeybinds: () => void;
  debugHud: DebugHudHandles;
};

let active: BoardHandles | null = null;
let boardGeneration = 0;

export type BoardOptions = {
  onRequestMenu?: () => void;
  /** First external Location on the mat (post-intro pick). */
  startingLocation?: StarterLocation;
};

export function startBoard(
  container: HTMLElement,
  options: BoardOptions = {},
): void {
  if (active) {
    stopBoard();
  }
  resetCardTextStyle();

  const generation = ++boardGeneration;

  const scene = new THREE.Scene();
  const fogColor = 0x1a1a1a;
  scene.background = new THREE.Color(fogColor);
  scene.fog = new THREE.Fog(fogColor, 28, 70);

  /** Near top-down: height zooms; Z offset keeps a slight tilt. */
  const CAM_HEIGHT_MIN = 6;
  const CAM_TILT = 1.8 / 15; // z-offset / default height
  const CAM_HEIGHT_DEFAULT = 15;
  /** Farthest zoom-out, as a percent of the old 100% view. */
  const ZOOM_OUT_MIN = 1.16;
  const CAM_HEIGHT_MAX = CAM_HEIGHT_DEFAULT / ZOOM_OUT_MIN;
  /** Mipmaps from this zoom and farther out. Closer views sample the full face. */
  const MIPMAP_ZOOM_MAX = 1.7;
  let camHeight = CAM_HEIGHT_MAX;
  const lookTarget = new THREE.Vector3(0, 0, 0);

  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    200,
  );

  function syncCamera(): void {
    const zOff = camHeight * CAM_TILT;
    camera.position.set(lookTarget.x, camHeight, lookTarget.z + zOff);
    camera.lookAt(lookTarget);
    scene.fog = new THREE.Fog(fogColor, camHeight * 1.6, camHeight * 4.2);
  }
  syncCamera();

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
  keyLight.position.set(6, 18, 4);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0008;
  keyLight.shadow.camera.left = -28;
  keyLight.shadow.camera.right = 28;
  keyLight.shadow.camera.top = 28;
  keyLight.shadow.camera.bottom = -28;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 52;
  keyLight.shadow.camera.updateProjectionMatrix();
  scene.add(keyLight);
  scene.add(keyLight.target);
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  /** Unlit apron cannot receive shadows; this catcher carries lift / flip shade. */
  const shadowCatcher = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 48),
    new THREE.ShadowMaterial({
      color: 0x120e0a,
      opacity: 0.4,
      transparent: true,
      depthWrite: false,
    }),
  );
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = 0.01;
  shadowCatcher.receiveShadow = true;
  shadowCatcher.renderOrder = 5;
  shadowCatcher.raycast = () => {};
  scene.add(shadowCatcher);

  const groundFallback = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 48),
    new THREE.MeshBasicMaterial({ color: 0x3a3428 }),
  );
  groundFallback.rotation.x = -Math.PI / 2;
  groundFallback.position.y = TABLE_Y;
  scene.add(groundFallback);

  let playMat: PlayMatHandles | null = null;
  void createPlayMat(options.startingLocation?.id)
    .then((mat) => {
      if (generation !== boardGeneration) {
        mat.dispose();
        return;
      }
      playMat = mat;
      scene.add(mat.group);
      groundFallback.visible = false;
    })
    .catch((error: unknown) => {
      console.error(error);
    });

  function cellAllowsDrop(x: number, z: number): boolean {
    return playMat ? playMat.canPlaceAt(x, z) : true;
  }

  function syncMatUnderView(): void {
    keyLight.position.set(lookTarget.x + 6, 18, lookTarget.z + 4);
    keyLight.target.position.copy(lookTarget);
  }
  syncMatUnderView();

  const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TABLE_Y);
  const faceGeo = new THREE.PlaneGeometry(cardWidth, cardHeight);
  /** Outline sits just outside the card so a stack peek still shows the aimed layer. */
  const AIM_RING_PAD = 0.09;
  const aimRingGeo = new THREE.PlaneGeometry(
    cardWidth + AIM_RING_PAD * 2,
    cardHeight + AIM_RING_PAD * 2,
  );
  const aimRingTex = makeAimRingTexture();
  const contactShadeTex = makeContactShadeTexture();
  const contactShadeGeo = new THREE.PlaneGeometry(
    cardWidth * 1.2,
    cardHeight * 1.16,
  );
  /** Sit just above the apron so the rest shade reads under a grounded card. */
  const CONTACT_SHADE_Y = 0.015;
  const CONTACT_SHADE_OPACITY = 0.58;
  let aimRingBottomFade = 0;
  const cards: TableCard[] = [];
  let nextInstanceId = 1;
  let nextStackId = 1;
  const snapJoinByStack = new Map<number, boolean>();
  const cellHighlightTex = makeCellHighlightTexture();
  const cellHighlightGeo = new THREE.PlaneGeometry(GRID_CELL_X, GRID_CELL_Z);
  type CellMark = {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
  };
  const cellMarks: CellMark[] = [];

  function ensureCellMark(index: number): CellMark {
    const existing = cellMarks[index];
    if (existing) return existing;
    const mat = new THREE.MeshBasicMaterial({
      map: cellHighlightTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.92,
    });
    const mesh = new THREE.Mesh(cellHighlightGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.012;
    mesh.renderOrder = 2;
    mesh.visible = false;
    mesh.raycast = () => {};
    scene.add(mesh);
    const mark = { mesh, mat };
    cellMarks[index] = mark;
    return mark;
  }

  const pickupMarkerTex = makePickupMarkerTexture();
  type PickupMark = {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
  };
  const pickupMarks: PickupMark[] = [];

  function ensurePickupMark(index: number): PickupMark {
    const existing = pickupMarks[index];
    if (existing) return existing;
    const mat = new THREE.MeshBasicMaterial({
      map: pickupMarkerTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.88,
    });
    const mesh = new THREE.Mesh(faceGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.018;
    mesh.renderOrder = 3;
    mesh.visible = false;
    mesh.raycast = () => {};
    scene.add(mesh);
    const mark = { mesh, mat };
    pickupMarks[index] = mark;
    return mark;
  }

  type PickupOrigin = {
    stackId: number;
    stackIndex: number;
    x: number;
    z: number;
  };
  let pickupOrigin: PickupOrigin | null = null;

  type DragOrigin = {
    instanceId: number;
    stackId: number;
    stackIndex: number;
    stackX: number;
    stackZ: number;
  };
  let dragOrigins: DragOrigin[] = [];
  let groupMove = false;
  const selectedCardIds = new Set<number>();

  type SnapBackCard = {
    card: TableCard;
    fromX: number;
    fromZ: number;
    fromY: number;
    fromRotY: number;
    toX: number;
    toZ: number;
    toY: number;
    toRotY: number;
  };
  type SnapBackState = {
    slice: TableCard[];
    cards: SnapBackCard[];
    startMs: number;
  };
  let snapBack: SnapBackState | null = null;

  function cardsInStack(stackId: number): TableCard[] {
    return cards
      .filter((c) => c.stackId === stackId)
      .sort((a, b) => a.stackIndex - b.stackIndex);
  }

  /** Bottom edge of a buried card sits under the cards above it. */
  function aimRingCoverFade(card: TableCard): number {
    const above =
      cardsInStack(card.stackId).length - 1 - card.stackIndex;
    if (above <= 0) return 0;
    return Math.min(0.84, 0.72 + (above - 1) * 0.06);
  }

  function stackBase(stackId: number): { x: number; z: number } {
    const members = cardsInStack(stackId);
    const base = members[0];
    return { x: base?.stackX ?? 0, z: base?.stackZ ?? 0 };
  }

  /** Alternate a small yaw so each layer’s corners peek out of the pile. */
  function stackFanYaw(index: number, count: number): number {
    if (count <= 1 || index === 0) return 0;
    const sign = index % 2 === 1 ? 1 : -1;
    return sign * Math.ceil(index / 2) * STACK_FAN_STEP;
  }

  function layoutStack(stackId: number): void {
    const members = cardsInStack(stackId);
    if (members.length === 0) return;
    const baseX = members[0].stackX;
    const baseZ = members[0].stackZ;
    members.forEach((card, index) => {
      card.stackIndex = index;
      card.stackX = baseX;
      card.stackZ = baseZ;
      card.restY = CARD_REST_Y + index * CARD_THICKNESS;
      card.group.position.x = baseX;
      card.group.position.z = baseZ + index * STACK_OFFSET_Z;
      card.group.rotation.y = stackFanYaw(index, members.length);
      if (!card.flipActive) {
        card.group.position.y = card.restY;
      }
      card.frontMesh.renderOrder = 10 + index;
      card.backMesh.renderOrder = 10 + index;
    });
  }

  function cardsFromHereUp(card: TableCard): TableCard[] {
    return cardsInStack(card.stackId).filter(
      (c) => c.stackIndex >= card.stackIndex,
    );
  }

  function detachSlice(slice: TableCard[]): void {
    if (slice.length === 0) return;
    const oldId = slice[0].stackId;
    const remaining = cardsInStack(oldId).filter((c) => !slice.includes(c));
    const newId = nextStackId++;
    const baseX = slice[0].stackX;
    const baseZ = slice[0].group.position.z;
    slice.forEach((card, index) => {
      card.stackId = newId;
      card.stackIndex = index;
      card.stackX = baseX;
      card.stackZ = baseZ;
    });
    if (remaining.length > 0) {
      remaining.forEach((card, index) => {
        card.stackIndex = index;
      });
      layoutStack(oldId);
    }
  }

  function joinSlice(slice: TableCard[], stackId: number): void {
    const members = cardsInStack(stackId);
    const base = members[0];
    if (!base || slice.length === 0) return;
    slice.forEach((card, index) => {
      card.stackId = stackId;
      card.stackX = base.stackX;
      card.stackZ = base.stackZ;
      card.stackIndex = members.length + index;
    });
    layoutStack(stackId);
  }

  function gridCellAt(x: number, z: number): { x: number; z: number } {
    return {
      x: Math.round(x / GRID_CELL_X) * GRID_CELL_X,
      z: Math.round(z / GRID_CELL_Z) * GRID_CELL_Z,
    };
  }

  function sameCell(
    ax: number,
    az: number,
    bx: number,
    bz: number,
  ): boolean {
    return Math.abs(ax - bx) < 1e-4 && Math.abs(az - bz) < 1e-4;
  }

  function stackIdOnCell(
    x: number,
    z: number,
    ignoreStackId: number | ReadonlySet<number> | null,
  ): number | null {
    const seen = new Set<number>();
    for (const other of cards) {
      if (ignoreStackId !== null) {
        if (typeof ignoreStackId === "number") {
          if (other.stackId === ignoreStackId) continue;
        } else if (ignoreStackId.has(other.stackId)) {
          continue;
        }
      }
      if (seen.has(other.stackId)) continue;
      seen.add(other.stackId);
      const base = stackBase(other.stackId);
      const cell = gridCellAt(base.x, base.z);
      if (sameCell(cell.x, cell.z, x, z)) return other.stackId;
    }
    return null;
  }

  function hideDropTarget(): void {
    snapJoinByStack.clear();
    for (const mark of cellMarks) {
      mark.mesh.visible = false;
    }
  }

  function hidePickupMarker(): void {
    for (const mark of pickupMarks) {
      mark.mesh.visible = false;
    }
    pickupOrigin = null;
    dragOrigins = [];
    groupMove = false;
  }

  function isCardSelected(card: TableCard): boolean {
    return selectedCardIds.has(card.instanceId);
  }

  function selectedStacks(): number[] {
    const ids = new Set<number>();
    for (const card of cards) {
      if (selectedCardIds.has(card.instanceId)) ids.add(card.stackId);
    }
    return [...ids];
  }

  function cardsInSelectedStacks(): TableCard[] {
    const stackIds = new Set(selectedStacks());
    return cards.filter((card) => stackIds.has(card.stackId));
  }

  function clearSelection(): void {
    selectedCardIds.clear();
  }

  function selectStack(stackId: number, additive: boolean): void {
    if (!additive) selectedCardIds.clear();
    for (const card of cardsInStack(stackId)) {
      selectedCardIds.add(card.instanceId);
    }
  }

  function toggleStackSelection(stackId: number): void {
    const members = cardsInStack(stackId);
    const allSelected =
      members.length > 0 && members.every((card) => isCardSelected(card));
    if (allSelected) {
      for (const card of members) selectedCardIds.delete(card.instanceId);
      return;
    }
    for (const card of members) selectedCardIds.add(card.instanceId);
  }

  function rememberDragOrigins(slice: TableCard[]): void {
    dragOrigins = slice.map((card) => ({
      instanceId: card.instanceId,
      stackId: card.stackId,
      stackIndex: card.stackIndex,
      stackX: card.stackX,
      stackZ: card.stackZ,
    }));
  }

  function originForCard(card: TableCard): DragOrigin | undefined {
    return dragOrigins.find((origin) => origin.instanceId === card.instanceId);
  }

  function isSnapping(card: TableCard): boolean {
    return snapBack !== null && snapBack.slice.includes(card);
  }

  function placePickupMark(index: number, lead: TableCard): void {
    const mark = ensurePickupMark(index);
    const entry = catalogEntry(lead);
    if (entry) {
      const inset = FRAME_VISUAL_INSET[catalogQuality(entry)];
      const visW =
        cardWidth * (1 - (inset.left + inset.right) / FRAME_FACE.width);
      const visH =
        cardHeight * (1 - (inset.top + inset.bottom) / FRAME_FACE.height);
      mark.mesh.scale.set(visW / cardWidth, visH / cardHeight, 1);
    } else {
      mark.mesh.scale.set(1, 1, 1);
    }
    mark.mesh.position.x = lead.stackX;
    mark.mesh.position.z = lead.stackZ;
    mark.mesh.visible = true;
  }

  function showPickupMarker(lead: TableCard): void {
    pickupOrigin = {
      stackId: lead.stackId,
      stackIndex: lead.stackIndex,
      x: lead.stackX,
      z: lead.stackZ,
    };
    rememberDragOrigins(heldCards);
    placePickupMark(0, lead);
    for (let i = 1; i < pickupMarks.length; i++) {
      pickupMarks[i].mesh.visible = false;
    }
  }

  function showGroupPickupMarkers(slice: TableCard[]): void {
    rememberDragOrigins(slice);
    const seen = new Set<number>();
    let index = 0;
    for (const card of slice) {
      if (seen.has(card.stackId)) continue;
      seen.add(card.stackId);
      const lead = cardsInStack(card.stackId)[0] ?? card;
      placePickupMark(index, lead);
      index += 1;
    }
    for (let i = index; i < pickupMarks.length; i++) {
      pickupMarks[i].mesh.visible = false;
    }
  }

  function restoreSliceToOrigin(slice: TableCard[]): void {
    if (groupMove || dragOrigins.length > 1) {
      const stackIds = new Set<number>();
      for (const card of slice) {
        const origin = originForCard(card);
        if (!origin) continue;
        card.stackId = origin.stackId;
        card.stackIndex = origin.stackIndex;
        card.stackX = origin.stackX;
        card.stackZ = origin.stackZ;
        stackIds.add(origin.stackId);
      }
      for (const stackId of stackIds) layoutStack(stackId);
      return;
    }
    const origin = pickupOrigin;
    const lead = slice[0];
    if (!lead) return;
    if (origin && cardsInStack(origin.stackId).length > 0) {
      joinSlice(slice, origin.stackId);
      return;
    }
    lead.stackX = origin?.x ?? lead.stackX;
    lead.stackZ = origin?.z ?? lead.stackZ;
    layoutStack(lead.stackId);
  }

  function snapBackTargets(slice: TableCard[]): SnapBackCard[] {
    if (groupMove || dragOrigins.length > 1) {
      const stackCounts = new Map<number, number>();
      for (const origin of dragOrigins) {
        stackCounts.set(
          origin.stackId,
          Math.max(stackCounts.get(origin.stackId) ?? 0, origin.stackIndex + 1),
        );
      }
      return slice.map((card) => {
        const origin = originForCard(card);
        const index = origin?.stackIndex ?? card.stackIndex;
        const count = origin
          ? (stackCounts.get(origin.stackId) ?? 1)
          : cardsInStack(card.stackId).length;
        return {
          card,
          fromX: card.group.position.x,
          fromZ: card.group.position.z,
          fromY: card.group.position.y,
          fromRotY: card.group.rotation.y,
          toX: origin?.stackX ?? card.stackX,
          toZ: (origin?.stackZ ?? card.stackZ) + index * STACK_OFFSET_Z,
          toY: CARD_REST_Y + index * CARD_THICKNESS,
          toRotY: stackFanYaw(index, count),
        };
      });
    }
    const origin = pickupOrigin;
    const remaining =
      origin && cardsInStack(origin.stackId).length > 0
        ? cardsInStack(origin.stackId)
        : [];
    const joinRemaining = remaining.length > 0;
    const originX = origin?.x ?? slice[0]?.stackX ?? 0;
    const originZ = origin?.z ?? slice[0]?.stackZ ?? 0;
    const startIndex = joinRemaining ? remaining.length : 0;
    const count = startIndex + slice.length;
    return slice.map((card, i) => {
      const index = startIndex + i;
      return {
        card,
        fromX: card.group.position.x,
        fromZ: card.group.position.z,
        fromY: card.group.position.y,
        fromRotY: card.group.rotation.y,
        toX: originX,
        toZ: originZ + index * STACK_OFFSET_Z,
        toY: CARD_REST_Y + index * CARD_THICKNESS,
        toRotY: stackFanYaw(index, count),
      };
    });
  }

  function startSnapBack(slice: TableCard[]): void {
    if (slice.length === 0) return;
    bringToTop(slice);
    snapBack = {
      slice,
      cards: snapBackTargets(slice),
      startMs: performance.now(),
    };
  }

  function finishSnapBack(): void {
    if (!snapBack) return;
    const slice = snapBack.slice;
    snapBack = null;
    restoreSliceToOrigin(slice);
    hidePickupMarker();
  }

  function updateSnapBack(now: number): void {
    if (!snapBack) return;
    const t = Math.min(1, (now - snapBack.startMs) / SNAP_BACK_MS);
    const fly = easeOutCubic(t);
    const landStart = 0.78;
    const land = t < landStart ? 0 : easeInCubic((t - landStart) / (1 - landStart));
    const arc =
      Math.sin(Math.min(1, t / landStart) * Math.PI) * SNAP_BACK_ARC * (1 - land);

    for (const item of snapBack.cards) {
      const card = item.card;
      card.group.position.x = THREE.MathUtils.lerp(item.fromX, item.toX, fly);
      card.group.position.z = THREE.MathUtils.lerp(item.fromZ, item.toZ, fly);
      const airY =
        THREE.MathUtils.lerp(item.fromY, CARD_LIFT_Y + 0.18, Math.min(1, fly * 1.6)) +
        arc;
      card.group.position.y = THREE.MathUtils.lerp(airY, item.toY, land);
      card.group.rotation.y = THREE.MathUtils.lerp(
        item.fromRotY,
        item.toRotY,
        fly,
      );
    }

    if (t >= 1) finishSnapBack();
  }

  function dropIsBlocked(slice: TableCard[]): boolean {
    const lead = slice[0];
    if (!lead) return false;
    const cell = gridCellAt(lead.group.position.x, lead.group.position.z);
    if (!cellAllowsDrop(cell.x, cell.z)) return true;
    const occupied = stackIdOnCell(cell.x, cell.z, lead.stackId);
    return occupied !== null && !canJoinStacks(slice, occupied);
  }

  type GroupDropMove = {
    stackId: number;
    cards: TableCard[];
    destX: number;
    destZ: number;
    joinId: number | null;
    allowed: boolean;
  };

  function movingStackIds(slice: TableCard[]): Set<number> {
    return new Set(slice.map((card) => card.stackId));
  }

  function planGroupDrop(slice: TableCard[], lead: TableCard): GroupDropMove[] {
    const leadOrigin = originForCard(lead);
    const from = gridCellAt(
      leadOrigin?.stackX ?? lead.stackX,
      leadOrigin?.stackZ ?? lead.stackZ,
    );
    const to = gridCellAt(lead.group.position.x, lead.group.position.z);
    const dx = to.x - from.x;
    const dz = to.z - from.z;
    const ignore = movingStackIds(slice);
    const seen = new Set<number>();
    const moves: GroupDropMove[] = [];
    for (const card of slice) {
      if (seen.has(card.stackId)) continue;
      seen.add(card.stackId);
      const origin = originForCard(card);
      const originCell = gridCellAt(
        origin?.stackX ?? card.stackX,
        origin?.stackZ ?? card.stackZ,
      );
      const destX = originCell.x + dx;
      const destZ = originCell.z + dz;
      const stackCards = slice
        .filter((member) => member.stackId === card.stackId)
        .sort((a, b) => a.stackIndex - b.stackIndex);
      const occupied = stackIdOnCell(destX, destZ, ignore);
      const joinOk =
        occupied !== null && canJoinStacks(stackCards, occupied);
      moves.push({
        stackId: card.stackId,
        cards: stackCards,
        destX,
        destZ,
        joinId: joinOk ? occupied : null,
        allowed:
          cellAllowsDrop(destX, destZ) && (occupied === null || joinOk),
      });
    }
    return moves;
  }

  function applyGroupDrop(moves: GroupDropMove[]): void {
    for (const move of moves) {
      if (move.joinId !== null) {
        joinSlice(move.cards, move.joinId);
        continue;
      }
      if (move.cards.length === 0) continue;
      for (const member of move.cards) {
        member.stackX = move.destX;
        member.stackZ = move.destZ;
      }
      layoutStack(move.stackId);
    }
  }

  function catalogEntry(card: TableCard): CatalogCard | undefined {
    return card.catalogId ? catalogCardById(card.catalogId) : undefined;
  }

  function catalogQuality(entry: CatalogCard): CardQuality {
    if (entry.kind === "location") return entry.location.quality;
    if (entry.kind === "item") return entry.item.quality;
    return entry.template.quality;
  }

  function stackKind(card: TableCard): "item" | "blueprint" | "unique" {
    const entry = catalogEntry(card);
    if (!entry) return "unique";
    if (entry.kind === "item") return "item";
    if (entry.kind === "template" && entry.template.typeId === "item") {
      return "item";
    }
    if (entry.kind === "template" && entry.template.typeId === "blueprint") {
      return "blueprint";
    }
    return "unique";
  }

  function canJoinStacks(slice: TableCard[], stackId: number): boolean {
    const target = cardsInStack(stackId);
    if (slice.length === 0 || target.length === 0) return false;
    if (target.some((card) => card.flipActive)) return false;
    if (target.length + slice.length > STACK_MAX) return false;
    const kinds = [...target, ...slice].map(stackKind);
    if (kinds.some((kind) => kind === "unique")) return false;
    return kinds.every((kind) => kind === kinds[0]);
  }

  function nearestEmptyCell(
    origin: { x: number; z: number },
    ignoreStackId: number | null,
  ): { x: number; z: number } {
    if (
      cellAllowsDrop(origin.x, origin.z) &&
      stackIdOnCell(origin.x, origin.z, ignoreStackId) === null
    ) {
      return origin;
    }
    for (let ring = 1; ring < 24; ring++) {
      for (let dz = -ring; dz <= ring; dz++) {
        for (let dx = -ring; dx <= ring; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue;
          const x = origin.x + dx * GRID_CELL_X;
          const z = origin.z + dz * GRID_CELL_Z;
          if (
            cellAllowsDrop(x, z) &&
            stackIdOnCell(x, z, ignoreStackId) === null
          ) {
            return { x, z };
          }
        }
      }
    }
    return origin;
  }

  function applyAimRingFit(card: TableCard): void {
    const entry = catalogEntry(card);
    if (!entry) {
      card.aimRing.scale.set(1, 1, 1);
      card.contactShade.scale.set(1, 1, 1);
      return;
    }
    const inset = FRAME_VISUAL_INSET[catalogQuality(entry)];
    const visW =
      cardWidth * (1 - (inset.left + inset.right) / FRAME_FACE.width);
    const visH =
      cardHeight * (1 - (inset.top + inset.bottom) / FRAME_FACE.height);
    card.aimRing.scale.set(visW / cardWidth, visH / cardHeight, 1);
  }

  function cardVisualFit(card: TableCard): { x: number; y: number } {
    const entry = catalogEntry(card);
    if (!entry) return { x: 1, y: 1 };
    const inset = FRAME_VISUAL_INSET[catalogQuality(entry)];
    return {
      x: 1 - (inset.left + inset.right) / FRAME_FACE.width,
      y: 1 - (inset.top + inset.bottom) / FRAME_FACE.height,
    };
  }

  function showCellMark(
    index: number,
    x: number,
    z: number,
    color: number,
  ): void {
    const mark = ensureCellMark(index);
    mark.mesh.position.x = x;
    mark.mesh.position.z = z;
    mark.mesh.visible = true;
    mark.mat.color.setHex(color);
  }

  function updateDropTarget(slice: TableCard[]): void {
    const lead = slice[0];
    if (!lead) {
      hideDropTarget();
      return;
    }
    if (groupMove) {
      const moves = planGroupDrop(slice, lead);
      snapJoinByStack.clear();
      moves.forEach((move, index) => {
        showCellMark(
          index,
          move.destX,
          move.destZ,
          move.allowed ? DROP_STACK_OK : DROP_STACK_BLOCKED,
        );
        if (move.joinId !== null) {
          snapJoinByStack.set(move.joinId, true);
        } else if (!move.allowed) {
          const occupied = stackIdOnCell(
            move.destX,
            move.destZ,
            movingStackIds(slice),
          );
          if (occupied !== null) snapJoinByStack.set(occupied, false);
        }
      });
      for (let i = moves.length; i < cellMarks.length; i++) {
        cellMarks[i].mesh.visible = false;
      }
      return;
    }
    const cell = gridCellAt(lead.group.position.x, lead.group.position.z);
    const occupied = stackIdOnCell(cell.x, cell.z, lead.stackId);
    const joinAllowed = occupied !== null && canJoinStacks(slice, occupied);
    snapJoinByStack.clear();
    if (occupied !== null) snapJoinByStack.set(occupied, joinAllowed);
    showCellMark(
      0,
      cell.x,
      cell.z,
      !cellAllowsDrop(cell.x, cell.z)
        ? DROP_STACK_BLOCKED
        : occupied === null
          ? DROP_EMPTY
          : joinAllowed
            ? DROP_STACK_OK
            : DROP_STACK_BLOCKED,
    );
    for (let i = 1; i < cellMarks.length; i++) {
      cellMarks[i].mesh.visible = false;
    }
  }

  function placeSliceAsOwnStack(slice: TableCard[]): void {
    if (slice.length === 0) return;
    const bottom = slice[0];
    const cell = gridCellAt(bottom.group.position.x, bottom.group.position.z);
    bottom.stackX = cell.x;
    bottom.stackZ = cell.z;
    layoutStack(bottom.stackId);
  }

  function findSnapStackId(slice: TableCard[]): number | null {
    const lead = slice[0];
    if (!lead) return null;
    const cell = gridCellAt(lead.group.position.x, lead.group.position.z);
    const occupied = stackIdOnCell(cell.x, cell.z, lead.stackId);
    if (occupied === null || !canJoinStacks(slice, occupied)) return null;
    return occupied;
  }

  function bringToTop(slice: TableCard[]): void {
    slice.forEach((card, index) => {
      card.frontMesh.renderOrder = 1000 + index;
      card.backMesh.renderOrder = 1000 + index;
    });
  }

  function cardShowsBack(card: TableCard): boolean {
    const halfTurns = Math.round(card.group.rotation.z / Math.PI);
    return Math.abs(halfTurns) % 2 === 1;
  }

  function visibleFaceCanvas(card: TableCard): HTMLCanvasElement | null {
    const map = cardShowsBack(card) ? card.backMat.map : card.frontMat.map;
    const image = map?.image;
    return image instanceof HTMLCanvasElement ? image : null;
  }

  function syncCardZoom(): void {
    if (
      !isActionHeld("inspectCard") ||
      !hoveredCard ||
      heldCards.length > 0 ||
      dragging ||
      panning
    ) {
      hideCardZoom();
      return;
    }
    const canvas = visibleFaceCanvas(hoveredCard);
    if (!canvas) {
      hideCardZoom();
      return;
    }
    const face = cardShowsBack(hoveredCard) ? "back" : "front";
    showCardZoomCanvas(
      canvas,
      `board:${hoveredCard.instanceId}:${hoveredCard.faceSerial}:${face}`,
    );
  }

  function cardMinFilter(): THREE.MinificationTextureFilter {
    const zoomPct = Math.round((CAM_HEIGHT_DEFAULT / camHeight) * 100);
    return zoomPct > Math.round(MIPMAP_ZOOM_MAX * 100)
      ? THREE.LinearFilter
      : THREE.LinearMipmapLinearFilter;
  }

  function applyCardTextureFilter(texture: THREE.Texture | null): void {
    if (!texture) return;
    const minFilter = cardMinFilter();
    if (texture.minFilter === minFilter && texture.magFilter === THREE.LinearFilter) {
      return;
    }
    texture.minFilter = minFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
  }

  function syncCardTextureFilters(): void {
    for (const card of cards) {
      applyCardTextureFilter(card.frontMat.map);
      applyCardTextureFilter(card.backMat.map);
    }
    debugHud.setSample(cardMinFilter() === THREE.LinearFilter);
  }

  function applyCanvasTexture(
    material: THREE.MeshBasicMaterial,
    canvas: HTMLCanvasElement,
  ): void {
    const prev = material.map;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    applyCardTextureFilter(tex);
    material.map = tex;
    material.needsUpdate = true;
    prev?.dispose();
  }

  function createTableCard(opts: {
    frontLabel: string;
    frontBg: string;
    frontFg: string;
    backLabel: string;
    x: number;
    z: number;
  }): TableCard {
    const frontMap = makeLabelTexture(opts.frontLabel, opts.frontBg, opts.frontFg);
    const backMap = makeLabelTexture(opts.backLabel, "#2a3540", "#c8d0d8");
    applyCardTextureFilter(frontMap);
    applyCardTextureFilter(backMap);
    const frontMat = new THREE.MeshBasicMaterial({
      map: frontMap,
      transparent: true,
      alphaTest: 0.4,
    });
    const backMat = new THREE.MeshBasicMaterial({
      map: backMap,
      transparent: true,
      alphaTest: 0.4,
    });

    const group = new THREE.Group();
    const restY = CARD_REST_Y;
    group.position.set(opts.x, restY, opts.z);
    scene.add(group);

    const frontMesh = new THREE.Mesh(faceGeo, frontMat);
    frontMesh.rotation.x = -Math.PI / 2;
    frontMesh.castShadow = false;
    frontMesh.receiveShadow = false;
    frontMesh.renderOrder = 10;
    group.add(frontMesh);

    const backMesh = new THREE.Mesh(faceGeo, backMat);
    backMesh.rotation.x = Math.PI / 2;
    backMesh.position.y = -CARD_THICKNESS;
    backMesh.castShadow = false;
    backMesh.receiveShadow = false;
    backMesh.renderOrder = 10;
    group.add(backMesh);

    const contactShadeMat = new THREE.MeshBasicMaterial({
      map: contactShadeTex,
      transparent: true,
      depthWrite: false,
      opacity: CONTACT_SHADE_OPACITY,
    });
    const contactShade = new THREE.Mesh(contactShadeGeo, contactShadeMat);
    contactShade.rotation.x = -Math.PI / 2;
    contactShade.position.set(opts.x, CONTACT_SHADE_Y, opts.z);
    contactShade.renderOrder = 6;
    contactShade.raycast = () => {};
    scene.add(contactShade);

    const aimRingMat = new THREE.MeshBasicMaterial({
      map: aimRingTex,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      opacity: 0,
    });
    const aimRing = new THREE.Mesh(aimRingGeo, aimRingMat);
    aimRing.rotation.x = -Math.PI / 2;
    aimRing.position.y = 0.035;
    aimRing.renderOrder = 4000;
    aimRing.raycast = () => {};
    aimRing.visible = false;
    group.add(aimRing);

    const holdLight = new THREE.PointLight(0xffd29a, 0, 2.1, 2);
    holdLight.position.set(0, 0.15, 0);
    group.add(holdLight);

    const card: TableCard = {
      instanceId: nextInstanceId++,
      group,
      frontMesh,
      backMesh,
      frontMat,
      backMat,
      aimRing,
      aimRingMat,
      contactShade,
      contactShadeMat,
      holdLight,
      restY,
      stackId: nextStackId++,
      stackIndex: 0,
      stackX: opts.x,
      stackZ: opts.z,
      flipActive: false,
      flipStartMs: 0,
      flipFromY: restY,
      flipFromRotZ: 0,
      flipTargetRotZ: 0,
      catalogId: null,
      paintSerial: 0,
      faceSerial: 0,
    };
    frontMesh.userData.tableCard = card;
    backMesh.userData.tableCard = card;
    cards.push(card);
    layoutStack(card.stackId);
    return card;
  }

  function paintCatalogOntoCard(
    card: TableCard,
    catalogId: string,
  ): void {
    const entry = catalogCardById(catalogId);
    if (!entry) return;
    card.catalogId = catalogId;
    applyAimRingFit(card);
    const serial = ++card.paintSerial;
    const paint =
      entry.kind === "location"
        ? paintLocationFace(entry.location)
        : entry.kind === "item"
          ? paintItemFace(entry.item)
          : paintTemplateFace(entry.template);
    void paint.then((canvas) => {
      if (generation !== boardGeneration) return;
      if (card.paintSerial !== serial) return;
      applyCanvasTexture(card.frontMat, canvas);
      card.faceSerial += 1;
    });
  }

  const loc = options.startingLocation;
  const startCard = createTableCard({
    frontLabel: loc ? loc.cardLabel : "DUMMY",
    frontBg: loc ? loc.faceBg : "#d4b896",
    frontFg: loc ? loc.faceFg : "#3a2a1a",
    backLabel: loc ? "LOCATION" : "BACK",
    x: 0,
    z: 0,
  });
  if (loc) {
    paintCatalogOntoCard(startCard, loc.id);
  }

  const SPARKLE_COUNT = 28;
  const sparkles: Sparkle[] = [];
  const sparklePositions = new Float32Array(SPARKLE_COUNT * 3);
  const sparkleGeo = new THREE.BufferGeometry();
  sparkleGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(sparklePositions, 3),
  );

  for (let i = 0; i < SPARKLE_COUNT; i++) {
    sparkles.push({
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.2,
      radius: 0.55 + Math.random() * 0.85,
      height: (Math.random() - 0.5) * 0.7,
      angle: Math.random() * Math.PI * 2,
      orbit: 0.6 + Math.random() * 1.4,
      twinkle: 2 + Math.random() * 4,
    });
  }

  const sparkleMat = new THREE.PointsMaterial({
    map: makeSparkleTexture(),
    color: 0xffe2a8,
    size: 0.22,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
  sparklePoints.visible = false;
  scene.add(sparklePoints);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const hitPoint = new THREE.Vector3();
  const dragOffset = new THREE.Vector3();
  const faceTint = new THREE.Color();

  let dragging = false;
  let heldCards: TableCard[] = [];
  let hoveredCard: TableCard | null = null;
  let panning = false;
  let marqueePending = false;
  let marqueeBoxing = false;
  let marqueeAdditive = false;
  const marqueeBase = new Set<number>();
  let grabbedCard: TableCard | null = null;

  function isHeld(card: TableCard): boolean {
    return heldCards.includes(card);
  }
  let panMoved = false;
  let downX = 0;
  let downY = 0;
  const panLastHit = new THREE.Vector3();

  const marqueeEl = document.createElement("div");
  marqueeEl.id = "board-marquee";
  container.appendChild(marqueeEl);

  function hideMarquee(): void {
    marqueeEl.style.display = "none";
    marqueePending = false;
    marqueeBoxing = false;
  }

  function paintMarquee(x1: number, y1: number): void {
    const left = Math.min(downX, x1);
    const top = Math.min(downY, y1);
    marqueeEl.style.display = "block";
    marqueeEl.style.left = `${left}px`;
    marqueeEl.style.top = `${top}px`;
    marqueeEl.style.width = `${Math.abs(x1 - downX)}px`;
    marqueeEl.style.height = `${Math.abs(y1 - downY)}px`;
  }

  function cardScreenAabb(card: TableCard): {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
  } {
    camera.updateMatrixWorld();
    card.group.updateMatrixWorld(true);
    const hw = cardWidth * 0.5;
    const hh = cardHeight * 0.5;
    const corners = [
      new THREE.Vector3(-hw, 0, -hh),
      new THREE.Vector3(hw, 0, -hh),
      new THREE.Vector3(-hw, 0, hh),
      new THREE.Vector3(hw, 0, hh),
    ];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const corner of corners) {
      corner.applyMatrix4(card.group.matrixWorld);
      corner.project(camera);
      const sx = (corner.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-corner.y * 0.5 + 0.5) * window.innerHeight;
      minX = Math.min(minX, sx);
      minY = Math.min(minY, sy);
      maxX = Math.max(maxX, sx);
      maxY = Math.max(maxY, sy);
    }
    return { minX, minY, maxX, maxY };
  }

  function applyMarqueeSelection(x1: number, y1: number): void {
    const left = Math.min(downX, x1);
    const right = Math.max(downX, x1);
    const top = Math.min(downY, y1);
    const bottom = Math.max(downY, y1);
    selectedCardIds.clear();
    if (marqueeAdditive) {
      for (const id of marqueeBase) selectedCardIds.add(id);
    }
    const hitStacks = new Set<number>();
    for (const card of cards) {
      if (card.flipActive) continue;
      const box = cardScreenAabb(card);
      const overlaps =
        box.minX <= right &&
        box.maxX >= left &&
        box.minY <= bottom &&
        box.maxY >= top;
      if (overlaps) hitStacks.add(card.stackId);
    }
    for (const stackId of hitStacks) {
      for (const member of cardsInStack(stackId)) {
        selectedCardIds.add(member.instanceId);
      }
    }
  }

  function setPointerFromEvent(event: PointerEvent): void {
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  function projectOntoTable(): boolean {
    raycaster.setFromCamera(pointer, camera);
    return raycaster.ray.intersectPlane(tablePlane, hitPoint) !== null;
  }

  function hitCard(skipFlipping = false): TableCard | null {
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
    const meshes = cards
      .filter((c) => !skipFlipping || !c.flipActive)
      .flatMap((c) => [c.frontMesh, c.backMesh]);
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return null;
    const card = hits[0].object.userData.tableCard as TableCard | undefined;
    return card ?? null;
  }

  function pointerOverCanvas(event: PointerEvent): boolean {
    const rect = renderer.domElement.getBoundingClientRect();
    return (
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom
    );
  }

  function easeOutQuad(t: number): number {
    return 1 - (1 - t) * (1 - t);
  }

  function easeInQuad(t: number): number {
    return t * t;
  }

  function easeOutCubic(t: number): number {
    return 1 - (1 - t) * (1 - t) * (1 - t);
  }

  function easeInCubic(t: number): number {
    return t * t * t;
  }

  function startFlip(card: TableCard): void {
    card.flipActive = true;
    card.flipStartMs = performance.now();
    card.flipFromY = card.group.position.y;
    card.flipFromRotZ = card.group.rotation.z;
    card.flipTargetRotZ = card.flipFromRotZ + Math.PI;
    renderer.domElement.style.cursor = "grab";
  }

  function updateFlip(now: number): void {
    for (const card of cards) {
      if (!card.flipActive) continue;

      const t = Math.min(1, (now - card.flipStartMs) / FLIP_DURATION_MS);
      let y: number;
      if (t < 0.12) {
        y = THREE.MathUtils.lerp(card.flipFromY, CARD_FLIP_Y, easeOutQuad(t / 0.12));
      } else if (t < 0.88) {
        y = CARD_FLIP_Y;
      } else {
        const drop = easeInQuad((t - 0.88) / 0.12);
        y = THREE.MathUtils.lerp(CARD_FLIP_Y, card.restY, drop);
        if (t > 0.96) {
          const bounce =
            Math.sin(((t - 0.96) / 0.04) * Math.PI) * 0.03 * (1 - drop);
          y += bounce;
        }
      }

      const rotT = easeInQuad(THREE.MathUtils.clamp((t - 0.08) / 0.72, 0, 1));
      card.group.position.y = y;
      card.group.rotation.z = THREE.MathUtils.lerp(
        card.flipFromRotZ,
        card.flipTargetRotZ,
        rotT,
      );

      if (t >= 1) {
        card.flipActive = false;
        card.group.position.y = card.restY;
        card.group.rotation.z = card.flipTargetRotZ;
      }
    }
  }

  function beginPan(): void {
    heldCards = [];
    grabbedCard = null;
    hoveredCard = null;
    hideCardZoom();
    hideMarquee();
    panning = true;
    panMoved = false;
    panLastHit.copy(hitPoint);
    renderer.domElement.style.cursor = "grabbing";
  }

  function onPointerDown(event: PointerEvent): void {
    const panButton = event.button === 1 || event.button === 2;
    if (event.button !== 0 && !panButton) return;
    if (snapBack) return;
    setPointerFromEvent(event);
    if (!projectOntoTable()) return;

    downX = event.clientX;
    downY = event.clientY;

    try {
      renderer.domElement.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic / already-captured pointers still drag via window listeners.
    }

    if (panButton) {
      event.preventDefault();
      beginPan();
      return;
    }

    const hit = hitCard(true);
    // A click that only lands on a card mid-flip should not start a marquee.
    if (!hit && hitCard()?.flipActive) return;

    const additive = isActionHeld("multiSelect");

    if (hit) {
      hoveredCard = null;
      hideCardZoom();
      dragging = false;
      panning = false;
      hideMarquee();
      hideDropTarget();
      grabbedCard = hit;
      if (additive) {
        toggleStackSelection(hit.stackId);
        heldCards = [];
        renderer.domElement.style.cursor = "grab";
        return;
      }
      const selected = selectedStacks();
      if (selected.length > 1 && isCardSelected(hit)) {
        const group = cardsInSelectedStacks();
        heldCards = [hit, ...group.filter((card) => card !== hit)];
        groupMove = true;
      } else {
        selectStack(hit.stackId, false);
        heldCards = cardsFromHereUp(hit);
        groupMove = false;
      }
      bringToTop(heldCards);
      dragOffset.set(
        hit.group.position.x - hitPoint.x,
        0,
        hit.group.position.z - hitPoint.z,
      );
      renderer.domElement.style.cursor = "grabbing";
      return;
    }

    // Empty mat: drag a rectangle to select. Right/middle-drag still pans.
    heldCards = [];
    grabbedCard = null;
    hoveredCard = null;
    hideCardZoom();
    panning = false;
    marqueePending = true;
    marqueeBoxing = false;
    marqueeAdditive = additive;
    marqueeBase.clear();
    if (additive) {
      for (const id of selectedCardIds) marqueeBase.add(id);
    }
    renderer.domElement.style.cursor = "crosshair";
  }

  function onPointerMove(event: PointerEvent): void {
    setPointerFromEvent(event);

    if (
      (heldCards.length > 0 || panning || marqueePending || marqueeBoxing) &&
      event.buttons === 0
    ) {
      onPointerUp(event);
    }

    if (marqueePending || marqueeBoxing) {
      const dx = event.clientX - downX;
      const dy = event.clientY - downY;
      if (!marqueeBoxing && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      marqueeBoxing = true;
      marqueePending = false;
      paintMarquee(event.clientX, event.clientY);
      applyMarqueeSelection(event.clientX, event.clientY);
      renderer.domElement.style.cursor = "crosshair";
      return;
    }

    if (panning) {
      if (!projectOntoTable()) return;
      const dx = event.clientX - downX;
      const dy = event.clientY - downY;
      if (!panMoved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      panMoved = true;
      // Dragging the felt under the cursor: move look by inverse delta on the table
      lookTarget.x -= hitPoint.x - panLastHit.x;
      lookTarget.z -= hitPoint.z - panLastHit.z;
      syncCamera();
      syncMatUnderView();
      // Re-project after camera move so next delta is stable
      if (projectOntoTable()) {
        panLastHit.copy(hitPoint);
      }
      return;
    }

    if (heldCards.length === 0) {
      if (snapBack) {
        hoveredCard = null;
        hideCardZoom();
        return;
      }
      hoveredCard = pointerOverCanvas(event) ? hitCard(true) : null;
      renderer.domElement.style.cursor = "grab";
      syncCardZoom();
      return;
    }

    const dx = event.clientX - downX;
    const dy = event.clientY - downY;
    if (!dragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      dragging = true;
      hideCardZoom();
      const lead = heldCards[0];
      if (groupMove) {
        showGroupPickupMarkers(heldCards);
      } else {
        if (lead) showPickupMarker(lead);
        detachSlice(heldCards);
      }
      renderer.domElement.style.cursor = "grabbing";
    }

    if (!dragging) return;
    if (!projectOntoTable()) return;

    const lead = heldCards[0];
    const nextX = hitPoint.x + dragOffset.x;
    const nextZ = hitPoint.z + dragOffset.z;
    const moveX = nextX - lead.group.position.x;
    const moveZ = nextZ - lead.group.position.z;
    for (const card of heldCards) {
      card.group.position.x += moveX;
      card.group.position.z += moveZ;
    }
    updateDropTarget(heldCards);
  }

  function onPointerUp(event: PointerEvent): void {
    try {
      renderer.domElement.releasePointerCapture(event.pointerId);
    } catch {
      // already released
    }

    if (marqueePending || marqueeBoxing) {
      if (!marqueeBoxing && !marqueeAdditive) clearSelection();
      hideMarquee();
      renderer.domElement.style.cursor = "grab";
      return;
    }

    if (panning) {
      panning = false;
      panMoved = false;
      renderer.domElement.style.cursor = "grab";
      return;
    }

    if (heldCards.length === 0) return;

    const slice = heldCards;
    const lead = grabbedCard ?? slice[0];
    const wasDragging = dragging;
    const stacked = cardsInStack(lead.stackId).length > 1;
    const movingGroup = groupMove;
    heldCards = [];
    dragging = false;
    grabbedCard = null;

    if (wasDragging) {
      hideDropTarget();
      if (movingGroup) {
        const moves = planGroupDrop(slice, lead);
        if (moves.some((move) => !move.allowed)) {
          startSnapBack(slice);
          renderer.domElement.style.cursor = "grab";
          return;
        }
        applyGroupDrop(moves);
        hidePickupMarker();
        renderer.domElement.style.cursor = "grab";
        return;
      }
      const blocked = dropIsBlocked(slice);
      const snapId = blocked ? null : findSnapStackId(slice);
      if (blocked) {
        startSnapBack(slice);
        renderer.domElement.style.cursor = "grab";
        return;
      }
      if (snapId !== null) {
        joinSlice(slice, snapId);
      } else {
        placeSliceAsOwnStack(slice);
      }
      hidePickupMarker();
      renderer.domElement.style.cursor = "grab";
      return;
    }

    hideDropTarget();
    hidePickupMarker();
    layoutStack(lead.stackId);
    if (!stacked && selectedStacks().length <= 1) {
      startFlip(lead);
    }
  }

  function cardTargetY(card: TableCard): number {
    if (isHeld(card)) return card.restY + CARD_LIFT_CLEARANCE;
    return card.restY;
  }

  function updateCardLift(): void {
    for (const card of cards) {
      if (card.flipActive || isSnapping(card)) continue;
      const target = cardTargetY(card);
      card.group.position.y = THREE.MathUtils.lerp(
        card.group.position.y,
        target,
        CARD_LIFT_LERP,
      );
      if (Math.abs(card.group.position.y - target) < 0.002) {
        card.group.position.y = target;
      }
    }
  }

  function cardIsHeldUp(card: TableCard): boolean {
    return isHeld(card) && card.group.position.y > card.restY + 0.05;
  }

  function syncCardShadow(): void {
    // Hold / drag / flip cast the rounded face. Resting cards keep a small contact shade.
    for (const card of cards) {
      const lift = isHeld(card) || card.flipActive || isSnapping(card);
      card.frontMesh.castShadow = lift;
      card.backMesh.castShadow = lift;
    }
  }

  function syncContactShades(): void {
    for (const card of cards) {
      const airborne =
        card.flipActive ||
        isSnapping(card) ||
        card.group.position.y > card.restY + 0.04;
      const buried = card.stackIndex > 0 && !isHeld(card) && !airborne;
      const shade = card.contactShade;
      if (buried) {
        shade.visible = false;
        continue;
      }
      const liftT = THREE.MathUtils.clamp(
        (card.group.position.y - card.restY) / CARD_LIFT_CLEARANCE,
        0,
        1,
      );
      shade.visible = true;
      shade.position.set(
        card.group.position.x - 0.03,
        CONTACT_SHADE_Y,
        card.group.position.z - 0.022,
      );
      shade.rotation.x = -Math.PI / 2;
      shade.rotation.y = card.group.rotation.y;
      shade.rotation.z = 0;
      const fit = cardVisualFit(card);
      const spread = 1 + liftT * 0.18;
      shade.scale.set(fit.x * spread, fit.y * spread, 1);
      card.contactShadeMat.opacity =
        CONTACT_SHADE_OPACITY * (1 - liftT * 0.72) * (card.flipActive ? 0.35 : 1);
    }
  }

  function updateHoldFx(now: number): void {
    const sec = now * 0.001;
    let glowCard: TableCard | null = null;

    for (const card of cards) {
      const held = cardIsHeldUp(card);
      if (held) glowCard = card;

      card.holdLight.intensity = held
        ? THREE.MathUtils.lerp(card.holdLight.intensity, 2.2, 0.15)
        : THREE.MathUtils.lerp(card.holdLight.intensity, 0, 0.2);

      const joinTint = snapJoinByStack.get(card.stackId);
      const snapHot = joinTint !== undefined;
      const selected = isCardSelected(card);
      const hoverAim =
        (hoveredCard === card || selected) &&
        !held &&
        !card.flipActive &&
        heldCards.length === 0;
      faceTint.setHex(
        held
          ? 0xfff1d6
          : snapHot
            ? joinTint
              ? FACE_STACK_OK
              : FACE_STACK_BLOCKED
            : selected
              ? 0xfff4dc
              : 0xffffff,
      );
      card.frontMat.color.lerp(faceTint, 0.15);
      card.backMat.color.lerp(faceTint, 0.15);

      card.aimRingMat.opacity = THREE.MathUtils.lerp(
        card.aimRingMat.opacity,
        hoverAim ? 1 : 0,
        0.28,
      );
      card.aimRing.visible = card.aimRingMat.opacity > 0.02;
    }

    const coverFade = hoveredCard ? aimRingCoverFade(hoveredCard) : 0;
    if (coverFade !== aimRingBottomFade) {
      aimRingBottomFade = coverFade;
      paintAimRingTexture(aimRingTex.image as HTMLCanvasElement, coverFade);
      aimRingTex.needsUpdate = true;
    }

    const held = glowCard !== null;
    sparklePoints.visible = held || sparkleMat.opacity > 0.02;
    sparkleMat.opacity = THREE.MathUtils.lerp(
      sparkleMat.opacity,
      held ? 0.95 : 0,
      held ? 0.2 : 0.25,
    );

    if (!sparklePoints.visible || !glowCard) return;

    sparklePoints.position.copy(glowCard.group.position);

    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const s = sparkles[i];
      const a = s.angle + sec * s.orbit;
      const pulse = 0.5 + 0.5 * Math.sin(sec * s.twinkle + s.phase);
      const r = s.radius * (0.75 + 0.35 * pulse);
      const y = s.height + Math.sin(sec * s.speed + s.phase) * 0.2;
      sparklePositions[i * 3] = Math.cos(a) * r;
      sparklePositions[i * 3 + 1] = y;
      sparklePositions[i * 3 + 2] = Math.sin(a) * r * 0.7;
    }
    sparkleGeo.attributes.position.needsUpdate = true;
    sparkleMat.size = 0.16 + Math.sin(sec * 6) * 0.04;
  }

  function nextSpawnPosition(): { x: number; z: number } {
    return nearestEmptyCell(gridCellAt(lookTarget.x, lookTarget.z), null);
  }

  function spawnCatalogCard(cardId: string): void {
    const entry = catalogCardById(cardId);
    if (!entry) return;
    const pos = nextSpawnPosition();
    const backLabel =
      entry.kind === "location"
        ? "LOCATION"
        : entry.kind === "item"
          ? "ITEM"
          : entry.template.cardLabel;
    const frontLabel =
      entry.kind === "location"
        ? entry.location.cardLabel
        : entry.kind === "item"
          ? entry.item.cardLabel
          : entry.template.cardLabel;
    const frontBg =
      entry.kind === "location" ? entry.location.faceBg : "#2a2420";
    const frontFg =
      entry.kind === "location" ? entry.location.faceFg : "#e8d4b0";
    const card = createTableCard({
      frontLabel,
      frontBg,
      frontFg,
      backLabel,
      x: pos.x,
      z: pos.z,
    });
    paintCatalogOntoCard(card, entry.id);
  }

  const debugHud = mountDebugHud({
    host: container,
    onSpawn: spawnCatalogCard,
    onCycleGround: () => {
      if (!playMat) return;
      debugHud.setGroundKind(playMat.cycleGround());
    },
    camHeight,
    defaultHeight: CAM_HEIGHT_DEFAULT,
  });
  syncCardTextureFilters();

  function onResize(): void {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    syncCardTextureFilters();
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (event.key === "Escape") {
      if (debugHud.isOpen()) {
        debugHud.close();
        return;
      }
      options.onRequestMenu?.();
    }
  }

  function onWheel(event: WheelEvent): void {
    event.preventDefault();
    // Scroll up = zoom in (lower camera)
    const factor = event.deltaY > 0 ? 1.08 : 1 / 1.08;
    camHeight = THREE.MathUtils.clamp(
      camHeight * factor,
      CAM_HEIGHT_MIN,
      CAM_HEIGHT_MAX,
    );
    syncCamera();
    debugHud.setZoom(camHeight);
    syncCardTextureFilters();
  }

  function onPointerLeave(): void {
    hoveredCard = null;
    hideCardZoom();
  }

  function onContextMenu(event: Event): void {
    event.preventDefault();
  }

  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointerleave", onPointerLeave);
  renderer.domElement.addEventListener("contextmenu", onContextMenu);
  renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKeyDown);
  const unsubKeybinds = subscribeKeybinds(syncCardZoom);

  let animationId = 0;
  function frame(now: number): void {
    try {
      updateFlip(now);
      updateSnapBack(now);
      updateCardLift();
      updateHoldFx(now);
      syncCardShadow();
      syncContactShades();
      syncCardZoom();
      renderer.render(scene, camera);
    } catch (error) {
      console.error(error);
    }
    animationId = requestAnimationFrame(frame);
    if (active) {
      active.animationId = animationId;
    }
  }
  animationId = requestAnimationFrame(frame);

  active = {
    renderer,
    animationId,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerLeave,
    onContextMenu,
    onWheel,
    onResize,
    onKeyDown,
    unsubKeybinds,
    debugHud,
  };
}

export function stopBoard(): void {
  if (!active) return;

  boardGeneration += 1;
  cancelAnimationFrame(active.animationId);
  active.debugHud.unmount();
  active.renderer.domElement.removeEventListener(
    "pointerdown",
    active.onPointerDown,
  );
  active.renderer.domElement.removeEventListener(
    "pointerleave",
    active.onPointerLeave,
  );
  active.renderer.domElement.removeEventListener(
    "contextmenu",
    active.onContextMenu,
  );
  active.renderer.domElement.removeEventListener("wheel", active.onWheel);
  document.getElementById("board-marquee")?.remove();
  window.removeEventListener("pointermove", active.onPointerMove);
  window.removeEventListener("pointerup", active.onPointerUp);
  window.removeEventListener("pointercancel", active.onPointerUp);
  window.removeEventListener("resize", active.onResize);
  window.removeEventListener("keydown", active.onKeyDown);
  active.unsubKeybinds();
  hideCardZoom();

  active.renderer.dispose();
  active.renderer.domElement.remove();
  active = null;
}

function makeLabelTexture(
  text: string,
  bg: string,
  fg: string,
): THREE.CanvasTexture {
  const scale = 2;
  const w = 256;
  const h = 384;
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const radius = 18;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.arcTo(w, 0, w, h, radius);
  ctx.arcTo(w, h, 0, h, radius);
  ctx.arcTo(0, h, 0, 0, radius);
  ctx.arcTo(0, 0, w, 0, radius);
  ctx.closePath();
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.strokeStyle = fg;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = "bold 48px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, w / 2, h / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeCellHighlightTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 328;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const inset = 14;
  const radius = 22;
  const x = inset;
  const y = inset;
  const w = canvas.width - inset * 2;
  const h = canvas.height - inset * 2;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 226, 150, 0.16)";
  ctx.fill();
  ctx.shadowColor = "rgba(255, 214, 120, 0.9)";
  ctx.shadowBlur = 18;
  ctx.strokeStyle = "rgba(255, 232, 170, 0.95)";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255, 248, 220, 0.9)";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makePickupMarkerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const inset = 18;
  const radius = 22;
  const x = inset;
  const y = inset;
  const w = canvas.width - inset * 2;
  const h = canvas.height - inset * 2;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fillStyle = "rgba(255, 236, 196, 0.10)";
  ctx.fill();
  ctx.setLineDash([16, 12]);
  ctx.strokeStyle = "rgba(255, 232, 186, 0.88)";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(255, 248, 228, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeContactShadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const inset = 46;
  const radius = 36;
  const x = inset;
  const y = inset;
  const w = canvas.width - inset * 2;
  const h = canvas.height - inset * 2;
  ctx.filter = "blur(16px)";
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
  ctx.fillStyle = "rgba(10, 8, 6, 0.78)";
  ctx.fill();
  ctx.filter = "none";
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeAimRingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  paintAimRingTexture(canvas, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function paintAimRingTexture(
  canvas: HTMLCanvasElement,
  bottomFade: number,
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  ctx.clearRect(0, 0, w, h);

  // Plane is card + pad; stroke rides the card edge so the ring reads on a thin peek.
  const padX = (0.09 / (cardWidth + 0.18)) * w;
  const padY = (0.09 / (cardHeight + 0.18)) * h;
  const radius = 22;
  const x = padX;
  const y = padY;
  const rw = w - padX * 2;
  const rh = h - padY * 2;

  const strokeRound = (inset: number, r: number) => {
    const rr = Math.max(4, r - inset);
    const sx = x + inset;
    const sy = y + inset;
    const sw = rw - inset * 2;
    const sh = rh - inset * 2;
    ctx.beginPath();
    ctx.moveTo(sx + rr, sy);
    ctx.arcTo(sx + sw, sy, sx + sw, sy + sh, rr);
    ctx.arcTo(sx + sw, sy + sh, sx, sy + sh, rr);
    ctx.arcTo(sx, sy + sh, sx, sy, rr);
    ctx.arcTo(sx, sy, sx + sw, sy, rr);
    ctx.closePath();
  };

  ctx.shadowColor = "rgba(255, 214, 120, 0.95)";
  ctx.shadowBlur = 16;
  ctx.strokeStyle = "rgba(255, 232, 170, 0.98)";
  ctx.lineWidth = 7;
  strokeRound(0, radius);
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255, 248, 220, 0.95)";
  ctx.lineWidth = 2.5;
  strokeRound(1, radius);
  ctx.stroke();

  if (bottomFade > 0) {
    // Canvas bottom maps to the card edge that upper cards cover.
    const fadeH = Math.round(h * 0.16);
    const fade = ctx.createLinearGradient(0, h - fadeH, 0, h);
    fade.addColorStop(0, "rgba(0, 0, 0, 0)");
    fade.addColorStop(0.45, `rgba(0, 0, 0, ${bottomFade * 0.55})`);
    fade.addColorStop(1, `rgba(0, 0, 0, ${bottomFade})`);
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = fade;
    ctx.fillRect(0, h - fadeH, w, fadeH);
    ctx.globalCompositeOperation = "source-over";
  }
}

function makeSparkleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }
  const g = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2,
  );
  g.addColorStop(0, "rgba(255,255,240,1)");
  g.addColorStop(0.35, "rgba(255,210,140,0.65)");
  g.addColorStop(1, "rgba(255,180,80,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
