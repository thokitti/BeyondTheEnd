import * as THREE from "three";
import {
  catalogBackLabel,
  catalogCardById,
  catalogCardLabel,
  catalogLevel,
  catalogLevelRange,
  catalogQuality,
  cloneCatalogCard,
  withCatalogLevel,
  type CatalogCard,
} from "./cardCatalog";
import {
  CARD_TYPE_TINT,
  FRAME_FACE,
  FRAME_LAYOUT,
  FRAME_VISUAL_INSET,
  type CardTypeId,
  type FrameBox,
} from "./cardFrame";
import { hideCardZoom, showCardZoomCanvas } from "./cardZoom";
import {
  catalogLevelHitUv,
  catalogLevelTooltip,
  itemLevelTooltip,
  pointerOverDomHotZone,
} from "./cards/cardLevelHover";
import {
  blueprintGoodIconSpot,
  catalogIconTipUv,
  characterStatAtUv,
  itemIconZones,
} from "./cards/cardIconHover";
import { blueprintGoodIconSrc } from "./blueprintData";
import { createGoodsPulseFx, type GoodsPulseFx } from "./goodsPulseFx";
import { hideCardTooltip, showCardTooltipAt } from "./cards/tooltip";
import { hideItemCompare, showItemCompare } from "./itemComparePopup";
import type { CharacterCard, CharacterSkillId } from "./characterData";
import {
  GROWTH,
  applyWork,
  characterSkillTip,
  leadershipXpFactor,
  locationWorkSkill,
  skillScore,
  skillSpeedFactor,
  type GrowthUps,
} from "./growth";
import { createGrowthFx, type GrowthFx } from "./growthFx";
import { createGrowSheen, type GrowSheen } from "./growSheen";
import { HIKING_PACK_ID, HIKING_PACK_RATIONS } from "./itemData";
import { itemWell } from "./itemFrame";
import { PLAYER_CHARACTER_ID, playerCard, playerItemId } from "./playerCharacter";
import { resetCardTextStyle } from "./cards/cardTextStyle";
import { paintBlueprintFace } from "./cards/paintBlueprintFace";
import {
  QUEST_ART,
  paintQuestReward,
  paintQuestStory,
  paintQuestTask,
  questGoodSpots,
  questRewardSpots,
} from "./cards/paintQuestFace";
import {
  playQuestCutscene,
  warmQuestScenes,
  stopQuestCutscene,
  type CardEdge,
} from "./questCutscene";
import { SHELTER_QUEST, questPlan } from "./questData";
import { paintCardBack } from "./cards/paintCardBack";
import {
  characterBackSkillAtUv,
  CHARACTER_OPEN_ICON,
  characterOpenIconHit,
  paintCharacterBack,
  paintCharacterFace,
  repaintCharacterBars,
  repaintCharacterXp,
  type FaceAttackButton,
} from "./cards/paintCharacterFace";
import {
  CHARACTER_KIT_SLOTS,
  bindCharacterOpen,
  characterOpenSlotAt,
  characterOpenSlotRect,
  clearCharacterOpenSlot,
  hideCharacterOpen,
  setCharacterOpenDropTarget,
  isCharacterOpen,
  openCharacterIdValue,
  pointerOverCharacterOpen,
  showCharacterOpen,
  type CharacterKitSlotId,
} from "./characterOpen";
import {
  bindProductionOpen,
  hideProductionOpen,
  isProductionOpen,
  openProductionIdValue,
  pointerOverProductionOpen,
  showProductionOpen,
} from "./productionOpen";
import {
  cycleProductionSeatMode,
  defaultProductionSeatModes,
  locationHasSeatConfig,
  PRODUCTION_SEAT_FIELDS,
  productionSeatModeAt,
  seatAllowsInput,
  type ResourceSeatMode,
} from "./productionSeats";
import { createSeatFlowFx, type SeatGapMark, type SeatLitMark } from "./seatFlowFx";
import { paintItemFace } from "./cards/paintItemFace";
import {
  ammoPackFitsWeapon,
  ammoRemaining,
  isAmmoItem,
  isMeleeWeapon,
  isRangedWeapon,
  itemArmorValue,
  spendAmmoRounds,
  type ItemCard,
} from "./itemData";
import {
  canStartReload,
  clearReloadJob,
  createCharacterReload,
  fillWeapon,
  gunNeedsReload,
  matchingAmmoReserve,
  reloadDurationMs,
  reloadInProgress,
  roundsToLoad,
  startReloadJob,
  tickReload as tickReloadJob,
  type CharacterReload,
} from "./reload";
import {
  EAT_MS,
  HUNGER_EAT_AT,
  HUNGER_MAX,
  RATIONS_STACK_CAP,
  applyHungerHours,
  createCharacterVitals,
  degradeFoodItem,
  finishMeal,
  foodDegradeMs,
  foodValueOf,
  formatDegradeLabel,
  isEdibleItem,
  workSpeedFactor,
  type CharacterVitals,
} from "./hunger";
import { characterMaxHealth, type CharacterFaceStatKey } from "./characterFace";
import { BASE_WEAPON_TIME, rawLevelBaseline, travelingBackpackBonuses } from "./itemLevel";
import {
  armorStaticLayout,
  armorXpLayout,
  isArmorStatic,
} from "./armorFrame";
import {
  locationOpenIconHit,
  paintLocationFace,
} from "./cards/paintLocationFace";
import { paintTemplateFace } from "./cards/paintTemplateFace";
import {
  mountDebugCardLevel,
  type DebugCardLevelHandles,
} from "./debugCardLevel";
import { mountDebugHud, type DebugHudHandles } from "./debugHud";
import { isActionHeld, isBindingCapture, subscribeKeybinds } from "./keybinds";
import { COLONY_HOUR_MS, createSimClock, type SimClock } from "./clock";
import {
  createJobOverlay,
  disposeJobOverlay,
  jobOverlayHitUv,
  layoutJobOverlay,
  paintJobOverlay,
  type JobOverlay,
} from "./jobOverlay";
import type { JobIcon } from "./jobIcons";
import { locationHasRecipe, locationJob, locationNeedsCampEdge, type StarterLocation } from "./locationData";
import {
  cellKey,
  createProductionSim,
  locationCanOutput,
  locationInputItemIds,
  type BoardPiece,
  type ProductionSim,
  type Trip,
} from "./production";
import {
  createEngineeringSim,
  type EngineeringSim,
  type WorkPlan,
} from "./engineering";
import { PAPER_FACE_LAYOUT } from "./cardLibrary";
import {
  contribStyleLabel,
  createContribFx,
  type ContribLink,
} from "./contribFx";
import { locationLayout } from "./locationFrame";
import { loadSettings } from "./save";
import {
  createPlayMat,
  PLAY_MAT_CELL_X,
  PLAY_MAT_CELL_Z,
  type PlayMatHandles,
} from "./playMat";
import { createLiveTerrain, START_LAND, type LiveTerrain } from "./liveTerrain";
import {
  COMBAT,
  FISTS,
  AROUND,
  SIDES,
  createCombatSim,
  forecast,
  steps,
  type CombatSim,
  type EnemyRole,
  gunRadius,
  inGunCircle,
  type Fighter,
  type Targets,
  type Weapon,
} from "./combat";
import { createCombatFx, type CombatFx, type Intent } from "./combatFx";
import { createCrumbleFx, type CrumbleFx, type CrumbleKind } from "./crumbleFx";
import { enemyFaceOf, enemyKit, type RaidPlan } from "./enemyData";
import { mountRaidPanel, type RaidPanel } from "./raidPanel";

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
const CONTACT_SHADE_TEX_W = 384;
const CONTACT_SHADE_TEX_H = 512;
/** Shade plane is a little larger than the card so the silhouette blur can fall off. */
const CONTACT_SHADE_SCALE_X = 1.16;
const CONTACT_SHADE_SCALE_Y = 1.12;
const CONTACT_SHADE_BLUR_PX = 6;
/** Match card alphaTest so the shade follows the visible keyed edge. */
const CONTACT_SHADE_ALPHA_CUT = 102;
const CARD_FLIP_CLEARANCE = 0.08;
/** Sideways tumble: half-width must clear the mat. */
const CARD_FLIP_Y_SIDE = TABLE_Y + cardWidth / 2 + CARD_FLIP_CLEARANCE;
/** End-over-end tumble: half-height must clear the mat. */
const CARD_FLIP_Y_END = TABLE_Y + cardHeight / 2 + CARD_FLIP_CLEARANCE;
const CARD_FLIP_MOVES: { axis: THREE.Vector3; peakY: number }[] = [
  { axis: new THREE.Vector3(0, 0, 1), peakY: CARD_FLIP_Y_SIDE },
  { axis: new THREE.Vector3(0, 0, -1), peakY: CARD_FLIP_Y_SIDE },
  { axis: new THREE.Vector3(1, 0, 0), peakY: CARD_FLIP_Y_END },
  { axis: new THREE.Vector3(-1, 0, 0), peakY: CARD_FLIP_Y_END },
];
const CARD_AXIS_Y = new THREE.Vector3(0, 1, 0);
const CARD_FACE_NORMAL = new THREE.Vector3();
const CARD_YAW_QUAT = new THREE.Quaternion();
const CARD_FLIP_DELTA = new THREE.Quaternion();
const CARD_LANDING_QUAT = new THREE.Quaternion();
/** Front-face rest: plane faces +Y, text upright when viewed from above. */
const CARD_FACE_REST_QUAT = new THREE.Quaternion().setFromAxisAngle(
  new THREE.Vector3(1, 0, 0),
  -Math.PI / 2,
);
/** Playtest cell: one portrait card plus a small gutter. Cards snap to cell centers. */
const GRID_CELL_X = PLAY_MAT_CELL_X;
const GRID_CELL_Z = PLAY_MAT_CELL_Z;
/** Vertical peek so a stack stays countable. Tight enough for a 6-card pile. */
const STACK_OFFSET_Z = 0.04;
/** Slight yaw so stacked cards read as a pile instead of blending into one silhouette. */
const STACK_FAN_STEP = THREE.MathUtils.degToRad(3.2);
const CARD_LIFT_CLEARANCE = CARD_LIFT_Y - CARD_REST_Y;
/** Illegal drop: card shoots home, then settles onto the origin. */
const SNAP_BACK_MS = 190;
const SNAP_BACK_ARC = 0.52;
/** Equip / swap: closed kit flies into the character; open kit drops into the slot. */
const KIT_MOVE_MS = 480;
/** Closed-character equip, long enough to read the card going in. */
const KIT_ABSORB_MS = 600;
const KIT_MOVE_OUT_MS = 340;
/** A card going into another card: fly to the icon, then sink into it. */
const ABSORB_TRAVEL = 0.78;
const ABSORB_ICON_SCALE = 0.17;
const ABSORB_END_SCALE = 0.03;
const ABSORB_ARC = 0.42;
const ABSORB_HOVER_Y = 0.06;
const KIT_CLEAR_GAP = 0.06;
const STACK_CAP_START = 3;
const STACK_CAP_MAX = 6;
/** Character Ammo slot holds this many same-caliber packs. */
const KIT_AMMO_STACK_CAP = 3;
const DOUBLE_CLICK_MS = 420;
const DOUBLE_CLICK_SLOP_PX = 10;
/** Hold this long before a press becomes a lift-to-move. Shorter presses stay clicks. */
const HOLD_LIFT_MS = 200;
/** Small hover so a cycling pile reads as picked up, not dragged. */
const CYCLE_LIFT = 0.28;
/** Extra gap after the sliding card’s left edge clears the pile’s right edge. */
const CYCLE_SLIDE_CLEARANCE = 0.34;
const CYCLE_SLIDE_LIFT = 0.06;
const CYCLE_LIFT_MS = 130;
const CYCLE_SLIDE_MS = 260;
/** Drop beside the pile before sliding under, so the card never crosses above it. */
const CYCLE_DROP_MS = 160;
const CYCLE_TUCK_MS = 240;
const CYCLE_LOWER_MS = 140;
const CYCLE_SETTLE_LERP = 0.34;
const DROP_EMPTY = 0xffe2a0;
const DROP_STACK_OK = 0x9fd4ff;
/** An outside place held over the camp edge, where it belongs. */
const DROP_AT_EDGE = 0x7dff8a;
const DROP_STACK_BLOCKED = 0xff6d62;
const FACE_STACK_OK = 0xd7f0ff;
const FACE_STACK_BLOCKED = 0xffc4be;
/** Edge pan speed in screen pixels per second at the window border. */
const EDGE_PAN_SCREEN_PX_PER_SEC = 780;
const EDGE_PAN_DT_MAX = 0.05;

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
  growSheen: GrowSheen;
  aimRing: THREE.Mesh;
  aimRingMat: THREE.MeshBasicMaterial;
  jobOverlay: JobOverlay;
  contactShade: THREE.Mesh;
  contactShadeMat: THREE.MeshBasicMaterial;
  contactShadeCanvas: HTMLCanvasElement;
  contactShadeShowsBack: boolean;
  holdLight: THREE.PointLight;
  restY: number;
  stackId: number;
  stackIndex: number;
  stackX: number;
  stackZ: number;
  yaw: number;
  /** Rest orientation from flips only; yaw is applied on top. */
  flipQuat: THREE.Quaternion;
  flipActive: boolean;
  flipStartMs: number;
  flipFromY: number;
  flipPeakY: number;
  flipAxis: THREE.Vector3;
  flipFromQuat: THREE.Quaternion;
  catalogId: string | null;
  catalog: CatalogCard | null;
  paintSerial: number;
  /** Front-only refreshes (vitals, hover, food labels) must not cancel back paints. */
  frontPaintSerial: number;
  /** Back-only refreshes (skill progress). */
  backPaintSerial: number;
  faceSerial: number;
  frontCanvas: HTMLCanvasElement | null;
  openIconHover: boolean;
};

type BoardHandles = {
  renderer: THREE.WebGLRenderer;
  animationId: number;
  onPointerDown: (e: PointerEvent) => void;
  onPointerMove: (e: PointerEvent) => void;
  onPointerUp: (e: PointerEvent) => void;
  onPointerCancel: (e: PointerEvent) => void;
  onPointerLeave: () => void;
  onPointerOutWindow: (e: PointerEvent) => void;
  onWindowBlur: () => void;
  onContextMenu: (e: Event) => void;
  onSelectStart: (e: Event) => void;
  onWheel: (e: WheelEvent) => void;
  onResize: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
  unsubKeybinds: () => void;
  debugHud: DebugHudHandles;
  debugCardLevel: DebugCardLevelHandles;
  contribFx: ReturnType<typeof createContribFx>;
  goodsPulseFx: GoodsPulseFx;
  growthFx: GrowthFx;
  seatFlowFx: ReturnType<typeof createSeatFlowFx>;
  combatFx: CombatFx;
  crumbleFx: CrumbleFx;
  raidPanel: RaidPanel;
  onDebugLevelPointerDown: (e: PointerEvent) => void;
  cancelPendingStackFlip: () => void;
  settleKitMove: () => void;
  cancelPressHold: () => void;
  btnPause: HTMLButtonElement | null;
  toggleClockPause: () => void;
  disposeQuests: () => void;
  disposeTrips: () => void;
  clockHud: HTMLElement | null;
};

let active: BoardHandles | null = null;
let boardGeneration = 0;

export type BoardScreenRect = {
  left: number;
  top: number;
  width: number;
  height: number;
};

type OpeningHooks = {
  ready: Promise<void>;
  drop: () => Promise<void>;
  screenRect: () => BoardScreenRect | null;
  settle: () => void;
};

let openingHooks: OpeningHooks | null = null;

export type BoardOptions = {
  onRequestMenu?: () => void;
  /** First external Location on the mat (post-intro pick). */
  startingLocation?: StarterLocation;
  /** Hide the starter card until the pick overlay hands it onto the mat. */
  openingDrop?: boolean;
};

const OPENING_MAT_TIMEOUT_MS = 10000;

export function whenBoardOpeningReady(): Promise<void> {
  return openingHooks?.ready ?? Promise.resolve();
}

export function startingCardScreenRect(): BoardScreenRect | null {
  return openingHooks?.screenRect() ?? null;
}

