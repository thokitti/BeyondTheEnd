/**
 * Living terrain: the ground is a place seen from above, not a printed mat.
 * A game starts on one calm rectangle of bare ground. What people build and do wears it down, slowly.
 * Cards are never covered. They draw after the terrain (renderOrder 10 and up).
 */
import * as THREE from "three";
import { START_LAND, type LandSize, type LandSnapshot } from "./landSize";
import { PLAY_MAT_CELL_X as CELL_X, PLAY_MAT_CELL_Z as CELL_Z } from "./playMat";

const ROOT = "/art/terrain";

type LandSide = keyof LandSize;
/** Spaces added by one finished Clear Land blueprint: two columns, or one row. */
const LAND_STEP: Readonly<LandSize> = { left: 2, right: 2, far: 1, near: 1 };
const HALF_W = (START_LAND.left + 0.5) * CELL_X;
const HALF_D = (START_LAND.far + 0.5) * CELL_Z;

/** One kind of ground per game. The chosen starting place decides. */
type Surface = "dirt" | "concrete";
const CONCRETE_STARTS: readonly string[] = ["location.external.city"];

/** What a working building leaves around itself. Places people only visit leave nothing. */
type Wear = {
  /** Number in the shader: 1 ash, 2 sawdust. */
  layer: 1 | 2;
  /** How much of the layer shows when the mark is full. */
  cover: number;
  pieces: "wood" | "coal" | "workshop";
  /** Light and a little smoke while someone works there. */
  hot: boolean;
};
const WEAR_BY_LOCATION: Record<string, Wear> = {
  "location.building.smelter": { layer: 1, cover: 1, pieces: "coal", hot: true },
  "location.building.sawmill": { layer: 2, cover: 1, pieces: "wood", hot: false },
  "location.building.workbench": { layer: 2, cover: 0.45, pieces: "workshop", hot: false },
};
/** Colony hours of work before the ground around a building is fully worn. */
const WEAR_FULL_H = 48;
/** Colony hours before a full mark is gone, once the building has left. */
const WEAR_FADE_H = 72;
const MAX_MARKS = 10;
const MAX_TRAILS = 12;
/** Seconds for a path to be trodden out, and for the grass to take it back. */
const TRAIL_IN_S = 1.6;
const TRAIL_OUT_S = 11;
const PIECES_PER_MARK = 150;
const MAX_LIGHTS = MAX_MARKS;

/** Time of day when a new game starts, and how the debug button can hold it. */
const START_HOUR = 9;
export type TimeMode = "clock" | "fast" | "morning" | "day" | "evening" | "night";
const TIME_MODES: readonly TimeMode[] = [
  "clock",
  "fast",
  "morning",
  "day",
  "evening",
  "night",
];
const HELD_HOURS: Partial<Record<TimeMode, number>> = {
  morning: 6.8,
  day: 12.5,
  evening: 19,
  night: 0,
};
/** Fast mode: one whole day in this many seconds. The ground wears at the same pace. */
const FAST_DAY_S = 60;

/** atlas.webp is 8 x 8 cells. Built by _tools/build_terrain_art.mjs. */
const ATLAS_CELLS = 8;
const cells = (from: number, count: number): number[] => Array.from({ length: count }, (_, i) => from + i);
const ATLAS = {
  plants: cells(0, 9),
  stones: cells(9, 9),
  wood: cells(18, 14),
  coal: cells(32, 14),
  metal: cells(46, 14),
};

/**
 * What a path hints about the place it leads to. Quiet by the camp, a little clearer further out.
 * `look` is a number in the shader: 1 wheel tracks, 2 mine, 3 forest, 4 city, 5 suburbs.
 * `things` are cells in paths.webp, laid out like atlas.webp.
 */
type PathHint = { look: number; things: readonly number[] };
const PLAIN_PATH: PathHint = { look: 0, things: [] };
const PATH_HINTS: Record<string, PathHint> = {
  "location.external.rural": { look: 1, things: cells(24, 8) },
  "location.external.mine": { look: 2, things: cells(0, 8) },
  "location.external.forest": { look: 3, things: cells(8, 8) },
  "location.external.city": { look: 4, things: cells(16, 8) },
  "location.external.suburbs": { look: 5, things: cells(32, 8) },
};
const THINGS_PER_TRAIL = 9;

export type TerrainLocation = {
  id: string;
  x: number;
  z: number;
  /** Someone is working there right now. */
  working: boolean;
  /** A place outside the camp, lying where people can walk out to it. Gets a path. */
  trail: boolean;
};

export type TerrainFrame = {
  now: number;
  /** Everything that lives on the land stands still. */
  paused: boolean;
  /** Colony time in hours since the game started. Stands still while paused. */
  hours: number;
  viewX: number;
  viewZ: number;
  /** A card is in hand, so the spaces should show. */
  holding: boolean;
  /** A card that belongs at the edge is in hand, so the edge lights up green. */
  holdingEdgeCard: boolean;
  locations: readonly TerrainLocation[];
  /** Every card lying on the ground. They cast a shadow in the sun. */
  cards: readonly { x: number; z: number }[];
  /** Clear Land blueprints, a held one first. The land creeps out as the work goes from 0 to 1. */
  clearing: readonly { x: number; z: number; progress: number }[];
};

export type LiveTerrain = {
  group: THREE.Group;
  canPlaceAt: (x: number, z: number) => boolean;
  /** The edges of the camp as they look now: x0, z0, x1, z1. They glide outwards while land is cleared. */
  edges: () => Readonly<THREE.Vector4>;
  /** Adds new land on the side nearest to this spot. */
  growLand: (x: number, z: number) => void;
  tick: (frame: TerrainFrame) => void;
  cycleTime: () => TimeMode;
  /** 1 by day, a little less at night, so cards sit in the scene and stay readable. */
  cardLight: () => number;
  snapshot: () => LandSnapshot;
  dispose: () => void;
};

/** The edge with the fewest spaces between it and this spot. */
function nearestSide(land: LandSize, x: number, z: number): LandSide {
  const col = Math.round(x / CELL_X);
  const row = Math.round(z / CELL_Z);
  const gaps: [LandSide, number][] = [
    ["left", land.left + col],
    ["right", land.right - col],
    ["far", land.far + row],
    ["near", land.near - row],
  ];
  return gaps.reduce((best, gap) => (gap[1] < best[1] ? gap : best))[0];
}

/** Which way a path leads out from this spot, in radians. Straight out from a side, slantwise through a corner. */
function headingOut(land: LandSize, x: number, z: number): number {
  const col = Math.round(x / CELL_X);
  const row = Math.round(z / CELL_Z);
  const out = (low: number, high: number, at: number): number => (at <= -low ? -1 : at >= high ? 1 : 0);
  return Math.atan2(out(land.far, land.near, row) * CELL_Z, out(land.left, land.right, col) * CELL_X);
}

/** World edges as x0, z0, x1, z1. */
function setEdges(out: THREE.Vector4, land: LandSize): THREE.Vector4 {
  return out.set(
    -(land.left + 0.5) * CELL_X,
    -(land.far + 0.5) * CELL_Z,
    (land.right + 0.5) * CELL_X,
    (land.near + 0.5) * CELL_Z,
  );
}

// ---------------------------------------------------------------- shaders

