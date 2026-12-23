import * as THREE from "three";
export const PLAY_MAT_CELL_X = 1.7;
export const PLAY_MAT_CELL_Z = 2.2;

const MAP_RANGE = 8;
const CELL_PX_X = 96;
const CELL_PX_Z = 124;
const TILE_ROOT = "/art/mat/rural";

export type BiomeId = "rural" | "suburbs" | "city";
export type TerrainKind = "grass" | "dirt" | "road";
export type CellKind = "wild" | "claim" | "block";

type BlockerKind = "rubble" | "wreck";

type LayoutCell = {
  kind: CellKind;
  terrain: TerrainKind;
  blocker?: BlockerKind;
};

const CLAIM_CELLS: ReadonlyArray<readonly [number, number]> = [
  [-2, -2],
  [-1, -2],
  [0, -2],
  [1, -2],
  [-3, -1],
  [-2, -1],
  [-1, -1],
  [0, -1],
  [1, -1],
  [2, -1],
  [-3, 0],
  [-2, 0],
  [-1, 0],
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [-2, 1],
  [-1, 1],
  [0, 1],
  [1, 1],
  [2, 1],
  [-1, 2],
  [0, 2],
  [1, 2],
];

const BLOCKERS: ReadonlyArray<readonly [number, number, BlockerKind]> = [
  [2, -1, "rubble"],
  [-2, 1, "wreck"],
];

export type PlayMatHandles = {
  group: THREE.Group;
  biome: BiomeId;
  cellKindAt: (x: number, z: number) => CellKind;
  canPlaceAt: (x: number, z: number) => boolean;
  dispose: () => void;
};

function biomeFromLocation(id?: string): BiomeId {
  if (id === "location.external.suburbs") return "suburbs";
  if (id === "location.external.city") return "city";
  return "rural";
}

function cellKey(ix: number, iz: number): string {
  return `${ix},${iz}`;
}

