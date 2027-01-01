/**
 * The one way a card disappears: color drains, the card burns away to ash from
 * the edges inward, and the flakes blow off with the wind — design/combat.md.
 * Works on a copy of the face, so the real card can be removed right away.
 */

import * as THREE from "three";

export type CrumbleKind = "person" | "enemy" | "food" | "place" | "item" | "quest";

type Look = {
  ms: number;
  /** Color the face turns toward before it breaks up. */
  tint: THREE.Color;
  tintAmount: number;
  ember: THREE.Color;
  emberAmount: number;
  flake: number;
  lift: number;
  drift: number;
  /** 0–1: how much longer the name band holds on. */
  nameHolds: number;
};

const LOOKS: Record<CrumbleKind, Look> = {
  person: { ms: 4200, tint: new THREE.Color(0x8d8f94), tintAmount: 0.85, ember: new THREE.Color(0xbfd4e6), emberAmount: 0.35, flake: 1, lift: 1.1, drift: 2.1, nameHolds: 0.42 },
  enemy: { ms: 1900, tint: new THREE.Color(0x55504c), tintAmount: 0.8, ember: new THREE.Color(0xff6a24), emberAmount: 0.9, flake: 1, lift: 0.9, drift: 2.4, nameHolds: 0 },
  food: { ms: 2400, tint: new THREE.Color(0x4c4a20), tintAmount: 0.9, ember: new THREE.Color(0x7b8a34), emberAmount: 0.25, flake: 0.8, lift: 0.35, drift: 1.1, nameHolds: 0 },
  place: { ms: 3600, tint: new THREE.Color(0x7c7468), tintAmount: 0.75, ember: new THREE.Color(0xc9a878), emberAmount: 0.3, flake: 1.9, lift: 0.5, drift: 1.5, nameHolds: 0.15 },
  // Nothing is lost here, so it goes up in light instead of ash.
  quest: { ms: 1700, tint: new THREE.Color(0xffd588), tintAmount: 0.7, ember: new THREE.Color(0xffb84a), emberAmount: 1.3, flake: 0.75, lift: 1.9, drift: 0.35, nameHolds: 0 },
  item: { ms: 1500, tint: new THREE.Color(0x6f6a62), tintAmount: 0.8, ember: new THREE.Color(0xffa24a), emberAmount: 0.6, flake: 0.8, lift: 0.7, drift: 1.8, nameHolds: 0 },
};

const MAP_W = 96;
const MAP_H = 128;
const FLAKES_X = 30;
const FLAKES_Y = 40;
const FACE_PX_W = 384;
const FACE_PX_H = 512;

const cardVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const cardFragment = /* glsl */ `
  uniform sampler2D uFace;
  uniform sampler2D uBurn;
  uniform float uT;
  uniform vec3 uTint;
  uniform float uTintAmount;
  uniform vec3 uEmber;
  uniform float uEmberAmount;
  uniform float uLight;
  varying vec2 vUv;
  void main() {
    vec4 face = texture2D(uFace, vUv);
    if (face.a < 0.4) discard;
    float burn = texture2D(uBurn, vUv).r;
    float front = uT * 1.12 - 0.1;
    if (burn < front) discard;
    vec3 color = face.rgb;
    float gray = dot(color, vec3(0.3, 0.59, 0.11));
    float drain = smoothstep(0.0, 0.35, uT) * uTintAmount;
    color = mix(color, uTint * (0.25 + gray * 1.1), drain);
    float edge = 1.0 - smoothstep(0.0, 0.07, burn - front);
    float started = smoothstep(0.02, 0.12, uT);
    color = mix(color, vec3(0.03), edge * 0.75 * started);
    float rim = 1.0 - smoothstep(0.0, 0.022, burn - front);
    color += uEmber * rim * uEmberAmount * started;
    gl_FragColor = vec4(color * uLight, face.a);
    #include <colorspace_fragment>
  }
`;

const flakeVertex = /* glsl */ `
  attribute vec3 aColor;
  attribute vec4 aSeed;
  attribute float aRelease;
  uniform float uT;
  uniform float uMs;
  uniform float uSize;
  uniform float uLift;
  uniform float uDrift;
  uniform float uPx;
  uniform vec3 uTint;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTurn;
  void main() {
    float born = (aRelease + 0.1) / 1.12;
    float age = (uT - born) * uMs / 1000.0;
    float life = 0.7 + aSeed.x * 0.9;
    float a = clamp(age / life, 0.0, 1.0);
    vec3 p = position;
    float gust = 1.0 - pow(1.0 - a, 2.0);
    p.x += gust * uDrift * (0.35 + aSeed.y) + sin(age * 5.0 + aSeed.z * 20.0) * 0.06 * a;
    p.z += (aSeed.w - 0.62) * 0.9 * gust;
    p.y += a * uLift * (0.3 + aSeed.z) + sin(age * 4.0 + aSeed.w * 30.0) * 0.04;
    vColor = mix(aColor, uTint * 0.5, 0.45 + a * 0.4);
    vAlpha = age < 0.0 || age > life ? 0.0 : 1.0 - a * a;
    vTurn = aSeed.x * 6.28 + age * (2.0 + aSeed.y * 5.0);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * (0.5 + aSeed.z) * (1.0 - a * 0.55) * uPx / -view.z;
  }
`;