const COMMON = /* glsl */ `
  uniform float uTime;
  uniform vec3 uAmbient;
  uniform float uDay;
  uniform vec4 uLights[${MAX_LIGHTS}];
  uniform vec3 uLightColors[${MAX_LIGHTS}];
  uniform vec4 uLand; // x0, z0, x1, z1 as it looks now

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  float fbm(vec2 p) {
    return vnoise(p) * 0.55 + vnoise(p * 2.3 + 9.0) * 0.3 + vnoise(p * 5.0 + 3.0) * 0.15;
  }
  /** Distance to the edge of a rectangle. Positive inside. */
  float insideOf(vec4 r, vec2 p) {
    vec2 d = abs(p - (r.xy + r.zw) * 0.5) - (r.zw - r.xy) * 0.5;
    return -(length(max(d, 0.0)) + min(max(d.x, d.y), 0.0));
  }
  float landAt(vec2 p) {
    return insideOf(uLand, p);
  }
  /** Gusts rolling over the land, one after another. 0 calm, 1 in the middle of one. */
  float gustAt(vec2 p) {
    return smoothstep(0.48, 0.8, vnoise(p * vec2(0.13, 0.19) - vec2(uTime * 0.3, -uTime * 0.09)));
  }
  /** Faint cloud shadows, drifting with the wind. */
  float cloudAt(vec2 p) {
    vec2 q = p * 0.075 + vec2(uTime * 0.012, uTime * 0.004);
    return smoothstep(0.42, 0.78, vnoise(q) * 0.65 + vnoise(q * 2.1 + 5.0) * 0.35);
  }
  vec3 lightAt(vec2 p) {
    vec3 light = uAmbient * (1.0 - cloudAt(p) * 0.16 * uDay);
    for (int i = 0; i < ${MAX_LIGHTS}; i++) {
      vec4 l = uLights[i];
      if (l.w <= 0.0) continue;
      float d = length(p - l.xy) / l.z;
      float f = max(0.0, 1.0 - d * d);
      light += uLightColors[i] * l.w * f * f / (1.0 + d * d * 9.0);
    }
    // The land beyond is not ours yet: shaded by day, lost in the dark at night.
    return light * mix(mix(0.04, 0.42, uDay), 1.0, smoothstep(mix(-6.5, -11.0, uDay), 0.4, landAt(p)));
  }
`;

const GROUND_VERTEX = /* glsl */ `
  varying vec2 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const GROUND_FRAGMENT = /* glsl */ `
  uniform sampler2D tGround;
  uniform sampler2D tMeadow;
  uniform sampler2D tDirt;
  uniform sampler2D tSawdust;
  uniform sampler2D tAsh;
  uniform float uConcrete;
  uniform vec4 uMarks[${MAX_MARKS}]; // x, z, layer, how worn
  uniform float uGrid;
  uniform vec4 uPlaced; // where cards can lie
  uniform vec4 uStrip; // the land a blueprint will add
  uniform float uStripShow;
  uniform float uEdgeShow; // a card in hand belongs at the edge
  uniform vec4 uTrails[${MAX_TRAILS}]; // x, z, heading, how far it is trodden
  uniform float uTrailLook[${MAX_TRAILS}]; // see PATH_HINTS
  uniform sampler2D tMine;
  uniform sampler2D tForest;
  uniform sampler2D tCity;
  uniform sampler2D tSuburbs;
  uniform float uOvergrown[${MAX_TRAILS}]; // 0 open path, 1 all grass again
  varying vec2 vWorld;
  ${COMMON}

  /** Two turned copies mixed by noise, so the painting never repeats visibly. */
  vec3 painted(sampler2D t, vec2 p, float size) {
    vec2 k = vec2(1.0, 1.3333) / size;
    vec3 a = texture2D(t, p * k).rgb;
    vec2 r = mat2(0.788, 0.616, -0.616, 0.788) * p;
    vec3 b = texture2D(t, r * k * 0.93 + 0.37).rgb;
    return mix(a, b, smoothstep(0.35, 0.65, vnoise(p * 0.27 + 7.0)));
  }

  float line(float d, float w) {
    float aa = fwidth(d);
    return 1.0 - smoothstep(w - aa, w + aa, abs(d));
  }

  /** The nearest path out of the camp: distance to its edge (positive on it), how far out, how far off its middle, its look. */
  vec4 trailAt(vec2 p) {
    vec4 best = vec4(-9.0, 0.0, 0.0, 0.0);
    for (int i = 0; i < ${MAX_TRAILS}; i++) {
      vec4 trail = uTrails[i];
      if (trail.w <= 0.0) continue;
      vec2 q = p - trail.xy;
      vec2 dir = vec2(cos(trail.z), sin(trail.z));
      float along = dot(q, dir);
      float across = dot(q, vec2(-dir.y, dir.x));
      if (along < 0.0 || abs(across) > 3.0) continue;
      // Straight out from the card, then it winds its own way.
      float seed = trail.x * 1.3 + trail.y * 2.1;
      float bend = smoothstep(1.0, 6.0, along) * (sin(along * 0.55 + seed) * 0.5 + sin(along * 0.23 + seed * 2.0) * 0.9);
      float width = mix(0.62, 0.4, smoothstep(0.8, 4.0, along));
      // The grass closes in from both sides. Below zero, so the last uneven bits go too.
      width = mix(width, -0.22, uOvergrown[i]);
      float on = min(width - abs(across - bend), trail.w * 45.0 - along);
      if (on > best.x) best = vec4(on, along, across - bend, uTrailLook[i]);
    }
    return best;
  }

  void main() {
    vec2 p = vWorld;
    float n = fbm(p * 0.9);
    float inside = landAt(p);

    // Our ground: even and a little dull, so the cards stay the clearest thing.
    vec3 ground = painted(tGround, p, 9.0);
    float grey = dot(ground, vec3(0.3, 0.6, 0.1));
    vec3 dirt = mix(vec3(grey) * vec3(1.08, 0.98, 0.88), ground, 0.5);
    dirt = mix(dirt, vec3(0.155, 0.112, 0.077), 0.3) * 0.5;
    vec3 concrete = mix(ground, vec3(0.2, 0.2, 0.19), 0.35) * 0.4;
    vec3 color = mix(dirt, concrete, uConcrete);

    // Working buildings wear the ground down. Painted grains come in one by one, no soft patches.
    for (int i = 0; i < ${MAX_MARKS}; i++) {
      vec4 mark = uMarks[i];
      if (mark.w <= 0.0) continue;
      vec2 q = p - mark.xy;
      vec2 e = abs(q) - vec2(${(CELL_X * 0.44).toFixed(3)}, ${(CELL_Z * 0.44).toFixed(3)});
      float away = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
      if (away > 2.2) continue;
      // Strongest by the card, thinning outwards, uneven like something trodden about.
      float near = 1.0 - away / mix(0.5, 1.75, mark.w) + (n - 0.5) * 1.1;
      float amount = clamp(near, 0.0, 1.0) * mark.w;
      vec2 uv = (p + mark.xy * 0.37) * vec2(1.0, 1.3333) / 5.2;
      if (mark.z < 1.5) {
        vec3 ash = texture2D(tAsh, uv).rgb;
        float rough = dot(ash, vec3(0.4, 0.4, 0.2));
        float bite = smoothstep(0.0, 0.3, amount * 1.3 - 0.28 + rough * 1.6 * amount + (vnoise(p * 7.0) - 0.5) * 0.25);
        color = mix(color, min(ash * 0.6, vec3(0.085)) + ash * 0.08, bite * 0.88);
      } else {
        vec4 a = texture2D(tSawdust, uv);
        vec4 b = texture2D(tSawdust, mat2(0.6, 0.8, -0.8, 0.6) * uv * 1.13 + 0.41);
        // Each grain has its own turn to land.
        float turnA = vnoise(uv * 190.0);
        float turnB = vnoise(uv * 170.0 + 40.0);
        float showA = a.a * smoothstep(turnA * 0.85, turnA * 0.85 + 0.12, amount * 1.15);
        float showB = b.a * smoothstep(turnB * 0.85 + 0.25, turnB * 0.85 + 0.37, amount * 1.3);
        color *= 1.0 - 0.3 * max(showA, showB) * 0.5;
        color = mix(color, b.rgb * 0.5, showB * 0.9);
        color = mix(color, a.rgb * 0.58, showA * 0.95);
      }
    }

    // Beyond the edge: grass in the dark. Dirt ends unevenly, concrete ends in a broken lip.
    float gust = gustAt(p);
    vec3 wild = painted(tMeadow, p + vec2(sin(uTime * 0.9 + p.x), cos(uTime * 0.7 + p.y)) * 0.008 + vec2(sin(uTime * 2.6 + p.x * 2.0 + n * 6.0), 0.0) * 0.012 * gust, 11.0);
    // The grass turns its paler side up where a gust runs through it.
    wild *= 1.0 + 0.22 * gust * smoothstep(0.3, 0.75, vnoise(p * vec2(1.3, 2.4) - vec2(uTime * 2.2, -uTime * 0.6)));
    wild = mix(vec3(dot(wild, vec3(0.3, 0.6, 0.1))), wild, mix(0.6, 0.85, uDay)) * mix(0.42, 0.62, uDay);
    float ragged = inside + (n - 0.5) * mix(0.95, 0.16, uConcrete) + (vnoise(p * mix(6.0, 13.0, uConcrete)) - 0.5) * mix(0.3, 0.05, uConcrete);
    float ours = smoothstep(mix(-0.12, -0.015, uConcrete), mix(0.16, 0.015, uConcrete), ragged);
    wild *= 1.0 - 0.6 * uConcrete * smoothstep(-0.35, 0.0, ragged);
    color *= 1.0 + 0.35 * uConcrete * line(ragged - 0.03, 0.02);
    color = mix(wild, color, ours);

    // Paths out to the places beyond: bare trodden dirt, with grass creeping in from the sides.
    vec4 path = trailAt(p);
    float trail = path.x;
    if (trail > -1.0) {
      vec3 trodden = painted(tDirt, p, 9.0);
      trodden = mix(vec3(dot(trodden, vec3(0.3, 0.6, 0.1))) * vec3(1.08, 0.98, 0.88), trodden, 0.6) * 0.56;
      // A hint of where it leads, coming in unevenly a little way out.
      float hint = smoothstep(0.9, 4.2, path.y + (n - 0.5) * 3.0) * 0.8;
      if (path.w > 1.5) {
        vec3 there;
        if (path.w < 2.5) there = painted(tMine, p, 5.0) * 0.5;
        else if (path.w < 3.5) there = painted(tForest, p, 5.0) * 0.55;
        else if (path.w < 4.5) there = min(painted(tCity, p, 6.0) * 0.6, vec3(0.1, 0.098, 0.092));
        else there = texture2D(tSuburbs, p * vec2(1.0, 1.3333) / 3.4).rgb * 0.22;
        trodden = mix(trodden, there, hint);
      } else if (path.w > 0.5) {
        // Two wheel tracks, with grass left standing between them.
        float middle = 1.0 - smoothstep(0.02, 0.13, abs(path.z) + (vnoise(p * 7.0) - 0.5) * 0.14);
        trodden = mix(trodden, wild, middle * hint);
      }
      float worn = trail + (n - 0.5) * 0.55 + (vnoise(p * 6.0) - 0.5) * 0.3;
      color = mix(color, trodden, smoothstep(-0.03, 0.06, worn) * mix(1.0, 0.55, ours));
    }

    // Thin dust running low over bare ground when a gust passes.
    if (gust > 0.0) {
      vec2 run = vec2(dot(p, vec2(0.96, -0.28)) - uTime * 2.1, dot(p, vec2(0.28, 0.96)));
      run.y += sin(run.x * 0.6) * 0.25;
      float streak = smoothstep(0.35, 0.95, vnoise(run * vec2(0.35, 1.3)) * 0.55 + vnoise(run * vec2(1.1, 5.0) + 3.0) * 0.45);
      // Broken up into grains, so it reads as dust and not as light.
      streak *= 0.35 + 0.65 * smoothstep(0.35, 0.8, vnoise(run * vec2(7.0, 26.0)) * 0.6 + vnoise(run * vec2(19.0, 48.0)) * 0.4);
      float bare = max(ours * mix(1.0, 0.6, uConcrete), smoothstep(-0.1, 0.2, trail));
      color = mix(color, vec3(0.34, 0.27, 0.19), streak * gust * bare * 0.2);
    }

    vec3 lit = color * lightAt(p);

    // The spaces only show while a card is in hand.
    vec2 toSeam = vec2(
      (0.5 - abs(fract(p.x / ${CELL_X.toFixed(2)} + 0.5) - 0.5)) * ${CELL_X.toFixed(2)},
      (0.5 - abs(fract(p.y / ${CELL_Z.toFixed(2)} + 0.5) - 0.5)) * ${CELL_Z.toFixed(2)}
    );
    float cross = max(
      line(toSeam.x, 0.014) * step(toSeam.y, 0.14),
      line(toSeam.y, 0.014) * step(toSeam.x, 0.14)
    );
    float placed = insideOf(uPlaced, p);
    float dash = step(0.45, fract((p.x + p.y) * 2.2));
    lit += vec3(0.5, 0.44, 0.32) * (cross * smoothstep(-0.02, 0.06, placed) * 0.55 + line(placed, 0.02) * dash * 0.45) * uGrid;
    // The land a Clear Land blueprint will open.
    float strip = insideOf(uStrip, p);
    lit += vec3(0.95, 0.72, 0.28) * (line(strip - 0.05, 0.03) * dash * 0.6 + smoothstep(0.0, 0.1, strip) * 0.035) * uStripShow;
    // Where a card for a place outside the camp belongs: the outermost spaces.
    vec2 rim = min(p - uPlaced.xy, uPlaced.zw - p) / vec2(${CELL_X.toFixed(2)}, ${CELL_Z.toFixed(2)});
    float deep = min(rim.x, rim.y);
    float band = step(0.0, deep) * (1.0 - smoothstep(0.0, 1.0, deep));
    float breath = 0.85 + 0.15 * sin(uTime * 3.0);
    lit = mix(lit, vec3(0.16, 0.62, 0.2), band * 0.42 * uEdgeShow * breath);
    lit = mix(lit, vec3(0.36, 1.0, 0.42), line(placed, 0.045) * 0.9 * uEdgeShow);

    gl_FragColor = vec4(lit, 1.0);
    #include <colorspace_fragment>
  }