function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function buildLayout(biome: BiomeId): Map<string, LayoutCell> {
  const cells = new Map<string, LayoutCell>();
  const claim = new Set(CLAIM_CELLS.map(([ix, iz]) => cellKey(ix, iz)));
  const blockers = new Map(
    BLOCKERS.map(([ix, iz, kind]) => [cellKey(ix, iz), kind]),
  );

  for (let iz = -MAP_RANGE; iz <= MAP_RANGE; iz++) {
    for (let ix = -MAP_RANGE; ix <= MAP_RANGE; ix++) {
      const key = cellKey(ix, iz);
      const onRoad = iz === 0 || (biome !== "rural" && ix === 0);
      let terrain: TerrainKind = "grass";
      if (onRoad) {
        terrain = "road";
      } else if (biome === "city") {
        terrain = hash2(ix, iz) > 0.35 ? "road" : "dirt";
      } else if (biome === "suburbs") {
        terrain = hash2(ix, iz) > 0.55 ? "dirt" : "grass";
      } else {
        terrain = hash2(ix, iz) > 0.62 ? "dirt" : "grass";
      }

      const blocker = blockers.get(key);
      const kind: CellKind = blocker
        ? "block"
        : claim.has(key)
          ? "claim"
          : "wild";
      cells.set(key, { kind, terrain, blocker });
    }
  }
  return cells;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

function drawCellTexture(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  ix: number,
  iz: number,
): void {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(hash2(ix, iz) > 0.5 ? -1 : 1, hash2(iz, ix + 5) > 0.5 ? -1 : 1);
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

function paintMap(
  layout: Map<string, LayoutCell>,
  tiles: Record<TerrainKind, HTMLImageElement[]>,
): HTMLCanvasElement {
  const cols = MAP_RANGE * 2 + 1;
  const canvas = document.createElement("canvas");
  canvas.width = cols * CELL_PX_X;
  canvas.height = cols * CELL_PX_Z;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");

  for (let iz = -MAP_RANGE; iz <= MAP_RANGE; iz++) {
    for (let ix = -MAP_RANGE; ix <= MAP_RANGE; ix++) {
      const cell = layout.get(cellKey(ix, iz));
      if (!cell) continue;
      const variants = tiles[cell.terrain];
      const img =
        cell.terrain === "road"
          ? variants[0]
          : (variants[Math.floor(hash2(ix, iz) * variants.length)] ?? variants[0]);
      const x = (ix + MAP_RANGE) * CELL_PX_X;
      const y = (iz + MAP_RANGE) * CELL_PX_Z;
      if (cell.terrain === "road") {
        ctx.drawImage(img, x, y, CELL_PX_X, CELL_PX_Z);
      } else {
        drawCellTexture(ctx, img, x, y, CELL_PX_X, CELL_PX_Z, ix, iz);
      }

      if (cell.kind === "wild") {
        ctx.fillStyle = "rgba(18, 16, 12, 0.28)";
        ctx.fillRect(x, y, CELL_PX_X, CELL_PX_Z);
      } else if (cell.kind === "claim") {
        ctx.fillStyle = "rgba(255, 236, 196, 0.06)";
        ctx.fillRect(x, y, CELL_PX_X, CELL_PX_Z);
      } else {
        ctx.fillStyle = "rgba(28, 18, 12, 0.22)";
        ctx.fillRect(x, y, CELL_PX_X, CELL_PX_Z);
      }
    }
  }

  ctx.strokeStyle = "rgba(42, 34, 24, 0.38)";
  ctx.lineWidth = 2;
  for (const [ix, iz] of CLAIM_CELLS) {
    const x = (ix + MAP_RANGE) * CELL_PX_X;
    const y = (iz + MAP_RANGE) * CELL_PX_Z;
    ctx.strokeRect(x + 1, y + 1, CELL_PX_X - 2, CELL_PX_Z - 2);
  }

  ctx.strokeStyle = "rgba(92, 74, 48, 0.9)";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  for (const [ix, iz] of CLAIM_CELLS) {
    const x = (ix + MAP_RANGE) * CELL_PX_X;
    const y = (iz + MAP_RANGE) * CELL_PX_Z;
    const neighbors: Array<readonly [number, number, number, number, number, number]> = [
      [ix, iz - 1, x, y, x + CELL_PX_X, y],
      [ix, iz + 1, x, y + CELL_PX_Z, x + CELL_PX_X, y + CELL_PX_Z],
      [ix - 1, iz, x, y, x, y + CELL_PX_Z],
      [ix + 1, iz, x + CELL_PX_X, y, x + CELL_PX_X, y + CELL_PX_Z],
    ];
    for (const [nx, nz, x1, y1, x2, y2] of neighbors) {
      const other = layout.get(cellKey(nx, nz));
      if (other && other.kind !== "wild") continue;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  return canvas;
}

export function cellIndexAt(x: number, z: number): { ix: number; iz: number } {
  return {
    ix: Math.round(x / PLAY_MAT_CELL_X),
    iz: Math.round(z / PLAY_MAT_CELL_Z),
  };
}

export async function createPlayMat(
  locationId?: string,
): Promise<PlayMatHandles> {
  const biome = biomeFromLocation(locationId);
  const layout = buildLayout(biome);
  const [
    dirt1,
    dirt2,
    grass1,
    grass2,
    road,
    rubble,
    wreck,
  ] = await Promise.all([
    loadImage(`${TILE_ROOT}/tile-dirt-v1.png`),
    loadImage(`${TILE_ROOT}/tile-dirt-v2.png`),
    loadImage(`${TILE_ROOT}/tile-grass-v1.png`),
    loadImage(`${TILE_ROOT}/tile-grass-v2.png`),
    loadImage(`${TILE_ROOT}/tile-road-v1.png`),
    loadImage(`${TILE_ROOT}/blocker-rubble-v1.png`),
    loadImage(`${TILE_ROOT}/blocker-wreck-v1.png`),
  ]);

  const canvas = paintMap(layout, {
    dirt: [dirt1, dirt2],
    grass: [grass1, grass2],
    road: [road],
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  const cols = MAP_RANGE * 2 + 1;
  const width = cols * PLAY_MAT_CELL_X;
  const height = cols * PLAY_MAT_CELL_Z;
  const groundMat = new THREE.MeshBasicMaterial({ map: texture });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(width, height), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0;

  const group = new THREE.Group();
  group.add(ground);

  const blockerImages = { rubble, wreck };
  const blockerTex = {
    rubble: new THREE.Texture(rubble),
    wreck: new THREE.Texture(wreck),
  };
  for (const tex of Object.values(blockerTex)) {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
  }

  for (const [ix, iz, kind] of BLOCKERS) {
    const img = blockerImages[kind];
    const mat = new THREE.MeshBasicMaterial({
      map: blockerTex[kind],
      transparent: true,
      depthWrite: false,
      alphaTest: 0.12,
    });
    const aspect = img.width / Math.max(1, img.height);
    const maxW = PLAY_MAT_CELL_X * 0.86;
    const maxH = PLAY_MAT_CELL_Z * 0.86;
    let w = maxW;
    let h = w / aspect;
    if (h > maxH) {
      h = maxH;
      w = h * aspect;
    }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(ix * PLAY_MAT_CELL_X, 0.02, iz * PLAY_MAT_CELL_Z);
    mesh.renderOrder = 1;
    mesh.raycast = () => {};
    group.add(mesh);
  }

  function cellKindAt(x: number, z: number): CellKind {
    const { ix, iz } = cellIndexAt(x, z);
    return layout.get(cellKey(ix, iz))?.kind ?? "wild";
  }

  return {
    group,
    biome,
    cellKindAt,
    canPlaceAt: (x, z) => cellKindAt(x, z) === "claim",
    dispose: () => {
      texture.dispose();
      groundMat.dispose();
      ground.geometry.dispose();
      for (const tex of Object.values(blockerTex)) tex.dispose();
    },
  };
}