const flakeFragment = /* glsl */ `
  uniform float uLight;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTurn;
  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 q = gl_PointCoord - 0.5;
    float c = cos(vTurn);
    float s = sin(vTurn);
    q = mat2(c, -s, s, c) * q;
    // A torn chip, thinner as it turns.
    if (abs(q.x) + abs(q.y) * (1.4 + sin(vTurn) * 0.6) > 0.42) discard;
    gl_FragColor = vec4(vColor * uLight, vAlpha);
    #include <colorspace_fragment>
  }
`;

type Live = {
  group: THREE.Group;
  uniforms: { uT: { value: number } }[];
  startMs: number;
  ms: number;
  dispose: () => void;
};

type Leaving = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  startMs: number;
  dx: number;
  dz: number;
  x: number;
  z: number;
};

export type CrumbleFx = {
  crumble: (at: {
    face: HTMLCanvasElement;
    x: number;
    y: number;
    z: number;
    kind: CrumbleKind;
    light: number;
    now: number;
  }) => void;
  /** Someone walks off the land alive: slide out and fade. */
  leave: (at: {
    face: HTMLCanvasElement;
    x: number;
    y: number;
    z: number;
    dx: number;
    dz: number;
    now: number;
  }) => void;
  tick: (now: number) => void;
  dispose: () => void;
};

const LEAVE_MS = 1100;

function smoothNoise(w: number, h: number, cell: number): Float32Array {
  const cols = Math.ceil(w / cell) + 2;
  const rows = Math.ceil(h / cell) + 2;
  const grid = Float32Array.from({ length: cols * rows }, () => Math.random());
  const out = new Float32Array(w * h);
  const ease = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const gx = Math.floor(x / cell);
      const gy = Math.floor(y / cell);
      const fx = ease(x / cell - gx);
      const fy = ease(y / cell - gy);
      const at = (cx: number, cy: number) => grid[cy * cols + cx]!;
      const top = at(gx, gy) * (1 - fx) + at(gx + 1, gy) * fx;
      const low = at(gx, gy + 1) * (1 - fx) + at(gx + 1, gy + 1) * fx;
      out[y * w + x] = top * (1 - fy) + low * fy;
    }
  }
  return out;
}

/** When each spot burns away, 0 first and 1 last. Edges go first. Row 0 is the top. */
function burnTimes(nameHolds: number): Float32Array {
  const coarse = smoothNoise(MAP_W, MAP_H, 18);
  const fine = smoothNoise(MAP_W, MAP_H, 5);
  const out = new Float32Array(MAP_W * MAP_H);
  let low = Infinity;
  let high = -Infinity;
  for (let y = 0; y < MAP_H; y += 1) {
    for (let x = 0; x < MAP_W; x += 1) {
      const i = y * MAP_W + x;
      const edge =
        Math.min(x, MAP_W - 1 - x, y * 0.9, (MAP_H - 1 - y) * 0.9) / (MAP_W / 2);
      const v = y / MAP_H;
      const u = x / MAP_W;
      const name = v > 0.07 && v < 0.165 && u > 0.12 && u < 0.78 ? nameHolds : 0;
      const value = edge * 0.55 + coarse[i]! * 0.34 + fine[i]! * 0.14 + name * 1.6;
      out[i] = value;
      low = Math.min(low, value);
      high = Math.max(high, value);
    }
  }
  for (let i = 0; i < out.length; i += 1) out[i] = (out[i]! - low) / (high - low);
  return out;
}