`;

/** Flat painted things lying a little above the ground. */
const SPRITE_VERTEX = /* glsl */ `
  attribute vec3 iPos;
  attribute vec4 iUv;
  attribute vec4 iLook; // size, turn, sway, brightness
  attribute float iShow;
  uniform vec3 uSun; // shadow direction x, z, strength
  uniform float uShadowPass;
  varying vec2 vUv;
  varying vec3 vLight;
  varying float vShow;
  ${COMMON}
  void main() {
    vec2 q = vec2(position.x, -position.y) * iLook.x;
    float c = cos(iLook.y);
    float s = sin(iLook.y);
    vec2 r = vec2(c * q.x - s * q.y, s * q.x + c * q.y);
    float seed = iPos.x * 1.7 + iPos.z * 2.3;
    float gust = gustAt(iPos.xz);
    vec2 wind = vec2(
      sin(uTime * 1.05 + seed) + 0.45 * sin(uTime * 2.3 + seed * 1.9 + position.x * 3.0),
      0.5 * cos(uTime * 0.9 + seed * 1.3 + position.y * 3.0)
    ) * (0.5 + gust);
    // Gusts lean it over. The tips move most, the root hardly.
    wind = (wind + vec2(1.5, -0.45) * gust) * iLook.z * mix(0.2, 1.7, position.y + 0.5);
    vec3 world = vec3(iPos.x + r.x + wind.x, iPos.y, iPos.z + r.y + wind.y);
    if (uShadowPass > 0.5) {
      world.xz += uSun.xy * (iPos.y + 0.03);
      world.y = 0.012;
      vLight = vec3(uSun.z);
    } else {
      vLight = lightAt(iPos.xz + r * 0.8) * iLook.w;
    }
    vShow = iShow;
    vUv = iUv.xy + (position.xy + 0.5) * iUv.zw;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

const SPRITE_FRAGMENT = /* glsl */ `
  uniform sampler2D tAtlas;
  uniform float uShadowPass;
  varying vec2 vUv;
  varying vec3 vLight;
  varying float vShow;
  void main() {
    vec4 t = texture2D(tAtlas, vUv);
    float alpha = t.a * vShow;
    gl_FragColor = uShadowPass > 0.5
      ? vec4(0.008, 0.008, 0.006, alpha * vLight.r)
      : vec4(t.rgb * vLight, alpha);
    #include <colorspace_fragment>
  }
`;

/** Sun shadow of a card: its own shape, pushed away from the sun. */
const CARD_SHADOW_VERTEX = /* glsl */ `
  attribute vec2 iCard;
  uniform vec3 uSun;
  varying vec2 vAt;
  void main() {
    vAt = position.xy * vec2(2.0, 2.5);
    vec2 world = iCard + vec2(vAt.x, -vAt.y) + uSun.xy * 0.16;
    gl_Position = projectionMatrix * viewMatrix * vec4(world.x, 0.013, world.y, 1.0);
  }
`;
const CARD_SHADOW_FRAGMENT = /* glsl */ `
  uniform float uDay;
  varying vec2 vAt;
  void main() {
    vec2 d = abs(vAt) - vec2(0.69, 0.94);
    float away = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    gl_FragColor = vec4(0.02, 0.014, 0.01, (1.0 - smoothstep(0.0, 0.07, away)) * 0.6 * uDay);
    #include <colorspace_fragment>
  }
`;

/** Fireflies over the grass, only at night. */
const FLY_VERTEX = /* glsl */ `
  attribute vec3 iFly; // x, z, seed
  varying vec2 vLocal;
  varying float vGlow;
  ${COMMON}
  void main() {
    vLocal = position.xy * 2.0;
    float t = uTime * 0.35 + iFly.z * 40.0;
    vec2 at = iFly.xy + vec2(sin(t) + 0.5 * sin(t * 2.3 + iFly.z), cos(t * 0.8) + 0.4 * sin(t * 1.9)) * 0.55;
    // Long dark pauses between slow glows, each in its own time.
    float beat = max(0.0, sin(uTime * (0.55 + iFly.z * 0.3) + iFly.z * 90.0));
    vGlow = pow(beat, 4.0) * (1.0 - smoothstep(0.0, 0.25, uDay));
    vec3 world = vec3(at.x + position.x * 0.3, 0.3, at.y - position.y * 0.3);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;
const FLY_FRAGMENT = /* glsl */ `
  varying vec2 vLocal;
  varying float vGlow;
  void main() {
    float d = length(vLocal);
    float glow = smoothstep(0.2, 0.05, d) + 0.22 * pow(max(0.0, 1.0 - d), 2.0);
    gl_FragColor = vec4(vec3(0.75, 0.9, 0.3) * glow * vGlow * 0.8, 1.0);
    #include <colorspace_fragment>
  }
`;
const FLIES = 18;

const SMOKE_VERTEX = /* glsl */ `
  attribute vec4 iPuff; // x, z, phase, strength
  varying vec2 vLocal;
  varying float vAlpha;
  varying vec3 vLight;
  varying float vSeed;
  ${COMMON}
  void main() {
    vLocal = position.xy;
    vSeed = iPuff.z * 17.0;
    float age = fract(uTime * 0.085 + iPuff.z);
    float size = mix(0.35, 2.3, age);
    vec2 drift = vec2(1.5, -1.9) * age + vec2(sin(age * 5.0 + iPuff.z * 30.0), 0.0) * 0.22 * age;
    vec3 world = vec3(iPuff.x + drift.x + position.x * size, 0.1 + age * 2.2, iPuff.y + drift.y - position.y * size);
    vAlpha = smoothstep(0.0, 0.14, age) * pow(1.0 - age, 1.5) * iPuff.w;
    vLight = lightAt(iPuff.xy + drift * 0.5);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
  }
`;

const SMOKE_FRAGMENT = /* glsl */ `
  varying vec2 vLocal;
  varying float vAlpha;
  varying vec3 vLight;
  varying float vSeed;
  ${COMMON}
  void main() {
    float d = length(vLocal) * 2.0;
    float body = (1.0 - smoothstep(0.15, 1.0, d)) * (0.45 + 0.8 * vnoise(vLocal * 4.5 + vSeed + uTime * 0.12));
    gl_FragColor = vec4(vec3(0.36, 0.35, 0.34) * vLight, clamp(body * vAlpha, 0.0, 1.0) * 0.5);
    #include <colorspace_fragment>
  }
`;

// ---------------------------------------------------------------- things on the land

type Thing = {
  cell: number;
  x: number;
  z: number;
  height: number;
  size: number;
  turn: number;
  sway: number;
  bright: number;
};

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

type EdgePlant = {
  thing: Thing;
  /** The edges it grows at. It moves out with them. */
  sides: readonly LandSide[];
  shown: number;
};

/** Plants at the edges and out in the grass. Two corners stay bare, so it never reads as a frame. */
function edgePlants(): EdgePlant[] {
  const rnd = seededRandom(23);
  const range = (a: number, b: number): number => a + rnd() * (b - a);
  const found: EdgePlant[] = [];
  let sides: readonly LandSide[] = [];
  const add = (cell: number, x: number, z: number, size: number, sway: number): void => {
    const thing = { cell, x, z, size, sway, height: sway > 0 ? 0.07 : 0.03, turn: range(0, 6.28), bright: range(0.42, 0.58) };
    found.push({ thing, sides, shown: 1 });
  };
  const clump = (at: readonly LandSide[], x: number, z: number, plants: readonly number[], spread: number, stones: number): void => {
    sides = at;
    for (let i = 0; i < stones; i++) {
      add(ATLAS.stones[Math.floor(rnd() * 9)]!, x + range(-spread, spread), z + range(-spread, spread), range(0.22, 0.4), 0);
    }
    plants.forEach((cell, i) => {
      const turn = i * 2.4 + range(-0.4, 0.4);
      const far = spread * Math.sqrt(i / plants.length);
      add(cell, x + Math.cos(turn) * far, z + Math.sin(turn) * far, range(0.5, 0.95) * (1 - i * 0.06), 0.045);
    });
  };
  clump(["left", "far"], -HALF_W + 0.1, -HALF_D + 0.2, [1, 3, 0, 5, 7], 0.9, 1);
  clump(["left"], -HALF_W - 0.1, 1.9, [8, 3, 7], 0.55, 1);
  clump(["right"], HALF_W + 0.05, -2.6, [0, 7], 0.4, 0);
  clump(["right", "near"], HALF_W - 0.2, HALF_D - 0.1, [5, 1, 8, 4], 0.85, 1);
  // Scattered further out, loosely in groups, so the wild around the camp moves too.
  for (let i = 0; i < WILD_GROUPS; i++) {
    const side = (["left", "right", "far", "near"] as const)[i % 4]!;
    const out = 0.9 + rnd() ** 1.3 * 5;
    const upright = side === "left" || side === "right";
    const along = range(-1, 1) * (upright ? HALF_D : HALF_W);
    const x = upright ? (HALF_W + out) * (side === "left" ? -1 : 1) : along;
    const z = upright ? along : (HALF_D + out) * (side === "far" ? -1 : 1);
    sides = [side];
    const count = 1 + Math.floor(rnd() * 3);
    for (let k = 0; k < count; k++) {
      add(Math.floor(rnd() * ATLAS.plants.length), x + range(-0.6, 0.6) * k, z + range(-0.6, 0.6) * k, range(0.45, 0.9), 0.055);
    }
  }
  return found;
}
const WILD_GROUPS = 32;

/** Dry leaves that the wind carries over the ground, under the cards. */
type Leaf = { thing: Thing; seed: number; shown: number };
const LEAVES = 7;
/** Cell of the dry leaf in paths.webp. */
const LEAF_CELL = 12;

type Piece = { dx: number; dz: number; born: number };

/** Where the loose pieces around a building land, and how worn the ground is when each one shows up. */
function scatterPieces(wear: Wear, x: number, z: number): { things: Thing[]; pieces: Piece[] } {
  const rnd = seededRandom(1 + Math.abs(Math.round(x * 131 + z * 977)) + wear.layer);
  const things: Thing[] = [];
  const pieces: Piece[] = [];
  while (pieces.length < PIECES_PER_MARK) {
    const dx = (rnd() * 2 - 1) * (CELL_X / 2 + 1.5);
    const dz = (rnd() * 2 - 1) * (CELL_Z / 2 + 1.5);
    const away = Math.hypot(Math.max(0, Math.abs(dx) - 0.78), Math.max(0, Math.abs(dz) - 1.03));
    // None under the card, most of them close to it.
    if (away < 0.04 || rnd() > Math.exp(-away * 2.1)) continue;
    const i = pieces.length;
    if (i < 4 && away > 0.3) continue;
    const kind = wear.pieces === "workshop" ? (rnd() < 0.42 ? "metal" : "wood") : wear.pieces;
    const size =
      kind === "metal" ? 0.08 + rnd() * 0.07 : kind === "coal" ? 0.07 + rnd() ** 2 * 0.2 : 0.09 + rnd() ** 1.6 * 0.2;
    pieces.push({
      dx,
      dz,
      // The first ones come early, as a hint. The rest follow, near before far.
      born: i < 4 ? 0.03 + i * 0.025 : 0.1 + 0.85 * Math.min(1, rnd() * 0.75 + away * 0.25),
    });
    things.push({
      cell: ATLAS[kind][Math.floor(rnd() * ATLAS[kind].length)]!,
      x: x + dx,
      z: z + dz,
      height: 0.02,
      size,
      turn: rnd() * 6.28,
      sway: 0,
      bright: kind === "wood" ? 0.55 + rnd() * 0.2 : 0.8,
    });
  }
  return { things, pieces };
}

/** Where the middle of a path lies, sideways. Same curve as in the shader. */
function pathBend(along: number, x: number, z: number): number {
  const seed = x * 1.3 + z * 2.1;
  return THREE.MathUtils.smoothstep(along, 1, 6) * (Math.sin(along * 0.55 + seed) * 0.5 + Math.sin(along * 0.23 + seed * 2) * 0.9);
}

/** A few things dropped along a path, mostly in the grass beside it. */
function pathThings(trail: Trail): { thing: Thing; along: number }[] {
  const { x, z, heading, hint } = trail;
  if (hint.things.length === 0) return [];
  const rnd = seededRandom(7 + Math.abs(Math.round(x * 131 + z * 977)) + hint.look);
  const start = Math.floor(rnd() * hint.things.length);
  let side = rnd() < 0.5 ? -1 : 1;
  return Array.from({ length: THINGS_PER_TRAIL }, (_, i) => {
    const along = 1.9 + i * 1.5 + rnd() * 0.9;
    side = rnd() < 0.75 ? -side : side;
    const across = pathBend(along, x, z) + side * (0.3 + rnd() * 0.35);
    return {
      along,
      thing: {
        cell: hint.things[(start + i * 3) % hint.things.length]!,
        x: x + Math.cos(heading) * along - Math.sin(heading) * across,
        z: z + Math.sin(heading) * along + Math.cos(heading) * across,
        height: 0.025,
        size: 0.24 + rnd() * 0.18,
        turn: rnd() * 6.28,
        sway: 0,
        bright: 0.46 + rnd() * 0.1,
      },
    };
  });
}

type SpriteBatch = {
  geo: THREE.InstancedBufferGeometry;
  put: (index: number, thing: Thing) => void;
  show: THREE.InstancedBufferAttribute;
};

function spriteBatch(count: number): SpriteBatch {
  const base = new THREE.PlaneGeometry(1, 1);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute("position", base.getAttribute("position"));
  const attribute = (name: string, size: number): THREE.InstancedBufferAttribute => {
    const made = new THREE.InstancedBufferAttribute(new Float32Array(count * size), size);
    geo.setAttribute(name, made);
    return made;
  };
  const pos = attribute("iPos", 3);
  const uv = attribute("iUv", 4);
  const look = attribute("iLook", 4);
  const show = attribute("iShow", 1);
  geo.instanceCount = count;
  return {
    geo,
    show,
    put: (i, t) => {
      pos.setXYZ(i, t.x, t.height, t.z);
      const col = t.cell % ATLAS_CELLS;
      const row = Math.floor(t.cell / ATLAS_CELLS);
      uv.setXYZW(i, col / ATLAS_CELLS, 1 - (row + 1) / ATLAS_CELLS, 1 / ATLAS_CELLS, 1 / ATLAS_CELLS);
      look.setXYZW(i, t.size, t.turn, t.sway, t.bright);
      pos.needsUpdate = true;
      uv.needsUpdate = true;
      look.needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------- light over the day

type SkyKey = { hour: number; color: readonly [number, number, number] };
/** Linear light colour through the day. Night is blue but never black. */
const SKY: readonly SkyKey[] = [
  { hour: 0, color: [0.15, 0.195, 0.34] },
  { hour: 4.8, color: [0.16, 0.2, 0.34] },
  { hour: 6, color: [0.56, 0.47, 0.46] },
  { hour: 6.8, color: [1.0, 0.86, 0.7] },
  { hour: 8.5, color: [2.75, 2.42, 1.82] },
  { hour: 12.5, color: [2.7, 2.46, 2] },
  { hour: 16, color: [2.6, 2.25, 1.68] },
  { hour: 18.8, color: [1.3, 0.86, 0.5] },
  { hour: 20.2, color: [0.46, 0.34, 0.42] },
  { hour: 21.6, color: [0.16, 0.2, 0.345] },
  { hour: 24, color: [0.15, 0.195, 0.34] },
];

function skyAt(hour: number): [number, number, number] {
  let i = 0;
  while (i < SKY.length - 2 && hour >= SKY[i + 1]!.hour) i += 1;
  const a = SKY[i]!;
  const b = SKY[i + 1]!;
  const t = THREE.MathUtils.smoothstep(hour, a.hour, b.hour);
  const mix = (x: number, y: number): number => x + (y - x) * t;
  return [mix(a.color[0], b.color[0]), mix(a.color[1], b.color[1]), mix(a.color[2], b.color[2])];
}

// ---------------------------------------------------------------- build

async function loadTexture(name: string, tile: boolean): Promise<THREE.Texture> {
  const texture = await new THREE.TextureLoader().loadAsync(`${ROOT}/${name}.webp`);
  texture.colorSpace = THREE.SRGBColorSpace;
  if (tile) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
  }
  texture.anisotropy = 4;
  return texture;
}

const PUFFS_PER_SOURCE = 10;
const MAX_PUFFS = MAX_MARKS * PUFFS_PER_SOURCE;
const MAX_CARD_SHADOWS = 400;

/** A path from a place at the edge, out into the land beyond. */
type Trail = {
  id: string;
  hint: PathHint;
  x: number;
  z: number;
  heading: number;
  /** 0 untrodden, 1 all the way out. */
  trodden: number;
  /** 0 open, 1 when the grass has closed over it. */
  overgrown: number;
  slot: number;
};

type Mark = {
  id: string;
  x: number;
  z: number;
  wear: Wear;
  /** 0 untouched, 1 fully worn. */
  worn: number;
  /** Follows whether someone works there, softly. */
  heat: number;
  slot: number;
  pieces: Piece[];
};

/** `before` is what the ground remembers from an earlier sitting. */
export async function createLiveTerrain(startId?: string, before?: LandSnapshot): Promise<LiveTerrain> {
  const surface: Surface = startId && CONCRETE_STARTS.includes(startId) ? "concrete" : "dirt";
  const textures = await Promise.all([
    loadTexture(`ground-${surface}`, true),
    loadTexture("meadow", true),
    loadTexture("sawdust", true),
    loadTexture("ash", true),
    loadTexture("atlas", false),
    loadTexture("paths", false),
    loadTexture("path-mine", true),
    loadTexture("path-forest", true),
    loadTexture("path-city", true),
    loadTexture("path-suburbs", true),
    ...(surface === "dirt" ? [] : [loadTexture("ground-dirt", true)]),
  ]);
  const [groundMap, meadow, sawdust, ash, atlas, pathAtlas, mineMap, forestMap, cityMap, suburbsMap, dirtMap = groundMap] = textures;
  const group = new THREE.Group();

  const shared = {
    uTime: { value: 0 },
    uAmbient: { value: new THREE.Vector3(1, 1, 1) },
    uDay: { value: 1 },
    uLights: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector4(0, 0, 1, 0)) },
    uLightColors: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3()) },
    uSun: { value: new THREE.Vector3() },
    uLand: { value: setEdges(new THREE.Vector4(), START_LAND) },
  };
  const land: LandSize = { ...START_LAND };
  const placedEdges = setEdges(new THREE.Vector4(), land);
  const wantedEdges = new THREE.Vector4();
  const strip = new THREE.Vector4();
  const stripShow = { value: 0 };
  const markUniforms = Array.from({ length: MAX_MARKS }, () => new THREE.Vector4(0, 0, 0, 0));
  const grid = { value: 0 };
  const edgeShow = { value: 0 };
  const trailLook = { value: new Array<number>(MAX_TRAILS).fill(0) };
  const overgrown = { value: new Array<number>(MAX_TRAILS).fill(0) };
  const trailUniforms = Array.from({ length: MAX_TRAILS }, () => new THREE.Vector4(0, 0, 0, 0));

  const groundMat = new THREE.ShaderMaterial({
    vertexShader: GROUND_VERTEX,
    fragmentShader: GROUND_FRAGMENT,
    uniforms: {
      ...shared,
      tGround: { value: groundMap },
      tMeadow: { value: meadow },
      tDirt: { value: dirtMap },
      tMine: { value: mineMap },
      tForest: { value: forestMap },
      tCity: { value: cityMap },
      tSuburbs: { value: suburbsMap },
      tSawdust: { value: sawdust },
      tAsh: { value: ash },
      uConcrete: { value: surface === "concrete" ? 1 : 0 },
      uMarks: { value: markUniforms },
      uGrid: grid,
      uPlaced: { value: placedEdges },
      uStrip: { value: strip },
      uStripShow: stripShow,
      uEdgeShow: edgeShow,
      uTrails: { value: trailUniforms },
      uOvergrown: overgrown,
      uTrailLook: trailLook,
    },
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 110), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.renderOrder = 0;
  group.add(ground);

  const spriteMaterial = (shadow: boolean, sheet = atlas): THREE.ShaderMaterial =>
    new THREE.ShaderMaterial({
      vertexShader: SPRITE_VERTEX,
      fragmentShader: SPRITE_FRAGMENT,
      uniforms: { ...shared, tAtlas: { value: sheet }, uShadowPass: { value: shadow ? 1 : 0 } },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  const shadowMat = spriteMaterial(true);
  const spriteMat = spriteMaterial(false);
  const addMesh = (geo: THREE.BufferGeometry, mat: THREE.Material, order: number): void => {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    group.add(mesh);
  };

  const loose = spriteBatch(MAX_MARKS * PIECES_PER_MARK);
  addMesh(loose.geo, shadowMat, 0.1);
  addMesh(loose.geo, spriteMat, 0.2);

  const dropped = spriteBatch(MAX_TRAILS * THINGS_PER_TRAIL);
  const droppedShadowMat = spriteMaterial(true, pathAtlas);
  const droppedMat = spriteMaterial(false, pathAtlas);
  addMesh(dropped.geo, droppedShadowMat, 0.1);
  addMesh(dropped.geo, droppedMat, 0.2);

  const leafBatch = spriteBatch(LEAVES);
  addMesh(leafBatch.geo, droppedShadowMat, 0.25);
  addMesh(leafBatch.geo, droppedMat, 0.27);
  const leaves: Leaf[] = Array.from({ length: LEAVES }, (_, i) => ({
    seed: i * 2.39,
    shown: 0,
    thing: {
      cell: LEAF_CELL,
      x: (Math.random() * 2 - 1) * HALF_W,
      z: (Math.random() * 2 - 1) * HALF_D,
      height: 0.03,
      size: 0.15 + Math.random() * 0.08,
      turn: Math.random() * 6.28,
      sway: 0,
      bright: 0.5,
    },
  }));

  const plantList = edgePlants();
  const plants = spriteBatch(plantList.length);
  plantList.forEach((plant, i) => plants.put(i, plant.thing));
  addMesh(plants.geo, shadowMat, 0.3);
  addMesh(plants.geo, spriteMat, 0.4);

  const shadowBase = new THREE.PlaneGeometry(1, 1);
  const cardShadowGeo = new THREE.InstancedBufferGeometry();
  cardShadowGeo.index = shadowBase.index;
  cardShadowGeo.setAttribute("position", shadowBase.getAttribute("position"));
  const cardSpots = new THREE.InstancedBufferAttribute(new Float32Array(MAX_CARD_SHADOWS * 2), 2);
  cardSpots.setUsage(THREE.DynamicDrawUsage);
  cardShadowGeo.setAttribute("iCard", cardSpots);
  cardShadowGeo.instanceCount = 0;
  const cardShadowMat = new THREE.ShaderMaterial({
    vertexShader: CARD_SHADOW_VERTEX,
    fragmentShader: CARD_SHADOW_FRAGMENT,
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  addMesh(cardShadowGeo, cardShadowMat, 0.5);

  const puffBase = new THREE.PlaneGeometry(1, 1);
  const puffGeo = new THREE.InstancedBufferGeometry();
  puffGeo.index = puffBase.index;
  puffGeo.setAttribute("position", puffBase.getAttribute("position"));
  const puffs = new THREE.InstancedBufferAttribute(new Float32Array(MAX_PUFFS * 4), 4);
  puffs.setUsage(THREE.DynamicDrawUsage);
  puffGeo.setAttribute("iPuff", puffs);
  puffGeo.instanceCount = 0;
  const smokeMat = new THREE.ShaderMaterial({
    vertexShader: SMOKE_VERTEX,
    fragmentShader: SMOKE_FRAGMENT,
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  addMesh(puffGeo, smokeMat, 8);

  const flyGeo = new THREE.InstancedBufferGeometry();
  flyGeo.index = puffBase.index;
  flyGeo.setAttribute("position", puffBase.getAttribute("position"));
  const flySpots = new THREE.InstancedBufferAttribute(new Float32Array(FLIES * 3), 3);
  flyGeo.setAttribute("iFly", flySpots);
  flyGeo.instanceCount = FLIES;
  const flyMat = new THREE.ShaderMaterial({
    vertexShader: FLY_VERTEX,
    fragmentShader: FLY_FRAGMENT,
    uniforms: shared,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  addMesh(flyGeo, flyMat, 8.5);
  /** They keep to the plants, also when those have moved out with the edge. */
  function placeFlies(): void {
    for (let i = 0; i < FLIES; i++) {
      const { x, z } = plantList[(i * 5 + 3) % plantList.length]!.thing;
      flySpots.setXYZ(i, x, z, (i * 0.618) % 1);
    }
    flySpots.needsUpdate = true;
  }
  placeFlies();

  // The ground must not take clicks from the cards or the table.
  group.traverse((obj) => {
    obj.raycast = () => {};
  });

  /** The ground remembers where buildings worked, also after they have moved on. */
  const marks = new Map<string, Mark>();
  let timeMode: TimeMode = "clock";
  let fastHours = 0;
  let lastNow = 0;
  let lastHours: number | null = null;
  let shownHour = START_HOUR;
  let cardLight = 1;
  /** How alive the land is: 1 normally, 0 while paused. */
  let calm = 1;

  function markFor(id: string, x: number, z: number): Mark | null {
    const wear = WEAR_BY_LOCATION[id];
    if (!wear) return null;
    const key = `${Math.round(x / CELL_X)},${Math.round(z / CELL_Z)},${id}`;
    const known = marks.get(key);
    if (known) return known;
    const used = new Set([...marks.values()].map((mark) => mark.slot));
    const slot = markUniforms.findIndex((_, i) => !used.has(i));
    if (slot < 0) return null;
    const { things, pieces } = scatterPieces(wear, x, z);
    things.forEach((thing, i) => loose.put(slot * PIECES_PER_MARK + i, thing));
    const mark: Mark = { id, x, z, wear, worn: 0, heat: 0, slot, pieces };
    marks.set(key, mark);
    return mark;
  }

  function paintMark(mark: Mark): void {
    markUniforms[mark.slot]!.set(mark.x, mark.z, mark.wear.layer, mark.worn * mark.wear.cover);
    mark.pieces.forEach((piece, i) => {
      loose.show.setX(
        mark.slot * PIECES_PER_MARK + i,
        THREE.MathUtils.smoothstep(mark.worn, piece.born, piece.born + 0.05),
      );
    });
    loose.show.needsUpdate = true;
  }

  /** Work adds to the mark. It only fades once the building is gone. */
  function wearGround(locations: readonly TerrainLocation[], hours: number, dt: number): void {
    const standing = new Set<Mark>();
    for (const spot of locations) {
      const mark = markFor(spot.id, spot.x, spot.z);
      if (!mark) continue;
      standing.add(mark);
      if (spot.working) mark.worn = Math.min(1, mark.worn + hours / WEAR_FULL_H);
      mark.heat += ((spot.working ? 1 : 0) - mark.heat) * Math.min(1, dt * 0.6);
    }
    for (const [key, mark] of marks) {
      if (!standing.has(mark)) {
        mark.worn = Math.max(0, mark.worn - hours / WEAR_FADE_H);
        mark.heat = Math.max(0, mark.heat - dt);
        if (mark.worn <= 0 && mark.heat <= 0) marks.delete(key);
      }
      paintMark(mark);
    }
  }

  /** Paths stay with their place, also when the camp grows past it. */
  const trails = new Map<string, Trail & { things: { thing: Thing; along: number }[] }>();

  function layTrail(id: string, x: number, z: number, heading: number): Trail | null {
    const taken = new Set([...trails.values()].map((trail) => trail.slot));
    const slot = trailUniforms.findIndex((_, i) => !taken.has(i));
    if (slot < 0) return null;
    const hint = PATH_HINTS[id] ?? PLAIN_PATH;
    const trail: Trail = { id, hint, x, z, heading, trodden: 0, overgrown: 0, slot };
    const things = pathThings(trail);
    things.forEach(({ thing }, i) => dropped.put(slot * THINGS_PER_TRAIL + i, thing));
    trailLook.value[slot] = hint.look;
    const laid = { ...trail, things };
    trails.set(trailKey(id, x, z), laid);
    return laid;
  }

  const trailKey = (id: string, x: number, z: number) =>
    `${Math.round(x / CELL_X)},${Math.round(z / CELL_Z)},${id}`;

  function treadTrails(locations: readonly TerrainLocation[], dt: number, life: number): void {
    const used = new Set<string>();
    for (const spot of locations) {
      if (!spot.trail) continue;
      const key = trailKey(spot.id, spot.x, spot.z);
      used.add(key);
      if (!trails.has(key)) layTrail(spot.id, spot.x, spot.z, headingOut(land, spot.x, spot.z));
    }
    for (const [key, trail] of trails) {
      const inUse = used.has(key);
      if (inUse) trail.trodden = Math.min(1, trail.trodden + dt / TRAIL_IN_S);
      trail.overgrown = THREE.MathUtils.clamp(trail.overgrown + (inUse ? -dt / TRAIL_IN_S : life / TRAIL_OUT_S), 0, 1);
      overgrown.value[trail.slot] = trail.overgrown;
      // Squared, so the steps nearest the camp come first and slowest.
      trailUniforms[trail.slot]!.set(trail.x, trail.z, trail.heading, trail.trodden ** 2);
      const edge = shared.uLand.value;
      for (let i = 0; i < THINGS_PER_TRAIL; i++) {
        const spot = trail.things[i];
        let shown = 0;
        if (spot) {
          const { thing, along } = spot;
          // None inside the camp, also once it has grown out over the path.
          const outside = Math.max(edge.x - thing.x, thing.x - edge.z, edge.y - thing.z, thing.z - edge.w);
          const reached = THREE.MathUtils.smoothstep(trail.trodden ** 2 * 45 - along, 0, 2);
          // The grass swallows them one after another.
          const gone = 0.2 + (i / THINGS_PER_TRAIL) * 0.45;
          shown = reached * THREE.MathUtils.smoothstep(outside, 0.1, 0.4) * (1 - THREE.MathUtils.smoothstep(trail.overgrown, gone, gone + 0.15));
        }
        dropped.show.setX(trail.slot * THINGS_PER_TRAIL + i, shown);
      }
      if (trail.overgrown >= 1) {
        trailUniforms[trail.slot]!.w = 0;
        trails.delete(key);
      }
    }
    dropped.show.needsUpdate = true;
  }

  /** Leaves lie still for a while, then skip along with the next breath of wind. */
  function blowLeaves(time: number, dt: number): void {
    const edge = shared.uLand.value;
    leaves.forEach((leaf, i) => {
      const { thing, seed } = leaf;
      const push = Math.max(0, Math.sin(time * 0.37 + seed) + 0.35 * Math.sin(time * 1.3 + seed * 3) - 0.35);
      const speed = push * 1.7;
      thing.x += speed * dt;
      thing.z += (-0.28 + 0.5 * Math.sin(time * 0.9 + seed * 2)) * speed * dt;
      thing.turn += speed * dt * (1.5 + Math.sin(seed * 5));
      thing.height = 0.03 + 0.1 * push * Math.abs(Math.sin(time * 3.1 + seed));
      const inside = Math.min(thing.x - edge.x, edge.z - thing.x, thing.z - edge.y, edge.w - thing.z) > -0.6;
      leaf.shown = THREE.MathUtils.clamp(leaf.shown + (inside ? dt : -dt) * 0.8, 0, 1);
      if (!inside && leaf.shown <= 0) {
        thing.x = edge.x - 0.5 + Math.random() * 3;
        thing.z = edge.y + Math.random() * (edge.w - edge.y);
      }
      leafBatch.put(i, thing);
      leafBatch.show.setX(i, leaf.shown);
    });
    leafBatch.show.needsUpdate = true;
  }

  function onTrail(thing: Thing): boolean {
    for (const { x, z, heading, overgrown: closed } of trails.values()) {
      if (closed > 0.5) continue;
      const dx = thing.x - x;
      const dz = thing.z - z;
      const along = dx * Math.cos(heading) + dz * Math.sin(heading);
      const across = dz * Math.cos(heading) - dx * Math.sin(heading);
      if (along > 0 && Math.abs(across - pathBend(along, x, z)) < 0.85) return true;
    }
    return false;
  }

  /** The edge follows the work. A dashed strip shows what a blueprint will open. */
  function moveEdges(clearing: TerrainFrame["clearing"], dt: number): void {
    const wanted = { ...land };
    for (const job of clearing) {
      const side = nearestSide(land, job.x, job.z);
      wanted[side] = Math.max(wanted[side], land[side] + LAND_STEP[side] * job.progress);
    }
    shared.uLand.value.lerp(setEdges(wantedEdges, wanted), Math.min(1, dt * 1.5));

    const first = clearing[0];
    stripShow.value += ((first ? 1 : 0) - stripShow.value) * Math.min(1, dt * 7);
    if (first) {
      const side = nearestSide(land, first.x, first.z);
      setEdges(strip, { ...land, [side]: land[side] + LAND_STEP[side] });
      if (side === "left") strip.z = placedEdges.x;
      if (side === "right") strip.x = placedEdges.z;
      if (side === "far") strip.w = placedEdges.y;
      if (side === "near") strip.y = placedEdges.w;
    }

    // Plants give way to the new edge, then come up again along it.
    const seen = shared.uLand.value;
    plantList.forEach((plant, i) => {
      const { thing } = plant;
      const deep = Math.min(thing.x - seen.x, seen.z - thing.x, thing.z - seen.y, seen.w - thing.z);
      plant.shown = THREE.MathUtils.clamp(plant.shown + (deep < 1.2 && !onTrail(thing) ? dt : -dt) * 0.4, 0, 1);
      plants.show.setX(i, plant.shown);
    });
    plants.show.needsUpdate = true;
  }

  function growLand(x: number, z: number): void {
    growSide(nearestSide(land, x, z));
  }

  function growSide(side: LandSide): void {
    land[side] += LAND_STEP[side];
    setEdges(placedEdges, land);
    const out = LAND_STEP[side] * (side === "left" || side === "right" ? CELL_X : CELL_Z);
    const sign = side === "left" || side === "far" ? -1 : 1;
    plantList.forEach((plant, i) => {
      if (!plant.sides.includes(side)) return;
      if (side === "left" || side === "right") plant.thing.x += sign * out;
      else plant.thing.z += sign * out;
      plant.shown = 0;
      plants.put(i, plant.thing);
    });
    placeFlies();
  }

  function canPlaceAt(x: number, z: number): boolean {
    const col = Math.round(x / CELL_X);
    const row = Math.round(z / CELL_Z);
    return col >= -land.left && col <= land.right && row >= -land.far && row <= land.near;
  }

  function tick(frame: TerrainFrame): void {
    const dt = lastNow === 0 ? 0 : Math.min(0.1, Math.max(0, (frame.now - lastNow) / 1000));
    lastNow = frame.now;
    // Wraps so the shader keeps its precision in long sessions.
    // A pause lets the wind die down in a moment. Then nothing stirs.
    calm += ((frame.paused ? 0 : 1) - calm) * Math.min(1, dt * 7);
    if (frame.paused && calm < 0.02) calm = 0;
    const life = dt * calm;
    shared.uTime.value = (shared.uTime.value + life) % 7200;
    const time = shared.uTime.value;
    ground.position.set(frame.viewX, 0, frame.viewZ);

    // The sky starts at the right hour, also when a run is opened again.
    if (lastHours === null) shownHour = (START_HOUR + frame.hours) % 24;
    let passed = Math.max(0, frame.hours - (lastHours ?? frame.hours));
    lastHours = frame.hours;
    if (timeMode === "fast" && passed > 0) {
      const extra = (dt * 24) / FAST_DAY_S;
      fastHours += extra;
      passed += extra;
    }

    const held = HELD_HOURS[timeMode];
    const target = held ?? (START_HOUR + frame.hours + fastHours) % 24;
    // Turn the sky the short way round instead of jumping when the mode changes.
    let gap = target - shownHour;
    if (gap > 12) gap -= 24;
    if (gap < -12) gap += 24;
    shownHour = (shownHour + gap * Math.min(1, dt * 2.5) + 24) % 24;

    const sky = skyAt(shownHour);
    shared.uAmbient.value.set(...sky);
    const brightness = (sky[0] + sky[1] + sky[2]) / 3;
    const day = THREE.MathUtils.smoothstep(brightness, 0.3, 0.95);
    const dark = 1 - THREE.MathUtils.smoothstep(brightness, 0.25, 0.75);
    shared.uDay.value = day;
    cardLight = 1 - dark * 0.16;

    // Shadows follow the sun: long in the morning and evening, short at noon.
    const sunTurn = THREE.MathUtils.clamp((shownHour - 5.5) / 15, 0, 1);
    shared.uSun.value.set(
      Math.cos(sunTurn * Math.PI) * -0.95,
      0.35 + Math.sin(sunTurn * Math.PI) * 0.15,
      0.2 + day * 0.45,
    );

    grid.value += ((frame.holding ? 1 : 0) - grid.value) * Math.min(1, dt * 9);

    edgeShow.value += ((frame.holdingEdgeCard ? 1 : 0) - edgeShow.value) * Math.min(1, dt * 9);

    wearGround(frame.locations, passed, life);
    treadTrails(frame.locations, dt, life);
    blowLeaves(time, life);
    moveEdges(frame.clearing, dt);

    const cardCount = Math.min(frame.cards.length, MAX_CARD_SHADOWS);
    for (let i = 0; i < cardCount; i++) cardSpots.setXY(i, frame.cards[i]!.x, frame.cards[i]!.z);
    cardSpots.needsUpdate = true;
    cardShadowGeo.instanceCount = cardCount;

    const flicker = 0.9 + 0.06 * Math.sin(time * 5.1) * Math.sin(time * 3.3) + 0.04 * Math.sin(time * 11);
    let puffCount = 0;
    shared.uLights.value.forEach((light) => light.set(0, 0, 1, 0));
    for (const mark of marks.values()) {
      if (!mark.wear.hot || mark.heat < 0.01) continue;
      shared.uLights.value[mark.slot]!.set(mark.x, mark.z, 4.2, mark.heat * flicker * (0.15 + dark * 1.2));
      shared.uLightColors.value[mark.slot]!.set(1, 0.4, 0.13);
      for (let i = 0; i < PUFFS_PER_SOURCE && puffCount < MAX_PUFFS; i++) {
        puffs.setXYZW(puffCount, mark.x - 0.3, mark.z - 0.9, i / PUFFS_PER_SOURCE + mark.x * 0.13, mark.heat * 0.6);
        puffCount += 1;
      }
    }
    puffs.needsUpdate = true;
    puffGeo.instanceCount = puffCount;
  }

  if (before) {
    for (const side of ["left", "right", "far", "near"] as const) {
      while (land[side] < before.size[side]) growSide(side);
    }
    shared.uLand.value.copy(placedEdges);
    for (const { id, x, z, worn } of before.marks) {
      const mark = markFor(id, x, z);
      if (mark) mark.worn = worn;
    }
    for (const { id, x, z, heading, trodden, overgrown: closed } of before.trails) {
      const trail = layTrail(id, x, z, heading);
      if (trail) Object.assign(trail, { trodden, overgrown: closed });
    }
  }

  return {
    group,
    canPlaceAt,
    snapshot: () => ({
      size: { ...land },
      marks: [...marks.values()].map(({ id, x, z, worn }) => ({ id, x, z, worn })),
      trails: [...trails.values()].map(({ id, x, z, heading, trodden, overgrown: closed }) => ({
        id,
        x,
        z,
        heading,
        trodden,
        overgrown: closed,
      })),
    }),
    edges: () => shared.uLand.value,
    growLand,
    tick,
    cycleTime: () => {
      timeMode = TIME_MODES[(TIME_MODES.indexOf(timeMode) + 1) % TIME_MODES.length]!;
      if (timeMode === "clock") fastHours = 0;
      return timeMode;
    },
    cardLight: () => cardLight,
    dispose: () => {
      for (const texture of textures) texture.dispose();
      for (const mat of [groundMat, shadowMat, spriteMat, cardShadowMat, smokeMat, droppedShadowMat, droppedMat, flyMat]) mat.dispose();
      for (const geo of [ground.geometry, loose.geo, dropped.geo, leafBatch.geo, flyGeo, plants.geo, cardShadowGeo, puffGeo]) geo.dispose();
    },
  };
}