export function playStartingCardDrop(): Promise<void> {
  return openingHooks?.drop() ?? Promise.resolve();
}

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
  /** Most wilderness to show beyond the camp, in world units and as a share of half the view. */
  const WILD_MARGIN = 5;
  const WILD_SHARE = 0.45;
  /** Wilderness around the camp when zoomed all the way out. */
  const WILD_ZOOMED_OUT = 3;
  /** Mipmaps from this zoom and farther out. Closer views sample the full face. */
  const MIPMAP_ZOOM_MAX = 1.7;
  /** A new board opens close enough to read the cards. */
  let camHeight = CAM_HEIGHT_DEFAULT / 1.16;
  /** The first place lies at the left edge of the camp, with its path in view. */
  const startX = options.startingLocation ? -START_LAND.left * GRID_CELL_X : 0;
  const lookTarget = new THREE.Vector3(startX * 0.5, 0, 0);

  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    200,
  );

  /** Half the ground in view, per unit of camera height. */
  const VIEW_HALF_Z = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  /** Edges of the camp as x0, z0, x1, z1. The view may not leave it, and grows with it. */
  const campEdges = new THREE.Vector4(
    -(START_LAND.left + 0.5) * PLAY_MAT_CELL_X,
    -(START_LAND.far + 0.5) * PLAY_MAT_CELL_Z,
    (START_LAND.right + 0.5) * PLAY_MAT_CELL_X,
    (START_LAND.near + 0.5) * PLAY_MAT_CELL_Z,
  );

  /** Zoomed all the way out, the whole camp just fits. */
  function camHeightMax(): number {
    const halfX = (campEdges.z - campEdges.x) / 2 + WILD_ZOOMED_OUT;
    const halfZ = (campEdges.w - campEdges.y) / 2 + WILD_ZOOMED_OUT;
    return Math.max(halfZ, halfX / camera.aspect) / VIEW_HALF_Z;
  }

  /** Nearest allowed middle of the view along one axis. A camp smaller than the view sits in the middle. */
  function keepOverCamp(at: number, low: number, high: number, halfView: number): number {
    const inset = halfView - Math.min(WILD_MARGIN, halfView * WILD_SHARE);
    if (low + inset >= high - inset) return (low + high) / 2;
    return THREE.MathUtils.clamp(at, low + inset, high - inset);
  }

  function syncCamera(): void {
    camHeight = Math.min(camHeight, camHeightMax());
    const halfZ = camHeight * VIEW_HALF_Z;
    lookTarget.x = keepOverCamp(lookTarget.x, campEdges.x, campEdges.z, halfZ * camera.aspect);
    lookTarget.z = keepOverCamp(lookTarget.z, campEdges.y, campEdges.w, halfZ);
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

  let terrain: LiveTerrain | null = null;
  /** The earlier concrete mat. Loaded only when the Ground button asks for it. */
  let playMat: PlayMatHandles | null = null;
  let playMatLoading = false;
  let openingDropActive = Boolean(options.openingDrop);
  let matSettled = false;
  let faceSettled = !options.startingLocation;
  let openingReadySettled = false;
  let resolveOpeningReady: () => void = () => {};
  const openingReady = new Promise<void>((resolve) => {
    resolveOpeningReady = resolve;
  });

  function settleOpeningReady(): void {
    if (openingReadySettled) return;
    if (!matSettled || !faceSettled) return;
    openingReadySettled = true;
    resolveOpeningReady();
  }

  const matTimeout = window.setTimeout(() => {
    matSettled = true;
    faceSettled = true;
    settleOpeningReady();
  }, OPENING_MAT_TIMEOUT_MS);

  void createLiveTerrain(options.startingLocation?.id)
    .then((land) => {
      if (generation !== boardGeneration) {
        land.dispose();
        return;
      }
      terrain = land;
      scene.add(land.group);
      groundFallback.visible = false;
      matSettled = true;
      window.clearTimeout(matTimeout);
      settleOpeningReady();
    })
    .catch((error: unknown) => {
      console.error(error);
      matSettled = true;
      window.clearTimeout(matTimeout);
      settleOpeningReady();
    });

  function cellAllowsDrop(x: number, z: number): boolean {
    if (playMat?.group.visible) return playMat.canPlaceAt(x, z);
    return terrain ? terrain.canPlaceAt(x, z) : true;
  }

  function needsCampEdge(card: TableCard): boolean {
    const entry = catalogEntry(card);
    return entry?.kind === "location" && locationNeedsCampEdge(entry.location);
  }

  /** In the outermost row of spaces. The earlier mat has no paths, so there every space will do. */
  function atCampEdge(x: number, z: number): boolean {
    if (!terrain?.group.visible) return true;
    return (
      cellAllowsDrop(x, z) &&
      (!cellAllowsDrop(x - GRID_CELL_X, z) ||
        !cellAllowsDrop(x + GRID_CELL_X, z) ||
        !cellAllowsDrop(x, z - GRID_CELL_Z) ||
        !cellAllowsDrop(x, z + GRID_CELL_Z))
    );
  }

  /** The space where each outside place got its path. It keeps working there when the camp grows past it. */
  const pathSpots = new Map<number, string>();

  function locationReachable(card: TableCard): boolean {
    if (!needsCampEdge(card)) return true;
    const spot = cellKey(card.stackX, card.stackZ);
    if (pathSpots.get(card.instanceId) === spot) return true;
    if (!atCampEdge(card.stackX, card.stackZ)) return false;
    if (terrain?.group.visible) pathSpots.set(card.instanceId, spot);
    return true;
  }

  function showTerrain(live: boolean): void {
    if (terrain) terrain.group.visible = live;
    if (playMat) playMat.group.visible = !live;
  }

  /** Debug: live terrain, then the layers of the earlier mat, then live again. */
  function cycleGround(): void {
    if (!playMat) {
      if (playMatLoading || !terrain) return;
      playMatLoading = true;
      debugHud.setGroundKind("loading");
      void createPlayMat(options.startingLocation?.id)
        .then((mat) => {
          if (generation !== boardGeneration) {
            mat.dispose();
            return;
          }
          playMat = mat;
          scene.add(mat.group);
          showTerrain(false);
          debugHud.setGroundKind(`old mat, ${mat.groundKind}`);
        })
        .catch((error: unknown) => {
          console.error(error);
          debugHud.setGroundKind("live");
        })
        .finally(() => {
          playMatLoading = false;
        });
      return;
    }
    if (!playMat.group.visible) {
      showTerrain(false);
      debugHud.setGroundKind(`old mat, ${playMat.groundKind}`);
      return;
    }
    const next = playMat.cycleGround();
    if (next !== "full") {
      debugHud.setGroundKind(`old mat, ${next}`);
      return;
    }
    showTerrain(true);
    debugHud.setGroundKind("live");
  }

  /** More land means more to see. A view that was all the way out stays all the way out. */
  function followCampEdges(edges: Readonly<THREE.Vector4>): void {
    if (campEdges.equals(edges)) return;
    const allOut = camHeight >= camHeightMax() - 0.01;
    campEdges.copy(edges);
    if (allOut) {
      camHeight = camHeightMax();
      debugHud.setZoom(camHeight);
      syncCardTextureFilters();
    }
    syncCamera();
    syncMatUnderView();
  }

  function tickTerrain(now: number): void {
    if (!terrain?.group.visible) return;
    followCampEdges(terrain.edges());
    const working = new Set<number>();
    for (const job of production.jobs()) {
      if (job.visible && !job.blocked) working.add(job.locationInstanceId);
    }
    const locations = [];
    const grounded = [];
    const stacks = new Set<number>();
    for (const card of cards) {
      if (openingDropActive || heldCards.includes(card) || !card.group.visible) continue;
      // One shadow per stack, or the shadows would add up.
      if (!stacks.has(card.stackId) && !feedingCardIds.has(card.instanceId)) {
        stacks.add(card.stackId);
        grounded.push({ x: card.stackX, z: card.stackZ });
      }
      if (card.catalog?.kind !== "location") continue;
      locations.push({
        id: card.catalog.location.id,
        x: card.stackX,
        z: card.stackZ,
        working: working.has(card.instanceId),
        trail: needsCampEdge(card) && locationReachable(card),
      });
    }
    const clearing: { x: number; z: number; progress: number }[] = [];
    const clearsLand = (card: TableCard | undefined): card is TableCard => {
      const entry = card ? catalogEntry(card) : undefined;
      return entry?.kind === "blueprint" && entry.blueprint.output.kind === "land";
    };
    const lead = heldCards[0];
    if (clearsLand(lead)) {
      clearing.push({ x: lead.group.position.x, z: lead.group.position.z, progress: 0 });
    }
    for (const job of engineering.jobs()) {
      const paper = cards.find((card) => card.instanceId === job.blueprintInstanceId);
      if (clearsLand(paper)) {
        clearing.push({ x: paper.stackX, z: paper.stackZ, progress: job.progress });
      }
    }
    terrain.tick({
      now,
      paused: simClock.isPaused(),
      hours: simClock.elapsedMs() / COLONY_HOUR_MS,
      viewX: lookTarget.x,
      viewZ: lookTarget.z,
      holding: heldCards.length > 0,
      holdingEdgeCard: heldCards.some(needsCampEdge),
      locations,
      cards: grounded,
      clearing,
    });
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
  const contactShadeGeo = new THREE.PlaneGeometry(
    cardWidth * CONTACT_SHADE_SCALE_X,
    cardHeight * CONTACT_SHADE_SCALE_Y,
  );
  const contactShadeMask = document.createElement("canvas");
  /** Sit just above the apron so the rest shade reads under a grounded card. */
  const CONTACT_SHADE_Y = 0.016;
  const CONTACT_SHADE_OPACITY = 0.74;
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
  /** Marquee picks whole stacks; a later drag should carry that selection. */
  let selectionFromMarquee = false;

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
  const feedingCardIds = new Set<number>();
  let blueprintFeed: {
    blueprintId: number;
    card: TableCard;
    itemId: string;
    iconSpot: ReturnType<typeof blueprintGoodIconSpot>;
    from: AbsorbFrom;
    startMs: number;
  } | null = null;
  const BLUEPRINT_FEED_MS = 720;
  const goodsPulseFx = createGoodsPulseFx();
  const growthFx = createGrowthFx(container);
  type AbsorbFrom = { x: number; y: number; z: number; yaw: number };
  type KitMoveCard = SnapBackCard & {
    shrink: boolean;
    delayMs: number;
    durationMs: number;
  };
  type ScreenRect = {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  type KitSlotFly = {
    card: TableCard;
    overlay: HTMLCanvasElement;
    from: ScreenRect;
    to: ScreenRect | null;
    delayMs: number;
    durationMs: number;
  };
  type KitMoveState = {
    character: TableCard;
    incoming: TableCard[];
    outgoing: TableCard[];
    stacking: boolean;
    slotIndex: number;
    cards: KitMoveCard[];
    slotFlies: KitSlotFly[];
    intoOpenKit: boolean;
    startMs: number;
  };
  let kitMove: KitMoveState | null = null;
  let stackCap = STACK_CAP_START;

  type CycleJobPhase = "slide" | "drop" | "waitTuck" | "tuck";
  type CycleJob = {
    card: TableCard;
    phase: CycleJobPhase;
    startMs: number;
    fromX: number;
    fromZ: number;
    fromY: number;
    fromYaw: number;
  };
  type StackCycleState = {
    stackId: number;
    queued: number;
    liftT: number;
    jobs: CycleJob[];
  };
  const stackCycles = new Map<number, StackCycleState>();
  let lastCycleMs = 0;
  let lastClickMs = 0;
  let lastClickX = 0;
  let lastClickY = 0;
  let lastClickStackId: number | null = null;
  let pendingStackFlipTimer = 0;
  let pendingStackFlipCard: TableCard | null = null;

  function cancelPendingStackFlip(): void {
    if (pendingStackFlipTimer) {
      window.clearTimeout(pendingStackFlipTimer);
      pendingStackFlipTimer = 0;
    }
    pendingStackFlipCard = null;
  }

  function isStackTop(card: TableCard): boolean {
    const members = cardsInStack(card.stackId);
    return members[members.length - 1] === card;
  }

  function scheduleStackFlip(card: TableCard): void {
    cancelPendingStackFlip();
    pendingStackFlipCard = card;
    pendingStackFlipTimer = window.setTimeout(() => {
      pendingStackFlipTimer = 0;
      const pending = pendingStackFlipCard;
      pendingStackFlipCard = null;
      if (!pending || pending !== card) return;
      if (!cards.includes(card) || card.flipActive || cardIsCycling(card)) {
        return;
      }
      if (!isStackTop(card) || isHeld(card)) return;
      startFlip(card);
    }, DOUBLE_CLICK_MS);
  }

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

  function stackIsCycling(stackId: number): boolean {
    return stackCycles.has(stackId);
  }

  function cardIsCycling(card: TableCard): boolean {
    return stackIsCycling(card.stackId);
  }

  function cycleFlyingIds(state: StackCycleState): Set<number> {
    return new Set(state.jobs.map((job) => job.card.instanceId));
  }

  function rotateStackTopToBottom(stackId: number): void {
    const members = cardsInStack(stackId);
    if (members.length < 2) return;
    const top = members[members.length - 1];
    const next = [top, ...members.slice(0, -1)];
    next.forEach((card, index) => {
      card.stackIndex = index;
    });
  }

  function cardHalfWidthX(yaw: number): number {
    return (
      (Math.abs(Math.cos(yaw)) * cardWidth +
        Math.abs(Math.sin(yaw)) * cardHeight) *
      0.5
    );
  }

  function layoutStack(stackId: number, preserveYaw = false): void {
    const members = cardsInStack(stackId).filter(
      (card) => !feedingCardIds.has(card.instanceId),
    );
    if (members.length === 0) return;
    const cycling = stackIsCycling(stackId);
    const keepYaw = cycling || preserveYaw;
    const baseX = members[0].stackX;
    const baseZ = members[0].stackZ;
    members.forEach((card, index) => {
      if (feedingCardIds.has(card.instanceId)) return;
      card.stackIndex = index;
      card.stackX = baseX;
      card.stackZ = baseZ;
      card.restY = CARD_REST_Y + index * CARD_THICKNESS;
      if (!cycling) {
        card.group.position.x = baseX;
        card.group.position.z = baseZ + index * STACK_OFFSET_Z;
      }
      if (!keepYaw) {
        card.yaw = stackFanYaw(index, members.length);
      }
      if (!card.flipActive && !cycling) {
        applyCardRestPose(card);
      }
      if (!card.flipActive && !openingDropActive && !cycling) {
        card.group.position.y = card.restY;
      }
      setCardRenderOrder(card, 10 + index);
      setCardDepthWrite(card, true);
      setCardTransparent(card, true);
    });
  }

  function requestStackCycle(stackId: number): void {
    if (cardsInStack(stackId).length < 2) return;
    let state = stackCycles.get(stackId);
    if (!state) {
      state = { stackId, queued: 0, liftT: 0, jobs: [] };
      stackCycles.set(stackId, state);
    }
    state.queued += 1;
  }

  function finishStackCycleNow(stackId: number): void {
    const state = stackCycles.get(stackId);
    if (!state) return;
    while (state.jobs.length > 0) {
      rotateStackTopToBottom(stackId);
      state.jobs.shift();
    }
    while (state.queued > 0 && cardsInStack(stackId).length >= 2) {
      rotateStackTopToBottom(stackId);
      state.queued -= 1;
    }
    stackCycles.delete(stackId);
    layoutStack(stackId, true);
  }

  function finishCyclesForCards(slice: TableCard[]): void {
    const stackIds = new Set(slice.map((card) => card.stackId));
    for (const stackId of stackIds) finishStackCycleNow(stackId);
  }

  function cycleLiftY(state: StackCycleState): number {
    return CYCLE_LIFT * easeOutCubic(state.liftT);
  }

  function settledCycleCards(state: StackCycleState): TableCard[] {
    const flying = cycleFlyingIds(state);
    return cardsInStack(state.stackId).filter(
      (card) => !flying.has(card.instanceId),
    );
  }

  function startCycleJob(state: StackCycleState, now: number): void {
    const settled = settledCycleCards(state);
    const top = settled[settled.length - 1];
    if (!top || settled.length < 2) return;
    state.queued -= 1;
    state.jobs.push({
      card: top,
      phase: "slide",
      startMs: now,
      fromX: top.group.position.x,
      fromZ: top.group.position.z,
      fromY: top.group.position.y,
      fromYaw: top.yaw,
    });
  }

  function cycleSlideX(state: StackCycleState, job: CycleJob): number {
    const stackX =
      cardsInStack(state.stackId)[0]?.stackX ?? job.card.stackX;
    const pile = settledCycleCards(state);
    let stackRight = cardHalfWidthX(0);
    for (const card of pile) {
      stackRight = Math.max(
        stackRight,
        card.group.position.x - stackX + cardHalfWidthX(card.yaw),
      );
    }
    return (
      stackX + stackRight + cardHalfWidthX(job.fromYaw) + CYCLE_SLIDE_CLEARANCE
    );
  }

  function cycleSlidePose(
    state: StackCycleState,
    job: CycleJob,
  ): { x: number; z: number; y: number; yaw: number } {
    const members = cardsInStack(state.stackId);
    const topIndex = Math.max(0, members.length - 1);
    return {
      x: cycleSlideX(state, job),
      z: (members[0]?.stackZ ?? job.card.stackZ) + topIndex * STACK_OFFSET_Z,
      y:
        CARD_REST_Y +
        topIndex * CARD_THICKNESS +
        cycleLiftY(state) +
        CYCLE_SLIDE_LIFT,
      yaw: job.fromYaw,
    };
  }

  function cycleTuckPose(
    state: StackCycleState,
    job: CycleJob,
  ): { x: number; z: number; y: number; yaw: number } {
    const base = cardsInStack(state.stackId)[0] ?? job.card;
    return {
      x: base.stackX,
      z: base.stackZ,
      y: CARD_REST_Y + cycleLiftY(state) - CARD_THICKNESS - 0.02,
      yaw: job.fromYaw,
    };
  }

  /** Same X/Z as the slide-off, lowered to the pile’s bottom before tucking in. */
  function cycleDropPose(
    state: StackCycleState,
    job: CycleJob,
  ): { x: number; z: number; y: number; yaw: number } {
    const slide = cycleSlidePose(state, job);
    const tuck = cycleTuckPose(state, job);
    return {
      x: slide.x,
      z: slide.z,
      y: tuck.y,
      yaw: slide.yaw,
    };
  }

  function setCardDepthWrite(card: TableCard, depthWrite: boolean): void {
    if (card.frontMat.depthWrite !== depthWrite) {
      card.frontMat.depthWrite = depthWrite;
      card.frontMat.needsUpdate = true;
    }
    if (card.backMat.depthWrite !== depthWrite) {
      card.backMat.depthWrite = depthWrite;
      card.backMat.needsUpdate = true;
    }
  }

  /** Three.js sorts grouped meshes by the parent Group renderOrder first. */
  function setCardRenderOrder(card: TableCard, renderOrder: number): void {
    card.group.renderOrder = renderOrder;
    card.frontMesh.renderOrder = renderOrder;
    card.backMesh.renderOrder = renderOrder;
    card.jobOverlay.mesh.renderOrder = renderOrder + 2;
  }

  function setCardTransparent(card: TableCard, transparent: boolean): void {
    if (card.frontMat.transparent !== transparent) {
      card.frontMat.transparent = transparent;
      card.frontMat.needsUpdate = true;
    }
    if (card.backMat.transparent !== transparent) {
      card.backMat.transparent = transparent;
      card.backMat.needsUpdate = true;
    }
  }

  function applyCycleCardPose(
    card: TableCard,
    x: number,
    z: number,
    y: number,
    yaw: number,
    renderOrder: number,
    depthWrite = true,
    transparent = true,
  ): void {
    card.group.position.x = x;
    card.group.position.z = z;
    card.group.position.y = y;
    card.yaw = yaw;
    applyCardRestPose(card);
    setCardRenderOrder(card, renderOrder);
    setCardDepthWrite(card, depthWrite);
    setCardTransparent(card, transparent);
  }

  function updateStackCycles(now: number): void {
    const dt = lastCycleMs === 0 ? 16 : Math.min(32, now - lastCycleMs);
    lastCycleMs = now;
    if (stackCycles.size === 0) return;

    for (const state of [...stackCycles.values()]) {
      const members = cardsInStack(state.stackId);
      if (members.length < 2) {
        stackCycles.delete(state.stackId);
        if (members.length === 1) layoutStack(state.stackId, true);
        continue;
      }

      const busy = state.queued > 0 || state.jobs.length > 0;
      if (busy) {
        state.liftT = Math.min(1, state.liftT + dt / CYCLE_LIFT_MS);
      } else {
        state.liftT = Math.max(0, state.liftT - dt / CYCLE_LOWER_MS);
      }

      const lastJob = state.jobs[state.jobs.length - 1];
      const lastClearForNextSlide =
        !lastJob ||
        lastJob.phase === "waitTuck" ||
        lastJob.phase === "tuck" ||
        (lastJob.phase === "drop" && now - lastJob.startMs >= CYCLE_DROP_MS);
      if (
        state.queued > 0 &&
        state.liftT >= 0.92 &&
        settledCycleCards(state).length >= 2 &&
        lastClearForNextSlide
      ) {
        startCycleJob(state, now);
      }

      for (const job of state.jobs) {
        if (job.phase === "slide" && now - job.startMs >= CYCLE_SLIDE_MS) {
          job.phase = "drop";
          job.startMs = now;
        } else if (job.phase === "drop" && now - job.startMs >= CYCLE_DROP_MS) {
          job.phase = job === state.jobs[0] ? "tuck" : "waitTuck";
          job.startMs = now;
        } else if (job.phase === "waitTuck" && job === state.jobs[0]) {
          job.phase = "tuck";
          job.startMs = now;
        }
      }

      const leadJob = state.jobs[0];
      if (
        leadJob &&
        leadJob.phase === "tuck" &&
        now - leadJob.startMs >= CYCLE_TUCK_MS
      ) {
        rotateStackTopToBottom(state.stackId);
        layoutStack(state.stackId);
        state.jobs.shift();
        const next = state.jobs[0];
        if (next && next.phase === "waitTuck") {
          next.phase = "tuck";
          next.startMs = now;
        }
      }

      const liftY = cycleLiftY(state);
      const settled = settledCycleCards(state);
      settled.forEach((card, index) => {
        const targetX = card.stackX;
        const targetZ = card.stackZ + index * STACK_OFFSET_Z;
        const targetY = CARD_REST_Y + index * CARD_THICKNESS + liftY;
        card.group.position.x = THREE.MathUtils.lerp(
          card.group.position.x,
          targetX,
          CYCLE_SETTLE_LERP,
        );
        card.group.position.z = THREE.MathUtils.lerp(
          card.group.position.z,
          targetZ,
          CYCLE_SETTLE_LERP,
        );
        card.group.position.y = THREE.MathUtils.lerp(
          card.group.position.y,
          targetY,
          CYCLE_SETTLE_LERP,
        );
        applyCardRestPose(card);
        setCardRenderOrder(card, 20 + index);
        setCardDepthWrite(card, true);
        setCardTransparent(card, false);
      });

      for (const job of state.jobs) {
        const slide = cycleSlidePose(state, job);
        const drop = cycleDropPose(state, job);
        if (job.phase === "slide") {
          const t = easeOutCubic(
            THREE.MathUtils.clamp((now - job.startMs) / CYCLE_SLIDE_MS, 0, 1),
          );
          applyCycleCardPose(
            job.card,
            THREE.MathUtils.lerp(job.fromX, slide.x, t),
            THREE.MathUtils.lerp(job.fromZ, slide.z, t),
            THREE.MathUtils.lerp(job.fromY, slide.y, t),
            THREE.MathUtils.lerp(job.fromYaw, slide.yaw, t),
            1200,
          );
        } else if (job.phase === "drop") {
          const t = easeInOut(now, job.startMs, CYCLE_DROP_MS);
          applyCycleCardPose(
            job.card,
            drop.x,
            drop.z,
            THREE.MathUtils.lerp(slide.y, drop.y, t),
            drop.yaw,
            1190,
          );
        } else if (job.phase === "waitTuck") {
          applyCycleCardPose(
            job.card,
            drop.x,
            drop.z,
            drop.y,
            drop.yaw,
            4,
            true,
            false,
          );
        } else {
          const tuck = cycleTuckPose(state, job);
          const t = easeInOut(now, job.startMs, CYCLE_TUCK_MS);
          applyCycleCardPose(
            job.card,
            THREE.MathUtils.lerp(drop.x, tuck.x, t),
            THREE.MathUtils.lerp(drop.z, tuck.z, t),
            THREE.MathUtils.lerp(drop.y, tuck.y, t),
            THREE.MathUtils.lerp(drop.yaw, tuck.yaw, t),
            4,
            true,
            false,
          );
        }
      }

      if (!busy && state.liftT <= 0) {
        stackCycles.delete(state.stackId);
        layoutStack(state.stackId, true);
      }
    }
  }

  function easeInOut(now: number, startMs: number, durationMs: number): number {
    const t = THREE.MathUtils.clamp((now - startMs) / durationMs, 0, 1);
    return t * t * (3 - 2 * t);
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

  /** Where a card goes as soon as its trip is over. The space is reserved until then. */
  const plannedMoves = new Map<number, { x: number; z: number }>();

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
    setCharacterOpenDropTarget(null, null);
    hideItemCompare();
    hideLevelBlockTip();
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

  function selectedCards(): TableCard[] {
    return cards.filter((card) => selectedCardIds.has(card.instanceId));
  }

  function shouldMoveCurrentSelection(hit: TableCard): boolean {
    if (!isCardSelected(hit)) return false;
    if (selectedStacks().length > 1) return true;
    return selectionFromMarquee && selectedCards().length > 1;
  }

  function clearSelection(): void {
    selectedCardIds.clear();
    selectionFromMarquee = false;
  }

  function toggleStackSelection(stackId: number): void {
    const members = cardsInStack(stackId);
    const allSelected =
      members.length > 0 && members.every((card) => isCardSelected(card));
    selectionFromMarquee = false;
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

  function isKitMoving(card: TableCard): boolean {
    if (!kitMove) return false;
    return (
      kitMove.incoming.includes(card) ||
      kitMove.outgoing.includes(card) ||
      kitMove.cards.some((entry) => entry.card === card)
    );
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
          fromRotY: card.yaw,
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
        fromRotY: card.yaw,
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
      card.yaw = THREE.MathUtils.lerp(item.fromRotY, item.toRotY, fly);
      applyCardRestPose(card);
    }

    if (t >= 1) finishSnapBack();
  }

  function dropIsBlocked(slice: TableCard[]): boolean {
    const lead = slice[0];
    if (!lead) return false;
    const cell = gridCellAt(lead.group.position.x, lead.group.position.z);
    if (!cellAllowsDrop(cell.x, cell.z) || reservedFor(cell.x, cell.z, lead.stackId)) return true;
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
          cellAllowsDrop(destX, destZ) &&
          !reservedFor(destX, destZ, ignore) &&
          (occupied === null || joinOk),
      });
    }
    return moves;
  }

  function applyGroupDrop(moves: GroupDropMove[]): void {
    for (const move of moves) {
      if (move.joinId !== null) {
        finishStackCycleNow(move.joinId);
        joinSlice(move.cards, move.joinId);
        continue;
      }
      if (move.cards.length === 0) continue;
      for (const member of move.cards) {
        member.stackX = move.destX;
        member.stackZ = move.destZ;
      }
      layoutStack(move.stackId);
      for (const member of move.cards) combat.placed(member.instanceId);
    }
  }

  function catalogEntry(card: TableCard): CatalogCard | undefined {
    if (card.catalog) return card.catalog;
    return card.catalogId ? catalogCardById(card.catalogId) : undefined;
  }

  function bindCatalogCard(
    card: TableCard,
    catalogId: string,
  ): CatalogCard | undefined {
    const source = catalogCardById(catalogId);
    if (!source) return undefined;
    card.catalogId = catalogId;
    card.catalog = cloneCatalogCard(source);
    return card.catalog;
  }

  function kitSlotsFor(character: TableCard): TableCard[][] {
    const existing = kitLoadouts.get(character.instanceId);
    if (existing) return existing;
    const slots = CHARACTER_KIT_SLOTS.map(() => [] as TableCard[]);
    kitLoadouts.set(character.instanceId, slots);
    return slots;
  }

  /** Put a new item straight into its slot, without the flight. */
  function placeInKit(character: TableCard, itemId: string): void {
    const item = createTableCard({
      frontLabel: "",
      frontBg: "#2a2420",
      frontFg: "#e8d4b0",
      backLabel: "ITEM",
      x: character.stackX,
      z: character.stackZ,
    });
    const painted = paintCatalogOntoCard(item, itemId);
    stashCardFromBoard(item);
    const slotId = kitSlotIdForItem(item);
    if (!slotId) return;
    kitSlotsFor(character)[kitSlotIndex(slotId)] = [item];
    void painted.then(() => refreshCharacterOpen());
  }

  function kitSlotTop(cards: readonly TableCard[]): TableCard | null {
    return cards.length > 0 ? cards[cards.length - 1]! : null;
  }

  function kitFilledFor(character: TableCard): boolean[] {
    return kitSlotsFor(character).map((slot) => slot.length > 0);
  }

  function isSeatConfigLocation(card: TableCard): boolean {
    const entry = catalogEntry(card);
    return entry?.kind === "location" && locationHasSeatConfig(entry.location.id);
  }

  function seatModesFor(card: TableCard): ResourceSeatMode[] {
    const existing = productionSeatModes.get(card.instanceId);
    if (existing) return existing;
    const created = defaultProductionSeatModes();
    productionSeatModes.set(card.instanceId, created);
    return created;
  }

  function kitItemFromCard(card: TableCard | null): ItemCard | null {
    if (!card) return null;
    const entry = catalogEntry(card);
    return entry?.kind === "item" ? entry.item : null;
  }

  function kitItemsFor(character: TableCard): (ItemCard | null)[] {
    return kitSlotsFor(character).map((slot) => kitItemFromCard(kitSlotTop(slot)));
  }

  function kitAmmoCardsFor(character: TableCard): TableCard[] {
    const ammoIndex = kitSlotIndex("ammo");
    if (ammoIndex < 0) return [];
    return kitSlotsFor(character)[ammoIndex] ?? [];
  }

  function kitAmmoPacksFor(character: TableCard): ItemCard[] {
    return kitAmmoCardsFor(character)
      .map((card) => kitItemFromCard(card))
      .filter((item): item is ItemCard => item !== null);
  }

  function kitRangedCardFor(character: TableCard): TableCard | null {
    const rangedIndex = kitSlotIndex("ranged");
    if (rangedIndex < 0) return null;
    return kitSlotTop(kitSlotsFor(character)[rangedIndex] ?? []);
  }

  function kitRationsFor(character: TableCard): TableCard[] {
    const rationsIndex = kitSlotIndex("rations");
    if (rationsIndex < 0) return [];
    return kitSlotsFor(character)[rationsIndex] ?? [];
  }

  function kitRationsFoodValue(character: TableCard): number {
    return kitRationsFor(character).reduce((sum, card) => {
      return sum + foodValueOf(kitItemFromCard(card));
    }, 0);
  }

  function vitalsFor(character: TableCard): CharacterVitals {
    const existing = characterVitals.get(character.instanceId);
    if (existing) return existing;
    const entry = catalogEntry(character);
    const maxHealth =
      entry?.kind === "character" ? characterMaxHealth(entry.character) : 1;
    const created = createCharacterVitals(maxHealth);
    characterVitals.set(character.instanceId, created);
    return created;
  }

  function faceVitalsFor(character: TableCard) {
    const vitals = vitalsFor(character);
    return {
      health: vitals.health,
      maxHealth: vitals.maxHealth,
      hunger: vitals.hunger,
      rationsFoodValue: kitRationsFoodValue(character),
    };
  }

  function rationsStackCap(character: TableCard): number {
    const backpackIndex = kitSlotIndex("backpack");
    const backpack =
      backpackIndex >= 0
        ? kitItemFromCard(kitSlotTop(kitSlotsFor(character)[backpackIndex] ?? []))
        : null;
    const bonus =
      backpack?.id === "item.backpack.traveling-backpack"
        ? travelingBackpackBonuses(backpack.level).rations
        : backpack?.id === HIKING_PACK_ID
          ? HIKING_PACK_RATIONS
          : 0;
    return RATIONS_STACK_CAP + bonus;
  }

  function kitRationsCanStack(
    character: TableCard,
    occupants: readonly TableCard[],
    incoming: readonly TableCard[],
  ): boolean {
    if (incoming.length === 0) return false;
    if (
      incoming.some((card) => !isEdibleItem(kitItemFromCard(card))) ||
      occupants.some((card) => !isEdibleItem(kitItemFromCard(card)))
    ) {
      return false;
    }
    return occupants.length + incoming.length <= rationsStackCap(character);
  }

  function ammoCaliberOf(card: TableCard): string | null {
    const item = kitItemFromCard(card);
    return item && isAmmoItem(item) ? item.name : null;
  }

  function kitAmmoCanStack(
    occupants: readonly TableCard[],
    incoming: readonly TableCard[],
  ): boolean {
    if (incoming.length === 0) return false;
    const caliber = ammoCaliberOf(incoming[0]!);
    if (!caliber) return false;
    if (incoming.some((card) => ammoCaliberOf(card) !== caliber)) return false;
    if (occupants.length === 0) return incoming.length <= KIT_AMMO_STACK_CAP;
    if (occupants.some((card) => ammoCaliberOf(card) !== caliber)) return false;
    return occupants.length + incoming.length <= KIT_AMMO_STACK_CAP;
  }

  function kitSliceFitsSlot(
    slice: readonly TableCard[],
    slotId: CharacterKitSlotId,
    character?: TableCard,
  ): boolean {
    if (slice.length === 0) return false;
    if (slotId === "ammo") {
      if (!slice.every((card) => itemFitsKitSlot(card, "ammo"))) return false;
      const caliber = ammoCaliberOf(slice[0]!);
      return (
        Boolean(caliber) &&
        slice.every((card) => ammoCaliberOf(card) === caliber) &&
        slice.length <= KIT_AMMO_STACK_CAP
      );
    }
    if (slotId === "rations") {
      if (!slice.every((card) => itemFitsKitSlot(card, "rations"))) return false;
      const cap = character ? rationsStackCap(character) : RATIONS_STACK_CAP;
      return slice.length <= cap;
    }
    return slice.length === 1 && itemFitsKitSlot(slice[0]!, slotId);
  }

  /** Gear limit: a person equips items of their own level or lower. */
  function kitLevelBlock(
    character: TableCard,
    slice: readonly TableCard[],
  ): { title: string; detail: string } | null {
    const entry = catalogEntry(character);
    if (entry?.kind !== "character") return null;
    const level = entry.character.level;
    for (const card of slice) {
      const item = kitItemFromCard(card);
      if (!item || item.level <= level) continue;
      return {
        title: `Needs level ${item.level}`,
        detail: `${entry.character.name} is level ${level}. People can equip items of their own level or lower.`,
      };
    }
    return null;
  }

  /** Why the held item cannot go to the person under the pointer, if it is level. */
  function heldKitLevelBlock(
    slice: TableCard[],
  ): { title: string; detail: string } | null {
    const lead = slice[0];
    if (!lead) return null;
    if (isCharacterOpen() && pointerOverCharacterOpen(lastClientX, lastClientY)) {
      const slotId = characterOpenSlotAt(lastClientX, lastClientY);
      const id = openCharacterIdValue();
      const character = cards.find((card) => card.instanceId === id);
      if (!slotId || !character || !itemFitsKitSlot(lead, slotId)) return null;
      return kitLevelBlock(character, slice);
    }
    const character = characterUnderHeldDrop(slice);
    if (!character || !kitSlotIdForItem(lead)) return null;
    return kitLevelBlock(character, slice);
  }

  function kitSliceDropAllowed(
    character: TableCard,
    slice: readonly TableCard[],
    slotId: CharacterKitSlotId,
  ): boolean {
    if (!kitSliceFitsSlot(slice, slotId, character)) return false;
    if (kitLevelBlock(character, slice)) return false;
    const occupants = kitSlotsFor(character)[kitSlotIndex(slotId)] ?? [];
    if (occupants.length === 0) {
      if (slotId === "ammo") return slice.length <= KIT_AMMO_STACK_CAP;
      if (slotId === "rations") return slice.length <= rationsStackCap(character);
      return true;
    }
    if (slotId === "ammo" && kitAmmoCanStack(occupants, slice)) return true;
    if (slotId === "rations" && kitRationsCanStack(character, occupants, slice)) {
      return true;
    }
    if (
      slotId === "ammo" &&
      occupants.length > 0 &&
      slice.every((card) => ammoCaliberOf(card) === ammoCaliberOf(occupants[0]!))
    ) {
      return false;
    }
    if (slotId === "rations" && occupants.length > 0) return false;
    return slice.length === 1 || slotId === "ammo" || slotId === "rations";
  }

  function blitPaintedFront(
    card: TableCard,
    painted: HTMLCanvasElement,
  ): HTMLCanvasElement {
    const live = card.frontCanvas;
    if (!live || live === painted) return painted;
    if (live.width !== painted.width || live.height !== painted.height) {
      live.width = painted.width;
      live.height = painted.height;
    }
    const ctx = live.getContext("2d");
    if (!ctx) return painted;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, live.width, live.height);
    ctx.drawImage(painted, 0, 0);
    return live;
  }

  function applyCharacterFront(
    card: TableCard,
    canvas: HTMLCanvasElement,
    serial: number,
  ): void {
    if (generation !== boardGeneration) return;
    if (card.frontPaintSerial !== serial) return;
    card.frontCanvas = canvas;
    if (card.frontMat.map?.image === canvas) card.frontMat.map.needsUpdate = true;
    else applyCanvasTexture(card.frontMat, canvas);
    card.faceSerial += 1;
    if (!cardShowsBack(card)) refreshContactShade(card);
  }

  function paintCharacterFront(card: TableCard): void {
    const entry = catalogEntry(card);
    if (!entry || entry.kind !== "character") return;
    const serial = ++card.frontPaintSerial;
    void paintCharacterFace(entry.character, undefined, {
      openIconHover: card.openIconHover,
      kitFilled: kitFilledFor(card),
      kitItems: kitItemsFor(card),
      kitAmmoPacks: kitAmmoPacksFor(card),
      vitals: faceVitalsFor(card),
      attack: attackButtonFor(card),
    }).then((painted) => {
      if (generation !== boardGeneration) return;
      if (card.frontPaintSerial !== serial) return;
      applyCharacterFront(card, blitPaintedFront(card, painted), serial);
    });
  }

  /** XP ring and level number only. Falls back to a full front paint. */
  function paintCharacterXp(card: TableCard): void {
    const entry = catalogEntry(card);
    const canvas = card.frontCanvas;
    if (entry?.kind !== "character") return;
    if (!canvas) {
      paintCharacterFront(card);
      return;
    }
    void repaintCharacterXp(entry.character, canvas).then((done) => {
      if (generation !== boardGeneration || card.frontCanvas !== canvas) return;
      if (!done) {
        paintCharacterFront(card);
        return;
      }
      if (card.frontMat.map) card.frontMat.map.needsUpdate = true;
      card.faceSerial += 1;
    });
  }

  function paintCharacterBars(card: TableCard): void {
    const entry = catalogEntry(card);
    if (entry?.kind !== "character") return;
    const canvas = card.backMat.map?.image as unknown;
    if (
      !(canvas instanceof HTMLCanvasElement) ||
      !repaintCharacterBars(entry.character, canvas)
    ) {
      paintCharacterBackOnly(card);
      return;
    }
    card.backMat.map!.needsUpdate = true;
    card.growSheen.setBars(entry.character);
    card.faceSerial += 1;
  }

  function paintCharacterBackOnly(card: TableCard): void {
    const entry = catalogEntry(card);
    if (!entry || entry.kind !== "character") return;
    const serial = ++card.backPaintSerial;
    void paintCharacterBack(entry.character).then((canvas) => {
      if (generation !== boardGeneration) return;
      if (card.backPaintSerial !== serial) return;
      applyCanvasTexture(card.backMat, canvas);
      card.growSheen.setBars(entry.character);
      card.faceSerial += 1;
    });
  }

  /** Front only: the back never changes while goods are fed in. */
  function paintBlueprintFront(card: TableCard): void {
    const entry = catalogEntry(card);
    if (!entry || entry.kind !== "blueprint") return;
    const serial = ++card.frontPaintSerial;
    void paintBlueprintFace(entry.blueprint, undefined, {
      goodsHave: blueprintGoodsHave(card.instanceId),
    }).then((painted) => {
      if (generation !== boardGeneration) return;
      if (card.frontPaintSerial !== serial) return;
      applyCharacterFront(card, blitPaintedFront(card, painted), serial);
    });
  }

  function paintQuestFront(card: TableCard): void {
    const entry = catalogEntry(card);
    if (entry?.kind !== "quest") return;
    warmQuestScenes(entry.quest.scenes);
    const serial = ++card.frontPaintSerial;
    void paintQuestTask(entry.quest, questProgress(card.instanceId)).then((painted) => {
      if (generation !== boardGeneration) return;
      if (card.frontPaintSerial !== serial) return;
      applyCharacterFront(card, blitPaintedFront(card, painted), serial);
    });
  }

  function paintLocationFront(card: TableCard): void {
    const entry = catalogEntry(card);
    if (!entry || entry.kind !== "location") return;
    const serial = ++card.frontPaintSerial;
    void paintLocationFace(entry.location, undefined, {
      openIconHover: card.openIconHover,
    }).then((painted) => {
      if (generation !== boardGeneration) return;
      if (card.frontPaintSerial !== serial) return;
      applyCharacterFront(card, blitPaintedFront(card, painted), serial);
    });
  }

  function canvasFromCard(card: TableCard): HTMLCanvasElement | null {
    const image = card.frontMat.map?.image;
    return image instanceof HTMLCanvasElement ? image : null;
  }

  function kitFaceCanvas(card: TableCard): HTMLCanvasElement | null {
    return card.frontCanvas ?? canvasFromCard(card);
  }

  function refreshCharacterOpen(): void {
    const id = openCharacterIdValue();
    if (id === null) return;
    const character = cards.find((card) => card.instanceId === id);
    if (!character) {
      hideCharacterOpen();
      return;
    }
    const entry = catalogEntry(character);
    const name =
      entry?.kind === "character" ? entry.character.cardLabel : "CHARACTER";
    const quality =
      entry?.kind === "character" ? entry.character.quality : "good";
    const slots = kitSlotsFor(character);
    showCharacterOpen(
      character.instanceId,
      name,
      CHARACTER_KIT_SLOTS.map((slot, index) => {
        const occupants = slots[index] ?? [];
        const item = kitSlotTop(occupants);
        const stackCanvases = occupants
          .map((card) => kitFaceCanvas(card))
          .filter((canvas): canvas is HTMLCanvasElement => canvas !== null);
        return {
        id: slot.id,
        label: slot.label,
        canvas: item ? kitFaceCanvas(item) : null,
        stackCanvases,
      faceText: (() => {
        if (!item || !kitFaceCanvas(item)) return null;
        const entry = catalogEntry(item);
        if (!entry || entry.kind !== "item") return null;
        return {
          well: itemWell(entry.item),
          tipTitle: itemLevelTooltip(entry.item).title,
          tipDetail: itemLevelTooltip(entry.item).detail,
          iconZones: itemIconZones(entry.item),
        };
      })(),
        };
      }),
      quality,
      entry?.kind === "character" ? entry.character.frameSeries : undefined,
      entry?.kind === "character" ? entry.character.side : undefined,
    );
  }

  function stashCardFromBoard(card: TableCard): void {
    const index = cards.indexOf(card);
    if (index >= 0) cards.splice(index, 1);
    scene.remove(card.group);
    scene.remove(card.contactShade);
    layoutStack(card.stackId);
    selectedCardIds.delete(card.instanceId);
  }

  function removeBoardCard(card: TableCard): void {
    const stackId = card.stackId;
    if (isProductionOpen() && openProductionIdValue() === card.instanceId) {
      closeProductionSeats();
    }
    productionSeatModes.delete(card.instanceId);
    pathSpots.delete(card.instanceId);
    stashCardFromBoard(card);
    disposeJobOverlay(card.jobOverlay);
    if (cardsInStack(stackId).length > 0) layoutStack(stackId);
  }

  function returnCardToBoard(card: TableCard, near: TableCard): void {
    const pos = nearestEmptyCell(gridCellAt(near.stackX, near.stackZ), null);
    card.stackId = nextStackId++;
    card.stackIndex = 0;
    card.stackX = pos.x;
    card.stackZ = pos.z;
    card.group.position.set(pos.x, card.restY, pos.z);
    cards.push(card);
    scene.add(card.group);
    scene.add(card.contactShade);
    layoutStack(card.stackId);
  }

  function refreshProductionOpen(): void {
    const id = openProductionIdValue();
    if (id === null) return;
    const location = cards.find((card) => card.instanceId === id);
    if (!location || !isSeatConfigLocation(location)) {
      hideProductionOpen();
      return;
    }
    const entry = catalogEntry(location);
    if (!entry || entry.kind !== "location") {
      hideProductionOpen();
      return;
    }
    showProductionOpen(
      location.instanceId,
      entry.location.cardLabel,
      entry.location,
      seatModesFor(location),
      kitFaceCanvas(location),
    );
  }

  function closeProductionSeats(): void {
    hideProductionOpen();
  }

  function openProductionSeats(location: TableCard): void {
    hideCardZoom();
    if (isCharacterOpen()) closeCharacterKit();
    const entry = catalogEntry(location);
    if (!entry || entry.kind !== "location") return;
    showProductionOpen(
      location.instanceId,
      entry.location.cardLabel,
      entry.location,
      seatModesFor(location),
      kitFaceCanvas(location),
    );
  }

  function toggleProductionSeat(fieldIndex: number): void {
    const id = openProductionIdValue();
    if (id === null || fieldIndex === 4) return;
    const location = cards.find((card) => card.instanceId === id);
    if (!location) return;
    const modes = seatModesFor(location);
    const current = modes[fieldIndex] ?? "both";
    modes[fieldIndex] = cycleProductionSeatMode(current);
    refreshProductionOpen();
  }

  function openCharacterKit(character: TableCard): void {
    hideCardZoom();
    if (isProductionOpen()) closeProductionSeats();
    kitSlotsFor(character);
    const entry = catalogEntry(character);
    showCharacterOpen(
      character.instanceId,
      entry?.kind === "character" ? entry.character.cardLabel : "CHARACTER",
      [],
      entry?.kind === "character" ? entry.character.quality : "good",
      entry?.kind === "character" ? entry.character.frameSeries : undefined,
      entry?.kind === "character" ? entry.character.side : undefined,
    );
    refreshCharacterOpen();
  }

  function closeCharacterKit(): void {
    hideHeldCardOverlay();
    if (kitMove?.intoOpenKit) finishKitMove();
    hideCharacterOpen();
  }

  function hitOpenIconCard(): TableCard | null {
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
    const meshes = cards
      .filter(
        (card) =>
          !card.flipActive &&
          !cardShowsBack(card) &&
          !feedingCardIds.has(card.instanceId),
      )
      .map((card) => card.frontMesh);
    const hits = raycaster.intersectObjects(meshes, false);
    const hit = hits[0];
    if (!hit?.uv) return null;
    const card = hit.object.userData.tableCard as TableCard | undefined;
    if (!card) return null;
    const entry = catalogEntry(card);
    if (entry?.kind === "character") {
      if (isEnemy(card)) return null;
      return characterOpenIconHit(hit.uv.x, hit.uv.y) ? card : null;
    }
    if (entry?.kind === "location") {
      return locationOpenIconHit(entry.location, hit.uv.x, hit.uv.y) ? card : null;
    }
    return null;
  }

  function paintOpenIconState(card: TableCard, hover: boolean): void {
    if (card.openIconHover === hover) return;
    card.openIconHover = hover;
    if (catalogEntry(card)?.kind === "location") paintLocationFront(card);
    else paintCharacterFront(card);
  }

  function setOpenIconHover(card: TableCard | null): void {
    if (hoveredOpenIcon === card) {
      renderer.domElement.style.cursor = card ? "pointer" : "grab";
      return;
    }
    const prev = hoveredOpenIcon;
    hoveredOpenIcon = card;
    if (prev) paintOpenIconState(prev, false);
    if (card) paintOpenIconState(card, true);
    renderer.domElement.style.cursor = card ? "pointer" : "grab";
  }

  function kitSlotIndex(slotId: CharacterKitSlotId): number {
    return CHARACTER_KIT_SLOTS.findIndex((slot) => slot.id === slotId);
  }

  function kitSlotIdForItem(item: TableCard): CharacterKitSlotId | null {
    for (const slot of CHARACTER_KIT_SLOTS) {
      if (itemFitsKitSlot(item, slot.id)) return slot.id;
    }
    return null;
  }

  function heldItemOrigin(item: TableCard): { x: number; z: number } {
    const origin = originForCard(item);
    if (origin) return { x: origin.stackX, z: origin.stackZ };
    if (pickupOrigin) return { x: pickupOrigin.x, z: pickupOrigin.z };
    return { x: item.stackX, z: item.stackZ };
  }

  function placeCardOnMat(
    card: TableCard,
    x: number,
    z: number,
    ignoreStackId: number | null = null,
  ): void {
    const pos = nearestEmptyCell({ x, z }, ignoreStackId);
    card.stackId = nextStackId++;
    card.stackIndex = 0;
    card.stackX = pos.x;
    card.stackZ = pos.z;
    card.group.position.set(pos.x, card.restY, pos.z);
    cards.push(card);
    scene.add(card.group);
    scene.add(card.contactShade);
    layoutStack(card.stackId);
  }

  function settleKitMove(): void {
    finishKitMove();
  }

  function screenRectFromAabb(card: TableCard): ScreenRect {
    const aabb = cardScreenAabb(card);
    return {
      left: aabb.minX,
      top: aabb.minY,
      width: Math.max(1, aabb.maxX - aabb.minX),
      height: Math.max(1, aabb.maxY - aabb.minY),
    };
  }

  function screenRectFromDom(rect: DOMRect): ScreenRect {
    return {
      left: rect.left,
      top: rect.top,
      width: Math.max(1, rect.width),
      height: Math.max(1, rect.height),
    };
  }

  function placeKitFlyOverlay(overlay: HTMLCanvasElement, rect: ScreenRect): void {
    overlay.style.left = `${rect.left}px`;
    overlay.style.top = `${rect.top}px`;
    overlay.style.width = `${rect.width}px`;
    overlay.style.height = `${rect.height}px`;
  }

  function lerpScreenRect(from: ScreenRect, to: ScreenRect, t: number): ScreenRect {
    return {
      left: THREE.MathUtils.lerp(from.left, to.left, t),
      top: THREE.MathUtils.lerp(from.top, to.top, t),
      width: THREE.MathUtils.lerp(from.width, to.width, t),
      height: THREE.MathUtils.lerp(from.height, to.height, t),
    };
  }

  function rectsOverlap(a: ScreenRect, b: ScreenRect): boolean {
    return (
      a.left < b.left + b.width &&
      a.left + a.width > b.left &&
      a.top < b.top + b.height &&
      a.top + a.height > b.top
    );
  }

  function makeKitFlyOverlay(card: TableCard): HTMLCanvasElement | null {
    const source = canvasFromCard(card);
    if (!source) return null;
    const overlay = document.createElement("canvas");
    overlay.className = "character-open-kit-fly";
    overlay.width = source.width;
    overlay.height = source.height;
    overlay.getContext("2d")?.drawImage(source, 0, 0);
    document.body.appendChild(overlay);
    return overlay;
  }

  function hideBoardCard(card: TableCard): void {
    card.group.visible = false;
    card.contactShade.visible = false;
  }

  function showBoardCard(card: TableCard): void {
    card.group.visible = true;
    card.contactShade.visible = true;
  }

  function clearKitSlotFlies(move: KitMoveState): void {
    for (const fly of move.slotFlies) fly.overlay.remove();
    move.slotFlies = [];
    document.querySelectorAll(".character-open-kit-fly").forEach((node) => {
      node.remove();
    });
  }

  function kitSlotTargetRect(
    character: TableCard,
    slotIndex: number,
  ): ScreenRect | null {
    if (
      !isCharacterOpen() ||
      openCharacterIdValue() !== character.instanceId
    ) {
      return null;
    }
    const slotId = CHARACTER_KIT_SLOTS[slotIndex]?.id;
    if (!slotId) return null;
    const rect = characterOpenSlotRect(slotId);
    return rect ? screenRectFromDom(rect) : null;
  }

  function finishKitMove(): void {
    if (!kitMove) return;
    const move = kitMove;
    kitMove = null;
    clearKitSlotFlies(move);
    for (const incoming of move.incoming) {
      stashCardFromBoard(incoming);
      resetAbsorbLook(incoming);
      showBoardCard(incoming);
    }
    const slots = kitSlotsFor(move.character);
    if (move.stacking) {
      slots[move.slotIndex] = [...(slots[move.slotIndex] ?? []), ...move.incoming];
    } else {
      slots[move.slotIndex] = [...move.incoming];
    }
    if (move.outgoing.length > 0) {
      const lead = move.outgoing[move.outgoing.length - 1]!;
      const dest = move.cards.find((entry) => entry.card === lead);
      if (dest) {
        for (const outgoing of move.outgoing) {
          outgoing.group.position.set(dest.toX, dest.toY, dest.toZ);
          outgoing.yaw = dest.toRotY;
          applyCardRestPose(outgoing);
        }
      }
      for (const outgoing of move.outgoing) showBoardCard(outgoing);
      layoutStack(lead.stackId);
    }
    refreshCharacterOpen();
    paintCharacterFront(move.character);
  }

  function placeKitStackOnMat(
    stack: TableCard[],
    x: number,
    z: number,
    ignoreStackId: number | null,
  ): void {
    if (stack.length === 0) return;
    const lead = stack[0]!;
    placeCardOnMat(lead, x, z, ignoreStackId);
    for (let i = 1; i < stack.length; i++) {
      const card = stack[i]!;
      if (!cards.includes(card)) cards.push(card);
      scene.add(card.group);
      scene.add(card.contactShade);
      card.stackId = lead.stackId;
      card.stackX = lead.stackX;
      card.stackZ = lead.stackZ;
    }
    layoutStack(lead.stackId);
  }

  function kitCardsClear(
    ax: number,
    az: number,
    bx: number,
    bz: number,
  ): boolean {
    return (
      Math.abs(ax - bx) >= cardWidth + KIT_CLEAR_GAP ||
      Math.abs(az - bz) >= cardHeight + KIT_CLEAR_GAP
    );
  }

  function outgoingClearDelayMs(
    outgoing: KitMoveCard,
    character: TableCard,
  ): number {
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fly = easeInOutCubic(t);
      const x = THREE.MathUtils.lerp(outgoing.fromX, outgoing.toX, fly);
      const z = THREE.MathUtils.lerp(outgoing.fromZ, outgoing.toZ, fly);
      if (kitCardsClear(x, z, character.stackX, character.stackZ)) {
        return t * outgoing.durationMs;
      }
    }
    return outgoing.durationMs;
  }

  /** Face pixel to world. A card showing its back is entered at the center. */
  function facePointWorld(
    card: TableCard,
    spot: { cx: number; cy: number } | null,
  ): THREE.Vector3 {
    const front = spot && !cardShowsBack(card) ? spot : null;
    const local = new THREE.Vector3(
      front ? (front.cx / FRAME_FACE.width - 0.5) * cardWidth : 0,
      0,
      front ? (front.cy / FRAME_FACE.height - 0.5) * cardHeight : 0,
    );
    return card.group.localToWorld(local);
  }

  /** One card going into another: stays solid until it is on the icon, then sinks in. */
  function applyAbsorbPose(
    card: TableCard,
    from: AbsorbFrom,
    into: TableCard,
    spot: { cx: number; cy: number } | null,
    t: number,
  ): void {
    const target = facePointWorld(into, spot);
    const fly = easeInOutCubic(Math.min(1, t / ABSORB_TRAVEL));
    const sink = THREE.MathUtils.clamp(
      (t - ABSORB_TRAVEL) / (1 - ABSORB_TRAVEL),
      0,
      1,
    );
    card.group.position.set(
      THREE.MathUtils.lerp(from.x, target.x, fly),
      THREE.MathUtils.lerp(from.y, target.y + ABSORB_HOVER_Y, fly) +
        Math.sin(Math.PI * fly) * ABSORB_ARC,
      THREE.MathUtils.lerp(from.z, target.z, fly),
    );
    const scale =
      sink > 0
        ? THREE.MathUtils.lerp(ABSORB_ICON_SCALE, ABSORB_END_SCALE, sink)
        : THREE.MathUtils.lerp(1, ABSORB_ICON_SCALE, fly);
    card.group.scale.setScalar(scale);
    const opacity = 1 - sink * sink;
    setCardTransparent(card, true);
    card.frontMat.opacity = opacity;
    card.backMat.opacity = opacity;
    card.yaw = THREE.MathUtils.lerp(from.yaw, into.yaw, fly);
    applyCardRestPose(card);
    setCardRenderOrder(card, 80);
  }

  function resetAbsorbLook(card: TableCard): void {
    card.group.scale.set(1, 1, 1);
    card.frontMat.opacity = 1;
    card.backMat.opacity = 1;
  }

  function applyKitMoveCard(item: KitMoveCard, now: number, startMs: number): void {
    const card = item.card;
    const elapsed = now - startMs - item.delayMs;
    if (elapsed <= 0) {
      card.group.position.set(item.fromX, item.fromY, item.fromZ);
      card.yaw = item.fromRotY;
      applyCardRestPose(card);
      card.group.scale.set(1, 1, 1);
      return;
    }

    const t = Math.min(1, elapsed / item.durationMs);
    if (item.shrink && kitMove) {
      applyAbsorbPose(
        card,
        { x: item.fromX, y: item.fromY, z: item.fromZ, yaw: item.fromRotY },
        kitMove.character,
        {
          cx: CHARACTER_OPEN_ICON.left + CHARACTER_OPEN_ICON.size / 2,
          cy: CHARACTER_OPEN_ICON.top + CHARACTER_OPEN_ICON.size / 2,
        },
        t,
      );
      return;
    }
    const fly = easeInOutCubic(t);
    card.group.position.x = THREE.MathUtils.lerp(item.fromX, item.toX, fly);
    card.group.position.z = THREE.MathUtils.lerp(item.fromZ, item.toZ, fly);
    card.yaw = THREE.MathUtils.lerp(item.fromRotY, item.toRotY, fly);
    applyCardRestPose(card);

    const landStart = 0.82;
    const land =
      t < landStart ? 0 : easeInCubic((t - landStart) / (1 - landStart));
    const hoverY = Math.max(item.fromY, CARD_LIFT_Y * 0.55 + CARD_REST_Y * 0.45);
    card.group.position.y = THREE.MathUtils.lerp(hoverY, item.toY, land);
  }

  function kitMoveCardDone(item: KitMoveCard, now: number, startMs: number): boolean {
    return now - startMs - item.delayMs >= item.durationMs;
  }

  function kitSlotFlyDone(fly: KitSlotFly, now: number, startMs: number): boolean {
    return now - startMs - fly.delayMs >= fly.durationMs;
  }

  function applyKitSlotFly(fly: KitSlotFly, now: number, startMs: number): void {
    const elapsed = now - startMs - fly.delayMs;
    const to = fly.to ?? fly.from;
    if (elapsed <= 0) {
      placeKitFlyOverlay(fly.overlay, fly.from);
      return;
    }
    const t = Math.min(1, elapsed / fly.durationMs);
    placeKitFlyOverlay(fly.overlay, lerpScreenRect(fly.from, to, easeInOutCubic(t)));
  }

  function outgoingSlotClearDelayMs(
    from: ScreenRect,
    to: ScreenRect,
    slot: ScreenRect,
    durationMs: number,
  ): number {
    const steps = 30;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const fly = easeInOutCubic(t);
      if (!rectsOverlap(lerpScreenRect(from, to, fly), slot)) {
        return t * durationMs;
      }
    }
    return durationMs;
  }

  function updateKitMove(now: number): void {
    if (!kitMove) return;
    const move = kitMove;
    if (move.intoOpenKit) {
      if (!isCharacterOpen() || openCharacterIdValue() !== move.character.instanceId) {
        finishKitMove();
        return;
      }
      const liveSlot = kitSlotTargetRect(move.character, move.slotIndex);
      for (const fly of move.slotFlies) {
        if (move.incoming.includes(fly.card) && liveSlot) fly.to = liveSlot;
        applyKitSlotFly(fly, now, move.startMs);
      }
      if (move.slotFlies.every((fly) => kitSlotFlyDone(fly, now, move.startMs))) {
        finishKitMove();
      }
      return;
    }
    for (const item of move.cards) {
      applyKitMoveCard(item, now, move.startMs);
    }
    if (move.cards.every((item) => kitMoveCardDone(item, now, move.startMs))) {
      finishKitMove();
    }
  }

  function startOpenKitMove(
    character: TableCard,
    incoming: TableCard[],
    outgoing: TableCard[],
    slotIndex: number,
    origin: { x: number; z: number },
    stacking: boolean,
  ): boolean {
    const slotRect = kitSlotTargetRect(character, slotIndex);
    const slotId = CHARACTER_KIT_SLOTS[slotIndex]?.id;
    const leadIncoming = incoming[incoming.length - 1];
    if (!slotRect || !slotId || !leadIncoming) return false;

    const slotFlies: KitSlotFly[] = [];
    const cardsToMove: KitMoveCard[] = [];
    let incomingDelayMs = 0;

    for (const card of incoming) {
      const overlay = makeKitFlyOverlay(card);
      if (!overlay) {
        for (const fly of slotFlies) fly.overlay.remove();
        return false;
      }
      const from = screenRectFromAabb(card);
      hideBoardCard(card);
      placeKitFlyOverlay(overlay, from);
      slotFlies.push({
        card,
        overlay,
        from,
        to: slotRect,
        delayMs: 0,
        durationMs: KIT_MOVE_MS,
      });
    }

    if (outgoing.length > 0) {
      // Incoming still occupies its start cell until the drop-in finishes.
      placeKitStackOnMat(outgoing, origin.x, origin.z, leadIncoming.stackId);
      const flyOut = outgoing[outgoing.length - 1]!;
      const destX = flyOut.stackX;
      const destZ = flyOut.stackZ;
      flyOut.group.position.set(destX, flyOut.restY, destZ);
      flyOut.yaw = 0;
      applyCardRestPose(flyOut);
      const destRect = screenRectFromAabb(flyOut);
      const outgoingOverlay = makeKitFlyOverlay(flyOut);
      for (const card of outgoing) hideBoardCard(card);
      if (!stacking) clearCharacterOpenSlot(slotId);
      cardsToMove.push({
        card: flyOut,
        fromX: destX,
        fromZ: destZ,
        fromY: flyOut.restY,
        fromRotY: 0,
        toX: destX,
        toZ: destZ,
        toY: flyOut.restY,
        toRotY: 0,
        shrink: false,
        delayMs: 0,
        durationMs: KIT_MOVE_OUT_MS,
      });
      if (outgoingOverlay) {
        placeKitFlyOverlay(outgoingOverlay, slotRect);
        incomingDelayMs = outgoingSlotClearDelayMs(
          slotRect,
          destRect,
          slotRect,
          KIT_MOVE_OUT_MS,
        );
        slotFlies.push({
          card: flyOut,
          overlay: outgoingOverlay,
          from: slotRect,
          to: destRect,
          delayMs: 0,
          durationMs: KIT_MOVE_OUT_MS,
        });
      } else {
        flyOut.group.position.set(destX, flyOut.restY, destZ);
        showBoardCard(flyOut);
      }
    }

    for (const fly of slotFlies) {
      if (incoming.includes(fly.card)) fly.delayMs = incomingDelayMs;
    }

    kitMove = {
      character,
      incoming,
      outgoing,
      stacking,
      slotIndex,
      cards: cardsToMove,
      slotFlies,
      intoOpenKit: true,
      startMs: performance.now(),
    };
    return true;
  }

  function startKitMove(
    character: TableCard,
    incoming: TableCard[],
    outgoing: TableCard[],
    slotIndex: number,
    origin: { x: number; z: number },
    intoOpenKit: boolean,
    stacking: boolean,
  ): void {
    hideHeldCardOverlay();
    hideItemCompare();
    if (
      intoOpenKit &&
      startOpenKitMove(character, incoming, outgoing, slotIndex, origin, stacking)
    ) {
      return;
    }
    const leadIncoming = incoming[incoming.length - 1];
    if (!leadIncoming) return;
    const cardsToMove: KitMoveCard[] = [];
    const moving: TableCard[] = [];
    for (const incomingCard of incoming) {
      cardsToMove.push({
        card: incomingCard,
        fromX: incomingCard.group.position.x,
        fromZ: incomingCard.group.position.z,
        fromY: incomingCard.group.position.y,
        fromRotY: incomingCard.yaw,
        toX: character.stackX,
        toZ: character.stackZ,
        toY: CARD_REST_Y,
        toRotY: character.yaw,
        shrink: true,
        delayMs: 0,
        durationMs: KIT_ABSORB_MS,
      });
      moving.push(incomingCard);
    }

    if (outgoing.length > 0) {
      // Incoming still occupies its start cell until the fly-in finishes.
      placeKitStackOnMat(outgoing, origin.x, origin.z, leadIncoming.stackId);
      const flyOut = outgoing[outgoing.length - 1]!;
      const destX = flyOut.stackX;
      const destZ = flyOut.stackZ;
      flyOut.group.position.set(
        character.stackX,
        CARD_LIFT_Y,
        character.stackZ,
      );
      flyOut.yaw = character.yaw;
      applyCardRestPose(flyOut);
      const outgoingMove: KitMoveCard = {
        card: flyOut,
        fromX: character.stackX,
        fromZ: character.stackZ,
        fromY: CARD_LIFT_Y,
        fromRotY: character.yaw,
        toX: destX,
        toZ: destZ,
        toY: flyOut.restY,
        toRotY: 0,
        shrink: false,
        delayMs: 0,
        durationMs: KIT_MOVE_OUT_MS,
      };
      const delayMs = outgoingClearDelayMs(outgoingMove, character);
      for (const move of cardsToMove) move.delayMs = delayMs;
      cardsToMove.push(outgoingMove);
      moving.push(flyOut);
      for (const card of outgoing) {
        if (card !== flyOut) hideBoardCard(card);
      }
    }

    bringToTop(moving);
    kitMove = {
      character,
      incoming,
      outgoing,
      stacking,
      slotIndex,
      cards: cardsToMove,
      slotFlies: [],
      intoOpenKit: false,
      startMs: performance.now(),
    };
  }

  function characterSliceAcceptsDrop(
    character: TableCard,
    slice: readonly TableCard[],
  ): boolean {
    const lead = slice[0];
    if (!lead) return false;
    const slotId = kitSlotIdForItem(lead);
    if (!slotId) return false;
    if (slice.some((card) => kitSlotIdForItem(card) !== slotId)) return false;
    return kitSliceDropAllowed(character, slice, slotId);
  }

  function equipSliceOnCharacter(
    character: TableCard,
    slice: TableCard[],
  ): boolean {
    if (!characterSliceAcceptsDrop(character, slice)) return false;
    if (kitMove) return false;
    const lead = slice[0];
    if (!lead) return false;
    const slotId = kitSlotIdForItem(lead);
    if (!slotId) return false;
    const index = kitSlotIndex(slotId);
    if (index < 0) return false;
    const slots = kitSlotsFor(character);
    const occupants = slots[index] ?? [];
    const stacking =
      (slotId === "ammo" &&
        occupants.length > 0 &&
        kitAmmoCanStack(occupants, slice)) ||
      (slotId === "rations" &&
        occupants.length > 0 &&
        kitRationsCanStack(character, occupants, slice));
    const outgoing = stacking
      ? []
      : occupants.filter((card) => !slice.includes(card));
    const origin = heldItemOrigin(lead);
    kitDragFrom = null;
    const intoOpenKit =
      isCharacterOpen() && openCharacterIdValue() === character.instanceId;
    startKitMove(
      character,
      slice,
      outgoing,
      index,
      origin,
      intoOpenKit,
      stacking,
    );
    return true;
  }

  function tryPlaceHeldInKit(slice: TableCard[]): boolean {
    if (!isCharacterOpen() || slice.length === 0) return false;
    const slotId = characterOpenSlotAt(lastClientX, lastClientY);
    if (!slotId) return false;
    const characterId = openCharacterIdValue();
    const character = cards.find((card) => card.instanceId === characterId);
    if (!character || !kitSliceDropAllowed(character, slice, slotId)) return false;
    if (slice.some((card) => kitSlotIdForItem(card) !== slotId)) return false;
    return equipSliceOnCharacter(character, slice);
  }

  function characterUnderHeldDrop(slice: TableCard[]): TableCard | null {
    if (slice.length === 0) return null;
    const lead = slice[0];
    if (!lead || catalogEntry(lead)?.kind !== "item") return null;
    if (slice.some((card) => catalogEntry(card)?.kind !== "item")) return null;
    const hit = hitCard(true, slice);
    if (hit && catalogEntry(hit)?.kind === "character") {
      return isEnemy(hit) ? null : hit;
    }
    const cell = gridCellAt(lead.group.position.x, lead.group.position.z);
    const occupied = stackIdOnCell(cell.x, cell.z, lead.stackId);
    if (occupied === null) return null;
    const occupant = cardsInStack(occupied)[0];
    if (occupant && catalogEntry(occupant)?.kind === "character" && !isEnemy(occupant)) {
      return occupant;
    }
    return null;
  }

  function tryEquipHeldOnCharacter(slice: TableCard[]): boolean {
    const character = characterUnderHeldDrop(slice);
    if (!character || slice.length === 0) return false;
    return equipSliceOnCharacter(character, slice);
  }

  function occupiedKitCompare(
    slice: TableCard[],
  ): { equipped: TableCard; held: TableCard } | null {
    if (slice.length !== 1) return null;
    const held = slice[0];
    if (!held || catalogEntry(held)?.kind !== "item") return null;

    if (isCharacterOpen() && pointerOverCharacterOpen(lastClientX, lastClientY)) {
      const slotId = characterOpenSlotAt(lastClientX, lastClientY);
      if (!slotId || !itemFitsKitSlot(held, slotId)) return null;
      const characterId = openCharacterIdValue();
      const character = cards.find((card) => card.instanceId === characterId);
      if (!character) return null;
      const occupants = kitSlotsFor(character)[kitSlotIndex(slotId)] ?? [];
      if (slotId === "ammo" && kitAmmoCanStack(occupants, slice)) return null;
      if (
        slotId === "rations" &&
        kitRationsCanStack(character, occupants, slice)
      ) {
        return null;
      }
      const equipped = kitSlotTop(occupants);
      return equipped ? { equipped, held } : null;
    }

    const character = characterUnderHeldDrop(slice);
    if (!character) return null;
    const slotId = kitSlotIdForItem(held);
    if (!slotId) return null;
    const occupants = kitSlotsFor(character)[kitSlotIndex(slotId)] ?? [];
    if (slotId === "ammo" && kitAmmoCanStack(occupants, slice)) return null;
    if (
      slotId === "rations" &&
      kitRationsCanStack(character, occupants, slice)
    ) {
      return null;
    }
    const equipped = kitSlotTop(occupants);
    return equipped ? { equipped, held } : null;
  }

  let levelBlockTipOpen = false;

  function hideLevelBlockTip(): void {
    if (!levelBlockTipOpen) return;
    levelBlockTipOpen = false;
    hideCardTooltip(0);
  }

  function syncItemCompare(slice: TableCard[]): void {
    const block = heldKitLevelBlock(slice);
    if (block) {
      hideItemCompare();
      levelBlockTipOpen = true;
      showCardTooltipAt(lastClientX, lastClientY, block.title, block.detail);
      return;
    }
    hideLevelBlockTip();
    const pair = occupiedKitCompare(slice);
    if (!pair) {
      hideItemCompare();
      return;
    }
    const equipped = catalogEntry(pair.equipped);
    const held = catalogEntry(pair.held);
    if (!equipped || equipped.kind !== "item" || !held || held.kind !== "item") {
      hideItemCompare();
      return;
    }
    showItemCompare(
      lastClientX,
      lastClientY,
      equipped.item,
      held.item,
      cardScreenAabb(pair.held),
    );
  }

  function ejectKitSlot(slotId: CharacterKitSlotId): void {
    const characterId = openCharacterIdValue();
    const character = cards.find((card) => card.instanceId === characterId);
    if (!character) return;
    const slots = kitSlotsFor(character);
    const index = CHARACTER_KIT_SLOTS.findIndex((slot) => slot.id === slotId);
    const occupants = index >= 0 ? slots[index] : null;
    const item = occupants ? kitSlotTop(occupants) : null;
    if (!item || !occupants) return;
    occupants.pop();
    returnCardToBoard(item, character);
    refreshCharacterOpen();
    paintCharacterFront(character);
  }

  function hideHeldCardOverlay(): void {
    heldCardOverlay?.remove();
    heldCardOverlay = null;
    for (const card of overlayHiddenCards) {
      card.group.visible = true;
      card.contactShade.visible = true;
    }
    overlayHiddenCards = [];
  }

  function heldCardOverlapsKit(card: TableCard): boolean {
    const panel = document.querySelector(".character-open-panel");
    if (!panel) return false;
    const box = panel.getBoundingClientRect();
    const aabb = cardScreenAabb(card);
    return (
      aabb.maxX >= box.left &&
      aabb.minX <= box.right &&
      aabb.maxY >= box.top &&
      aabb.minY <= box.bottom
    );
  }

  function syncHeldCardOverlay(): void {
    const lead = heldCards[0];
    if (
      !dragging ||
      !lead ||
      heldCards.length !== 1 ||
      !isCharacterOpen() ||
      (!kitDragFrom &&
        !heldCardOverlapsKit(lead) &&
        !pointerOverCharacterOpen(lastClientX, lastClientY))
    ) {
      hideHeldCardOverlay();
      return;
    }
    const source = canvasFromCard(lead);
    if (!source) {
      hideHeldCardOverlay();
      return;
    }
    if (!heldCardOverlay) {
      const overlay = document.createElement("canvas");
      overlay.className = "character-open-held-card";
      overlay.width = source.width;
      overlay.height = source.height;
      overlay.getContext("2d")?.drawImage(source, 0, 0);
      document.body.appendChild(overlay);
      heldCardOverlay = overlay;
    }
    const aabb = cardScreenAabb(lead);
    heldCardOverlay.style.left = `${aabb.minX}px`;
    heldCardOverlay.style.top = `${aabb.minY}px`;
    heldCardOverlay.style.width = `${Math.max(1, aabb.maxX - aabb.minX)}px`;
    heldCardOverlay.style.height = `${Math.max(1, aabb.maxY - aabb.minY)}px`;
    if (!overlayHiddenCards.includes(lead)) {
      overlayHiddenCards.push(lead);
    }
    lead.group.visible = false;
    lead.contactShade.visible = false;
  }

  function restoreKitDragItem(slice: TableCard[]): boolean {
    const source = kitDragFrom;
    kitDragFrom = null;
    hideHeldCardOverlay();
    if (!source || slice.length !== 1 || slice[0] !== source.item) return false;
    const character = cards.find((card) => card.instanceId === source.characterId);
    if (!character) return false;
    const slots = kitSlotsFor(character);
    const index = CHARACTER_KIT_SLOTS.findIndex((slot) => slot.id === source.slotId);
    if (index < 0) return false;
    const occupants = slots[index] ?? [];
    if (source.slotId === "ammo") {
      if (occupants.length > 0 && !kitAmmoCanStack(occupants, [source.item])) {
        return false;
      }
    } else if (source.slotId === "rations") {
      if (
        occupants.length > 0 &&
        !kitRationsCanStack(character, occupants, [source.item])
      ) {
        return false;
      }
    } else if (occupants.length > 0) {
      return false;
    }
    stashCardFromBoard(source.item);
    occupants.push(source.item);
    slots[index] = occupants;
    refreshCharacterOpen();
    paintCharacterFront(character);
    return true;
  }

  function startKitItemDrag(slotId: CharacterKitSlotId, event: PointerEvent): void {
    const characterId = openCharacterIdValue();
    const character = cards.find((card) => card.instanceId === characterId);
    if (!character) return;
    const slots = kitSlotsFor(character);
    const index = CHARACTER_KIT_SLOTS.findIndex((slot) => slot.id === slotId);
    const occupants = index >= 0 ? slots[index] : null;
    const item = occupants ? kitSlotTop(occupants) : null;
    if (!item || !occupants) return;

    occupants.pop();
    paintCharacterFront(character);
    setPointerFromClient(event.clientX, event.clientY);
    let x = character.stackX;
    let z = character.stackZ;
    if (projectOntoTable()) {
      x = hitPoint.x;
      z = hitPoint.z;
    }
    item.stackId = nextStackId++;
    item.stackIndex = 0;
    item.stackX = x;
    item.stackZ = z;
    item.group.position.set(x, CARD_LIFT_Y, z);
    cards.push(item);
    scene.add(item.group);
    scene.add(item.contactShade);
    layoutStack(item.stackId);
    if (occupants.length === 0) clearCharacterOpenSlot(slotId);
    else refreshCharacterOpen();

    kitDragFrom = { characterId: character.instanceId, slotId, item };
    heldCards = [item];
    grabbedCard = item;
    dragging = true;
    groupMove = false;
    dragOffset.set(0, 0, 0);
    bringToTop(heldCards);
    showPickupMarker(item);
    renderer.domElement.style.cursor = "grabbing";
    followHeldCards();
    syncHeldCardOverlay();
  }

  function onKitSlotPointerDown(
    slotId: CharacterKitSlotId,
    event: PointerEvent,
  ): void {
    if (snapBack || kitMove || openingDropActive) return;
    kitPress = {
      slotId,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    downX = event.clientX;
    downY = event.clientY;
    lastClientX = event.clientX;
    lastClientY = event.clientY;
  }

  function stackKind(card: TableCard): "item" | "blueprint" | "unique" {
    const entry = catalogEntry(card);
    if (!entry) return "unique";
    if (entry.kind === "item") return "item";
    if (entry.kind === "blueprint") return "blueprint";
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
    if (target.length + slice.length > stackCap) return false;
    const kinds = [...target, ...slice].map(stackKind);
    if (kinds.some((kind) => kind === "unique")) return false;
    return kinds.every((kind) => kind === kinds[0]);
  }

  /** The card this space is kept for, when it is not one of the given stacks. */
  function reservedFor(
    x: number,
    z: number,
    ignoreStackId: number | ReadonlySet<number> | null,
  ): TableCard | null {
    for (const [id, spot] of plannedMoves) {
      if (!sameCell(spot.x, spot.z, x, z)) continue;
      const card = cardById(id);
      if (!card || card.stackId === ignoreStackId) continue;
      if (ignoreStackId instanceof Set && ignoreStackId.has(card.stackId)) continue;
      return card;
    }
    return null;
  }

  function nearestEmptyCell(
    origin: { x: number; z: number },
    ignoreStackId: number | null,
  ): { x: number; z: number } {
    if (
      cellAllowsDrop(origin.x, origin.z) &&
      stackIdOnCell(origin.x, origin.z, ignoreStackId) === null &&
      !reservedFor(origin.x, origin.z, ignoreStackId)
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
            stackIdOnCell(x, z, ignoreStackId) === null &&
            !reservedFor(x, z, ignoreStackId)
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

  function refreshContactShade(card: TableCard): void {
    const face = visibleFaceCanvas(card);
    if (!face) return;
    paintContactShadeFromFace(card.contactShadeCanvas, face, contactShadeMask);
    if (card.contactShadeMat.map) card.contactShadeMat.map.needsUpdate = true;
    card.contactShadeShowsBack = cardShowsBack(card);
  }

  function showCellMark(
    index: number,
    x: number,
    z: number,
    color: number,
    opacity = 0.92,
  ): void {
    const mark = ensureCellMark(index);
    mark.mat.opacity = opacity;
    mark.mesh.position.x = x;
    mark.mesh.position.z = z;
    mark.mesh.visible = true;
    mark.mat.color.setHex(color);
  }

  function kitSlotAcceptsDrop(slice: TableCard[], slotId: CharacterKitSlotId): boolean {
    const characterId = openCharacterIdValue();
    const character = cards.find((card) => card.instanceId === characterId);
    if (!character) return false;
    return kitSliceDropAllowed(character, slice, slotId);
  }

  function updateDropTarget(slice: TableCard[]): void {
    const lead = slice[0];
    if (!lead) {
      hideDropTarget();
      return;
    }
    syncItemCompare(slice);
    if (isProductionOpen() && pointerOverProductionOpen(lastClientX, lastClientY)) {
      hideDropTarget();
      return;
    }
    if (isCharacterOpen() && pointerOverCharacterOpen(lastClientX, lastClientY)) {
      snapJoinByStack.clear();
      for (const mark of cellMarks) {
        mark.mesh.visible = false;
      }
      const slotId = characterOpenSlotAt(lastClientX, lastClientY);
      if (!slotId) {
        setCharacterOpenDropTarget(null, null);
        return;
      }
      setCharacterOpenDropTarget(
        slotId,
        kitSlotAcceptsDrop(slice, slotId) ? "ok" : "blocked",
      );
      return;
    }
    setCharacterOpenDropTarget(null, null);
    if (slice.some(onTrip)) {
      const tip = tripTip(lead);
      levelBlockTipOpen = true;
      showCardTooltipAt(lastClientX, lastClientY, tip.title, tip.detail);
    } else if (showAttackPreview(slice)) return;
    const dropCharacter = characterUnderHeldDrop(slice);
    if (dropCharacter && slice[0]) {
      snapJoinByStack.clear();
      showCellMark(
        0,
        dropCharacter.stackX,
        dropCharacter.stackZ,
        characterSliceAcceptsDrop(dropCharacter, slice)
          ? DROP_STACK_OK
          : DROP_STACK_BLOCKED,
      );
      for (let i = 1; i < cellMarks.length; i++) {
        cellMarks[i].mesh.visible = false;
      }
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
      !cellAllowsDrop(cell.x, cell.z) || reservedFor(cell.x, cell.z, lead.stackId)
        ? DROP_STACK_BLOCKED
        : occupied === null
          ? needsCampEdge(lead) && atCampEdge(cell.x, cell.z)
            ? DROP_AT_EDGE
            : DROP_EMPTY
          : joinAllowed
            ? DROP_STACK_OK
            : DROP_STACK_BLOCKED,
    );
    const shooter = occupied === null ? heldPerson(slice) : null;
    const used = shooter ? showReach(shooter, cell, 1) : 1;
    for (let i = used; i < cellMarks.length; i++) {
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
    for (const card of slice) combat.placed(card.instanceId);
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
      setCardRenderOrder(card, 1000 + index);
    });
  }

  function applyCardRestPose(card: TableCard): void {
    CARD_YAW_QUAT.setFromAxisAngle(CARD_AXIS_Y, card.yaw);
    card.group.quaternion.copy(CARD_YAW_QUAT).multiply(card.flipQuat);
  }

  function captureCardFlipQuat(card: TableCard): void {
    CARD_YAW_QUAT.setFromAxisAngle(CARD_AXIS_Y, card.yaw);
    card.flipQuat.copy(CARD_YAW_QUAT).invert().multiply(card.group.quaternion);
    card.flipQuat.normalize();
  }

  function cardShowsBack(card: TableCard): boolean {
    CARD_FACE_NORMAL.set(0, 1, 0).applyQuaternion(card.group.quaternion);
    return CARD_FACE_NORMAL.y < 0;
  }

  /** Aim a face mesh so this landing orientation reads upright from above. */
  function orientFaceForLanding(
    mesh: THREE.Mesh,
    landingQuat: THREE.Quaternion,
  ): void {
    mesh.quaternion.copy(landingQuat).invert().multiply(CARD_FACE_REST_QUAT);
  }

  function visibleFaceCanvas(card: TableCard): HTMLCanvasElement | null {
    const map = cardShowsBack(card) ? card.backMat.map : card.frontMat.map;
    const image = map?.image;
    return image instanceof HTMLCanvasElement ? image : null;
  }

  function kitItemAtPointer(): TableCard | null {
    if (!isCharacterOpen()) return null;
    const slotId = characterOpenSlotAt(lastClientX, lastClientY);
    if (!slotId) return null;
    const characterId = openCharacterIdValue();
    const character = cards.find((card) => card.instanceId === characterId);
    if (!character) return null;
    const slots = kitSlotsFor(character);
    const index = CHARACTER_KIT_SLOTS.findIndex((slot) => slot.id === slotId);
    return index >= 0 ? kitSlotTop(slots[index] ?? []) : null;
  }

  function hitBackFace(): { card: TableCard; u: number; v: number } | null {
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
    const meshes = cards
      .filter(
        (card) =>
          !card.flipActive &&
          cardShowsBack(card) &&
          !feedingCardIds.has(card.instanceId),
      )
      .map((card) => card.backMesh);
    const hit = raycaster.intersectObjects(meshes, false)[0];
    if (!hit?.uv) return null;
    const card = hit.object.userData.tableCard as TableCard | undefined;
    if (!card) return null;
    return { card, u: hit.uv.x, v: hit.uv.y };
  }

  function hitFrontFace(): { card: TableCard; u: number; v: number } | null {
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
    const meshes = cards
      .filter(
        (card) =>
          !card.flipActive &&
          !cardShowsBack(card) &&
          !feedingCardIds.has(card.instanceId),
      )
      .map((card) => card.frontMesh);
    const hit = raycaster.intersectObjects(meshes, false)[0];
    if (!hit?.uv) return null;
    const card = hit.object.userData.tableCard as TableCard | undefined;
    if (!card) return null;
    return { card, u: hit.uv.x, v: hit.uv.y };
  }

  /** The ring the tooltip is describing now. */
  let ringTip: { cardId: number; title: string; detail: string } | null = null;

  /** The reserved space the tooltip is about. */
  let reservedTipId: number | null = null;

  function reservedAtPointer(): TableCard | null {
    if (plannedMoves.size === 0) return null;
    setPointerFromClient(lastClientX, lastClientY);
    if (!projectOntoTable()) return null;
    const cell = gridCellAt(hitPoint.x, hitPoint.z);
    return reservedFor(cell.x, cell.z, null);
  }

  function syncBoardCardTooltip(): void {
    ringTip = null;
    reservedTipId = null;
    statHover = null;
    if (
      heldCards.length > 0 ||
      dragging ||
      panning ||
      snapBack ||
      kitMove
    ) {
      hideCardTooltip();
      return;
    }
    if (pointerOverDomHotZone(lastClientX, lastClientY)) {
      return;
    }
    if (pointerOverBoardUi(lastClientX, lastClientY)) {
      hideCardTooltip();
      return;
    }
    const kept = hoveredCard ? null : reservedAtPointer();
    if (kept) {
      reservedTipId = kept.instanceId;
      const entry = catalogEntry(kept);
      showCardTooltipAt(
        lastClientX,
        lastClientY,
        `Reserved: ${entry ? catalogCardLabel(entry) : "a card"}`,
        "The card moves here when the timer runs out. Until then nothing else can be placed here.\nDrop the card on its old space to cancel.",
      );
      return;
    }
    if (hoveredCard && cardShowsBack(hoveredCard)) {
      const face = hitBackFace();
      const entry = face ? catalogEntry(face.card) : undefined;
      if (!face || face.card !== hoveredCard || entry?.kind !== "character") {
        hideCardTooltip();
        return;
      }
      const hit = characterBackSkillAtUv(face.u, face.v, entry.character);
      const tip = hit
        ? characterSkillTip(entry.character, hit.skillId)
        : null;
      if (!tip) {
        hideCardTooltip();
        return;
      }
      showCardTooltipAt(lastClientX, lastClientY, tip.title, tip.detail);
      return;
    }
    if (!hoveredCard || cardShowsBack(hoveredCard)) {
      hideCardTooltip();
      return;
    }
    const face = hitFrontFace();
    const entry = face ? catalogEntry(face.card) : undefined;
    if (!face || face.card !== hoveredCard || !entry) {
      hideCardTooltip();
      return;
    }
    const isCharacter = entry.kind === "character";
    const kit = isCharacter ? kitItemsFor(face.card) : [];
    const ammoPacks = isCharacter ? kitAmmoPacksFor(face.card) : [];
    const vitals = isCharacter ? faceVitalsFor(face.card) : undefined;
    const tip = catalogLevelHitUv(entry, face.u, face.v)
      ? catalogLevelTooltip(entry, kit, ammoPacks, vitals)
      : catalogIconTipUv(entry, face.u, face.v, {
          kit,
          ammoPacks,
          vitals,
          goodsHave:
            entry.kind === "blueprint" || entry.kind === "quest"
              ? blueprintGoodsHave(face.card.instanceId)
              : undefined,
        });
    if (isCharacter) {
      const key = characterStatAtUv(entry.character, face.u, face.v, { kit, ammoPacks, vitals });
      if (key) statHover = { card: face.card, key };
      if (tip && key && targetsByPerson.get(face.card.instanceId)?.kind === key) {
        renderer.domElement.style.cursor = "pointer";
        showCardTooltipAt(
          lastClientX,
          lastClientY,
          tip.title,
          `Click, then choose an enemy to attack.\n${tip.detail.split("\n", 1)[0]}`,
        );
        return;
      }
    }
    if (!tip) {
      const ring = jobRings.get(face.card.instanceId);
      if (!ring || !jobOverlayHitUv(ring.art, face.u, face.v)) {
        hideCardTooltip();
        return;
      }
      ringTip = { cardId: face.card.instanceId, title: ring.title, detail: ring.detail };
      showCardTooltipAt(lastClientX, lastClientY, ring.title, ring.detail);
      return;
    }
    showCardTooltipAt(lastClientX, lastClientY, tip.title, tip.detail);
  }

  function syncCardZoom(): void {
    const inspectTarget = hoveredCard ?? kitItemAtPointer();
    if (
      !isActionHeld("inspectCard") ||
      !inspectTarget ||
      heldCards.length > 0 ||
      dragging ||
      panning
    ) {
      hideCardZoom();
      return;
    }
    const canvas = hoveredCard
      ? visibleFaceCanvas(inspectTarget)
      : canvasFromCard(inspectTarget);
    if (!canvas) {
      hideCardZoom();
      return;
    }
    const face = hoveredCard && cardShowsBack(inspectTarget) ? "back" : "front";
    showCardZoomCanvas(
      canvas,
      `board:${inspectTarget.instanceId}:${inspectTarget.faceSerial}:${face}`,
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
    group.renderOrder = 10;
    frontMesh.renderOrder = 10;
    group.add(frontMesh);

    const backMesh = new THREE.Mesh(faceGeo, backMat);
    backMesh.rotation.x = Math.PI / 2;
    backMesh.position.y = -CARD_THICKNESS;
    backMesh.castShadow = false;
    backMesh.receiveShadow = false;
    backMesh.renderOrder = 10;
    group.add(backMesh);

    const contactShadeCanvas = document.createElement("canvas");
    const contactShadeTex = new THREE.CanvasTexture(contactShadeCanvas);
    contactShadeTex.colorSpace = THREE.SRGBColorSpace;
    contactShadeTex.generateMipmaps = false;
    contactShadeTex.minFilter = THREE.LinearFilter;
    contactShadeTex.magFilter = THREE.LinearFilter;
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

    const jobOverlay = createJobOverlay();
    group.add(jobOverlay.mesh);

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
      growSheen: createGrowSheen(backMat),
      aimRing,
      aimRingMat,
      jobOverlay,
      contactShade,
      contactShadeMat,
      contactShadeCanvas,
      contactShadeShowsBack: false,
      holdLight,
      restY,
      stackId: nextStackId++,
      stackIndex: 0,
      stackX: opts.x,
      stackZ: opts.z,
      yaw: 0,
      flipQuat: new THREE.Quaternion(),
      flipActive: false,
      flipStartMs: 0,
      flipFromY: restY,
      flipPeakY: CARD_FLIP_Y_SIDE,
      flipAxis: new THREE.Vector3(0, 0, 1),
      flipFromQuat: new THREE.Quaternion(),
      catalogId: null,
      catalog: null,
      paintSerial: 0,
      frontPaintSerial: 0,
      backPaintSerial: 0,
      faceSerial: 0,
      frontCanvas: null,
      openIconHover: false,
    };
    frontMesh.userData.tableCard = card;
    backMesh.userData.tableCard = card;
    cards.push(card);
    refreshContactShade(card);
    layoutStack(card.stackId);
    return card;
  }

  /** Without a card: the face of something that is not on the mat yet. */
  function paintEntryFront(
    entry: CatalogCard,
    card?: TableCard,
  ): Promise<HTMLCanvasElement> {
    switch (entry.kind) {
      case "location":
        return paintLocationFace(entry.location);
      case "item":
        return paintItemFace(entry.item);
      case "blueprint":
        return paintBlueprintFace(entry.blueprint, undefined, {
          goodsHave: card ? blueprintGoodsHave(card.instanceId) : {},
        });
      case "quest":
        return paintQuestTask(
          entry.quest,
          card ? questProgress(card.instanceId) : undefined,
        );
      case "character":
        return paintCharacterFace(
          entry.character,
          undefined,
          card && {
            kitFilled: kitFilledFor(card),
            kitItems: kitItemsFor(card),
            kitAmmoPacks: kitAmmoPacksFor(card),
            vitals: faceVitalsFor(card),
          },
        );
      default:
        return paintTemplateFace(entry.template);
    }
  }

  function paintCatalogOntoCard(
    card: TableCard,
    catalogId?: string,
  ): Promise<void> {
    const entry = catalogId
      ? bindCatalogCard(card, catalogId)
      : catalogEntry(card);
    if (!entry) return Promise.resolve();
    applyAimRingFit(card);
    const serial = ++card.paintSerial;
    const frontSerial = ++card.frontPaintSerial;
    const backSerial = ++card.backPaintSerial;
    const paint = paintEntryFront(entry, card);
    const paintBack =
      entry.kind === "character"
        ? paintCharacterBack(entry.character)
        : paintCardBack(entry, catalogBackLabel(entry));
    return Promise.all([paint, paintBack])
      .then(([canvas, backCanvas]) => {
        if (generation !== boardGeneration) return;
        if (card.paintSerial !== serial) return;
        if (card.backPaintSerial === backSerial) {
          applyCanvasTexture(card.backMat, backCanvas);
          if (entry.kind === "character") card.growSheen.setBars(entry.character);
        }
        if (card.frontPaintSerial === frontSerial) {
          card.frontCanvas = canvas;
          card.openIconHover = false;
          applyCanvasTexture(card.frontMat, canvas);
        }
        card.faceSerial += 1;
        refreshContactShade(card);
        if (isCharacterOpen()) refreshCharacterOpen();
        if (isProductionOpen()) refreshProductionOpen();
      })
      .catch((error: unknown) => {
        console.error(error);
      });
  }

  const kitLoadouts = new Map<number, TableCard[][]>();
  const productionSeatModes = new Map<number, ResourceSeatMode[]>();
  const characterVitals = new Map<number, CharacterVitals>();
  const characterReloads = new Map<number, CharacterReload>();
  let hungerHoursApplied = 0;

  const loc = options.startingLocation;
  const startCard = createTableCard({
    frontLabel: loc ? loc.cardLabel : "DUMMY",
    frontBg: loc ? loc.faceBg : "#d4b896",
    frontFg: loc ? loc.faceFg : "#3a2a1a",
    backLabel: loc ? "LOCATION" : "BACK",
    x: startX,
    z: 0,
  });
  if (loc) {
    void paintCatalogOntoCard(startCard, loc.id).then(() => {
      faceSettled = true;
      settleOpeningReady();
    });
  }

  if (openingDropActive) {
    startCard.group.visible = false;
    startCard.contactShade.visible = false;
  }

  let demoWorker: TableCard | null = null;
  if (loc) {
    demoWorker = createTableCard({
      frontLabel: playerCard()?.cardLabel ?? "MAYA",
      frontBg: "#2a2420",
      frontFg: "#e8d4b0",
      backLabel: "CHARACTER",
      x: startX + GRID_CELL_X,
      z: 0,
    });
    const itemId = playerItemId();
    if (itemId) placeInKit(demoWorker, itemId);
    void paintCatalogOntoCard(
      demoWorker,
      playerCard() ? PLAYER_CHARACTER_ID : "character.maya",
    );
    if (openingDropActive) {
      demoWorker.group.visible = false;
      demoWorker.contactShade.visible = false;
    }
  }

  function startingCardScreenRectLocal(): BoardScreenRect | null {
    camera.updateMatrixWorld();
    const halfW = cardWidth * 0.5;
    const halfH = cardHeight * 0.5;
    const corners = [
      new THREE.Vector3(startX - halfW, CARD_REST_Y, -halfH),
      new THREE.Vector3(startX + halfW, CARD_REST_Y, -halfH),
      new THREE.Vector3(startX - halfW, CARD_REST_Y, halfH),
      new THREE.Vector3(startX + halfW, CARD_REST_Y, halfH),
    ];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const corner of corners) {
      corner.project(camera);
      const x = (corner.x * 0.5 + 0.5) * window.innerWidth;
      const y = (-corner.y * 0.5 + 0.5) * window.innerHeight;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
    if (!Number.isFinite(minX) || maxX <= minX || maxY <= minY) return null;
    return { left: minX, top: minY, width: maxX - minX, height: maxY - minY };
  }

  function finishOpeningDrop(): void {
    openingDropActive = false;
    startCard.group.visible = true;
    startCard.group.position.y = startCard.restY;
    startCard.contactShade.visible = true;
    if (demoWorker) {
      demoWorker.group.visible = true;
      demoWorker.contactShade.visible = true;
    }
  }

  function playOpeningDrop(): Promise<void> {
    finishOpeningDrop();
    return Promise.resolve();
  }

  openingHooks = {
    ready: openingReady,
    drop: playOpeningDrop,
    screenRect: startingCardScreenRectLocal,
    settle: () => {
      window.clearTimeout(matTimeout);
      matSettled = true;
      faceSettled = true;
      settleOpeningReady();
      finishOpeningDrop();
    },
  };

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
  let pressedCards: TableCard[] = [];
  let pressHoldTimer = 0;
  let kitPress: {
    slotId: CharacterKitSlotId;
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null = null;
  let kitDragFrom: {
    characterId: number;
    slotId: CharacterKitSlotId;
    item: TableCard;
  } | null = null;
  let heldCardOverlay: HTMLCanvasElement | null = null;
  let overlayHiddenCards: TableCard[] = [];
  let hoveredCard: TableCard | null = null;
  let hoveredOpenIcon: TableCard | null = null;
  let pressedOpenIcon = false;
  let pressedAttackIcon = false;
  let panning = false;
  let marqueePending = false;
  let marqueeBoxing = false;
  let marqueeAdditive = false;
  const marqueeBase = new Set<number>();
  let grabbedCard: TableCard | null = null;

  function isHeld(card: TableCard): boolean {
    return heldCards.includes(card);
  }

  function cancelPressHold(): void {
    if (pressHoldTimer) {
      window.clearTimeout(pressHoldTimer);
      pressHoldTimer = 0;
    }
  }

  function clearPress(): void {
    cancelPressHold();
    pressedCards = [];
  }

  function beginPressLift(): void {
    if (heldCards.length > 0 || pressedCards.length === 0) return;
    cancelPressHold();
    const lead = pressedCards[0]!;
    const fixed = (card: TableCard) => isEnemy(card) || combat.rooted(card.instanceId);
    if (fixed(lead)) {
      clearPress();
      grabbedCard = null;
      return;
    }
    if (groupMove) {
      // Someone in a fight never leaves with a group.
      if (combat.locked(lead.instanceId) || onTrip(lead)) {
        groupMove = false;
        pressedCards = [lead];
      } else {
        pressedCards = pressedCards.filter(
          (card) => !fixed(card) && !onTrip(card) && !combat.locked(card.instanceId),
        );
      }
    }
    heldCards = pressedCards;
    bringToTop(heldCards);
    renderer.domElement.style.cursor = "grabbing";
  }
  let panMoved = false;
  let inspectCard: TableCard | null = null;
  let downX = 0;
  let downY = 0;
  const panLastHit = new THREE.Vector3();
  let lastClientX = window.innerWidth * 0.5;
  let lastClientY = window.innerHeight * 0.5;
  let lastPointerType = "";
  let pointerInsideWindow = false;
  let lastFrameMs = 0;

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
    selectionFromMarquee = selectedCardIds.size > 0;
  }

  function setPointerFromEvent(event: PointerEvent): void {
    lastClientX = event.clientX;
    lastClientY = event.clientY;
    lastPointerType = event.pointerType;
    pointerInsideWindow = true;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  }

  function setPointerFromClient(clientX: number, clientY: number): void {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  }

  function pointerOverBoardUi(clientX: number, clientY: number): boolean {
    const el = document.elementFromPoint(clientX, clientY);
    if (!el) return false;
    return el !== renderer.domElement && el.id !== "board-marquee" && el.id !== "hint";
  }

  function edgePanStrength(distToEdge: number, zone: number): number {
    if (zone <= 0 || distToEdge >= zone) return 0;
    const t = 1 - Math.max(0, distToEdge) / zone;
    // Ease in so the outer band stays gentle and speed climbs toward the border.
    return t * t;
  }

  function worldUnitsPerScreenPixel(): number {
    const halfFov = THREE.MathUtils.degToRad(camera.fov * 0.5);
    const visibleHeight = 2 * Math.tan(halfFov) * camHeight;
    return visibleHeight / Math.max(1, window.innerHeight);
  }

  function updateEdgePan(now: number): boolean {
    const dt =
      lastFrameMs > 0
        ? Math.min(EDGE_PAN_DT_MAX, Math.max(0, (now - lastFrameMs) * 0.001))
        : 0;
    lastFrameMs = now;

    const zoneSetting = loadSettings().edgePanDistancePx;
    if (zoneSetting <= 0 || dt <= 0) return false;
    if (lastPointerType !== "mouse") return false;
    if (!pointerInsideWindow && heldCards.length === 0) return false;
    if (panning || openingDropActive || debugHud.isOpen()) return false;
    // A story ends with the mouse wherever Skip was. The mat waits for it to move again.
    if (questOpening) questMouse = { x: lastClientX, y: lastClientY };
    if (questMouse) {
      if (Math.hypot(lastClientX - questMouse.x, lastClientY - questMouse.y) < 6) return false;
      questMouse = null;
    }
    if (pointerOverBoardUi(lastClientX, lastClientY)) return false;

    const zone = Math.min(
      zoneSetting,
      Math.max(0, Math.floor(Math.min(window.innerWidth, window.innerHeight) / 2) - 8),
    );
    if (zone <= 0) return false;

    const x = THREE.MathUtils.clamp(lastClientX, 0, window.innerWidth);
    const y = THREE.MathUtils.clamp(lastClientY, 0, window.innerHeight);
    let vx = 0;
    let vz = 0;
    vx -= edgePanStrength(x, zone);
    vx += edgePanStrength(window.innerWidth - x, zone);
    // Camera sits on +Z looking toward the table: screen-up is world -Z.
    vz -= edgePanStrength(y, zone);
    vz += edgePanStrength(window.innerHeight - y, zone);
    if (vx === 0 && vz === 0) return false;

    const mag = Math.hypot(vx, vz);
    if (mag > 1) {
      vx /= mag;
      vz /= mag;
    }

    const step =
      EDGE_PAN_SCREEN_PX_PER_SEC * worldUnitsPerScreenPixel() * dt;
    lookTarget.x += vx * step;
    lookTarget.z += vz * step;
    syncCamera();
    syncMatUnderView();
    return true;
  }

  function followHeldCards(): void {
    if (!dragging || heldCards.length === 0) return;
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

  function syncPointerAfterEdgePan(): void {
    setPointerFromClient(lastClientX, lastClientY);
    if (marqueeBoxing) {
      paintMarquee(lastClientX, lastClientY);
      applyMarqueeSelection(lastClientX, lastClientY);
      return;
    }
    if (dragging) {
      followHeldCards();
      return;
    }
    if (heldCards.length > 0 || panning || snapBack || kitMove) {
      if (dragging) syncHeldCardOverlay();
      return;
    }
    hoveredCard = hitCard(true);
    setOpenIconHover(hitOpenIconCard());
    syncCardZoom();
    syncBoardCardTooltip();
  }

  function projectOntoTable(): boolean {
    raycaster.setFromCamera(pointer, camera);
    return raycaster.ray.intersectPlane(tablePlane, hitPoint) !== null;
  }

  function hitCard(
    skipFlipping = false,
    ignore: TableCard[] = [],
  ): TableCard | null {
    camera.updateMatrixWorld();
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(pointer, camera);
    const skip = new Set(ignore);
    const meshes = cards
      .filter(
        (c) =>
          (!skipFlipping || !c.flipActive) &&
          !skip.has(c) &&
          !feedingCardIds.has(c.instanceId),
      )
      .flatMap((c) => [c.frontMesh, c.backMesh]);
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return null;
    const card = hits[0].object.userData.tableCard as TableCard | undefined;
    return card ?? null;
  }

  function pointerOverCanvas(event: PointerEvent): boolean {
    const rect = renderer.domElement.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      return false;
    }
    return !pointerOverBoardUi(event.clientX, event.clientY);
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

  function easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function startFlip(card: TableCard): void {
    const move =
      CARD_FLIP_MOVES[Math.floor(Math.random() * CARD_FLIP_MOVES.length)] ??
      CARD_FLIP_MOVES[0];
    card.flipActive = true;
    card.flipStartMs = performance.now();
    card.flipFromY = card.group.position.y;
    card.flipPeakY = move.peakY;
    card.flipAxis.copy(move.axis);
    card.flipFromQuat.copy(card.group.quaternion);
    CARD_FLIP_DELTA.setFromAxisAngle(card.flipAxis, Math.PI);
    CARD_LANDING_QUAT.copy(card.flipFromQuat).multiply(CARD_FLIP_DELTA);
    CARD_FACE_NORMAL.set(0, 1, 0).applyQuaternion(CARD_LANDING_QUAT);
    if (CARD_FACE_NORMAL.y < 0) {
      orientFaceForLanding(card.backMesh, CARD_LANDING_QUAT);
    } else {
      orientFaceForLanding(card.frontMesh, CARD_LANDING_QUAT);
    }
    renderer.domElement.style.cursor = "grab";
  }

  function updateFlip(now: number): void {
    for (const card of cards) {
      if (!card.flipActive) continue;

      const t = Math.min(1, (now - card.flipStartMs) / FLIP_DURATION_MS);
      let y: number;
      if (t < 0.12) {
        y = THREE.MathUtils.lerp(
          card.flipFromY,
          card.flipPeakY,
          easeOutQuad(t / 0.12),
        );
      } else if (t < 0.88) {
        y = card.flipPeakY;
      } else {
        const drop = easeInQuad((t - 0.88) / 0.12);
        y = THREE.MathUtils.lerp(card.flipPeakY, card.restY, drop);
        if (t > 0.96) {
          const bounce =
            Math.sin(((t - 0.96) / 0.04) * Math.PI) * 0.03 * (1 - drop);
          y += bounce;
        }
      }

      const rotT = easeInQuad(THREE.MathUtils.clamp((t - 0.08) / 0.72, 0, 1));
      card.group.position.y = y;
      CARD_FLIP_DELTA.setFromAxisAngle(card.flipAxis, Math.PI * rotT);
      card.group.quaternion.copy(card.flipFromQuat).multiply(CARD_FLIP_DELTA);

      if (t >= 1) {
        card.flipActive = false;
        card.group.position.y = card.restY;
        CARD_FLIP_DELTA.setFromAxisAngle(card.flipAxis, Math.PI);
        card.group.quaternion.copy(card.flipFromQuat).multiply(CARD_FLIP_DELTA);
        captureCardFlipQuat(card);
        applyCardRestPose(card);
        refreshContactShade(card);
      }
    }
  }

  function beginPan(): void {
    clearPress();
    heldCards = [];
    grabbedCard = null;
    hoveredCard = null;
    hideCardZoom();
    hideMarquee();
    inspectCard = null;
    panning = true;
    panMoved = false;
    panLastHit.copy(hitPoint);
    renderer.domElement.style.cursor = "grabbing";
  }

  function onPointerDown(event: PointerEvent): void {
    const panButton = event.button === 1 || event.button === 2;
    if (event.button !== 0 && !panButton) return;
    if (snapBack || kitMove || openingDropActive) return;
    if (questOpening) {
      questClick?.();
      return;
    }
    setPointerFromEvent(event);
    if (!projectOntoTable()) return;

    downX = event.clientX;
    downY = event.clientY;
    event.preventDefault();

    try {
      renderer.domElement.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic / already-captured pointers still drag via window listeners.
    }

    if (panButton) {
      const hit = event.button === 2 ? hitCard(true) : null;
      const entry = hit ? catalogEntry(hit) : undefined;
      if (hit && entry && catalogLevel(entry) != null) {
        inspectCard = hit;
        hoveredCard = null;
        hideCardZoom();
        hideCardTooltip(0);
        return;
      }
      beginPan();
      return;
    }

    cancelPendingStackFlip();

    const hit = hitCard(true);
    if (hit && isEnemy(hit) && !isActionHeld("multiSelect") && tryAttackPress(hit)) return;
    pressedAttackIcon = Boolean(hit && attackButtonAtPointer() === hit);
    if (!pressedAttackIcon) stopAiming();
    // A click that only lands on a card mid-flip should not start a marquee.
    if (!hit && hitCard()?.flipActive) return;

    pressedOpenIcon = Boolean(hit && hitOpenIconCard() === hit);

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
        clearPress();
        heldCards = [];
        renderer.domElement.style.cursor = "grab";
        return;
      }
      if (shouldMoveCurrentSelection(hit)) {
        const group = cardsInSelectedStacks();
        pressedCards = [hit, ...group.filter((card) => card !== hit)];
        groupMove = true;
      } else {
        // A plain click is for flip / pickup, not for selecting the whole pile.
        clearSelection();
        pressedCards = cardIsCycling(hit)
          ? cardsInStack(hit.stackId)
          : cardsFromHereUp(hit);
        groupMove = false;
      }
      heldCards = [];
      dragOffset.set(
        hit.group.position.x - hitPoint.x,
        0,
        hit.group.position.z - hitPoint.z,
      );
      cancelPressHold();
      pressHoldTimer = window.setTimeout(() => {
        pressHoldTimer = 0;
        beginPressLift();
      }, HOLD_LIFT_MS);
      renderer.domElement.style.cursor = "grab";
      return;
    }

    // Empty mat: drag a rectangle to select. Right/middle-drag still pans.
    clearPress();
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

    if (kitPress && event.pointerId === kitPress.pointerId && !kitPress.moved) {
      const dist = Math.hypot(
        event.clientX - kitPress.startX,
        event.clientY - kitPress.startY,
      );
      if (dist >= DRAG_THRESHOLD_PX) {
        kitPress.moved = true;
        startKitItemDrag(kitPress.slotId, event);
      }
    }

    if (
      (heldCards.length > 0 ||
        pressedCards.length > 0 ||
        panning ||
        inspectCard ||
        marqueePending ||
        marqueeBoxing) &&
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

    if (inspectCard) {
      const dx = event.clientX - downX;
      const dy = event.clientY - downY;
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;
      inspectCard = null;
      beginPan();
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

    if (pressedCards.length > 0 && heldCards.length === 0) {
      const pressDx = event.clientX - downX;
      const pressDy = event.clientY - downY;
      if (Math.hypot(pressDx, pressDy) < DRAG_THRESHOLD_PX) return;
      beginPressLift();
    }

    if (heldCards.length === 0) {
      if (snapBack) {
        hoveredCard = null;
        setOpenIconHover(null);
        hideCardZoom();
        hideCardTooltip(0);
        return;
      }
      hoveredCard = pointerOverCanvas(event) ? hitCard(true) : null;
      setOpenIconHover(pointerOverCanvas(event) ? hitOpenIconCard() : null);
      syncCardZoom();
      syncBoardCardTooltip();
      return;
    }

    const dx = event.clientX - downX;
    const dy = event.clientY - downY;
    if (!dragging && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      dragging = true;
      cancelPendingStackFlip();
      hideCardZoom();
      hideCardTooltip(0);
      const lead = heldCards[0];
      if (groupMove) {
        finishCyclesForCards(heldCards);
        showGroupPickupMarkers(heldCards);
      } else {
        if (lead) {
          finishStackCycleNow(lead.stackId);
          showPickupMarker(lead);
        }
        detachSlice(heldCards);
      }
      renderer.domElement.style.cursor = "grabbing";
    }

    followHeldCards();
    syncHeldCardOverlay();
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

    if (inspectCard) {
      const card = inspectCard;
      inspectCard = null;
      renderer.domElement.style.cursor = "grab";
      openDebugCardLevel(card, event.clientX, event.clientY);
      return;
    }

    if (panning) {
      // A right-click that never became a pan.
      const openMenu = event.type === "pointerup" && event.button === 2 && !panMoved;
      if (openMenu && projectOntoTable()) {
        debugSpot = { x: hitPoint.x, z: hitPoint.z };
        debugHud.openAt(event.clientX, event.clientY);
      }
      panning = false;
      panMoved = false;
      renderer.domElement.style.cursor = "grab";
      return;
    }

    if (kitPress && event.pointerId === kitPress.pointerId && !kitPress.moved) {
      const slotId = kitPress.slotId;
      kitPress = null;
      ejectKitSlot(slotId);
      renderer.domElement.style.cursor = "grab";
      return;
    }
    kitPress = null;

    if (heldCards.length === 0 && pressedCards.length === 0) return;

    const lifted = heldCards.length > 0;
    const slice = lifted ? heldCards : pressedCards;
    const lead = grabbedCard ?? slice[0];
    const wasDragging = dragging;
    const wasHoldLift = lifted && !dragging;
    const stacked = cardsInStack(lead.stackId).length > 1;
    const movingGroup = groupMove;
    const openFromIcon = pressedOpenIcon;
    pressedOpenIcon = false;
    const attackFromIcon = pressedAttackIcon;
    pressedAttackIcon = false;
    clearPress();
    heldCards = [];
    dragging = false;
    grabbedCard = null;

    if (wasHoldLift) {
      kitDragFrom = null;
      hideHeldCardOverlay();
      hideDropTarget();
      hidePickupMarker();
      if (movingGroup) {
        const stackIds = new Set(slice.map((card) => card.stackId));
        for (const stackId of stackIds) layoutStack(stackId, true);
      } else {
        layoutStack(lead.stackId, true);
      }
      renderer.domElement.style.cursor = "grab";
      return;
    }

    if (wasDragging) {
      hideDropTarget();
      if (tryPlaceHeldInKit(slice)) {
        hidePickupMarker();
        renderer.domElement.style.cursor = "grab";
        return;
      }
      if (pointerOverCharacterOpen(lastClientX, lastClientY)) {
        if (!restoreKitDragItem(slice)) {
          hideHeldCardOverlay();
          startSnapBack(slice);
        }
        hidePickupMarker();
        renderer.domElement.style.cursor = "grab";
        return;
      }
      if (pointerOverProductionOpen(lastClientX, lastClientY)) {
        hideHeldCardOverlay();
        startSnapBack(slice);
        hidePickupMarker();
        renderer.domElement.style.cursor = "grab";
        return;
      }
      if (tryEquipHeldOnCharacter(slice)) {
        hidePickupMarker();
        renderer.domElement.style.cursor = "grab";
        return;
      }
      if (!movingGroup && tryTripDrop(slice)) {
        renderer.domElement.style.cursor = "grab";
        return;
      }
      if (!movingGroup && tryCombatDrop(slice)) {
        renderer.domElement.style.cursor = "grab";
        return;
      }
      kitDragFrom = null;
      hideHeldCardOverlay();
      refreshCharacterOpen();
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
        finishStackCycleNow(snapId);
        joinSlice(slice, snapId);
      } else {
        placeSliceAsOwnStack(slice);
      }
      hidePickupMarker();
      renderer.domElement.style.cursor = "grab";
      return;
    }

    kitDragFrom = null;
    hideHeldCardOverlay();
    hideDropTarget();
    hidePickupMarker();
    layoutStack(lead.stackId, true);
    if (attackFromIcon) {
      aiming =
        aiming === lead.instanceId || !targetsByPerson.has(lead.instanceId)
          ? null
          : lead.instanceId;
      return;
    }
    if (openFromIcon && catalogEntry(lead)?.kind === "character") {
      openCharacterKit(lead);
      return;
    }
    if (openFromIcon && isSeatConfigLocation(lead)) {
      openProductionSeats(lead);
      return;
    }
    if (tryOpenQuest(lead)) return;
    const clickMs = performance.now();
    const isDoubleClick =
      lastClickStackId === lead.stackId &&
      clickMs - lastClickMs <= DOUBLE_CLICK_MS &&
      Math.hypot(event.clientX - lastClickX, event.clientY - lastClickY) <=
        DOUBLE_CLICK_SLOP_PX;
    lastClickMs = clickMs;
    lastClickX = event.clientX;
    lastClickY = event.clientY;
    lastClickStackId = lead.stackId;
    if (isDoubleClick && stacked) {
      lastClickMs = 0;
      lastClickStackId = null;
      cancelPendingStackFlip();
      requestStackCycle(lead.stackId);
      return;
    }
    if (!stacked && selectedStacks().length <= 1) {
      clearSelection();
      startFlip(lead);
      return;
    }
    if (
      stacked &&
      isStackTop(lead) &&
      selectedStacks().length <= 1 &&
      !cardIsCycling(lead) &&
      !lead.flipActive
    ) {
      clearSelection();
      scheduleStackFlip(lead);
    }
  }

  function cardTargetY(card: TableCard): number {
    if (isHeld(card)) return card.restY + CARD_LIFT_CLEARANCE;
    return card.restY;
  }

  function updateCardLift(): void {
    for (const card of cards) {
      if (
        card.flipActive ||
        isSnapping(card) ||
        isKitMoving(card) ||
        openingDropActive ||
        cardIsCycling(card) ||
        questLift?.card === card ||
        feedingCardIds.has(card.instanceId)
      ) {
        continue;
      }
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
      const lift =
        isHeld(card) ||
        card.flipActive ||
        isSnapping(card) ||
        isKitMoving(card) ||
        openingDropActive ||
        cardIsCycling(card) ||
        questLift?.card === card ||
        feedingCardIds.has(card.instanceId);
      card.frontMesh.castShadow = lift;
      card.backMesh.castShadow = lift;
    }
  }

  function syncContactShades(): void {
    for (const card of cards) {
      const airborne =
        card.flipActive ||
        isSnapping(card) ||
        isKitMoving(card) ||
        openingDropActive ||
        cardIsCycling(card) ||
        feedingCardIds.has(card.instanceId) ||
        card.group.position.y > card.restY + 0.04;
      const buried = card.stackIndex > 0 && !isHeld(card) && !airborne;
      const shade = card.contactShade;
      const pickedUp = questLift?.card === card && !card.group.visible;
      if (buried || pickedUp) {
        shade.visible = false;
        continue;
      }
      const liftT = THREE.MathUtils.clamp(
        (card.group.position.y - card.restY) / CARD_LIFT_CLEARANCE,
        0,
        1,
      );
      shade.visible = true;
      if (card.contactShadeShowsBack !== cardShowsBack(card)) {
        refreshContactShade(card);
      }
      shade.position.set(
        card.group.position.x,
        CONTACT_SHADE_Y,
        card.group.position.z,
      );
      shade.rotation.x = -Math.PI / 2;
      shade.rotation.y = card.yaw;
      shade.rotation.z = 0;
      const spread = (1 + liftT * 0.18) * card.group.scale.x;
      shade.scale.set(spread, spread, 1);
      card.contactShadeMat.opacity =
        CONTACT_SHADE_OPACITY *
        (1 - liftT * 0.72) *
        (card.flipActive ? 0.35 : 1) *
        card.frontMat.opacity;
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
      // A card in hand keeps full light. The rest dim a little at night.
      if (!held && terrain?.group.visible) faceTint.multiplyScalar(terrain.cardLight());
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

  function itemFitsKitSlot(
    card: TableCard,
    slotId: CharacterKitSlotId,
  ): boolean {
    const entry = catalogEntry(card);
    if (!entry || entry.kind !== "item") return false;
    if (slotId === "rations") return isEdibleItem(entry.item);
    const slotName = entry.item.slotLabel.split("·")[0]?.trim().toLowerCase() ?? "";
    return slotName === slotId;
  }

  function spawnCatalogCard(
    cardId: string,
    clientX?: number,
    clientY?: number,
    spot?: { x: number; z: number } | null,
  ): { card: TableCard; painted: Promise<void> } | null {
    const entry = catalogCardById(cardId);
    if (!entry) return null;
    let pos = spot
      ? nearestEmptyCell(gridCellAt(spot.x, spot.z), null)
      : nextSpawnPosition();
    if (clientX !== undefined && clientY !== undefined) {
      setPointerFromClient(clientX, clientY);
      if (projectOntoTable()) {
        pos = nearestEmptyCell(gridCellAt(hitPoint.x, hitPoint.z), null);
      }
    }
    const backLabel = catalogBackLabel(entry);
    const frontLabel = catalogCardLabel(entry);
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
    if (entry.kind === "character" && entry.character.side === "enemy") {
      bindCatalogCard(card, entry.id);
      armEnemy(card);
      return { card, painted: paintCatalogOntoCard(card) };
    }
    const painted = paintCatalogOntoCard(card, entry.id);
    return { card, painted };
  }

  /** A free space next to a card, straight sides first. Further out when all are taken. */
  function freeCellBeside(nearX: number, nearZ: number): { x: number; z: number } {
    for (const [dx, dz] of FOOD_ADJACENT) {
      const x = nearX + dx * GRID_CELL_X;
      const z = nearZ + dz * GRID_CELL_Z;
      if (cellAllowsDrop(x, z) && stackIdOnCell(x, z, null) === null && !reservedFor(x, z, null)) {
        return { x, z };
      }
    }
    return nearestEmptyCell(gridCellAt(nearX, nearZ), null);
  }

  function spawnFinishedLocation(
    locationId: string,
    level: number,
    nearX: number,
    nearZ: number,
  ): boolean {
    const entry = catalogCardById(locationId);
    if (!entry || entry.kind !== "location") return false;
    const pos = freeCellBeside(nearX, nearZ);
    const card = createTableCard({
      frontLabel: catalogCardLabel(entry),
      frontBg: entry.location.faceBg,
      frontFg: entry.location.faceFg,
      backLabel: catalogBackLabel(entry),
      x: pos.x,
      z: pos.z,
    });
    const bound = bindCatalogCard(card, entry.id);
    if (bound?.kind === "location") {
      card.catalog = withCatalogLevel(bound, level);
    }
    void paintCatalogOntoCard(card);
    return true;
  }

  function dropSpawnedCard(
    cardId: string,
    clientX: number,
    clientY: number,
  ): void {
    const overUi = pointerOverBoardUi(clientX, clientY);
    const slotId = characterOpenSlotAt(clientX, clientY);
    if (
      !slotId &&
      overUi &&
      !pointerOverCharacterOpen(clientX, clientY) &&
      !pointerOverProductionOpen(clientX, clientY)
    ) {
      return;
    }
    if (!slotId && pointerOverCharacterOpen(clientX, clientY)) return;
    if (pointerOverProductionOpen(clientX, clientY)) return;
    const spawned = spawnCatalogCard(cardId, clientX, clientY);
    if (!spawned || !slotId) return;
    void spawned.painted.then(() => {
      lastClientX = clientX;
      lastClientY = clientY;
      tryPlaceHeldInKit([spawned.card]);
    });
  }

  const debugCardLevel = mountDebugCardLevel(container);

  function openDebugCardLevel(
    card: TableCard,
    clientX: number,
    clientY: number,
  ): void {
    const entry = catalogEntry(card);
    if (!entry) return;
    const level = catalogLevel(entry);
    const range = catalogLevelRange(entry);
    if (level == null || !range) return;
    hideCardZoom();
    hideCardTooltip(0);
    const characterVitalsOpen = entry.kind === "character" ? vitalsFor(card) : null;
    const characterHealth = characterVitalsOpen
      ? {
          value: characterVitalsOpen.health,
          max: characterVitalsOpen.maxHealth,
        }
      : undefined;
    const characterHunger = characterVitalsOpen
      ? {
          value: characterVitalsOpen.hunger,
          max: HUNGER_MAX,
        }
      : undefined;
    debugCardLevel.open({
      clientX,
      clientY,
      name: catalogCardLabel(entry),
      level,
      range,
      health: characterHealth,
      hunger: characterHunger,
      onApply: (nextLevel, nextHealth, nextHunger) => {
        const live = catalogEntry(card);
        if (!live) return;
        card.catalog = withCatalogLevel(live, nextLevel);
        if (card.catalog.kind === "character") {
          const vitals = vitalsFor(card);
          const maxHealth = characterMaxHealth(card.catalog.character);
          const share = (nextHealth ?? vitals.health) / vitals.maxHealth;
          if (nextHealth != null) nextHealth = Math.round(share * maxHealth);
          characterVitals.set(card.instanceId, {
            ...vitals,
            maxHealth,
            health: Math.max(vitals.health > 0 ? 1 : 0, Math.round(share * maxHealth)),
          });
        }
        if (live.kind === "character" && (nextHealth != null || nextHunger != null)) {
          const vitals = vitalsFor(card);
          const health =
            nextHealth != null
              ? Math.min(vitals.maxHealth, Math.max(0, nextHealth))
              : vitals.health;
          if (health <= 0) {
            killCharacter(card);
            return;
          }
          const hunger =
            nextHunger != null
              ? Math.min(HUNGER_MAX, Math.max(0, Math.round(nextHunger)))
              : vitals.hunger;
          characterVitals.set(card.instanceId, { ...vitals, health, hunger });
          characterFaceKey.set(
            card.instanceId,
            `${health}:${hunger}:${kitRationsFoodValue(card)}:${vitals.eatRemainingMs > 0}`,
          );
        }
        void paintCatalogOntoCard(card);
      },
    });
  }

  function onDebugLevelPointerDown(event: PointerEvent): void {
    if (!debugCardLevel.isOpen()) return;
    if (debugCardLevel.contains(event.target)) return;
    debugCardLevel.close();
  }

  const simClock: SimClock = createSimClock();
  const contribFx = createContribFx({
    scene,
    cardWidth,
    cardHeight,
  });
  const seatFlowFx = createSeatFlowFx(scene, cardWidth, cardHeight);

  /** Debug only: multiplies XP, never work speed. */
  const XP_RATES = [1, 10, 100];
  let xpRate = 1;

  /** Where the debug menu was opened. Cards chosen there land here. */
  let debugSpot: { x: number; z: number } | null = null;

  const raidPanel = mountRaidPanel({
    host: container,
    onRaid: (plan) => {
      debugHud.close();
      startRaid(plan);
    },
    onArm: () => {
      debugHud.close();
      armCamp();
    },
    onRot: () => {
      debugHud.close();
      rotFood();
    },
    onClear: () => {
      debugHud.close();
      clearEnemies();
    },
  });

  const debugHud = mountDebugHud({
    host: container,
    combatPanel: raidPanel.panel,
    onSpawn: (cardId) => {
      spawnCatalogCard(cardId, undefined, undefined, debugSpot);
    },
    onDropSpawn: dropSpawnedCard,
    onCycleGround: () => {
      cycleGround();
    },
    onCycleTime: () => {
      if (terrain) debugHud.setTimeMode(terrain.cycleTime());
    },
    onCycleStackCap: () => {
      stackCap = stackCap >= STACK_CAP_MAX ? STACK_CAP_START : stackCap + 1;
      debugHud.setStackCap(stackCap);
    },
    onCycleClockSpeed: () => {
      debugHud.setClockSpeed(simClock.cycleSpeed());
    },
    xpRate,
    onCycleXpRate: () => {
      xpRate = XP_RATES[(XP_RATES.indexOf(xpRate) + 1) % XP_RATES.length]!;
      debugHud.setXpRate(xpRate);
    },
    onQuest: () => {
      const open = openQuestOnMat();
      if (open) {
        finishQuest(open, false);
        tryOpenQuest(open);
      } else {
        spawnCatalogCard(SHELTER_QUEST.id, undefined, undefined, debugSpot);
      }
    },
    contribFx: contribStyleLabel(contribFx.style()),
    onCycleContribFx: () => {
      debugHud.setContribFx(contribStyleLabel(contribFx.cycleStyle()));
    },
    getStats: () => {
      let sceneObjects = 0;
      scene.traverse(() => {
        sceneObjects += 1;
      });
      return {
        geometries: renderer.info.memory.geometries,
        textures: renderer.info.memory.textures,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        programs: renderer.info.programs?.length ?? 0,
        cardCount: cards.length,
        sceneObjects,
        canvasW: renderer.domElement.width,
        canvasH: renderer.domElement.height,
        pixelRatio: renderer.getPixelRatio(),
      };
    },
    camHeight,
    defaultHeight: CAM_HEIGHT_DEFAULT,
    stackCap,
    clockSpeed: simClock.speed(),
  });
  syncCardTextureFilters();
  bindCharacterOpen({
    onClose: closeCharacterKit,
    onSlotPointerDown: onKitSlotPointerDown,
  });
  const combatFx = createCombatFx(scene, container);
  const crumbleFx = createCrumbleFx(scene, cardWidth, cardHeight);
  bindProductionOpen({
    onClose: closeProductionSeats,
    onToggleSeat: toggleProductionSeat,
  });

  function onResize(): void {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    syncCamera();
    renderer.setSize(window.innerWidth, window.innerHeight);
    syncCardTextureFilters();
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (questOpening) {
      if (["Enter", " ", "Escape"].includes(event.key)) {
        event.preventDefault();
        questClick?.();
      }
      return;
    }
    if (event.code === "Space" || event.key === " ") {
      if (isBindingCapture()) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      toggleClockPause();
      return;
    }
    if (event.key === "Escape") {
      if (debugCardLevel.isOpen()) {
        debugCardLevel.close();
        return;
      }
      if (debugHud.isOpen()) {
        debugHud.close();
        return;
      }
      if (aiming !== null) {
        stopAiming();
        return;
      }
      if (isCharacterOpen()) {
        closeCharacterKit();
        return;
      }
      if (isProductionOpen()) {
        closeProductionSeats();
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
      camHeightMax(),
    );
    syncCamera();
    syncMatUnderView();
    debugHud.setZoom(camHeight);
    syncCardTextureFilters();
  }

  function onPointerLeave(): void {
    hoveredCard = null;
    setOpenIconHover(null);
    hideCardZoom();
    hideCardTooltip(0);
  }

  function onPointerOutWindow(event: PointerEvent): void {
    if (event.relatedTarget) return;
    pointerInsideWindow = false;
  }

  function onWindowBlur(): void {
    pointerInsideWindow = false;
  }

  function onContextMenu(event: Event): void {
    event.preventDefault();
  }

  function onSelectStart(event: Event): void {
    event.preventDefault();
  }

  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  renderer.domElement.addEventListener("pointerleave", onPointerLeave);
  renderer.domElement.addEventListener("contextmenu", onContextMenu);
  renderer.domElement.addEventListener("selectstart", onSelectStart);
  renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
  function onPointerCancel(event: PointerEvent): void {
    if (kitDragFrom || (kitPress && kitPress.moved)) return;
    inspectCard = null;
    onPointerUp(event);
  }

  window.addEventListener("pointerdown", onDebugLevelPointerDown, true);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerCancel);
  window.addEventListener("pointerout", onPointerOutWindow);
  window.addEventListener("blur", onWindowBlur);
  window.addEventListener("resize", onResize);
  window.addEventListener("keydown", onKeyDown);
  const unsubKeybinds = subscribeKeybinds(syncCardZoom);

  const clockHud = document.querySelector<HTMLElement>("#clock-hud");
  const btnPause = document.querySelector<HTMLButtonElement>("#btn-pause");
  const colonyClockEl = document.querySelector<HTMLElement>("#colony-clock");
  if (clockHud) clockHud.hidden = Boolean(options.openingDrop);

  function syncClockHud(): void {
    const paused = simClock.isPaused();
    if (btnPause) btnPause.textContent = paused ? "Play" : "Pause";
    if (colonyClockEl) colonyClockEl.textContent = simClock.colony().label;
    clockHud?.classList.toggle("is-paused", paused);
    container.classList.toggle("time-still", paused);
  }

  function toggleClockPause(): void {
    if (questOpening) return;
    simClock.togglePaused();
    syncClockHud();
  }

  btnPause?.addEventListener("click", toggleClockPause);
  syncClockHud();

  // ---- Trips: people out at a place beyond the camp ----

  /** Everyone out now, and the place they went to. */
  const awayTrips = new Map<number, Trip>();
  const tripPlaces = new Set<number>();

  function isAway(card: TableCard): boolean {
    return awayTrips.has(card.instanceId);
  }

  /** People who are out, and the place they are at. Neither moves before the trip is over. */
  function onTrip(card: TableCard): boolean {
    return isAway(card) || tripPlaces.has(card.instanceId);
  }

  function syncTrips(): void {
    // Read first: a lifted place only counts as standing there while it is listed as on a trip.
    const trips = production.trips();
    awayTrips.clear();
    tripPlaces.clear();
    for (const trip of trips) {
      tripPlaces.add(trip.locationInstanceId);
      for (const id of trip.crew) awayTrips.set(id, trip);
    }
    for (const [id, spot] of plannedMoves) {
      const card = cardById(id);
      if (!card) {
        plannedMoves.delete(id);
        continue;
      }
      if (onTrip(card) || isHeld(card) || isSnapping(card) || card.flipActive) continue;
      plannedMoves.delete(id);
      const to = nearestEmptyCell(spot, card.stackId);
      const { x, z } = card.group.position;
      card.stackX = to.x;
      card.stackZ = to.z;
      layoutStack(card.stackId, true);
      combat.placed(id);
      combatFx.slide(id, x, z, worldNow());
    }
  }

  function tripTip(card: TableCard): { title: string; detail: string } {
    return isAway(card)
      ? { title: "Away", detail: "Drop to reserve a space. They move there when they are back. Drop on the old space to cancel." }
      : { title: "People are out here", detail: "Drop to reserve a space. The card moves there when they are back. Drop on the old space to cancel." };
  }

  /** A card on a trip goes back where it was, and remembers where to go later. */
  function tryTripDrop(slice: TableCard[]): boolean {
    const lead = slice[0];
    if (!lead || !slice.some(onTrip)) return false;
    hideLevelBlockTip();
    kitDragFrom = null;
    hideHeldCardOverlay();
    const origin = heldItemOrigin(lead);
    const cell = gridCellAt(lead.group.position.x, lead.group.position.z);
    if (sameCell(cell.x, cell.z, origin.x, origin.z)) plannedMoves.delete(lead.instanceId);
    else if (slice.length === 1 && cellAllowsDrop(cell.x, cell.z)) {
      const to = nearestEmptyCell(cell, lead.stackId);
      // The space and everything nearer is taken: nothing changes.
      if (!sameCell(to.x, to.z, origin.x, origin.z)) plannedMoves.set(lead.instanceId, to);
    }
    startSnapBack(slice);
    return true;
  }

  type ReservedSlot = {
    group: THREE.Group;
    ghost: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
    edge: THREE.MeshBasicMaterial;
    ring: JobOverlay;
  };
  const reservedSlots = new Map<number, ReservedSlot>();
  const RESERVED_BLUE = 0x8fd0ff;

  function createReservedSlot(card: TableCard): ReservedSlot {
    const group = new THREE.Group();
    const edge = new THREE.MeshBasicMaterial({
      map: cellHighlightTex,
      color: RESERVED_BLUE,
      transparent: true,
      depthWrite: false,
    });
    const frame = new THREE.Mesh(cellHighlightGeo, edge);
    frame.position.y = 0.012;
    frame.renderOrder = 2;
    const ghost = new THREE.Mesh(
      card.frontMesh.geometry,
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.4, depthWrite: false }),
    );
    ghost.position.y = 0.015;
    ghost.renderOrder = 3;
    const ring = createJobOverlay();
    // On the ground: cards carried over the space hide it.
    ring.material.depthTest = true;
    ring.mesh.renderOrder = 4;
    ring.mesh.visible = true;
    for (const mesh of [frame, ghost]) {
      mesh.rotation.x = -Math.PI / 2;
      mesh.raycast = () => {};
    }
    group.add(frame, ghost, ring.mesh);
    scene.add(group);
    return { group, ghost, edge, ring };
  }

  function removeReservedSlot(id: number): void {
    const slot = reservedSlots.get(id);
    if (!slot) return;
    reservedSlots.delete(id);
    scene.remove(slot.group);
    slot.edge.dispose();
    slot.ghost.material.dispose();
    disposeJobOverlay(slot.ring);
  }

  /** A faint copy of the card, with the time until it gets there. */
  function syncReservedSlots(): void {
    for (const id of [...reservedSlots.keys()]) {
      if (!plannedMoves.has(id)) removeReservedSlot(id);
    }
    for (const [id, spot] of plannedMoves) {
      const card = cardById(id);
      const entry = card ? catalogEntry(card) : undefined;
      if (!card || !entry) continue;
      const slot = reservedSlots.get(id) ?? createReservedSlot(card);
      reservedSlots.set(id, slot);
      slot.group.position.set(spot.x, 0, spot.z);
      if (slot.ghost.material.map !== card.frontMat.map) {
        slot.ghost.material.map = card.frontMat.map;
        slot.ghost.material.needsUpdate = true;
      }
      const trip =
        awayTrips.get(id) ?? production.trips().find((entry) => entry.locationInstanceId === id);
      const art = entry.kind === "location" ? locationLayout(entry.location).art : characterOverlayArt(card);
      slot.ring.mesh.visible = Boolean(trip && art);
      if (!trip || !art) continue;
      layoutJobOverlay(slot.ring, slot.ghost, art, cardWidth, cardHeight);
      paintJobOverlay(slot.ring, trip.progress, trip.remainingMs, "away");
    }
    if (reservedTipId !== null && !plannedMoves.has(reservedTipId)) syncBoardCardTooltip();
  }

  const AWAY_SHADE = new THREE.Color(0.36, 0.42, 0.5);

  function shadeAwayCards(): void {
    for (const card of cards) {
      if (!isAway(card) || isHeld(card)) continue;
      card.frontMat.color.lerp(AWAY_SHADE, 0.55);
      card.backMat.color.lerp(AWAY_SHADE, 0.55);
    }
  }

  function plannedMoveLines(): Intent[] {
    return [...plannedMoves].flatMap(([id, to]): Intent[] => {
      const card = cardById(id);
      if (!card || isHeld(card) || isSnapping(card)) return [];
      // Up to the edge of the reserved space, so the timer on it stays readable.
      const dx = to.x - card.stackX;
      const dz = to.z - card.stackZ;
      const inside = Math.min(
        cardWidth / 2 / Math.max(Math.abs(dx), 0.001),
        cardHeight / 2 / Math.max(Math.abs(dz), 0.001),
      );
      if (inside >= 0.5) return [];
      const end = 1 - inside;
      return [{ id, goal: "move", fromX: card.stackX, fromZ: card.stackZ, toX: card.stackX + dx * end, toZ: card.stackZ + dz * end }];
    });
  }

  function pieceKind(card: TableCard): BoardPiece["kind"] {
    const entry = catalogEntry(card);
    if (!entry) return "other";
    if (entry.kind === "location") return "location";
    if (entry.kind === "character") {
      // Enemies, and people in a fight, take up a seat without working it.
      return isEnemy(card) || combat.engaged(card.instanceId) ? "other" : "character";
    }
    if (entry.kind === "item") return "item";
    return "other";
  }

  function productionPieces(): BoardPiece[] {
    return cards.map((card) => {
      const entry = catalogEntry(card);
      // A lifted card that is out on a trip still counts where it was: the lift only plans a move.
      const origin = onTrip(card) ? originForCard(card) : undefined;
      return {
        instanceId: card.instanceId,
        kind: pieceKind(card),
        catalogId: card.catalogId,
        location: entry?.kind === "location" ? entry.location : null,
        x: origin?.stackX ?? card.stackX,
        z: origin?.stackZ ?? card.stackZ,
        stackId: card.stackId,
        stackIndex: card.stackIndex,
        held: !onTrip(card) && (isHeld(card) || feedingCardIds.has(card.instanceId)),
      };
    });
  }

  function spawnProducedItem(
    catalogId: string,
    x: number,
    z: number,
    joinStackId: number | null,
  ): void {
    const entry = catalogCardById(catalogId);
    if (!entry) return;
    const card = createTableCard({
      frontLabel: catalogCardLabel(entry),
      frontBg: "#2a2420",
      frontFg: "#e8d4b0",
      backLabel: catalogBackLabel(entry),
      x,
      z,
    });
    if (joinStackId !== null) joinSlice([card], joinStackId);
    void paintCatalogOntoCard(card, entry.id);
  }

  /**
   * Production and engineering each skip people who are busy with the other.
   * The flag stops the two checks from calling each other forever when both
   * have a running job. An engineer on a running job stays with that job.
   */
  let readingEngineers = false;

  function productionWorkerReady(instanceId: number): boolean {
    readingEngineers = true;
    try {
      return !engineering.busyWorkers().includes(instanceId);
    } finally {
      readingEngineers = false;
    }
  }

  function characterOnBoard(
    instanceId: number,
  ): { card: TableCard; character: CharacterCard } | null {
    const card = cards.find((entry) => entry.instanceId === instanceId);
    const entry = card ? catalogEntry(card) : undefined;
    return card && entry?.kind === "character"
      ? { card, character: entry.character }
      : null;
  }

  function hungerSpeed(instanceId: number): number {
    const vitals = characterVitals.get(instanceId);
    return vitals ? workSpeedFactor(vitals.hunger) : 1;
  }

  /** Contribution of one person: hunger, then the skill the job uses. */
  function personWorkSpeed(
    instanceId: number,
    skillId: CharacterSkillId | null,
  ): number {
    const person = skillId ? characterOnBoard(instanceId) : null;
    const skill =
      person && skillId ? skillSpeedFactor(person.character, skillId) : 1;
    return hungerSpeed(instanceId) * woundFactor(instanceId) * skill;
  }

  const GROWTH_FLUSH_MS = 250;
  let growthFlushedAt = 0;
  let tickWork: { id: number; skillId: CharacterSkillId; ms: number }[] = [];
  /** Work since the last flush, in ms: person → skill → time. */
  const pendingWork = new Map<number, Map<CharacterSkillId, number>>();
  const growthBackKey = new Map<number, string>();

  function noteWork(
    instanceId: number,
    skillId: CharacterSkillId | null,
    dtMs: number,
  ): void {
    if (!skillId) return;
    tickWork.push({ id: instanceId, skillId, ms: dtMs });
  }

  /**
   * A person between two sites staffs both, but a minute still teaches one
   * minute. Skill speed stays out of XP, so good workers do not snowball.
   */
  function bankTickWork(): void {
    if (tickWork.length === 0) return;
    const jobsPer = new Map<number, number>();
    for (const work of tickWork) {
      jobsPer.set(work.id, (jobsPer.get(work.id) ?? 0) + 1);
    }
    for (const work of tickWork) {
      const ms = (work.ms * hungerSpeed(work.id)) / jobsPer.get(work.id)!;
      const skills = pendingWork.get(work.id) ?? new Map();
      skills.set(work.skillId, (skills.get(work.skillId) ?? 0) + ms);
      pendingWork.set(work.id, skills);
    }
    tickWork = [];
  }

  /** The neighbor with the most Leadership. Only the best one counts. */
  function leaderBeside(card: TableCard): TableCard | null {
    let best: TableCard | null = null;
    let bestScore = 0;
    for (const [dx, dz] of WORKER_SEATS) {
      const top = cellCardsAt(
        card.stackX + dx * GRID_CELL_X,
        card.stackZ + dz * GRID_CELL_Z,
      ).at(-1);
      const entry = top ? catalogEntry(top) : undefined;
      if (!top || entry?.kind !== "character" || pieceKind(top) !== "character") continue;
      const score = skillScore(entry.character, "leadership");
      if (score > bestScore) {
        best = top;
        bestScore = score;
      }
    }
    return best;
  }

  function growCharacter(
    card: TableCard,
    gains: ReadonlyMap<CharacterSkillId, number>,
  ): void {
    const entry = catalogEntry(card);
    if (entry?.kind !== "character") return;
    const before = entry.character;
    let character = before;
    const ups: GrowthUps = { level: null, groups: [], skills: [] };
    for (const [skillId, minutes] of gains) {
      const next = applyWork(character, skillId, minutes);
      character = next.card;
      ups.level = next.ups.level ?? ups.level;
      ups.groups.push(...next.ups.groups);
      ups.skills.push(...next.ups.skills);
    }
    if (character === before) return;

    const vitals = vitalsFor(card);
    card.catalog = { ...entry, character };
    const healthGain = characterMaxHealth(character) - characterMaxHealth(before);
    if (healthGain > 0) {
      characterVitals.set(card.instanceId, {
        ...vitals,
        maxHealth: vitals.maxHealth + healthGain,
        // Learning something does not get anyone back on their feet.
        health: vitals.health > 0 ? vitals.health + healthGain : 0,
      });
    }

    const backKey = [
      ...Object.values(character.groupProgress ?? {}).map((p) => Math.floor(p * 20)),
      ...Object.values(character.skillProgress ?? {}).map((p) => Math.floor(p * 20)),
    ].join(":");
    const backChanged = growthBackKey.get(card.instanceId) !== backKey;
    growthBackKey.set(card.instanceId, backKey);

    const ringMoved =
      character.level !== before.level ||
      Math.floor(character.xpProgress * 100) !==
        Math.floor(before.xpProgress * 100);
    if (character.quality !== before.quality) {
      void paintCatalogOntoCard(card);
    } else {
      if (healthGain > 0) paintCharacterFront(card);
      else if (ringMoved) paintCharacterXp(card);
      if (ups.groups.length > 0 || ups.skills.length > 0) {
        paintCharacterBackOnly(card);
      } else if (backChanged) {
        paintCharacterBars(card);
      }
    }
    if (ups.level != null || ups.groups.length > 0 || ups.skills.length > 0) {
      const box = cardScreenAabb(card);
      growthFx.show((box.minX + box.maxX) / 2, box.minY, ups);
    }
  }

  function tickGrowth(now: number): void {
    bankTickWork();
    if (pendingWork.size === 0 || now - growthFlushedAt < GROWTH_FLUSH_MS) return;
    growthFlushedAt = now;
    const gains = new Map<
      number,
      { card: TableCard; skills: Map<CharacterSkillId, number> }
    >();
    const add = (card: TableCard, skillId: CharacterSkillId, minutes: number) => {
      const gain = gains.get(card.instanceId) ?? { card, skills: new Map() };
      gain.skills.set(skillId, (gain.skills.get(skillId) ?? 0) + minutes);
      gains.set(card.instanceId, gain);
      card.growSheen.mark(skillId, now);
    };
    for (const [id, skills] of pendingWork) {
      const worker = characterOnBoard(id);
      if (!worker) continue;
      const leaderCard = leaderBeside(worker.card);
      const leader = leaderCard ? characterOnBoard(leaderCard.instanceId) : null;
      const boost = leader ? leadershipXpFactor(leader.character) : 1;
      for (const [skillId, ms] of skills) {
        const minutes = (ms / 60_000) * xpRate;
        add(worker.card, skillId, minutes * boost);
        if (leader) {
          add(leader.card, "leadership", minutes * GROWTH.leadershipXpShare);
        }
      }
    }
    pendingWork.clear();
    for (const gain of gains.values()) growCharacter(gain.card, gain.skills);
  }

  const production: ProductionSim = createProductionSim({
    pieces: productionPieces,
    stackCap: () => stackCap,
    cellAllows: cellAllowsDrop,
    spawnItem: spawnProducedItem,
    removePiece: (instanceId) => {
      const card = cards.find((entry) => entry.instanceId === instanceId);
      if (card) removeBoardCard(card);
    },
    workerReady: productionWorkerReady,
    reserved: (x, z) => reservedFor(x, z, null) !== null,
    canSetOff: (instanceId) => !combatOn || !combat.threatened(instanceId),
    locationReachable: (instanceId) => {
      const card = cards.find((entry) => entry.instanceId === instanceId);
      return !card || locationReachable(card);
    },
    workerSpeed: (instanceId, location) =>
      personWorkSpeed(instanceId, locationWorkSkill(location.id)),
    onWork: (instanceId, location, dtMs) =>
      noteWork(instanceId, locationWorkSkill(location.id), dtMs),
    seatMode: (instanceId, dx, dz) =>
      productionSeatModeAt(
        productionSeatModes.get(instanceId) ?? defaultProductionSeatModes(),
        dx,
        dz,
      ),
  });

  const engineering: EngineeringSim = createEngineeringSim({
    pieces: productionPieces,
    cellAllows: cellAllowsDrop,
    removePiece: (instanceId) => {
      const card = cards.find((entry) => entry.instanceId === instanceId);
      if (card) removeBoardCard(card);
    },
    workerSpeed: (instanceId) => personWorkSpeed(instanceId, "engineering"),
    onWork: (instanceId, dtMs) => noteWork(instanceId, "engineering", dtMs),
    blueprintFor: (instanceId) => {
      const card = cards.find((entry) => entry.instanceId === instanceId);
      const entry = card ? catalogEntry(card) : undefined;
      return entry ? workPlanFor(entry) : null;
    },
    finishQuest: (instanceId) => {
      const card = cardById(instanceId);
      if (card) finishQuest(card);
    },
    characterLevel: (instanceId) => {
      const card = cards.find((entry) => entry.instanceId === instanceId);
      const entry = card ? catalogEntry(card) : undefined;
      return entry?.kind === "character" ? entry.character.level : 1;
    },
    itemLevel: (instanceId) => {
      const card = cards.find((entry) => entry.instanceId === instanceId);
      const entry = card ? catalogEntry(card) : undefined;
      return entry?.kind === "item" ? entry.item.level : 1;
    },
    locationBusyWorkers: () =>
      readingEngineers ? [] : production.busyWorkers(),
    setUsesLeft: (instanceId, usesLeft) => {
      const card = cards.find((entry) => entry.instanceId === instanceId);
      const live = card ? catalogEntry(card) : undefined;
      if (!card || !live || live.kind !== "blueprint") return;
      card.catalog = {
        ...live,
        blueprint: { ...live.blueprint, usesLeft },
      };
    },
    spawnLocation: (locationId, level, nearX, nearZ) =>
      spawnFinishedLocation(locationId, level, nearX, nearZ),
    clearLand: (nearX, nearZ) => {
      if (!terrain) return false;
      terrain.growLand(nearX, nearZ);
      return true;
    },
    raiseStackCap: (amount) => {
      stackCap = Math.min(STACK_CAP_MAX, stackCap + Math.max(0, amount));
      debugHud.setStackCap(stackCap);
    },
  });

  /** Blueprints and open quests take goods and work the same way. */
  function workPlanFor(entry: CatalogCard): WorkPlan | null {
    if (entry.kind === "blueprint") return entry.blueprint;
    return entry.kind === "quest" ? questPlan(entry.quest) : null;
  }

  const blueprintGoodsKeys = new Map<number, string>();

  function blueprintGoodsHave(instanceId: number): Record<string, number> {
    const view = engineering
      .jobs()
      .find((job) => job.blueprintInstanceId === instanceId);
    if (!view) return {};
    return Object.fromEntries(view.goods.map((good) => [good.itemId, good.have]));
  }

  function syncBlueprintFaces(): void {
    const live = new Set<number>();
    for (const view of engineering.jobs()) {
      live.add(view.blueprintInstanceId);
      const card = cards.find(
        (entry) => entry.instanceId === view.blueprintInstanceId,
      );
      const isQuest = card ? catalogEntry(card)?.kind === "quest" : false;
      const goodsKey = view.goods
        .map((good) => `${good.itemId}:${good.have}/${good.need}`)
        .join("|");
      // A quest also gains color with the work, in steps that are cheap enough to paint.
      const key = isQuest
        ? `${goodsKey}|${Math.floor(view.progress * QUEST_COLOR_STEPS)}`
        : goodsKey;
      if (blueprintGoodsKeys.get(view.blueprintInstanceId) === key) continue;
      blueprintGoodsKeys.set(view.blueprintInstanceId, key);
      if (!card) continue;
      if (isQuest) paintQuestFront(card);
      else paintBlueprintFront(card);
    }
    for (const id of [...blueprintGoodsKeys.keys()]) {
      if (!live.has(id)) blueprintGoodsKeys.delete(id);
    }
  }

  // ---- Quests: three sides on one card — design/player_drive.md ----

  const QUEST_COLOR_STEPS = 24;
  /** From lying flat until only the edge of the card shows. */
  const QUEST_LIFT_MS = 280;
  const QUEST_REWARD_HOLD_MS = 1300;
  const QUEST_JUMP_MS = 820;
  const QUEST_JUMP_GAP_MS = 240;

  const QUEST_TURN_AXIS = new THREE.Vector3(0, 0, 1);

  /** The quest being opened. Time stands still and the mat takes no other input. */
  let questOpening: TableCard | null = null;
  /** Where the mouse was when the last story closed, until it moves. */
  let questMouse: { x: number; y: number } | null = null;
  /** Cuts the current wait short. */
  let questClick: (() => void) | null = null;
  /** A quest card on its way up to the camera, or back down. */
  let questLift: {
    card: TableCard;
    fromY: number;
    fromQuat: THREE.Quaternion;
    down: boolean;
    startMs: number;
  } | null = null;
  let questJumps: {
    card: TableCard;
    from: { x: number; z: number; scale: number };
    startMs: number;
  }[] = [];
  const questGlows = new Map<
    number,
    THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>
  >();
  /** Runs on real time, so a finished quest also goes up while the game is paused. */
  const questFx = createCrumbleFx(scene, cardWidth, cardHeight);
  const questGlowTex = makeQuestGlowTexture();

  function questProgress(instanceId: number) {
    const view = engineering
      .jobs()
      .find((job) => job.blueprintInstanceId === instanceId);
    return {
      goodsHave: Object.fromEntries(
        (view?.goods ?? []).map((good) => [good.itemId, good.have]),
      ),
      work: view?.progress ?? 0,
    };
  }

  function openQuestOnMat(): TableCard | undefined {
    return cards.find((card) => {
      const entry = catalogEntry(card);
      return entry?.kind === "quest" && !entry.quest.done;
    });
  }

  /** `repaint` is off when the card turns over at once, so the work does not hold it up. */
  function finishQuest(card: TableCard, repaint = true): void {
    const entry = catalogEntry(card);
    if (entry?.kind !== "quest" || entry.quest.done) return;
    card.catalog = { ...entry, quest: { ...entry.quest, done: true } };
    if (repaint) paintQuestFront(card);
  }

  function tryOpenQuest(card: TableCard): boolean {
    const entry = catalogEntry(card);
    if (entry?.kind !== "quest" || !entry.quest.done || questOpening) return false;
    if (!card.flipActive) void openQuest(card);
    return true;
  }

  /** Done when the time is up, or sooner when the player clicks. */
  function questPause(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const done = () => {
        window.clearTimeout(timer);
        questClick = null;
        resolve();
      };
      const timer = window.setTimeout(done, ms);
      questClick = done;
    });
  }

  function questUntil(ready: () => boolean): Promise<void> {
    return new Promise((resolve) => {
      const look = () => {
        if (generation !== boardGeneration || ready()) resolve();
        else requestAnimationFrame(look);
      };
      look();
    });
  }

  /** Nothing still being painted may land on top of a story or reward side. */
  function stopQuestPainting(card: TableCard): void {
    card.paintSerial += 1;
    card.frontPaintSerial += 1;
    card.backPaintSerial += 1;
  }

  /** Repaint the side that lies up, while the card is out of sight. */
  function showOnQuestTop(card: TableCard, face: HTMLCanvasElement): void {
    stopQuestPainting(card);
    // Judged from how the card lay, not from how far it has turned.
    CARD_FACE_NORMAL.set(0, 1, 0).applyQuaternion(
      questLift?.card === card ? questLift.fromQuat : card.group.quaternion,
    );
    if (CARD_FACE_NORMAL.y < 0) {
      applyCanvasTexture(card.backMat, face);
    } else {
      card.frontCanvas = face;
      applyCanvasTexture(card.frontMat, face);
    }
    card.faceSerial += 1;
  }

  /** Paint the side that faces down, then turn it up. That is how a card gets a third side. */
  async function turnQuestTo(card: TableCard, face: HTMLCanvasElement): Promise<void> {
    await questUntil(() => !card.flipActive);
    if (generation !== boardGeneration) return;
    stopQuestPainting(card);
    if (cardShowsBack(card)) {
      card.frontCanvas = face;
      applyCanvasTexture(card.frontMat, face);
    } else {
      applyCanvasTexture(card.backMat, face);
    }
    card.faceSerial += 1;
    startFlip(card);
    await questUntil(() => !card.flipActive);
  }

  /**
   * The turn at which the camera sees only the edge of the lifted card, and where
   * that edge is on screen. The full-screen page takes over there, so the story
   * reads as the other side of the card.
   */
  function questEdge(card: TableCard): CardEdge & { turn: number } {
    camera.updateMatrixWorld();
    const view = renderer.domElement.getBoundingClientRect();
    const onScreen = (z: number) => {
      const at = new THREE.Vector3(card.stackX, CARD_FLIP_Y_SIDE, card.stackZ + z).project(camera);
      return {
        x: view.left + (at.x * 0.5 + 0.5) * view.width,
        y: view.top + (-at.y * 0.5 + 0.5) * view.height,
      };
    };
    const top = onScreen(-cardHeight / 2);
    const bottom = onScreen(cardHeight / 2);
    return {
      x: (top.x + bottom.x) / 2,
      y: (top.y + bottom.y) / 2,
      height: bottom.y - top.y,
      turn: Math.atan2(
        camera.position.y - CARD_FLIP_Y_SIDE,
        camera.position.x - card.stackX,
      ),
    };
  }

  /** Lift and turn the card until it is edge-on and out of sight, or the same way back. */
  async function moveQuestCard(card: TableCard, down: boolean): Promise<void> {
    questLift = {
      card,
      fromY: questLift?.fromY ?? card.group.position.y,
      fromQuat: questLift?.fromQuat ?? card.group.quaternion.clone(),
      down,
      startMs: performance.now(),
    };
    const lift = questLift;
    card.group.visible = true;
    bringToTop([card]);
    updateQuestLift(lift.startMs);
    await questUntil(
      () => questLift !== lift || performance.now() - lift.startMs >= QUEST_LIFT_MS,
    );
    if (questLift !== lift) return;
    if (down) putQuestCardBack();
    else card.group.visible = false;
  }

  function updateQuestLift(now: number): void {
    if (!questLift) return;
    const { card, fromY, fromQuat, down, startMs } = questLift;
    const t = THREE.MathUtils.clamp((now - startMs) / QUEST_LIFT_MS, 0, 1);
    const up = down ? 1 - t : t;
    card.group.position.y = THREE.MathUtils.lerp(fromY, CARD_FLIP_Y_SIDE, easeOutQuad(up));
    card.group.quaternion
      .setFromAxisAngle(QUEST_TURN_AXIS, questEdge(card).turn * easeInQuad(up))
      .multiply(fromQuat);
  }

  function putQuestCardBack(): void {
    if (!questLift) return;
    const { card, fromY, fromQuat } = questLift;
    questLift = null;
    card.group.visible = true;
    card.group.position.y = fromY;
    card.group.quaternion.copy(fromQuat);
    layoutStack(card.stackId);
  }

  async function openQuest(card: TableCard): Promise<void> {
    const entry = catalogEntry(card);
    if (entry?.kind !== "quest") return;
    const { quest } = entry;
    const wasPaused = simClock.isPaused();
    const onBoard = () => generation === boardGeneration && cards.includes(card);
    questOpening = card;
    simClock.setPaused(true);
    syncClockHud();
    clearSelection();
    hoveredCard = null;
    hideCardZoom();
    hideCardTooltip(0);
    if (isCharacterOpen()) closeCharacterKit();
    if (isProductionOpen()) closeProductionSeats();
    try {
      const rewards = quest.rewards.flatMap((id) => catalogCardById(id) ?? []);
      const paintRewards = async () => {
        const faces = await Promise.all(rewards.map((reward) => paintEntryFront(reward)));
        return Promise.all([
          paintQuestReward(quest, faces),
          paintQuestReward(quest, faces.map(() => null)),
        ]);
      };
      let full: HTMLCanvasElement;
      let empty: HTMLCanvasElement;
      if (quest.scenes.length > 0) {
        // Painting is heavy, so it waits until the page has landed in front of the camera.
        let painting: ReturnType<typeof paintRewards> | null = null;
        await playQuestCutscene(
          quest.scenes,
          () => questEdge(card),
          () => moveQuestCard(card, false),
          () => (painting = paintRewards()),
        );
        [full, empty] = await (painting ?? paintRewards());
        if (!onBoard()) return;
        showOnQuestTop(card, full);
        await moveQuestCard(card, true);
      } else {
        const story = await paintQuestStory(quest);
        if (!onBoard()) return;
        await turnQuestTo(card, story);
        // The card is all there is to read, so it waits for a click.
        await questPause(2 ** 31 - 1);
        [full, empty] = await paintRewards();
        if (!onBoard()) return;
        await turnQuestTo(card, full);
      }
      await questPause(QUEST_REWARD_HOLD_MS);
      if (!onBoard()) return;

      await jumpOutRewards(card, rewards, empty);
      await questUntil(() => questJumps.length === 0);
      if (!onBoard()) return;
      burnQuest(card, empty);
    } catch (error) {
      console.error(error);
    } finally {
      if (generation === boardGeneration) putQuestCardBack();
      questOpening = null;
      questClick = null;
      if (generation === boardGeneration) {
        simClock.setPaused(wasPaused);
        syncClockHud();
      }
    }
  }

  /** Real cards leave from where the small ones lay, and grow on the way. */
  async function jumpOutRewards(
    quest: TableCard,
    rewards: readonly CatalogCard[],
    empty: HTMLCanvasElement,
  ): Promise<void> {
    const spots = questRewardSpots(rewards.length);
    const landed = rewards.map((reward) => {
      const pos = freeCellBeside(quest.stackX, quest.stackZ);
      const card = createTableCard({
        frontLabel: catalogCardLabel(reward),
        frontBg: "#2a2420",
        frontFg: "#e8d4b0",
        backLabel: catalogBackLabel(reward),
        x: pos.x,
        z: pos.z,
      });
      return card;
    });
    // Out of sight until painted, so the jump itself runs smoothly.
    for (const card of landed) {
      // Takes no part in the camp until it has landed.
      feedingCardIds.add(card.instanceId);
      card.group.visible = false;
      card.group.position.copy(quest.group.position);
      card.group.scale.setScalar(0.05);
    }
    await Promise.all(landed.map((card, i) => paintCatalogOntoCard(card, rewards[i]!.id)));
    if (generation !== boardGeneration) return;
    applyCanvasTexture(cardShowsBack(quest) ? quest.backMat : quest.frontMat, empty);
    const now = performance.now();
    questJumps = landed.map((card, i) => {
      const spot = spots[i]!;
      card.group.visible = true;
      bringToTop([card]);
      return {
        card,
        from: {
          x: quest.group.position.x + (spot.cx / FRAME_FACE.width - 0.5) * cardWidth,
          z: quest.group.position.z + (spot.cy / FRAME_FACE.height - 0.5) * cardHeight,
          scale: spot.scale,
        },
        startMs: now + i * QUEST_JUMP_GAP_MS,
      };
    });
    updateQuestJumps(now);
  }

  function updateQuestJumps(now: number): void {
    questJumps = questJumps.filter(({ card, from, startMs }) => {
      const t = THREE.MathUtils.clamp((now - startMs) / QUEST_JUMP_MS, 0, 1);
      if (t >= 1) {
        feedingCardIds.delete(card.instanceId);
        card.group.scale.setScalar(1);
        layoutStack(card.stackId);
        return false;
      }
      const fly = easeInOutCubic(t);
      card.group.position.set(
        THREE.MathUtils.lerp(from.x, card.stackX, fly),
        card.restY + 0.06 + Math.sin(Math.PI * t) * 1.1,
        THREE.MathUtils.lerp(from.z, card.stackZ, fly),
      );
      card.group.scale.setScalar(THREE.MathUtils.lerp(from.scale, 1, fly));
      return true;
    });
  }

  function burnQuest(card: TableCard, face: HTMLCanvasElement): void {
    const at = card.group.position;
    questFx.crumble({
      face,
      x: at.x,
      y: at.y,
      z: at.z,
      kind: "quest",
      light: 1,
      now: performance.now(),
    });
    removeBoardCard(card);
  }

  /** A finished quest glows until it is opened, and always lies with its front up. */
  function syncQuests(now: number): void {
    updateQuestLift(now);
    updateQuestJumps(now);
    questFx.tick(now);
    debugHud.setQuest(openQuestOnMat() ? "Finish quest" : "Add quest");
    const glowing = new Set<number>();
    for (const card of cards) {
      const entry = catalogEntry(card);
      if (entry?.kind !== "quest" || !entry.quest.done || card === questOpening) continue;
      glowing.add(card.instanceId);
      let glow = questGlows.get(card.instanceId);
      if (!glow) {
        glow = new THREE.Mesh(
          new THREE.PlaneGeometry(cardWidth * 1.5, cardHeight * 1.38),
          new THREE.MeshBasicMaterial({
            map: questGlowTex,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          }),
        );
        glow.rotation.x = -Math.PI / 2;
        glow.renderOrder = 7;
        glow.raycast = () => {};
        scene.add(glow);
        questGlows.set(card.instanceId, glow);
      }
      glow.position.set(card.group.position.x, CONTACT_SHADE_Y + 0.002, card.group.position.z);
      glow.material.opacity = 0.62 + Math.sin(now / 420) * 0.3;
      if (cardShowsBack(card) && !card.flipActive && !isHeld(card)) startFlip(card);
    }
    for (const [id, glow] of questGlows) {
      if (glowing.has(id)) continue;
      scene.remove(glow);
      glow.geometry.dispose();
      glow.material.dispose();
      questGlows.delete(id);
    }
  }

  const FOOD_ADJACENT: ReadonlyArray<readonly [number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  const mealFoodValue = new Map<number, number>();
  const mealBoardFood = new Map<number, number>();
  const reservedMealFood = new Set<number>();
  const foodFaceLabel = new Map<number, string>();
  const characterFaceKey = new Map<number, string>();

  function boardCharacters(): TableCard[] {
    return cards.filter((card) => catalogEntry(card)?.kind === "character");
  }

  function cellCardsAt(x: number, z: number): TableCard[] {
    return cards
      .filter(
        (card) =>
          !isHeld(card) &&
          !feedingCardIds.has(card.instanceId) &&
          Math.round(card.stackX / GRID_CELL_X) === Math.round(x / GRID_CELL_X) &&
          Math.round(card.stackZ / GRID_CELL_Z) === Math.round(z / GRID_CELL_Z),
      )
      .sort((a, b) => a.stackIndex - b.stackIndex);
  }

  function adjacentFoodCard(character: TableCard): TableCard | null {
    for (const [dx, dz] of FOOD_ADJACENT) {
      const stack = cellCardsAt(
        character.stackX + dx * GRID_CELL_X,
        character.stackZ + dz * GRID_CELL_Z,
      );
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        const card = stack[i]!;
        const item = kitItemFromCard(card);
        if (
          item &&
          isEdibleItem(item) &&
          foodDegradeMs(item) > 0 &&
          !reservedMealFood.has(card.instanceId)
        ) {
          return card;
        }
      }
    }
    return null;
  }

  function setItemOnCard(card: TableCard, item: ItemCard): void {
    const entry = catalogEntry(card);
    if (!entry || entry.kind !== "item") return;
    card.catalog = { ...entry, item };
  }

  function adjacentAmmoCard(
    character: TableCard,
    weapon: ItemCard,
  ): TableCard | null {
    for (const [dx, dz] of FOOD_ADJACENT) {
      const stack = cellCardsAt(
        character.stackX + dx * GRID_CELL_X,
        character.stackZ + dz * GRID_CELL_Z,
      );
      for (let i = stack.length - 1; i >= 0; i -= 1) {
        const card = stack[i]!;
        const item = kitItemFromCard(card);
        if (item && ammoPackFitsWeapon(item, weapon) && ammoRemaining(item) > 0) {
          return card;
        }
      }
    }
    return null;
  }

  function reloadAmmoCardsFor(
    character: TableCard,
    weapon: ItemCard,
  ): TableCard[] {
    const equipped = kitAmmoCardsFor(character).filter((card) => {
      const item = kitItemFromCard(card);
      return Boolean(
        item && ammoPackFitsWeapon(item, weapon) && ammoRemaining(item) > 0,
      );
    });
    if (equipped.length > 0) return equipped;
    if (kitAmmoCardsFor(character).length > 0) return [];
    const adjacent = adjacentAmmoCard(character, weapon);
    return adjacent ? [adjacent] : [];
  }

  function reloadAmmoPacksFor(
    character: TableCard,
    weapon: ItemCard,
  ): ItemCard[] {
    return reloadAmmoCardsFor(character, weapon)
      .map((card) => kitItemFromCard(card))
      .filter((item): item is ItemCard => item !== null);
  }

  function canCharacterReload(character: TableCard): boolean {
    const gunCard = kitRangedCardFor(character);
    const weapon = kitItemFromCard(gunCard);
    if (!weapon) return false;
    return canStartReload(weapon, reloadAmmoPacksFor(character, weapon));
  }

  function destroyAmmoCard(card: TableCard, character?: TableCard): void {
    if (character) {
      const ammo = kitAmmoCardsFor(character);
      const index = ammo.indexOf(card);
      if (index >= 0) ammo.splice(index, 1);
    }
    if (cards.includes(card)) {
      crumbleCard(card, "item");
      removeBoardCard(card);
    } else {
      disposeJobOverlay(card.jobOverlay);
    }
    if (character) {
      paintCharacterFront(character);
      if (isCharacterOpen() && openCharacterIdValue() === character.instanceId) {
        refreshCharacterOpen();
      }
    }
  }

  function spendReloadRounds(
    character: TableCard,
    weapon: ItemCard,
    rounds: number,
  ): number {
    let left = Math.max(0, Math.floor(rounds));
    const packs = reloadAmmoCardsFor(character, weapon);
    for (let i = packs.length - 1; i >= 0 && left > 0; i -= 1) {
      const card = packs[i]!;
      const item = kitItemFromCard(card);
      if (!item || !ammoPackFitsWeapon(item, weapon)) continue;
      const take = Math.min(ammoRemaining(item), left);
      if (take <= 0) continue;
      const next = spendAmmoRounds(item, take);
      setItemOnCard(card, next);
      left -= take;
      if (ammoRemaining(next) <= 0) {
        destroyAmmoCard(card, kitAmmoCardsFor(character).includes(card) ? character : undefined);
      } else {
        paintItemCard(card);
      }
    }
    return rounds - left;
  }

  function cancelReload(character: TableCard): void {
    characterReloads.set(character.instanceId, clearReloadJob());
  }

  function finishReload(character: TableCard): void {
    const gunCard = kitRangedCardFor(character);
    const weapon = kitItemFromCard(gunCard);
    cancelReload(character);
    if (!gunCard || !weapon || !gunNeedsReload(weapon)) return;
    const reserve = matchingAmmoReserve(
      weapon,
      reloadAmmoPacksFor(character, weapon),
    );
    const load = roundsToLoad(weapon, reserve);
    if (load <= 0) return;
    const spent = spendReloadRounds(character, weapon, load);
    if (spent <= 0) return;
    setItemOnCard(gunCard, fillWeapon(weapon, spent));
    paintItemCard(gunCard);
    paintCharacterFront(character);
    if (isCharacterOpen() && openCharacterIdValue() === character.instanceId) {
      refreshCharacterOpen();
    }
  }

  function startReload(character: TableCard): void {
    if (reloadInProgress(characterReloads.get(character.instanceId))) return;
    const vitals = vitalsFor(character);
    if (vitals.eatRemainingMs > 0) return;
    const weapon = kitItemFromCard(kitRangedCardFor(character));
    if (!weapon) return;
    const duration = reloadDurationMs(weapon);
    if (duration == null) return;
    if (!canStartReload(weapon, reloadAmmoPacksFor(character, weapon))) return;
    if (duration <= 0) {
      finishReload(character);
      return;
    }
    characterReloads.set(character.instanceId, startReloadJob(duration));
  }

  function tickReloads(dtMs: number): void {
    for (const character of [...boardCharacters()]) {
      // No hands free with an enemy beside them.
      if (
        combat.isDown(character.instanceId) ||
        (combatOn && combat.locked(character.instanceId))
      ) {
        continue;
      }
      const vitals = vitalsFor(character);
      let job = characterReloads.get(character.instanceId) ?? createCharacterReload();
      if (job.remainingMs > 0) {
        if (!canCharacterReload(character)) {
          cancelReload(character);
          continue;
        }
        job = tickReloadJob(job, dtMs);
        if (job.remainingMs <= 0) {
          finishReload(character);
        } else {
          characterReloads.set(character.instanceId, job);
        }
        continue;
      }
      // In a fight the gun is emptied first. Topping up after every shot would
      // leave the reload running all through it.
      const fightingOn =
        combatOn &&
        combat.engaged(character.instanceId) &&
        (kitItemFromCard(kitRangedCardFor(character))?.loaded ?? 0) > 0;
      if (vitals.eatRemainingMs <= 0 && !fightingOn) {
        startReload(character);
      }
    }
  }

  function paintItemCard(card: TableCard): void {
    const entry = catalogEntry(card);
    if (!entry || entry.kind !== "item") return;
    const serial = ++card.frontPaintSerial;
    void paintItemFace(entry.item).then((painted) => {
      if (generation !== boardGeneration) return;
      if (card.frontPaintSerial !== serial) return;
      const canvas = blitPaintedFront(card, painted);
      card.frontCanvas = canvas;
      if (card.frontMat.map?.image === canvas) card.frontMat.map.needsUpdate = true;
      else applyCanvasTexture(card.frontMat, canvas);
      card.faceSerial += 1;
    });
  }

  function destroyFoodCard(card: TableCard, character?: TableCard): void {
    if (character) {
      const rations = kitRationsFor(character);
      const index = rations.indexOf(card);
      if (index >= 0) rations.splice(index, 1);
    }
    foodFaceLabel.delete(card.instanceId);
    if (cards.includes(card)) {
      crumbleCard(card, "food");
      removeBoardCard(card);
    }
    else {
      disposeJobOverlay(card.jobOverlay);
    }
    if (character) {
      paintCharacterFront(character);
      if (isCharacterOpen() && openCharacterIdValue() === character.instanceId) {
        refreshCharacterOpen();
      }
    }
  }

  function killCharacter(character: TableCard): void {
    if (isEnemy(character)) {
      defeatEnemy(character);
      return;
    }
    combat.forget(character.instanceId);
    restBank.delete(character.instanceId);
    if (isCharacterOpen() && openCharacterIdValue() === character.instanceId) {
      closeCharacterKit();
    }
    for (const slot of kitSlotsFor(character)) {
      while (slot.length > 0) {
        const item = slot.pop();
        if (item) returnCardToBoard(item, character);
      }
    }
    mealFoodValue.delete(character.instanceId);
    const reservedFoodId = mealBoardFood.get(character.instanceId);
    if (reservedFoodId != null) {
      reservedMealFood.delete(reservedFoodId);
      mealBoardFood.delete(character.instanceId);
      const reserved = cards.find((card) => card.instanceId === reservedFoodId);
      if (reserved) destroyFoodCard(reserved);
    }
    characterFaceKey.delete(character.instanceId);
    characterVitals.delete(character.instanceId);
    characterReloads.delete(character.instanceId);
    pendingWork.delete(character.instanceId);
    growthBackKey.delete(character.instanceId);
    kitLoadouts.delete(character.instanceId);
    crumbleCard(character, "person");
    const entry = catalogEntry(character);
    if (entry?.kind === "character") raidPanel.say(`${entry.character.name} is dead`);
    removeBoardCard(character);
  }

  // ---- Combat: the board's side of combat.ts ----

  const enemyRoles = new Map<number, EnemyRole>();
  const stolenBy = new Map<number, TableCard>();
  const restBank = new Map<number, number>();
  const posedCards = new Set<TableCard>();
  let combatOn = false;

  function isEnemy(card: TableCard): boolean {
    const entry = catalogEntry(card);
    return entry?.kind === "character" && entry.character.side === "enemy";
  }

  const columnOf = (x: number) => Math.round(x / GRID_CELL_X);
  const rowOf = (z: number) => Math.round(z / GRID_CELL_Z);

  function cardById(instanceId: number): TableCard | undefined {
    return cards.find((card) => card.instanceId === instanceId);
  }

  function weaponFrom(item: ItemCard): Weapon {
    const power = rawLevelBaseline(item.level, item.modifier ?? 0);
    const time = item.time ?? BASE_WEAPON_TIME;
    return {
      name: item.name,
      power,
      hit: (power * time) / BASE_WEAPON_TIME,
      timeMs: time * 1000,
      reach: item.reach ?? 1,
    };
  }

  function fighterFor(card: TableCard): Fighter | null {
    const entry = catalogEntry(card);
    if (entry?.kind !== "character") return null;
    const vitals = vitalsFor(card);
    const kit = kitItemsFor(card);
    const melee = kit.find((item) => item && isMeleeWeapon(item));
    const gun = kit.find((item) => item && isRangedWeapon(item));
    const loaded = gun?.loaded ?? 0;
    const usable =
      gun && (loaded > 0 || matchingAmmoReserve(gun, reloadAmmoPacksFor(card, gun)) > 0);
    return {
      id: card.instanceId,
      side: isEnemy(card) ? "enemy" : "friend",
      cx: columnOf(card.stackX),
      cz: rowOf(card.stackZ),
      health: vitals.health,
      maxHealth: vitals.maxHealth,
      armor: kit.reduce((sum, item) => sum + (item ? itemArmorValue(item) : 0), 0),
      meleeScore: skillScore(entry.character, "melee"),
      shootScore: skillScore(entry.character, "shooting"),
      moveScore: skillScore(entry.character, "movement"),
      melee: melee ? weaponFrom(melee) : FISTS,
      gun: usable ? weaponFrom(gun) : null,
      loaded,
      speed: workSpeedFactor(vitals.hunger),
      held: isHeld(card) || isSnapping(card),
      role: enemyRoles.get(card.instanceId),
      medicine: skillSpeedFactor(entry.character, "medicine"),
    };
  }

  const allFighters = (): Fighter[] =>
    boardCharacters()
      .filter((card) => !isAway(card))
      .map(fighterFor)
      .filter((fighter): fighter is Fighter => fighter !== null);

  function popOver(
    card: TableCard,
    text: string,
    tone: Parameters<CombatFx["pop"]>[3],
  ): void {
    const box = cardScreenAabb(card);
    combatFx.pop((box.minX + box.maxX) / 2, box.minY + (box.maxY - box.minY) * 0.3, text, tone);
  }

  function crumbleCard(card: TableCard, kind: CrumbleKind): void {
    const face = visibleFaceCanvas(card);
    if (!face || !card.group.visible) return;
    const at = card.group.position;
    crumbleFx.crumble({
      face,
      x: at.x,
      y: at.y,
      z: at.z,
      kind,
      light: terrain?.group.visible ? terrain.cardLight() : 1,
      now: worldNow(),
    });
  }

  const combat: CombatSim = createCombatSim({
    fighters: allFighters,
    cell: (cx, cz) => {
      const x = cx * GRID_CELL_X;
      const z = cz * GRID_CELL_Z;
      if (!cellAllowsDrop(x, z)) return "out";
      const stackId = stackIdOnCell(x, z, null);
      if (stackId === null) return "free";
      const bottom = cardsInStack(stackId)[0];
      const kind = bottom ? catalogEntry(bottom)?.kind : undefined;
      if (kind === "character") return "person";
      return kind === "location" ? "building" : "goods";
    },
    goods: () => {
      const tops = new Map<number, TableCard>();
      for (const card of cards) {
        if (catalogEntry(card)?.kind !== "item") continue;
        if (isHeld(card) || feedingCardIds.has(card.instanceId)) continue;
        const top = tops.get(card.stackId);
        if (!top || card.stackIndex > top.stackIndex) tops.set(card.stackId, card);
      }
      return [...tops.values()].map((card) => ({
        id: card.instanceId,
        cx: columnOf(card.stackX),
        cz: rowOf(card.stackZ),
      }));
    },
    awaited: () =>
      boardCharacters()
        .filter((card) => isAway(card) && !isEnemy(card))
        .map((card) => ({ cx: columnOf(card.stackX), cz: rowOf(card.stackZ) })),
    move: (id, cx, cz) => {
      const card = cardById(id);
      if (!card) return;
      const { x, z } = card.group.position;
      card.stackX = cx * GRID_CELL_X;
      card.stackZ = cz * GRID_CELL_Z;
      layoutStack(card.stackId, true);
      combatFx.slide(id, x, z, worldNow());
    },
    spendShot: (id) => {
      const card = cardById(id);
      const gunCard = card ? kitRangedCardFor(card) : null;
      const gun = kitItemFromCard(gunCard);
      if (!card || !gunCard || !gun) return;
      setItemOnCard(gunCard, { ...gun, loaded: Math.max(0, (gun.loaded ?? 0) - 1) });
      cancelReload(card);
      paintItemCard(gunCard);
      paintCharacterFront(card);
    },
    hurt: (id, damage) => {
      const card = cardById(id);
      if (!card) return 0;
      const vitals = vitalsFor(card);
      const health = Math.max(0, vitals.health - damage);
      characterVitals.set(id, { ...vitals, health });
      paintCharacterFront(card);
      if (!isEnemy(card)) {
        // Taking a beating teaches Health: two minutes of work for a full pool.
        noteWork(id, "health", (damage / vitals.maxHealth) * 120_000);
      }
      return health;
    },
    die: (id) => {
      const card = cardById(id);
      if (card) killCharacter(card);
    },
    steal: (thiefId, goodsId) => {
      const thief = cardById(thiefId);
      const goods = cardById(goodsId);
      if (!thief || !goods) return;
      const entry = catalogEntry(goods);
      popOver(thief, "Stolen!", "hurt");
      if (entry) raidPanel.say(`A thief took ${entry.name}. Stop them before they leave!`);
      stashCardFromBoard(goods);
      stolenBy.set(thiefId, goods);
    },
    escape: (id) => {
      const card = cardById(id);
      if (!card) return;
      const face = visibleFaceCanvas(card);
      const away = outwardFrom(columnOf(card.stackX), rowOf(card.stackZ));
      if (face) {
        crumbleFx.leave({
          face,
          x: card.group.position.x,
          y: card.group.position.y,
          z: card.group.position.z,
          dx: away[0] * GRID_CELL_X,
          dz: away[1] * GRID_CELL_Z,
          now: worldNow(),
        });
      }
      const loot = stolenBy.get(id);
      if (loot) {
        stolenBy.delete(id);
        const entry = catalogEntry(loot);
        if (entry) raidPanel.say(`The thief got away with ${entry.name}`);
        disposeTableCard(loot);
      }
      removeEnemy(card);
    },
    rescued: (id, rescuerId) => {
      const card = cardById(id);
      const rescuer = cardById(rescuerId);
      if (!card) return;
      const medkit = [card, rescuer].some(
        (person) => person && (kitSlotsFor(person)[kitSlotIndex("medkit")] ?? []).length > 0,
      );
      const vitals = vitalsFor(card);
      const health = Math.ceil(
        vitals.maxHealth * (medkit ? COMBAT.rescueHealthMedkit : COMBAT.rescueHealth),
      );
      characterVitals.set(id, { ...vitals, health });
      noteWork(rescuerId, "medicine", COMBAT.rescueMs);
      paintCharacterFront(card);
      popOver(card, `+${health}`, "heal");
    },
    onSwing: (strike, impactMs) => {
      const attacker = cardById(strike.attackerId);
      const target = cardById(strike.targetId);
      if (!attacker || !target) return;
      const now = worldNow();
      const ms = impactMs / simClock.speed();
      const dx = target.stackX - attacker.stackX;
      const dz = target.stackZ - attacker.stackZ;
      if (!isEnemy(attacker)) {
        noteWork(
          attacker.instanceId,
          strike.kind === "melee" ? "melee" : "shooting",
          strike.weapon.timeMs,
        );
      }
      if (strike.kind === "melee") {
        const weight = Math.min(1, strike.weapon.timeMs / 8000);
        combatFx.lunge(attacker.instanceId, dx, dz, ms, weight, now);
        return;
      }
      const length = Math.hypot(dx, dz) || 1;
      combatFx.recoil(attacker.instanceId, dx / length, dz / length, now);
      const y = CARD_REST_Y + 0.12;
      combatFx.shot(
        new THREE.Vector3(
          attacker.stackX + (dx / length) * 0.8,
          y,
          attacker.stackZ + (dz / length) * 0.8,
        ),
        new THREE.Vector3(target.stackX, y, target.stackZ),
        ms,
        now,
      );
    },
    onStrike: (result) => {
      const attacker = cardById(result.attackerId);
      const target = cardById(result.targetId);
      if (!attacker || !target) return;
      if (!result.hit) {
        popOver(target, result.cover ? "Miss (cover)" : "Miss", "miss");
        return;
      }
      const now = worldNow();
      const dx = target.stackX - attacker.stackX;
      const dz = target.stackZ - attacker.stackZ;
      const length = Math.hypot(dx, dz) || 1;
      const heavy = Math.min(1, result.weapon.timeMs / 8000) + (result.crit ? 0.5 : 0);
      combatFx.jolt(target.instanceId, dx / length, dz / length, 0.16 + heavy * 0.24, now);
      combatFx.spark(
        new THREE.Vector3(
          target.stackX - (dx / length) * 0.5,
          CARD_REST_Y + 0.15,
          target.stackZ - (dz / length) * 0.6,
        ),
        result.crit ? 0xffb040 : 0xffe0b0,
        0.8 + heavy * 0.8,
        now,
      );
      popOver(
        target,
        `−${result.damage}${result.crit ? "!" : ""}`,
        isEnemy(target) ? (result.crit ? "crit" : "dealt") : "hurt",
      );
    },
    onDown: (id) => {
      const card = cardById(id);
      const entry = card ? catalogEntry(card) : undefined;
      if (!card || entry?.kind !== "character") return;
      cancelReload(card);
      raidPanel.say(`${entry.character.name} is down. Put someone beside them within a minute!`);
    },
  });

  function tickCombat(dtMs: number): void {
    const enemies = cards.some(isEnemy);
    if (!enemies && combatOn) {
      raidPanel.say("The raid is over", "calm");
    }
    combatOn = enemies;
    if (!enemies && !cards.some((card) => combat.engaged(card.instanceId))) return;
    combat.tick(dtMs);
  }

  /** Rest: people who are not in a fight slowly get their health back. */
  function tickRest(dtMs: number): void {
    for (const card of boardCharacters()) {
      const id = card.instanceId;
      const vitals = vitalsFor(card);
      if (isEnemy(card) || vitals.health >= vitals.maxHealth) continue;
      if (combat.engaged(id) || vitals.hunger >= HUNGER_MAX) continue;
      const bank =
        (restBank.get(id) ?? 0) +
        (vitals.maxHealth * COMBAT.restPerHour * dtMs) / COLONY_HOUR_MS;
      const whole = Math.floor(bank);
      restBank.set(id, bank - whole);
      if (whole <= 0) continue;
      characterVitals.set(id, {
        ...vitals,
        health: Math.min(vitals.maxHealth, vitals.health + whole),
      });
    }
  }

  function woundFactor(instanceId: number): number {
    const vitals = characterVitals.get(instanceId);
    return vitals && vitals.health <= vitals.maxHealth * COMBAT.woundedAt
      ? COMBAT.woundedWork
      : 1;
  }

  const FLASH_RED = new THREE.Color(1, 0.16, 0.1);
  const DOWN_SHADE = new THREE.Color(0.34, 0.3, 0.32);
  const POSE_QUAT = new THREE.Quaternion();

  /** Runs after every other mover, so a fight never changes where a card belongs. */
  /** Clock for everything that happens in the world. It stands still while paused, and never runs faster. */
  let worldMs = performance.now();
  let frameMs = worldMs;
  function worldNow(): number {
    return worldMs;
  }

  function applyCombatPoses(now: number): void {
    for (const card of cards) {
      if (catalogEntry(card)?.kind !== "character") continue;
      const id = card.instanceId;
      const pose = combatFx.poseOf(id, card.stackX, card.stackZ, now);
      const down = combat.isDown(id);
      const moved = posedCards.has(card);
      if ((!pose && !down && !moved) || isHeld(card) || isSnapping(card)) continue;
      if (pose?.flash) {
        card.frontMat.color.lerp(FLASH_RED, pose.flash * 0.7);
        card.backMat.color.lerp(FLASH_RED, pose.flash * 0.7);
      }
      if (down) card.frontMat.color.lerp(DOWN_SHADE, 0.3);
      card.group.position.x = card.stackX + (pose?.x ?? 0);
      card.group.position.z = card.stackZ + (pose?.z ?? 0);
      if (!card.flipActive) {
        if (pose) card.group.position.y = card.restY + pose.y;
        applyCardRestPose(card);
        const yaw = (pose?.yaw ?? 0) + (down ? 0.2 : 0);
        card.group.quaternion.premultiply(POSE_QUAT.setFromAxisAngle(CARD_AXIS_Y, yaw));
      }
      if (pose || down) {
        if (!moved) setCardRenderOrder(card, 40);
        posedCards.add(card);
      } else {
        posedCards.delete(card);
        setCardRenderOrder(card, 10 + card.stackIndex);
      }
    }
  }

  function enemyIntents(): Intent[] {
    return cards.filter(isEnemy).flatMap((card): Intent[] => {
      const aim = combat.goalOf(card.instanceId);
      if (!aim?.cell || aim.goal === "wait") return [];
      const at = { cx: columnOf(card.stackX), cz: rowOf(card.stackZ) };
      if (steps(at, aim.cell) < 2) return [];
      return [
        {
          id: card.instanceId,
          goal: aim.goal,
          fromX: card.group.position.x,
          fromZ: card.group.position.z,
          toX: aim.cell.cx * GRID_CELL_X,
          toZ: aim.cell.cz * GRID_CELL_Z,
        },
      ];
    });
  }

  // ---- Combat: what the player can do with a held person ----

  function heldPerson(slice: TableCard[]): TableCard | null {
    const lead = slice[0];
    if (slice.length !== 1 || !lead) return null;
    return catalogEntry(lead)?.kind === "character" && !isEnemy(lead) ? lead : null;
  }

  function enemyUnderHeld(slice: TableCard[]): TableCard | null {
    const lead = heldPerson(slice);
    if (!lead) return null;
    const hit = hitCard(true, slice);
    if (hit && isEnemy(hit)) return hit;
    const cell = gridCellAt(lead.group.position.x, lead.group.position.z);
    return (
      cards.find(
        (card) => isEnemy(card) && sameCell(card.stackX, card.stackZ, cell.x, cell.z),
      ) ?? null
    );
  }

  /** Forecast while a person is held over an enemy, or a warning before pulling out. */
  function showAttackPreview(slice: TableCard[]): boolean {
    const person = heldPerson(slice);
    if (!person || !combatOn) return false;
    const enemy = enemyUnderHeld(slice);
    if (!enemy) {
      if (combat.locked(person.instanceId)) {
        levelBlockTipOpen = true;
        showCardTooltipAt(
          lastClientX,
          lastClientY,
          "Pull out",
          `Takes ${COMBAT.pullOutMs / 1000} seconds and gives the enemy a free strike.`,
        );
      }
      return false;
    }
    const me = fighterFor(person);
    const them = fighterFor(enemy);
    if (!me || !them) return false;
    const view = forecast(me, them);
    snapJoinByStack.clear();
    showCellMark(0, enemy.stackX, enemy.stackZ, DROP_STACK_BLOCKED);
    for (let i = 1; i < cellMarks.length; i++) cellMarks[i]!.mesh.visible = false;
    levelBlockTipOpen = true;
    const lines = [
      `Up close, one against one:`,
      `You need about ${Math.round(view.winSeconds)} s. They need about ${Math.round(view.loseSeconds)} s.`,
    ];
    if (me.gun) lines.push(`${me.gun.name} reaches ${me.gun.reach} fields.`);
    showCardTooltipAt(lastClientX, lastClientY, `Attack: ${view.word}`, lines.join("\n"));
    return true;
  }

  /** Lights the cells a shooter could hit from here. Returns the next free mark. */
  function showReach(
    person: TableCard,
    cell: { x: number; z: number },
    firstMark: number,
  ): number {
    const fighter = fighterFor(person);
    const gun = kitItemsFor(person).find((item) => item && isRangedWeapon(item));
    if (!fighter || !gun) return firstMark;
    combat.sync();
    const from = { ...fighter, cx: columnOf(cell.x), cz: rowOf(cell.z) };
    const reach = gun.reach ?? 1;
    const color = isEnemy(person) ? 0xff5a48 : 0xff9a5c;
    let used = firstMark;
    for (let dz = -reach; dz <= reach; dz += 1) {
      for (let dx = -reach; dx <= reach; dx += 1) {
        const to = { cx: from.cx + dx, cz: from.cz + dz };
        if (!inGunCircle(from, to, reach)) continue;
        const x = to.cx * GRID_CELL_X;
        const z = to.cz * GRID_CELL_Z;
        if (!cellAllowsDrop(x, z)) continue;
        const { clear, cover } = combat.canShoot(from, to);
        if (!clear) continue;
        showCellMark(used, x, z, color, cover ? 0.12 : 0.3);
        used += 1;
      }
    }
    return used;
  }

  /** Lights the 8 cells beside a person. Returns the next free mark. */
  function showMeleeReach(person: TableCard, firstMark: number): number {
    let used = firstMark;
    for (const [dx, dz] of AROUND) {
      const x = person.stackX + dx * GRID_CELL_X;
      const z = person.stackZ + dz * GRID_CELL_Z;
      if (!cellAllowsDrop(x, z)) continue;
      showCellMark(used, x, z, isEnemy(person) ? 0xff5a48 : 0xff9a5c, 0.3);
      used += 1;
    }
    return used;
  }

  /** Where this person should stand to fight that enemy: in reach for guns, else beside. */
  function attackSpot(fighter: Fighter, enemy: Fighter): { x: number; z: number } | null {
    const origin = { cx: fighter.cx, cz: fighter.cz };
    const open = (cx: number, cz: number) => {
      const x = cx * GRID_CELL_X;
      const z = cz * GRID_CELL_Z;
      return (
        cellAllowsDrop(x, z) &&
        !reservedFor(x, z, null) &&
        (stackIdOnCell(x, z, null) === null || (cx === origin.cx && cz === origin.cz))
      );
    };
    const spots: { cx: number; cz: number }[] = [];
    const others = allFighters().filter((other) => other.side === "enemy" && other.health > 0);
    combat.sync();
    if (fighter.gun) {
      const { reach } = fighter.gun;
      for (let dz = -reach; dz <= reach; dz += 1) {
        for (let dx = -reach; dx <= reach; dx += 1) {
          const at = { cx: enemy.cx + dx, cz: enemy.cz + dz };
          if (!inGunCircle(at, enemy, reach) || !open(at.cx, at.cz)) continue;
          // Right beside another enemy the gun would be useless.
          if (others.some((other) => steps(at, other) === 1)) continue;
          if (combat.canShoot({ ...fighter, ...at }, enemy).clear) spots.push(at);
        }
      }
    }
    if (spots.length === 0) {
      for (const [dx, dz] of AROUND) {
        if (open(enemy.cx + dx, enemy.cz + dz)) {
          spots.push({ cx: enemy.cx + dx, cz: enemy.cz + dz });
        }
      }
    }
    spots.sort((a, b) => steps(a, origin) - steps(b, origin));
    const best = spots[0];
    return best ? { x: best.cx * GRID_CELL_X, z: best.cz * GRID_CELL_Z } : null;
  }

  /** Attack orders and pulling out. False means: an ordinary move. */
  function tryCombatDrop(slice: TableCard[]): boolean {
    const person = heldPerson(slice);
    if (!person) return false;
    const fighter = fighterFor(person);
    const origin = heldItemOrigin(person);
    if (!fighter) return false;
    fighter.cx = columnOf(origin.x);
    fighter.cz = rowOf(origin.z);
    const enemyCard = enemyUnderHeld(slice);
    const enemy = enemyCard ? fighterFor(enemyCard) : null;
    const locked = combat.locked(person.instanceId);
    if (!enemy && !locked) return false;

    hideLevelBlockTip();
    kitDragFrom = null;
    hideHeldCardOverlay();
    const cell = gridCellAt(person.group.position.x, person.group.position.z);
    const spot = enemy ? attackSpot(fighter, enemy) : null;
    const stays =
      enemy !== null &&
      (steps(fighter, enemy) === 1 ||
        spot === null ||
        (columnOf(spot.x) === fighter.cx && rowOf(spot.z) === fighter.cz));

    if (locked || stays) {
      startSnapBack(slice);
      if (locked && !stays) {
        const goal =
          spot ??
          (sameCell(cell.x, cell.z, origin.x, origin.z) || !cellAllowsDrop(cell.x, cell.z)
            ? null
            : nearestEmptyCell(cell, person.stackId));
        if (goal) combat.pullOut(person.instanceId, columnOf(goal.x), rowOf(goal.z));
      }
    } else if (spot) {
      person.group.position.x = spot.x;
      person.group.position.z = spot.z;
      placeSliceAsOwnStack(slice);
      hidePickupMarker();
    }
    if (enemy) combat.order(person.instanceId, enemy.id);
    return true;
  }

  // ---- Combat: choosing a target ----

  /** Who each of our people could hit right now. Read a few times a second. */
  let targetsByPerson = new Map<number, Targets>();
  let targetsReadAt = -Infinity;
  const TARGETS_EVERY_MS = 150;
  /** The player pressed an attack icon and has not chosen an enemy yet. */
  let aiming: number | null = null;
  /** The stat icon under the pointer. */
  let statHover: { card: TableCard; key: CharacterFaceStatKey } | null = null;
  let reachMarks = 0;

  function attackButtonFor(card: TableCard): FaceAttackButton | null {
    const targets = targetsByPerson.get(card.instanceId);
    if (!targets) return null;
    const hover = statHover?.card === card && statHover.key === targets.kind;
    return { kind: targets.kind, lit: hover || aiming === card.instanceId };
  }

  const shownButtons = new Map<number, string>();

  function syncAttackButtons(): void {
    for (const card of cards) {
      const id = card.instanceId;
      const button = attackButtonFor(card);
      const key = button ? `${button.kind}:${button.lit}` : "";
      if ((shownButtons.get(id) ?? "") === key) continue;
      if (key) shownButtons.set(id, key);
      else shownButtons.delete(id);
      paintCharacterFront(card);
    }
  }

  function statAtPointer(): { card: TableCard; key: CharacterFaceStatKey } | null {
    const face = hitFrontFace();
    const entry = face ? catalogEntry(face.card) : undefined;
    if (!face || entry?.kind !== "character") return null;
    const key = characterStatAtUv(entry.character, face.u, face.v, {
      kit: kitItemsFor(face.card),
      ammoPacks: kitAmmoPacksFor(face.card),
      vitals: faceVitalsFor(face.card),
    });
    return key ? { card: face.card, key } : null;
  }

  /** The person whose attack button is under the pointer. */
  function attackButtonAtPointer(): TableCard | null {
    if (targetsByPerson.size === 0) return null;
    const stat = statAtPointer();
    return stat && targetsByPerson.get(stat.card.instanceId)?.kind === stat.key
      ? stat.card
      : null;
  }

  function stopAiming(): void {
    aiming = null;
  }

  /** Enemies to light up: who the aiming or hovered person could hit. */
  function litTargets(): { ids: number[]; chosen: number | null } {
    const id =
      aiming ??
      (statHover && targetsByPerson.get(statHover.card.instanceId)?.kind === statHover.key
        ? statHover.card.instanceId
        : null);
    if (id === null) return { ids: [], chosen: null };
    return { ids: targetsByPerson.get(id)?.ids ?? [], chosen: combat.focusOf(id) };
  }

  /**
   * A press on an enemy gives the order, for the person who is aiming or for
   * everyone selected. True means the press is used up.
   */
  function tryAttackPress(enemy: TableCard): boolean {
    const people =
      aiming !== null
        ? [aiming]
        : selectedCards().flatMap((card) =>
            catalogEntry(card)?.kind === "character" && !isEnemy(card) ? [card.instanceId] : [],
          );
    if (people.length === 0) return false;
    const able = people.filter((id) => targetsByPerson.get(id)?.ids.includes(enemy.instanceId));
    if (able.length === 0) {
      popOver(enemy, "Out of reach", "miss");
      return true;
    }
    for (const id of able) combat.order(id, enemy.instanceId);
    popOver(enemy, able.length > 1 ? `Target of ${able.length}` : "Target", "crit");
    stopAiming();
    return true;
  }

  const reachRing = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.85, depthWrite: false }),
  );
  reachRing.rotation.x = -Math.PI / 2;
  reachRing.position.y = 0.014;
  reachRing.renderOrder = 3;
  reachRing.visible = false;
  reachRing.raycast = () => {};
  scene.add(reachRing);
  let reachRingSize = 0;

  /** Touches all 8 cells around a person and stays just inside them, clear of the next column. */
  const MELEE_RADIUS = GRID_CELL_X * 1.5 - 0.1;

  /** The edge of what a weapon covers, from where the person stands or is about to. */
  function syncReachRing(hovered: ReachAsk | null): void {
    const carried = dragging ? heldPerson(heldCards) : null;
    const person = carried ?? hovered?.card;
    const melee = !carried && hovered?.kind === "melee";
    const gun = person && kitItemsFor(person).find((item) => item && isRangedWeapon(item));
    const at = carried
      ? gridCellAt(carried.group.position.x, carried.group.position.z)
      : person && { x: person.stackX, z: person.stackZ };
    reachRing.visible = Boolean((gun || melee) && at && cellAllowsDrop(at.x, at.z));
    if (!person || !at || !(gun || melee)) return;
    const radius = melee || !gun ? MELEE_RADIUS : gunRadius(gun.reach ?? 1) * GRID_CELL_X;
    if (radius !== reachRingSize) {
      reachRingSize = radius;
      reachRing.geometry.dispose();
      reachRing.geometry = new THREE.RingGeometry(radius - 0.05, radius + 0.05, 128);
    }
    reachRing.position.x = at.x;
    reachRing.position.z = at.z;
    reachRing.material.color.setHex(isEnemy(person) ? 0xff5a48 : 0xff9a5c);
  }

  type ReachAsk = { card: TableCard; kind: "melee" | "ranged" };

  /** Whose reach to show: an attack icon is hovered, or someone is aiming. */
  function reachAsked(): ReachAsk | null {
    if (statHover?.key === "ranged" || statHover?.key === "melee") {
      return { card: statHover.card, kind: statHover.key };
    }
    const card = aiming === null ? undefined : cardById(aiming);
    const kind = card && targetsByPerson.get(card.instanceId)?.kind;
    return card && kind ? { card, kind } : null;
  }

  /** Buttons, reach, and the enemies that can be chosen. Runs every frame. */
  function syncTargeting(now: number): void {
    const quiet =
      openingDropActive || heldCards.length > 0 || snapBack !== null || kitMove !== null || panning;
    if (now - targetsReadAt >= TARGETS_EVERY_MS) {
      targetsReadAt = now;
      targetsByPerson = new Map();
      if (cards.some(isEnemy)) {
        combat.sync();
        for (const card of boardCharacters()) {
          const targets = isEnemy(card) ? null : combat.targetsOf(card.instanceId);
          if (targets) targetsByPerson.set(card.instanceId, targets);
        }
      }
      if (aiming !== null && !targetsByPerson.has(aiming)) stopAiming();
      const hovered = quiet || hoveredCard !== statHover?.card ? null : statHover;
      if (statHover !== hovered) statHover = hovered;
      if (!quiet) {
        const ask = reachAsked();
        const used = !ask
          ? 0
          : ask.kind === "melee"
            ? showMeleeReach(ask.card, 0)
            : showReach(ask.card, { x: ask.card.stackX, z: ask.card.stackZ }, 0);
        for (let i = used; i < reachMarks; i += 1) cellMarks[i]!.mesh.visible = false;
        reachMarks = used;
      }
    }
    if (quiet && reachMarks > 0) {
      // A dragged card shows its own marks.
      if (!dragging) for (let i = 0; i < reachMarks; i += 1) cellMarks[i]!.mesh.visible = false;
      reachMarks = 0;
    }
    syncReachRing(quiet ? null : reachAsked());
    syncAttackButtons();
    const { ids, chosen } = quiet ? { ids: [], chosen: null } : litTargets();
    if (aiming !== null && hoveredCard && ids.includes(hoveredCard.instanceId)) {
      renderer.domElement.style.cursor = "crosshair";
    }
    for (const id of ids) {
      const card = cardById(id);
      if (!card) continue;
      const beat = 0.5 + Math.sin(now / 170) * 0.5;
      const strength = id === chosen ? 0.75 : 0.2 + beat * 0.35;
      card.frontMat.color.lerp(TARGET_RED, strength);
      card.backMat.color.lerp(TARGET_RED, strength);
    }
  }

  const TARGET_RED = new THREE.Color(1, 0.3, 0.16);

  // ---- Combat: enemies coming and going ----

  function disposeTableCard(card: TableCard): void {
    disposeJobOverlay(card.jobOverlay);
    for (const mat of [card.frontMat, card.backMat, card.contactShadeMat]) {
      mat.map?.dispose();
      mat.dispose();
    }
    card.aimRingMat.dispose();
  }

  /** Put an item at a level straight into a person's kit. Guns come loaded. */
  function giveKit(character: TableCard, itemId: string, level: number): void {
    const item = createTableCard({
      frontLabel: "",
      frontBg: "#2a2420",
      frontFg: "#e8d4b0",
      backLabel: "ITEM",
      x: character.stackX,
      z: character.stackZ,
    });
    const entry = bindCatalogCard(item, itemId);
    const slotId = entry ? kitSlotIdForItem(item) : null;
    stashCardFromBoard(item);
    if (!entry || !slotId) {
      console.error(`Cannot equip ${itemId}`);
      disposeTableCard(item);
      return;
    }
    const range = catalogLevelRange(entry);
    const atLevel = withCatalogLevel(
      entry,
      THREE.MathUtils.clamp(level, range?.min ?? level, range?.max ?? level),
    );
    if (atLevel.kind === "item" && isRangedWeapon(atLevel.item)) {
      atLevel.item = { ...atLevel.item, loaded: atLevel.item.capacity ?? 0 };
    }
    item.catalog = atLevel;
    kitSlotsFor(character)[kitSlotIndex(slotId)] = [item];
    void paintCatalogOntoCard(item);
  }

  function armEnemy(card: TableCard, role: EnemyRole = "hunter"): void {
    const entry = catalogEntry(card);
    if (entry?.kind !== "character") return;
    const face = enemyFaceOf(entry.character);
    if (!face) return;
    enemyRoles.set(card.instanceId, role);
    for (const itemId of enemyKit(face, entry.character.level)) {
      giveKit(card, itemId, entry.character.level);
    }
  }

  function removeEnemy(card: TableCard): void {
    const id = card.instanceId;
    for (const slot of kitSlotsFor(card)) for (const item of slot) disposeTableCard(item);
    for (const map of [
      kitLoadouts,
      characterVitals,
      characterReloads,
      characterFaceKey,
      enemyRoles,
    ] as Map<number, unknown>[]) {
      map.delete(id);
    }
    posedCards.delete(card);
    combat.forget(id);
    removeBoardCard(card);
    disposeTableCard(card);
  }

  const DROP_CHANCE = 0.6;

  function defeatEnemy(card: TableCard): void {
    crumbleCard(card, "enemy");
    const { stackX: x, stackZ: z, instanceId } = card;
    const slots = kitSlotsFor(card).filter((slot) => slot.length > 0);
    const stolen = stolenBy.get(instanceId);
    stolenBy.delete(instanceId);
    let loot: TableCard | undefined;
    if (!stolen && slots.length > 0 && Math.random() < DROP_CHANCE) {
      loot = slots[Math.floor(Math.random() * slots.length)]!.pop();
    }
    removeEnemy(card);
    const drop = stolen ?? loot;
    if (drop) placeCardOnMat(drop, x, z);
  }

  function clearEnemies(): void {
    for (const card of cards.filter(isEnemy)) defeatEnemy(card);
  }

  /** The way off the land from an edge cell. */
  function outwardFrom(cx: number, cz: number): readonly [number, number] {
    return (
      SIDES.find(
        ([dx, dz]) => !cellAllowsDrop((cx + dx) * GRID_CELL_X, (cz + dz) * GRID_CELL_Z),
      ) ?? [1, 0]
    );
  }

  const campLevel = (): number => {
    const levels = boardCharacters().flatMap((card) => {
      const entry = catalogEntry(card);
      return entry?.kind === "character" && !isEnemy(card) ? [entry.character.level] : [];
    });
    return levels.length > 0
      ? Math.round(levels.reduce((sum, level) => sum + level, 0) / levels.length)
      : 1;
  };

  function startRaid(plan: RaidPlan): void {
    const people = boardCharacters().filter((card) => !isEnemy(card));
    const edge: { cx: number; cz: number }[] = [];
    const SCAN = 30;
    for (let cz = -SCAN; cz <= SCAN; cz += 1) {
      for (let cx = -SCAN; cx <= SCAN; cx += 1) {
        const x = cx * GRID_CELL_X;
        const z = cz * GRID_CELL_Z;
        if (!cellAllowsDrop(x, z) || stackIdOnCell(x, z, null) !== null || reservedFor(x, z, null)) continue;
        const border = SIDES.some(
          ([dx, dz]) => !cellAllowsDrop(x + dx * GRID_CELL_X, z + dz * GRID_CELL_Z),
        );
        if (border) edge.push({ cx, cz });
      }
    }
    if (edge.length === 0) {
      raidPanel.say("No room for a raid: every edge space is taken", "calm");
      return;
    }
    const gap = (cell: { cx: number; cz: number }) =>
      Math.min(
        99,
        ...people.map((card) =>
          steps(cell, { cx: columnOf(card.stackX), cz: rowOf(card.stackZ) }),
        ),
      );
    const far = edge.filter((cell) => gap(cell) >= 4);
    const pool = far.length > 0 ? far : edge;
    const entryCell = pool[Math.floor(Math.random() * pool.length)]!;
    const cells = [...edge].sort((a, b) => steps(a, entryCell) - steps(b, entryCell));
    const level = campLevel();
    const now = worldNow();
    plan.members.forEach((member, index) => {
      const cell = cells[index];
      const entry = catalogCardById(`character.enemy.${member.faceId}`);
      if (!cell || entry?.kind !== "character") return;
      const x = cell.cx * GRID_CELL_X;
      const z = cell.cz * GRID_CELL_Z;
      const card = createTableCard({
        frontLabel: entry.character.cardLabel,
        frontBg: "#3a1a16",
        frontFg: "#ffd9d2",
        backLabel: entry.character.cardLabel,
        x,
        z,
      });
      const bound = bindCatalogCard(card, entry.id)!;
      card.catalog = withCatalogLevel(
        bound,
        THREE.MathUtils.clamp(level + member.levelOffset, 1, 60),
      );
      armEnemy(card, member.role);
      void paintCatalogOntoCard(card);
      const [dx, dz] = outwardFrom(cell.cx, cell.cz);
      combatFx.slide(
        card.instanceId,
        x + dx * GRID_CELL_X * 1.3,
        z + dz * GRID_CELL_Z * 1.3,
        now,
        1100,
      );
    });
    const [dx, dz] = outwardFrom(entryCell.cx, entryCell.cz);
    const side = dx > 0 ? "right" : dx < 0 ? "left" : dz > 0 ? "near side" : "far side";
    raidPanel.say(`Raid from the ${side}: ${plan.label}`);
  }

  /** Trial only: three people with gear, and something worth stealing. */
  function armCamp(): void {
    const people = () => boardCharacters().filter((card) => !isEnemy(card));
    for (const id of ["character.jonah", "character.rhee"]) {
      if (people().length >= 3) break;
      if (people().some((card) => card.catalogId === id)) continue;
      spawnCatalogCard(id);
    }
    people().forEach((card, index) => {
      const entry = catalogEntry(card);
      if (entry?.kind !== "character") return;
      const gear =
        index === 1
          ? ["item.weapon.broadsword", "item.weapon.reaper-x9", "item.ammo.556", "item.helmet.field-helmet"]
          : ["item.weapon.hand-axe", "item.helmet.field-helmet"];
      const slots = kitSlotsFor(card);
      const taken = new Set(
        CHARACTER_KIT_SLOTS.filter((_, slot) => slots[slot]!.length > 0).map((slot) => slot.id),
      );
      for (const itemId of gear) {
        const item = catalogCardById(itemId);
        const slot = item?.kind === "item" ? item.item.slotLabel.split("·")[0]!.trim().toLowerCase() : "";
        if (!taken.has(slot as CharacterKitSlotId)) giveKit(card, itemId, entry.character.level);
      }
      paintCharacterFront(card);
    });
    refreshCharacterOpen();
    if (!cards.some((card) => catalogEntry(card)?.kind === "item")) {
      spawnCatalogCard("item.bulk.food");
      spawnCatalogCard("item.bulk.wood");
    }
  }

  function rotFood(): void {
    const food = cards.filter((card) => {
      const item = kitItemFromCard(card);
      return item && isEdibleItem(item) && !reservedMealFood.has(card.instanceId);
    });
    if (food.length === 0) {
      raidPanel.say("No food on the mat. Spawn some first", "calm");
      return;
    }
    for (const card of food) destroyFoodCard(card);
  }

  if (import.meta.env.DEV) {
    // For browser tests: what stands where, in screen pixels.
    Object.assign(window, {
      bteCombat: () =>
        cards.map((card) => {
          const box = cardScreenAabb(card);
          const vitals = characterVitals.get(card.instanceId);
          return {
            id: card.instanceId,
            catalogId: card.catalogId,
            enemy: isEnemy(card),
            cx: columnOf(card.stackX),
            cz: rowOf(card.stackZ),
            x: (box.minX + box.maxX) / 2,
            y: (box.minY + box.maxY) / 2,
            health: vitals?.health,
            maxHealth: vitals?.maxHealth,
            down: combat.isDown(card.instanceId),
            engaged: combat.engaged(card.instanceId),
            kind: pieceKind(card),
            ring: jobRings.get(card.instanceId)?.title,
            button: attackButtonFor(card),
            focus: combat.focusOf(card.instanceId),
            away: isAway(card),
            planned: plannedMoves.get(card.instanceId) ?? null,
            goal: combat.goalOf(card.instanceId),
          };
        }),
    });
  }

  function startMeal(character: TableCard): void {
    const vitals = vitalsFor(character);
    if (
      vitals.eatRemainingMs > 0 ||
      vitals.hunger < HUNGER_EAT_AT ||
      reloadInProgress(characterReloads.get(character.instanceId))
    ) {
      return;
    }
    const rations = kitRationsFor(character);
    let foodCard: TableCard | null = null;
    for (let i = rations.length - 1; i >= 0; i -= 1) {
      const card = rations[i]!;
      const item = kitItemFromCard(card);
      if (item && isEdibleItem(item) && foodDegradeMs(item) > 0) {
        foodCard = card;
        break;
      }
    }
    if (!foodCard) foodCard = adjacentFoodCard(character);
    if (!foodCard) return;
    const item = kitItemFromCard(foodCard);
    if (!item) return;
    mealFoodValue.set(character.instanceId, foodValueOf(item));
    if (rations.includes(foodCard)) {
      destroyFoodCard(foodCard, character);
    } else {
      mealBoardFood.set(character.instanceId, foodCard.instanceId);
      reservedMealFood.add(foodCard.instanceId);
    }
    characterVitals.set(character.instanceId, {
      ...vitalsFor(character),
      eatRemainingMs: EAT_MS,
      eatTotalMs: EAT_MS,
    });
    paintCharacterFront(character);
  }

  function tickHunger(dtMs: number): void {
    const hours = Math.floor(simClock.elapsedMs() / COLONY_HOUR_MS);
    const hourDelta = Math.max(0, hours - hungerHoursApplied);
    hungerHoursApplied = hours;

    for (const character of [...boardCharacters()]) {
      if (isEnemy(character) || combat.isDown(character.instanceId)) continue;
      let vitals = vitalsFor(character);
      const rations = kitRationsFor(character);
      for (const food of [...rations]) {
        const entry = catalogEntry(food);
        if (!entry || entry.kind !== "item" || !isEdibleItem(entry.item)) continue;
        entry.item = degradeFoodItem(entry.item, dtMs);
        food.catalog = entry;
        if (foodDegradeMs(entry.item) <= 0) {
          destroyFoodCard(food, character);
          continue;
        }
        const label = formatDegradeLabel(foodDegradeMs(entry.item));
        if (foodFaceLabel.get(food.instanceId) !== label) {
          foodFaceLabel.set(food.instanceId, label);
          paintItemCard(food);
        }
      }

      vitals = vitalsFor(character);
      if (hourDelta > 0) {
        vitals = applyHungerHours(vitals, hourDelta);
      }
      if (vitals.health <= 0) {
        killCharacter(character);
        continue;
      }

      if (vitals.eatRemainingMs > 0) {
        vitals = {
          ...vitals,
          eatRemainingMs: Math.max(0, vitals.eatRemainingMs - dtMs),
        };
        if (vitals.eatRemainingMs <= 0) {
          vitals = finishMeal(vitals, mealFoodValue.get(character.instanceId) ?? 0);
          mealFoodValue.delete(character.instanceId);
          const reservedFoodId = mealBoardFood.get(character.instanceId);
          if (reservedFoodId != null) {
            mealBoardFood.delete(character.instanceId);
            reservedMealFood.delete(reservedFoodId);
            const reserved = cards.find((card) => card.instanceId === reservedFoodId);
            if (reserved) destroyFoodCard(reserved);
          }
        }
      }
      characterVitals.set(character.instanceId, vitals);

      if (
        vitals.eatRemainingMs <= 0 &&
        !combat.engaged(character.instanceId) &&
        !reloadInProgress(characterReloads.get(character.instanceId))
      ) {
        startMeal(character);
      }

      const key = `${vitals.health}:${vitals.hunger}:${kitRationsFoodValue(character)}:${vitals.eatRemainingMs > 0}`;
      if (characterFaceKey.get(character.instanceId) !== key) {
        characterFaceKey.set(character.instanceId, key);
        paintCharacterFront(character);
      }
    }
  }

  function characterOverlayArt(card: TableCard) {
    const entry = catalogEntry(card);
    if (entry?.kind !== "character") return null;
    if (entry.character.frameSeries === "character.armor") {
      return isArmorStatic(entry.character.armorHardware)
        ? armorStaticLayout(entry.character.quality).art
        : armorXpLayout(entry.character.quality, entry.character.side).art;
    }
    return FRAME_LAYOUT.art;
  }

  const WORKER_SEATS: ReadonlyArray<readonly [number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  function collectContribLinks(): ContribLink[] {
    const links: ContribLink[] = [];
    const jobs = new Map(
      production.jobs().map((job) => [job.locationInstanceId, job]),
    );
    for (const location of cards) {
      const job = jobs.get(location.instanceId);
      if (!job?.visible || isHeld(location)) continue;
      if (catalogEntry(location)?.kind !== "location") continue;
      if (!locationReachable(location)) continue;
      const workers: TableCard[] = [];
      for (const [dx, dz] of WORKER_SEATS) {
        const top = cellCardsAt(
          location.stackX + dx * GRID_CELL_X,
          location.stackZ + dz * GRID_CELL_Z,
        ).at(-1);
        if (top && pieceKind(top) === "character") workers.push(top);
      }
      for (const worker of workers) {
        links.push({ fromId: worker.instanceId, toId: location.instanceId });
      }
    }

    const engineerJobs = new Map(
      engineering.jobs().map((job) => [job.blueprintInstanceId, job]),
    );
    for (const paper of cards) {
      const job = engineerJobs.get(paper.instanceId);
      if (!job?.visible || job.blocked || isHeld(paper)) continue;
      const kind = catalogEntry(paper)?.kind;
      if (kind !== "blueprint" && kind !== "quest") continue;
      for (const [dx, dz] of WORKER_SEATS) {
        const top = cellCardsAt(
          paper.stackX + dx * GRID_CELL_X,
          paper.stackZ + dz * GRID_CELL_Z,
        ).at(-1);
        if (top && pieceKind(top) === "character") {
          links.push({ fromId: top.instanceId, toId: paper.instanceId });
        }
      }
    }

    for (const character of boardCharacters()) {
      if (isHeld(character)) continue;
      const vitals = characterVitals.get(character.instanceId);
      if (vitals && vitals.eatRemainingMs > 0) {
        const foodId = mealBoardFood.get(character.instanceId);
        const food = foodId
          ? cards.find((card) => card.instanceId === foodId)
          : undefined;
        if (food && !isHeld(food)) {
          links.push({ fromId: food.instanceId, toId: character.instanceId });
        }
      }
      if (reloadInProgress(characterReloads.get(character.instanceId))) {
        if (kitAmmoCardsFor(character).length === 0) {
          const weapon = kitItemFromCard(kitRangedCardFor(character));
          const ammo = weapon ? adjacentAmmoCard(character, weapon) : null;
          if (ammo && !isHeld(ammo)) {
            links.push({ fromId: ammo.instanceId, toId: character.instanceId });
          }
        }
      }
    }
    return links;
  }

  function seatGapCard(): TableCard | null {
    if (isProductionOpen()) {
      const id = openProductionIdValue();
      if (id === null) return null;
      return cards.find((card) => card.instanceId === id) ?? null;
    }
    if (isCharacterOpen()) return null;
    return hoveredCard;
  }

  /** What a card takes and gives through the seats around it. */
  type SeatRules = {
    modeAt: (dx: number, dz: number) => ResourceSeatMode;
    /** False when no goods pass its seats at all. */
    goods: boolean;
    /** Item ids it would take from a seat now. */
    wants: readonly string[];
    workerReady: (instanceId: number) => boolean;
    /** Whether finished goods could land in a cell now. */
    canLand: (x: number, z: number) => boolean;
  };

  /** Same landing rule as the production sim: an empty cell, or a stack of a made item with room. */
  function outputCanLand(location: StarterLocation, x: number, z: number): boolean {
    if (!cellAllowsDrop(x, z)) return false;
    const stack = cellCardsAt(x, z);
    const itemId = stack[0]?.catalogId;
    if (!itemId) return stack.length === 0;
    // Its own input parked on a Both seat is not in the way.
    if (locationInputItemIds(location).includes(itemId)) return true;
    return stack.length < stackCap && locationCanOutput(location, itemId);
  }

  /** Null for cards that neighbors cannot contribute to. */
  function seatRulesFor(card: TableCard): SeatRules | null {
    const entry = catalogEntry(card);
    if (entry?.kind === "location") {
      const hasRecipe = locationHasRecipe(entry.location);
      const configurable = isSeatConfigLocation(card);
      if (!hasRecipe && !configurable) return null;
      return {
        // Explore sites take no goods. Finds can land on any seat.
        modeAt: (dx, dz) =>
          configurable ? productionSeatModeAt(seatModesFor(card), dx, dz) : "output",
        goods: true,
        wants: hasRecipe ? locationInputItemIds(entry.location) : [],
        workerReady: (id) => hasRecipe && productionWorkerReady(id),
        canLand: (x, z) => !hasRecipe || outputCanLand(entry.location, x, z),
      };
    }
    const plan = entry ? workPlanFor(entry) : null;
    if (plan) {
      if (plan.usesLeft <= 0) return null;
      const have = blueprintGoodsHave(card.instanceId);
      return {
        modeAt: () => "input",
        goods: plan.goods.length > 0,
        wants: plan.goods
          .filter((good) => (have[good.itemId] ?? 0) < good.count)
          .map((good) => good.itemId),
        workerReady: (id) => !production.busyWorkers().includes(id),
        canLand: () => true,
      };
    }
    return null;
  }

  /** What the cards on one seat would do for the card in the middle now. */
  function seatContribution(
    rules: SeatRules,
    dx: number,
    dz: number,
    neighbors: readonly TableCard[],
  ): { working: boolean; feeding: boolean } {
    const top = neighbors.at(-1);
    return {
      working:
        (dx === 0 || dz === 0) &&
        top !== undefined &&
        pieceKind(top) === "character" &&
        rules.workerReady(top.instanceId),
      feeding:
        seatAllowsInput(rules.modeAt(dx, dz)) &&
        neighbors.some((item) => item.catalogId && rules.wants.includes(item.catalogId)),
    };
  }

  function collectSeatGapMarks(): SeatGapMark[] {
    const card = seatGapCard();
    if (!card || card.stackIndex !== 0) return [];
    if (isHeld(card) || card.flipActive || cardShowsBack(card)) return [];
    const rules = seatRulesFor(card);
    if (!rules) return [];
    const marks: SeatGapMark[] = [];
    for (const field of PRODUCTION_SEAT_FIELDS) {
      const worker = field.dx === 0 || field.dz === 0;
      if (field.center || (!worker && !rules.goods)) continue;
      const seatX = card.stackX + field.dx * GRID_CELL_X;
      const seatZ = card.stackZ + field.dz * GRID_CELL_Z;
      marks.push({
        buildingX: card.stackX,
        buildingZ: card.stackZ,
        seatX,
        seatZ,
        outBlocked: !rules.canLand(seatX, seatZ),
        ...seatContribution(rules, field.dx, field.dz, cellCardsAt(seatX, seatZ)),
        dx: field.dx,
        dz: field.dz,
        worker,
        goods: rules.goods,
        mode: rules.modeAt(field.dx, field.dz),
      });
    }
    return marks;
  }

  type HeldLanding = { cards: TableCard[]; x: number; z: number; joins: boolean };

  /** Where the held cards would land if dropped now. Blocked spots are left out. */
  function heldLandings(): HeldLanding[] {
    const lead = heldCards[0];
    if (!lead) return [];
    if (isProductionOpen() && pointerOverProductionOpen(lastClientX, lastClientY)) {
      return [];
    }
    if (isCharacterOpen() && pointerOverCharacterOpen(lastClientX, lastClientY)) {
      return [];
    }
    if (groupMove) {
      return planGroupDrop(heldCards, lead)
        .filter((move) => move.allowed)
        .map((move) => ({
          cards: move.cards,
          x: move.destX,
          z: move.destZ,
          joins: move.joinId !== null,
        }));
    }
    const cell = gridCellAt(lead.group.position.x, lead.group.position.z);
    if (!cellAllowsDrop(cell.x, cell.z) || reservedFor(cell.x, cell.z, lead.stackId)) return [];
    const occupied = stackIdOnCell(cell.x, cell.z, lead.stackId);
    if (occupied !== null && !canJoinStacks(heldCards, occupied)) return [];
    return [{ cards: heldCards, x: cell.x, z: cell.z, joins: occupied !== null }];
  }

  /**
   * Icons to light while cards are held. A held location or blueprint lights one
   * per neighbor that would work there or feed it from the aimed slot. One on the
   * mat lights the seat where a held card would do the same.
   */
  function collectSeatLitMarks(): SeatLitMark[] {
    const landings = heldLandings();
    if (landings.length === 0) return [];
    const landingAt = (x: number, z: number) =>
      landings.find((landing) => sameCell(landing.x, landing.z, x, z));
    const buildings = [
      ...landings.flatMap(({ cards: [card], x, z, joins }) =>
        card && !joins ? [{ card, x, z, held: true }] : [],
      ),
      ...cards
        .filter((card) => card.stackIndex === 0 && !isHeld(card) && !card.flipActive)
        .map((card) => ({ card, x: card.stackX, z: card.stackZ, held: false })),
    ];
    return buildings.flatMap(({ card, x, z, held }): SeatLitMark[] => {
      if (cardShowsBack(card)) return [];
      const rules = seatRulesFor(card);
      if (!rules) return [];
      const at = card.group.position;
      return PRODUCTION_SEAT_FIELDS.flatMap((field): SeatLitMark[] => {
        if (field.center) return [];
        const seatX = x + field.dx * GRID_CELL_X;
        const seatZ = z + field.dz * GRID_CELL_Z;
        const landing = landingAt(seatX, seatZ);
        // On the mat, only the seat a held card is aimed at lights up.
        if (!held && !landing) return [];
        const neighbors = held
          ? [...cellCardsAt(seatX, seatZ), ...(landing?.cards ?? [])]
          : landing!.cards;
        const { working, feeding } = seatContribution(
          rules,
          field.dx,
          field.dz,
          neighbors,
        );
        const kind = working ? "worker" : feeding ? "goods" : null;
        if (!kind) return [];
        return [
          {
            key: `${card.instanceId}:${x},${z}:${field.id}`,
            held,
            kind,
            buildingX: at.x,
            buildingZ: at.z,
            cardY: at.y,
            seatX: at.x + field.dx * GRID_CELL_X,
            seatZ: at.z + field.dz * GRID_CELL_Z,
            dx: field.dx,
            dz: field.dz,
            worker: field.dx === 0 || field.dz === 0,
            goods: rules.goods,
            outBlocked: false,
            working,
            feeding,
            mode: rules.modeAt(field.dx, field.dz),
          },
        ];
      });
    });
  }

  function syncSeatFlowFx(now: number): void {
    seatFlowFx.sync({
      marks: collectSeatGapMarks(),
      lit: collectSeatLitMarks(),
      nowMs: now,
      paused: simClock.isPaused(),
      visible: !openingDropActive,
    });
  }

  function syncContribFx(now: number): void {
    contribFx.sync({
      cards: cards.map((card) => {
        const entry = catalogEntry(card);
        const inset = entry
          ? FRAME_VISUAL_INSET[catalogQuality(entry)]
          : { left: 0, top: 0, right: 0, bottom: 0 };
        // Quests have no type color of their own yet: they get the warm default.
        const typeId: CardTypeId | null = !entry || entry.kind === "quest"
          ? null
          : entry.kind === "template"
            ? entry.template.typeId
            : entry.kind;
        return {
          id: card.instanceId,
          group: card.group,
          held: isHeld(card),
          inset,
          face: visibleFaceCanvas(card),
          faceSerial: card.faceSerial,
          tint: typeId ? CARD_TYPE_TINT[typeId] : { r: 255, g: 184, b: 80 },
        };
      }),
      links: collectContribLinks(),
      nowMs: now,
      paused: simClock.isPaused(),
      visible: !openingDropActive,
    });
  }

  type JobRing = {
    art: FrameBox;
    icon: JobIcon;
    progress: number;
    remainingMs: number;
    blocked: boolean;
    /** Tooltip: what the card is doing. */
    title: string;
    detail: string;
  };

  const jobRings = new Map<number, JobRing>();

  function characterJobRing(card: TableCard): JobRing | null {
    const art = characterOverlayArt(card);
    if (!art) return null;
    const trip = awayTrips.get(card.instanceId);
    if (trip) {
      const place = cardById(trip.locationInstanceId);
      const entry = place ? catalogEntry(place) : undefined;
      return {
        art,
        icon: "away",
        progress: trip.progress,
        remainingMs: trip.remainingMs,
        blocked: false,
        title: entry?.kind === "location" ? `Away: ${locationJob(entry.location).label}` : "Away",
        detail: [
          "Back when the ring is full. Until then they cannot fight or be attacked.",
          plannedMoves.has(card.instanceId)
            ? "Then they move to the space you chose."
            : "Drag them to choose where they go afterwards.",
        ].join("\n"),
      };
    }
    const reload = characterReloads.get(card.instanceId);
    const reloading = reloadInProgress(reload);
    const fight = combat.view(card.instanceId);
    const striking = fight?.job === "melee" || fight?.job === "ranged";
    // An empty gun: the reload is what they wait for.
    if (fight && !(reloading && striking && fight.remainingMs <= 0)) {
      return {
        art,
        icon: fight.job,
        progress: fight.progress,
        remainingMs: fight.remainingMs,
        blocked: fight.alarm,
        title: fight.label,
        detail: fight.detail,
      };
    }
    const vitals = characterVitals.get(card.instanceId);
    if (vitals && vitals.eatRemainingMs > 0) {
      return {
        art,
        icon: "eat",
        progress: vitals.eatTotalMs > 0 ? 1 - vitals.eatRemainingMs / vitals.eatTotalMs : 1,
        remainingMs: vitals.eatRemainingMs,
        blocked: false,
        title: "Eating",
        detail: "The meal lowers hunger when the ring is full.",
      };
    }
    if (!reload || !reloading) return null;
    return {
      art,
      icon: "reload",
      progress: reload.totalMs > 0 ? 1 - reload.remainingMs / reload.totalMs : 1,
      remainingMs: reload.remainingMs,
      blocked: false,
      title: "Reloading",
      detail: "The gun is loaded when the ring is full.",
    };
  }

  function syncJobOverlays(): void {
    const siteJobs = new Map(
      production.jobs().map((job) => [job.locationInstanceId, job]),
    );
    const engineerJobs = new Map(
      engineering.jobs().map((job) => [job.blueprintInstanceId, job]),
    );
    const jobRingFor = (card: TableCard): JobRing | null => {
      if (openingDropActive || cardShowsBack(card)) return null;
      const entry = catalogEntry(card);
      if (entry?.kind === "character") return characterJobRing(card);
      if (entry?.kind === "location") {
        const view = siteJobs.get(card.instanceId);
        if (!view?.visible) return null;
        const job = locationJob(entry.location);
        return {
          art: locationLayout(entry.location).art,
          icon: job.icon,
          progress: view.progress,
          remainingMs: view.remainingMs,
          blocked: view.blocked,
          title: view.blocked ? view.blockTitle : job.label,
          detail: view.blocked
            ? view.blockDetail
            : "The goods land when the ring is full.",
        };
      }
      if (entry?.kind === "blueprint") {
        const view = engineerJobs.get(card.instanceId);
        if (!view?.visible) return null;
        return {
          art: PAPER_FACE_LAYOUT.art,
          icon: "engineer",
          progress: view.progress,
          remainingMs: view.remainingMs,
          blocked: view.blocked,
          title: view.blocked ? view.blockTitle : "Engineering",
          detail: view.blocked
            ? view.blockDetail
            : "The plan is finished when the ring is full.",
        };
      }
      if (entry?.kind === "quest") {
        const view = engineerJobs.get(card.instanceId);
        if (!view?.visible) return null;
        const missing = view.goods.filter((good) => good.have < good.need);
        const nameOf = (id: string) =>
          entry.quest.goods.find((good) => good.itemId === id)?.name ?? "goods";
        return {
          art: QUEST_ART,
          icon: "work",
          progress: view.progress,
          remainingMs: view.remainingMs,
          blocked: view.blocked,
          title: view.blocked ? "Waiting for goods" : entry.quest.name,
          detail: view.blocked
            ? missing
                .map((good) => `${nameOf(good.itemId)}: ${good.need - good.have} more needed.`)
                .join("\n")
            : "The quest is done when the ring is full.",
        };
      }
      return null;
    };
    jobRings.clear();
    for (const card of cards) {
      const ring = jobRingFor(card);
      card.jobOverlay.mesh.visible = ring !== null;
      if (!ring) continue;
      jobRings.set(card.instanceId, ring);
      layoutJobOverlay(card.jobOverlay, card.frontMesh, ring.art, cardWidth, cardHeight);
      paintJobOverlay(
        card.jobOverlay,
        ring.progress,
        ring.remainingMs,
        ring.icon,
        ring.blocked ? "blocked" : "run",
      );
    }
    // The job can change or end while the pointer rests on its ring.
    if (ringTip) {
      const ring = jobRings.get(ringTip.cardId);
      if (ring?.title !== ringTip.title || ring.detail !== ringTip.detail) {
        syncBoardCardTooltip();
      }
    }
  }

  function restoreFeedCard(card: TableCard): void {
    feedingCardIds.delete(card.instanceId);
    resetAbsorbLook(card);
    card.group.position.set(card.stackX, card.restY, card.stackZ);
    applyCardRestPose(card);
    if (cardsInStack(card.stackId).length > 0) layoutStack(card.stackId);
  }

  function pulseBlueprintGood(
    paper: TableCard,
    feed: NonNullable<typeof blueprintFeed>,
    now: number,
  ): void {
    const entry = catalogEntry(paper);
    const plan = entry ? workPlanFor(entry) : null;
    if (!plan || cardShowsBack(paper)) return;
    const good = plan.goods.find((item) => item.itemId === feed.itemId);
    if (!good || !feed.iconSpot) return;
    goodsPulseFx.pulse(
      {
        group: paper.group,
        front: paper.frontMesh,
        iconSrc: blueprintGoodIconSrc(good),
        x: (feed.iconSpot.cx / FRAME_FACE.width - 0.5) * cardWidth,
        z: (feed.iconSpot.cy / FRAME_FACE.height - 0.5) * cardHeight,
        size: (feed.iconSpot.size / FRAME_FACE.width) * cardWidth,
      },
      now,
    );
  }

  function finishBlueprintFeed(paper: TableCard, now: number): void {
    const feed = blueprintFeed;
    if (!feed) return;
    blueprintFeed = null;
    const card = feed.card;
    feedingCardIds.delete(card.instanceId);
    if (!cards.includes(card)) {
      engineering.abortFeed(feed.blueprintId);
      return;
    }
    if (!engineering.commitFeed(feed.blueprintId, card.instanceId)) {
      restoreFeedCard(card);
      engineering.abortFeed(feed.blueprintId);
      return;
    }
    pulseBlueprintGood(paper, feed, now);
  }

  function startBlueprintFeed(now: number): void {
    if (blueprintFeed || openingDropActive) return;
    if (heldCards.length > 0 || snapBack || kitMove) return;
    const next = engineering.nextFeed();
    if (!next) return;
    const card = cards.find((entry) => entry.instanceId === next.itemInstanceId);
    const paper = cards.find(
      (entry) => entry.instanceId === next.blueprintInstanceId,
    );
    if (!card || !paper || card.flipActive) return;
    if (!engineering.beginFeed(next.blueprintInstanceId, next.itemInstanceId)) {
      return;
    }
    try {
      feedingCardIds.add(card.instanceId);
      if (cardsInStack(card.stackId).length > 0) layoutStack(card.stackId);
      bringToTop([card]);
      const plan = catalogEntry(paper);
      blueprintFeed = {
        blueprintId: next.blueprintInstanceId,
        card,
        itemId: next.itemId,
        iconSpot:
          plan?.kind === "blueprint"
            ? blueprintGoodIconSpot(
                plan.blueprint,
                next.itemId,
                blueprintGoodsHave(paper.instanceId),
              )
            : plan?.kind === "quest"
              ? (questGoodSpots(plan.quest).find(
                  ({ good }) => good.itemId === next.itemId,
                ) ?? null)
              : null,
        from: {
          x: card.group.position.x,
          y: card.group.position.y,
          z: card.group.position.z,
          yaw: card.yaw,
        },
        startMs: now,
      };
    } catch (error) {
      restoreFeedCard(card);
      engineering.abortFeed(next.blueprintInstanceId);
      throw error;
    }
  }

  function updateBlueprintFeed(now: number): void {
    if (openingDropActive) return;
    if (!blueprintFeed) {
      engineering.abortIdleFeeds();
      startBlueprintFeed(now);
      return;
    }
    const feed = blueprintFeed;
    const card = feed.card;
    const paper = cards.find((entry) => entry.instanceId === feed.blueprintId);
    if (!cards.includes(card) || !paper) {
      blueprintFeed = null;
      engineering.abortFeed(feed.blueprintId);
      if (cards.includes(card)) restoreFeedCard(card);
      else feedingCardIds.delete(card.instanceId);
      return;
    }
    const t = Math.min(1, (now - feed.startMs) / BLUEPRINT_FEED_MS);
    applyAbsorbPose(card, feed.from, paper, feed.iconSpot, t);
    if (t >= 1) finishBlueprintFeed(paper, now);
  }

  let animationId = 0;
  function frame(now: number): void {
    try {
      if (updateEdgePan(now)) {
        syncPointerAfterEdgePan();
      }
      updateFlip(now);
      updateSnapBack(now);
      updateKitMove(now);
      updateStackCycles(now);
      updateBlueprintFeed(now);
      syncQuests(now);
      goodsPulseFx.tick(now);
      updateCardLift();
      syncHeldCardOverlay();
      updateHoldFx(now);
      if (!simClock.isPaused()) worldMs += Math.max(0, now - frameMs);
      frameMs = now;
      applyCombatPoses(worldMs);
      syncTargeting(now);
      shadeAwayCards();
      combatFx.tick(worldMs);
      crumbleFx.tick(worldMs);
      syncCardShadow();
      syncContactShades();
      syncCardZoom();
      const dt = simClock.tick(now);
      if (!openingDropActive) {
        if (!simClock.isPaused()) {
          tickCombat(dt);
          tickRest(dt);
          production.tick(dt);
          engineering.tick(dt);
          tickGrowth(worldMs);
          tickHunger(dt);
          tickReloads(dt);
        } else {
          production.tick(0);
          engineering.tick(0);
        }
        syncTrips();
        syncReservedSlots();
        syncJobOverlays();
        combatFx.syncIntents([...enemyIntents(), ...plannedMoveLines()], worldMs);
        syncBlueprintFaces();
        syncContribFx(now);
        syncSeatFlowFx(now);
        syncClockHud();
      }
      if (openingDropActive) {
        syncContribFx(now);
        syncSeatFlowFx(now);
      }
      for (const card of cards) card.growSheen.tick(worldMs);
      tickTerrain(now);
      renderer.render(scene, camera);
      debugHud.tick(now);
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
    onPointerCancel,
    onPointerLeave,
    onPointerOutWindow,
    onWindowBlur,
    onContextMenu,
    onSelectStart,
    onWheel,
    onResize,
    onKeyDown,
    unsubKeybinds,
    debugHud,
    debugCardLevel,
    contribFx,
    goodsPulseFx,
    growthFx,
    seatFlowFx,
    combatFx,
    crumbleFx,
    raidPanel,
    onDebugLevelPointerDown,
    cancelPendingStackFlip,
    cancelPressHold,
    settleKitMove,
    btnPause,
    toggleClockPause,
    disposeQuests: () => {
      stopQuestCutscene();
      questClick?.();
      questFx.dispose();
      questGlowTex.dispose();
      for (const glow of questGlows.values()) {
        glow.geometry.dispose();
        glow.material.dispose();
      }
    },
    disposeTrips: () => {
      for (const id of [...reservedSlots.keys()]) removeReservedSlot(id);
      reachRing.geometry.dispose();
      reachRing.material.dispose();
    },
    clockHud,
  };
}

export function stopBoard(): void {
  if (!active) return;

  boardGeneration += 1;
  openingHooks?.settle();
  openingHooks = null;
  active.cancelPendingStackFlip();
  active.cancelPressHold();
  active.settleKitMove();
  active.btnPause?.removeEventListener("click", active.toggleClockPause);
  if (active.clockHud) active.clockHud.hidden = true;
  cancelAnimationFrame(active.animationId);
  active.debugHud.unmount();
  active.debugCardLevel.unmount();
  active.contribFx.unmount();
  active.goodsPulseFx.dispose();
  active.growthFx.unmount();
  active.seatFlowFx.unmount();
  active.combatFx.dispose();
  active.disposeQuests();
  active.disposeTrips();
  active.crumbleFx.dispose();
  active.raidPanel.unmount();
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
  active.renderer.domElement.removeEventListener(
    "selectstart",
    active.onSelectStart,
  );
  active.renderer.domElement.removeEventListener("wheel", active.onWheel);
  document.getElementById("board-marquee")?.remove();
  window.removeEventListener("pointerdown", active.onDebugLevelPointerDown, true);
  window.removeEventListener("pointermove", active.onPointerMove);
  window.removeEventListener("pointerup", active.onPointerUp);
  window.removeEventListener("pointercancel", active.onPointerCancel);
  window.removeEventListener("pointerout", active.onPointerOutWindow);
  window.removeEventListener("blur", active.onWindowBlur);
  window.removeEventListener("resize", active.onResize);
  window.removeEventListener("keydown", active.onKeyDown);
  active.unsubKeybinds();
  hideCardZoom();
  hideCharacterOpen();
  hideProductionOpen();
  hideItemCompare();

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

/** Warm light that spills out from under a card. */
function makeQuestGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  ctx.filter = "blur(16px)";
  ctx.fillStyle = "rgb(255, 178, 74)";
  ctx.fillRect(32, 36, 128, 184);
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

function paintContactShadeFromFace(
  dest: HTMLCanvasElement,
  face: HTMLCanvasElement,
  mask: HTMLCanvasElement,
): void {
  dest.width = CONTACT_SHADE_TEX_W;
  dest.height = CONTACT_SHADE_TEX_H;
  const ctx = dest.getContext("2d");
  if (!ctx) {
    throw new Error("2D canvas context unavailable");
  }

  const cardW = dest.width / CONTACT_SHADE_SCALE_X;
  const cardH = dest.height / CONTACT_SHADE_SCALE_Y;
  const cardX = (dest.width - cardW) / 2;
  const cardY = (dest.height - cardH) / 2;
  mask.width = Math.max(1, Math.round(cardW));
  mask.height = Math.max(1, Math.round(cardH));
  const maskCtx = mask.getContext("2d");
  if (!maskCtx) {
    throw new Error("2D canvas context unavailable");
  }
  maskCtx.clearRect(0, 0, mask.width, mask.height);
  maskCtx.drawImage(face, 0, 0, mask.width, mask.height);
  const pixels = maskCtx.getImageData(0, 0, mask.width, mask.height);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const on = data[i + 3] >= CONTACT_SHADE_ALPHA_CUT;
    data[i] = 10;
    data[i + 1] = 8;
    data[i + 2] = 6;
    data[i + 3] = on ? 232 : 0;
  }
  maskCtx.putImageData(pixels, 0, 0);

  ctx.clearRect(0, 0, dest.width, dest.height);
  ctx.filter = `blur(${CONTACT_SHADE_BLUR_PX}px)`;
  ctx.drawImage(mask, cardX, cardY, cardW, cardH);
  ctx.filter = "none";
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