export function createCrumbleFx(
  scene: THREE.Scene,
  cardWidth: number,
  cardHeight: number,
): CrumbleFx {
  const live = new Set<Live>();
  const leaving = new Set<Leaving>();
  const plane = new THREE.PlaneGeometry(cardWidth, cardHeight);

  function copyFace(face: HTMLCanvasElement) {
    const canvas = document.createElement("canvas");
    canvas.width = FACE_PX_W;
    canvas.height = FACE_PX_H;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(face, 0, 0, FACE_PX_W, FACE_PX_H);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return { ctx, texture };
  }

  return {
    crumble: ({ face, x, y, z, kind, light, now }) => {
      const look = LOOKS[kind];
      const { ctx, texture } = copyFace(face);
      const burn = burnTimes(look.nameHolds);
      const bytes = new Uint8Array(MAP_W * MAP_H * 4);
      for (let row = 0; row < MAP_H; row += 1) {
        for (let col = 0; col < MAP_W; col += 1) {
          // Textures count rows from the bottom.
          const to = ((MAP_H - 1 - row) * MAP_W + col) * 4;
          bytes[to] = Math.round(burn[row * MAP_W + col]! * 255);
          bytes[to + 3] = 255;
        }
      }
      const burnTexture = new THREE.DataTexture(bytes, MAP_W, MAP_H);
      burnTexture.minFilter = THREE.LinearFilter;
      burnTexture.magFilter = THREE.LinearFilter;
      burnTexture.needsUpdate = true;

      const group = new THREE.Group();
      group.position.set(x, y + 0.012, z);

      const cardMat = new THREE.ShaderMaterial({
        vertexShader: cardVertex,
        fragmentShader: cardFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uFace: { value: texture },
          uBurn: { value: burnTexture },
          uT: { value: 0 },
          uTint: { value: look.tint },
          uTintAmount: { value: look.tintAmount },
          uEmber: { value: look.ember },
          uEmberAmount: { value: look.emberAmount },
          uLight: { value: light },
        },
      });
      const mesh = new THREE.Mesh(plane, cardMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.renderOrder = 60;
      mesh.raycast = () => {};
      group.add(mesh);

      const pixels = ctx.getImageData(0, 0, FACE_PX_W, FACE_PX_H).data;
      const spots: number[] = [];
      const colors: number[] = [];
      const seeds: number[] = [];
      const releases: number[] = [];
      const shade = new THREE.Color();
      for (let row = 0; row < FLAKES_Y; row += 1) {
        for (let col = 0; col < FLAKES_X; col += 1) {
          const u = (col + Math.random()) / FLAKES_X;
          const v = (row + Math.random()) / FLAKES_Y;
          const at =
            (Math.floor(v * FACE_PX_H) * FACE_PX_W + Math.floor(u * FACE_PX_W)) * 4;
          if (pixels[at + 3]! < 100) continue;
          shade.setRGB(
            pixels[at]! / 255,
            pixels[at + 1]! / 255,
            pixels[at + 2]! / 255,
            THREE.SRGBColorSpace,
          );
          spots.push((u - 0.5) * cardWidth, 0.01, (v - 0.5) * cardHeight);
          colors.push(shade.r, shade.g, shade.b);
          seeds.push(Math.random(), Math.random(), Math.random(), Math.random());
          releases.push(
            burn[Math.floor(v * MAP_H) * MAP_W + Math.floor(u * MAP_W)]!,
          );
        }
      }
      const flakeGeo = new THREE.BufferGeometry();
      flakeGeo.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3));
      flakeGeo.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
      flakeGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seeds, 4));
      flakeGeo.setAttribute("aRelease", new THREE.Float32BufferAttribute(releases, 1));
      const flakeMat = new THREE.ShaderMaterial({
        vertexShader: flakeVertex,
        fragmentShader: flakeFragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uT: { value: 0 },
          uMs: { value: look.ms },
          uSize: { value: 0.062 * look.flake },
          uLift: { value: look.lift },
          uDrift: { value: look.drift },
          uPx: { value: window.innerHeight * Math.min(window.devicePixelRatio, 2) * 1.3 },
          uTint: { value: look.tint },
          uLight: { value: light },
        },
      });
      const flakes = new THREE.Points(flakeGeo, flakeMat);
      flakes.frustumCulled = false;
      // Above every resting card: ash blows over the neighbors.
      flakes.renderOrder = 4200;
      flakes.raycast = () => {};
      group.add(flakes);
      // Parents sort first, so the ash needs the high order on the group too.
      group.renderOrder = 60;
      scene.add(group);

      live.add({
        group,
        uniforms: [
          cardMat.uniforms as { uT: { value: number } },
          flakeMat.uniforms as { uT: { value: number } },
        ],
        startMs: now,
        ms: look.ms,
        dispose: () => {
          scene.remove(group);
          texture.dispose();
          burnTexture.dispose();
          cardMat.dispose();
          flakeGeo.dispose();
          flakeMat.dispose();
        },
      });
    },
    leave: ({ face, x, y, z, dx, dz, now }) => {
      const { texture } = copyFace(face);
      const mesh = new THREE.Mesh(
        plane,
        new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
      );
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, y + 0.01, z);
      mesh.renderOrder = 60;
      mesh.raycast = () => {};
      scene.add(mesh);
      leaving.add({ mesh, startMs: now, dx, dz, x, z });
    },
    tick: (now) => {
      for (const entry of live) {
        // The last flakes need time to blow away after the card itself is gone.
        const t = (now - entry.startMs) / entry.ms;
        for (const uniforms of entry.uniforms) uniforms.uT.value = t;
        if (now - entry.startMs < entry.ms + 1700) continue;
        entry.dispose();
        live.delete(entry);
      }
      for (const entry of leaving) {
        const t = Math.min(1, (now - entry.startMs) / LEAVE_MS);
        entry.mesh.position.x = entry.x + entry.dx * t * t;
        entry.mesh.position.z = entry.z + entry.dz * t * t;
        entry.mesh.material.opacity = 1 - t;
        if (t < 1) continue;
        scene.remove(entry.mesh);
        entry.mesh.material.map?.dispose();
        entry.mesh.material.dispose();
        leaving.delete(entry);
      }
    },
    dispose: () => {
      for (const entry of live) entry.dispose();
      for (const entry of leaving) {
        entry.mesh.material.map?.dispose();
        entry.mesh.material.dispose();
      }
      live.clear();
      leaving.clear();
      plane.dispose();
    },
  };
}
