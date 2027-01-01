import * as THREE from "three";

export const PLAY_MAT_CELL_X = 1.7;
export const PLAY_MAT_CELL_Z = 2.2;

const MAP_RANGE = 8;
const APRON_ROOT = "/art/mat/apron";
/** One 1024 tile covers this many world units, so the plate stays sharp. */
const TILE_WORLD = 5.05;

export type BiomeId = "rural" | "suburbs" | "city";
export type TerrainKind = "grass" | "dirt" | "road";
export type GroundKind = "full" | "base" | "wear" | "flavour" | "edge";
export type CellKind = "wild" | "claim" | "block";

type LayoutCell = {
  kind: CellKind;
  terrain: TerrainKind;
};

type PieceRecord = {
  file: string;
  w: number;
  h: number;
  area: number;
};

type PieceCatalog = {
  chips: PieceRecord[];
  rubble: PieceRecord[];
  tape?: PieceRecord[];
  chalk: PieceRecord[];
  stains: PieceRecord[];
  cracks?: PieceRecord[];
  grit?: PieceRecord[];
  frame?: PieceRecord[];
};

const LAYER_ORDER: readonly GroundKind[] = [
  "full",
  "base",
  "wear",
  "flavour",
  "edge",
];

/** Filled rectangle. Wider than tall so the field reads as a landscape apron. */
const CLAIM_RANGE_X = 4;
const CLAIM_RANGE_Z = 2;
const CLAIM_CELLS: ReadonlyArray<readonly [number, number]> = Array.from(
  { length: (CLAIM_RANGE_Z * 2 + 1) * (CLAIM_RANGE_X * 2 + 1) },
  (_, index) => {
    const cols = CLAIM_RANGE_X * 2 + 1;
    const ix = (index % cols) - CLAIM_RANGE_X;
    const iz = Math.floor(index / cols) - CLAIM_RANGE_Z;
    return [ix, iz] as const;
  },
);

export type PlayMatHandles = {
  group: THREE.Group;
  biome: BiomeId;
  groundKind: GroundKind;
  cellKindAt: (x: number, z: number) => CellKind;
  canPlaceAt: (x: number, z: number) => boolean;
  setGround: (kind: GroundKind) => void;
  cycleGround: () => GroundKind;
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

function buildLayout(): Map<string, LayoutCell> {
  const cells = new Map<string, LayoutCell>();
  const claim = new Set(CLAIM_CELLS.map(([ix, iz]) => cellKey(ix, iz)));

  for (let iz = -MAP_RANGE; iz <= MAP_RANGE; iz++) {
    for (let ix = -MAP_RANGE; ix <= MAP_RANGE; ix++) {
      const key = cellKey(ix, iz);
      cells.set(key, {
        kind: claim.has(key) ? "claim" : "wild",
        terrain: "dirt",
      });
    }
  }
  return cells;
}

function loadTexture(src: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    new THREE.TextureLoader().load(
      src,
      (texture) => resolve(texture),
      undefined,
      () => reject(new Error(`Failed to load ${src}`)),
    );
  });
}

async function loadOptionalTexture(src: string): Promise<THREE.Texture | null> {
  try {
    return await loadTexture(src);
  } catch {
    return null;
  }
}

function prepareRepeatTexture(
  texture: THREE.Texture,
  width: number,
  height: number,
  tileWorld = TILE_WORLD,
): THREE.Texture {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(width / tileWorld, height / tileWorld);
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function preparePlateTexture(texture: THREE.Texture): THREE.Texture {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function prepareDecalTexture(texture: THREE.Texture): THREE.Texture {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function paintClaimOverlay(layout: Map<string, LayoutCell>): HTMLCanvasElement {
  const cols = MAP_RANGE * 2 + 1;
  const cellPxX = 128;
  const cellPxZ = 166;
  const canvas = document.createElement("canvas");
  canvas.width = cols * cellPxX;
  canvas.height = cols * cellPxZ;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(226, 216, 184, 0.46)";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.setLineDash([18, 11]);
  for (const [ix, iz] of CLAIM_CELLS) {
    const x = (ix + MAP_RANGE) * cellPxX;
    const y = (iz + MAP_RANGE) * cellPxZ;
    const neighbors: Array<readonly [number, number, number, number, number, number]> = [
      [ix, iz - 1, x, y, x + cellPxX, y],
      [ix, iz + 1, x, y + cellPxZ, x + cellPxX, y + cellPxZ],
      [ix - 1, iz, x, y, x, y + cellPxZ],
      [ix + 1, iz, x + cellPxX, y, x + cellPxX, y + cellPxZ],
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

function paintHazardPatch(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(18, 18);
  ctx.lineTo(494, 18);
  ctx.lineTo(18, 494);
  ctx.closePath();
  ctx.clip();

  ctx.translate(256, 256);
  ctx.rotate(-Math.PI / 4);
  for (let i = -10; i <= 10; i++) {
    ctx.fillStyle =
      i % 2 === 0 ? "rgba(176, 142, 38, 0.78)" : "rgba(26, 22, 16, 0.70)";
    ctx.fillRect(-420, i * 34, 840, 26);
  }
  ctx.restore();

  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 90; i++) {
    const x = hash2(i, 3) * 512;
    const y = hash2(i, 9) * 512;
    const r = 6 + hash2(i, 17) * 22;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.45 + hash2(i, 4) * 0.7), hash2(i, 8) * Math.PI, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.18 + hash2(i, 12) * 0.55})`;
    ctx.fill();
  }
  const fade = ctx.createRadialGradient(70, 70, 40, 90, 90, 430);
  fade.addColorStop(0, "rgba(0, 0, 0, 0)");
  fade.addColorStop(0.72, "rgba(0, 0, 0, 0.08)");
  fade.addColorStop(1, "rgba(0, 0, 0, 0.82)");
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 512, 512);
  ctx.globalCompositeOperation = "source-over";
  return canvas;
}

function paintRimWash(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");
  const cx = canvas.width * 0.5;
  const cy = canvas.height * 0.5;
  const gradient = ctx.createRadialGradient(cx, cy, 180, cx, cy, 620);
  gradient.addColorStop(0, "rgba(18, 14, 10, 0)");
  gradient.addColorStop(0.62, "rgba(18, 14, 10, 0.04)");
  gradient.addColorStop(1, "rgba(16, 12, 9, 0.46)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  void width;
  void height;
  return canvas;
}

function makePlane(
  width: number,
  height: number,
  material: THREE.MeshBasicMaterial,
  y: number,
  order: number,
): THREE.Mesh {
  material.fog = false;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.renderOrder = order;
  mesh.raycast = () => {};
  return mesh;
}

function makeDecal(
  texture: THREE.Texture,
  worldW: number,
  worldH: number,
  x: number,
  z: number,
  rot: number,
  y: number,
  opacity: number,
  order: number,
  color = 0xffffff,
): THREE.Mesh {
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    fog: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldH), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = rot;
  mesh.position.set(x, y, z);
  mesh.renderOrder = order;
  mesh.raycast = () => {};
  return mesh;
}

function worldSizeForPiece(
  piece: PieceRecord,
  targetLongSide: number,
): { w: number; h: number } {
  const long = Math.max(piece.w, piece.h, 1);
  const scale = targetLongSide / long;
  return { w: piece.w * scale, h: piece.h * scale };
}

function textureForPiece(
  pieces: PieceRecord[],
  textures: THREE.Texture[],
  piece: PieceRecord | undefined,
): THREE.Texture | undefined {
  if (!piece) return undefined;
  const index = pieces.findIndex((item) => item.file === piece.file);
  return index >= 0 ? textures[index] : undefined;
}

function claimBounds(): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
} {
  const xs = CLAIM_CELLS.map(([ix]) => ix * PLAY_MAT_CELL_X);
  const zs = CLAIM_CELLS.map(([, iz]) => iz * PLAY_MAT_CELL_Z);
  return {
    minX: Math.min(...xs) - PLAY_MAT_CELL_X * 0.52,
    maxX: Math.max(...xs) + PLAY_MAT_CELL_X * 0.52,
    minZ: Math.min(...zs) - PLAY_MAT_CELL_Z * 0.52,
    maxZ: Math.max(...zs) + PLAY_MAT_CELL_Z * 0.52,
  };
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
  const layout = buildLayout();
  const catalog = (await fetch(`${APRON_ROOT}/pieces.json`).then((res) => {
    if (!res.ok) throw new Error("Failed to load apron pieces");
    return res.json() as Promise<PieceCatalog>;
  })) as PieceCatalog;

  const chipPieces = [...(catalog.chips ?? [])].sort((a, b) => b.area - a.area);
  const rubblePieces = [...(catalog.rubble ?? [])].sort((a, b) => b.area - a.area);
  const framePieces = [...(catalog.frame ?? [])].sort((a, b) => b.area - a.area);
  const chalkPieces = [...(catalog.chalk ?? [])].sort((a, b) => b.area - a.area);
  const stainPieces = [...(catalog.stains ?? [])].sort((a, b) => b.area - a.area);
  const crackPieces = [...(catalog.cracks ?? [])].sort((a, b) => b.area - a.area);
  const gritPieces = [...(catalog.grit ?? [])].sort((a, b) => b.area - a.area);

  const [plate, base, alt, wear, mottle, grit, cracks, ...pieceTextures] = await Promise.all([
    loadOptionalTexture(`${APRON_ROOT}/apron-plate-v1.webp`),
    loadTexture(`${APRON_ROOT}/apron-base-v1.webp`),
    loadOptionalTexture(`${APRON_ROOT}/apron-base-alt-v1.webp`),
    loadTexture(`${APRON_ROOT}/apron-wear-v1.webp`),
    loadOptionalTexture(`${APRON_ROOT}/apron-mottle-v1.webp`),
    loadOptionalTexture(`${APRON_ROOT}/apron-grit-v1.webp`),
    loadOptionalTexture(`${APRON_ROOT}/apron-cracks-v1.webp`),
    ...chipPieces.map((piece) =>
      loadTexture(`${APRON_ROOT}/pieces/${piece.file}`),
    ),
    ...rubblePieces.map((piece) =>
      loadTexture(`${APRON_ROOT}/pieces/${piece.file}`),
    ),
    ...framePieces.map((piece) =>
      loadTexture(`${APRON_ROOT}/pieces/${piece.file}`),
    ),
    ...chalkPieces.map((piece) =>
      loadTexture(`${APRON_ROOT}/pieces/${piece.file}`),
    ),
    ...stainPieces.map((piece) =>
      loadTexture(`${APRON_ROOT}/pieces/${piece.file}`),
    ),
    ...crackPieces.map((piece) =>
      loadTexture(`${APRON_ROOT}/pieces/${piece.file}`),
    ),
    ...gritPieces.map((piece) =>
      loadTexture(`${APRON_ROOT}/pieces/${piece.file}`),
    ),
  ]);

  const cols = MAP_RANGE * 2 + 1;
  const width = cols * PLAY_MAT_CELL_X;
  const height = cols * PLAY_MAT_CELL_Z;

  const plateTex = plate ? preparePlateTexture(plate) : null;
  const baseTex = prepareRepeatTexture(base, width, height);
  const altTex = alt
    ? prepareRepeatTexture(alt, width, height, TILE_WORLD * 1.37)
    : null;
  if (altTex) {
    altTex.offset.set(0.37, 0.21);
    altTex.needsUpdate = true;
  }
  const wearTex = prepareDecalTexture(wear);
  const mottleTex = mottle ? preparePlateTexture(mottle) : null;
  const gritTex = grit ? prepareDecalTexture(grit) : null;
  const cracksTex = cracks ? prepareDecalTexture(cracks) : null;
  let cursor = 0;
  const chipTex = pieceTextures
    .slice(cursor, (cursor += chipPieces.length))
    .map((texture) => prepareDecalTexture(texture));
  const rubbleTex = pieceTextures
    .slice(cursor, (cursor += rubblePieces.length))
    .map((texture) => prepareDecalTexture(texture));
  const frameTex = pieceTextures
    .slice(cursor, (cursor += framePieces.length))
    .map((texture) => prepareDecalTexture(texture));
  const chalkTex = pieceTextures
    .slice(cursor, (cursor += chalkPieces.length))
    .map((texture) => prepareDecalTexture(texture));
  const stainTex = pieceTextures
    .slice(cursor, (cursor += stainPieces.length))
    .map((texture) => prepareDecalTexture(texture));
  const crackPieceTex = pieceTextures
    .slice(cursor, (cursor += crackPieces.length))
    .map((texture) => prepareDecalTexture(texture));
  const gritPieceTex = pieceTextures
    .slice(cursor)
    .map((texture) => prepareDecalTexture(texture));

  const groundGroup = new THREE.Group();
  if (plateTex) {
    const plateMat = new THREE.MeshBasicMaterial({ map: plateTex });
    groundGroup.add(makePlane(width, height, plateMat, 0, 0));
  } else {
    const baseMat = new THREE.MeshBasicMaterial({ map: baseTex });
    groundGroup.add(makePlane(width, height, baseMat, 0, 0));
    if (altTex) {
      const altMat = new THREE.MeshBasicMaterial({
        map: altTex,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      });
      groundGroup.add(makePlane(width, height, altMat, 0.003, 0));
    }
  }

  const wearGroup = new THREE.Group();
  if (mottleTex) {
    const mottleMat = new THREE.MeshBasicMaterial({
      map: mottleTex,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    wearGroup.add(makePlane(width, height, mottleMat, 0.006, 1));
  }
  const stainSpots: Array<readonly [number, number, number, number]> = [
    [-5.6, -4.4, 2.6, 0.3],
    [5.2, -3.8, 2.35, 1.2],
    [-4.8, 4.6, 2.45, 2.1],
    [5.4, 4.1, 2.2, 0.7],
    [-1.1, -5.6, 2.05, 1.8],
    [1.8, 5.5, 2.1, 2.6],
    [-6.4, 0.8, 1.9, 0.4],
    [6.3, -0.6, 1.85, 1.5],
    [-3.6, -2.1, 1.55, 2.4],
    [3.4, 1.8, 1.5, 0.9],
  ];
  stainSpots.forEach(([x, z, longSide, rot], index) => {
    const piece = stainPieces[index % Math.max(stainPieces.length, 1)];
    const texture = textureForPiece(stainPieces, stainTex, piece);
    if (!piece || !texture) return;
    const size = worldSizeForPiece(piece, longSide);
    wearGroup.add(
      makeDecal(texture, size.w, size.h, x, z, rot, 0.009, 0.74, 1),
    );
  });
  const crackSpots: Array<readonly [number, number, number, number]> = [
    [-3.4, -3.1, 1.55, 0.4],
    [3.6, 2.2, 1.35, 1.7],
    [-4.6, 2.8, 1.4, 2.3],
    [2.1, -4.2, 1.25, 0.9],
    [0.6, 3.8, 1.15, 1.4],
  ];
  crackSpots.forEach(([x, z, longSide, rot], index) => {
    const piece = crackPieces[index % Math.max(crackPieces.length, 1)];
    const texture = textureForPiece(crackPieces, crackPieceTex, piece);
    if (!piece || !texture) return;
    const size = worldSizeForPiece(piece, longSide);
    wearGroup.add(
      makeDecal(texture, size.w, size.h, x, z, rot, 0.0105, 0.72, 1),
    );
  });

  const flavourGroup = new THREE.Group();
  const gritSpots: Array<readonly [number, number, number, number]> = [
    [-6.6, -5.4, 1.7, 0.3],
    [6.7, -5.1, 1.55, 1.4],
    [-6.8, 5.5, 1.65, 2.2],
    [6.4, 5.6, 1.5, 0.8],
    [-0.4, -6.4, 1.35, 1.9],
    [1.1, 6.5, 1.3, 2.7],
    [-7.1, 0.4, 1.4, 0.5],
    [7.1, -0.2, 1.35, 1.1],
    [-3.8, 5.8, 1.15, 0.9],
    [4.2, -5.9, 1.2, 2.0],
  ];
  gritSpots.forEach(([x, z, longSide, rot], index) => {
    const piece = gritPieces[index % Math.max(gritPieces.length, 1)];
    const texture =
      textureForPiece(gritPieces, gritPieceTex, piece) ?? gritTex ?? undefined;
    if (!texture) return;
    if (piece) {
      const size = worldSizeForPiece(piece, longSide);
      flavourGroup.add(
        makeDecal(texture, size.w, size.h, x, z, rot, 0.011, 0.7, 2),
      );
      return;
    }
    flavourGroup.add(makeDecal(texture, longSide, longSide, x, z, rot, 0.011, 0.55, 2));
  });

  const claimSet = new Set(CLAIM_CELLS.map(([ix, iz]) => cellKey(ix, iz)));
  let chipIndex = 0;
  for (let iz = -MAP_RANGE; iz <= MAP_RANGE; iz++) {
    for (let ix = -MAP_RANGE; ix <= MAP_RANGE; ix++) {
      const roll = hash2(ix, iz);
      const onClaim = claimSet.has(cellKey(ix, iz));
      if (onClaim && roll < 0.94) continue;
      if (!onClaim && roll < 0.46) continue;
      const piece = chipPieces[chipIndex % Math.max(chipPieces.length, 1)];
      const texture = chipTex[chipIndex % Math.max(chipTex.length, 1)];
      if (!piece || !texture) continue;
      chipIndex += 1;
      const size = worldSizeForPiece(piece, onClaim ? 0.22 : 0.34);
      const jitterX = (hash2(ix + 9, iz) - 0.5) * PLAY_MAT_CELL_X * 0.55;
      const jitterZ = (hash2(ix, iz + 5) - 0.5) * PLAY_MAT_CELL_Z * 0.55;
      flavourGroup.add(
        makeDecal(
          texture,
          size.w,
          size.h,
          ix * PLAY_MAT_CELL_X + jitterX,
          iz * PLAY_MAT_CELL_Z + jitterZ,
          hash2(ix + 3, iz + 7) * Math.PI * 2,
          0.014,
          onClaim ? 0.78 : 0.9,
          2,
        ),
      );
    }
  }

  const chalkCircle = chalkPieces[0];
  const chalkCircleTex = textureForPiece(chalkPieces, chalkTex, chalkCircle);
  if (chalkCircle && chalkCircleTex) {
    const size = worldSizeForPiece(chalkCircle, 2.35);
    flavourGroup.add(
      makeDecal(
        chalkCircleTex,
        size.w,
        size.h,
        -1.55,
        1.85,
        0.12,
        0.015,
        0.52,
        2,
      ),
    );
  }
  const chalkMarks: Array<readonly [number, number, number, number]> = [
    [2.7, -2.5, 0.78, 0.4],
    [-1.6, -3.05, 0.62, 1.1],
    [3.2, 1.55, 0.58, 2.2],
    [-2.8, -0.35, 0.5, 0.7],
    [0.9, 3.15, 0.54, 1.8],
    [-3.4, 2.4, 0.46, 0.2],
  ];
  chalkMarks.forEach(([x, z, longSide, rot], index) => {
    const piece = chalkPieces[(index + 1) % Math.max(chalkPieces.length, 1)];
    const texture = textureForPiece(chalkPieces, chalkTex, piece);
    if (!piece || !texture) return;
    const size = worldSizeForPiece(piece, longSide);
    flavourGroup.add(
      makeDecal(texture, size.w, size.h, x, z, rot, 0.015, 0.68, 2),
    );
  });

  const edgeGroup = new THREE.Group();
  const bounds = claimBounds();
  const hazardCanvas = paintHazardPatch();
  const hazardTex = new THREE.CanvasTexture(hazardCanvas);
  hazardTex.colorSpace = THREE.SRGBColorSpace;
  hazardTex.needsUpdate = true;
  const hazardSpots: Array<readonly [number, number, number]> = [
    [bounds.minX - 0.15, bounds.minZ - 0.15, 0],
    [bounds.maxX + 0.15, bounds.minZ - 0.15, -Math.PI / 2],
    [bounds.maxX + 0.15, bounds.maxZ + 0.15, Math.PI],
    [bounds.minX - 0.15, bounds.maxZ + 0.15, Math.PI / 2],
  ];
  hazardSpots.forEach(([x, z, rot]) => {
    // Paint sits on the concrete, under the rubble frame.
    edgeGroup.add(makeDecal(hazardTex, 1.85, 1.85, x, z, rot, 0.012, 0.58, 2));
  });

  const rimInset = 1.05;
  const rimHalfW = width * 0.5 - rimInset;
  const rimHalfH = height * 0.5 - rimInset;
  let rimIndex = 0;
  const placeRimPiece = (
    x: number,
    z: number,
    longSide: number,
    rot: number,
    chips: boolean,
    allowNearClaim = false,
  ) => {
    if (
      !allowNearClaim &&
      x > bounds.minX - 0.7 &&
      x < bounds.maxX + 0.7 &&
      z > bounds.minZ - 0.7 &&
      z < bounds.maxZ + 0.7
    ) {
      return;
    }
    const useFrame = !chips && framePieces.length > 0;
    const pieces = chips ? chipPieces : useFrame ? framePieces : rubblePieces;
    const piece = pieces[rimIndex % Math.max(pieces.length, 1)];
    const texture = chips
      ? chipTex[rimIndex % Math.max(chipTex.length, 1)]
      : useFrame
        ? textureForPiece(framePieces, frameTex, piece)
        : textureForPiece(rubblePieces, rubbleTex, piece);
    rimIndex += 1;
    if (!piece || !texture) return;
    const size = worldSizeForPiece(piece, longSide);
    edgeGroup.add(
      makeDecal(
        texture,
        size.w,
        size.h,
        x,
        z,
        rot,
        chips ? 0.015 : 0.016,
        chips ? 0.72 : useFrame ? 0.88 : 0.8,
        3,
        chips ? 0x8a8478 : useFrame ? 0xffffff : 0x7d786e,
      ),
    );
  };

  for (let x = -rimHalfW; x <= rimHalfW; x += 1.45) {
    const jitter = (hash2(Math.round(x * 10), 2) - 0.5) * 0.55;
    placeRimPiece(
      x + jitter,
      -rimHalfH + (hash2(Math.round(x * 7), 5) - 0.5) * 0.7,
      1.28 + hash2(Math.round(x * 3), 8) * 0.35,
      hash2(Math.round(x * 4), 1) * Math.PI,
      false,
    );
    placeRimPiece(
      x - jitter * 0.6,
      rimHalfH + (hash2(Math.round(x * 9), 6) - 0.5) * 0.7,
      1.22 + hash2(Math.round(x * 5), 11) * 0.34,
      hash2(Math.round(x * 6), 13) * Math.PI,
      false,
    );
  }
  for (let z = -rimHalfH + 1.2; z <= rimHalfH - 1.2; z += 1.55) {
    const jitter = (hash2(4, Math.round(z * 10)) - 0.5) * 0.55;
    placeRimPiece(
      -rimHalfW + (hash2(7, Math.round(z * 8)) - 0.5) * 0.7,
      z + jitter,
      1.24 + hash2(2, Math.round(z * 3)) * 0.32,
      hash2(9, Math.round(z * 4)) * Math.PI,
      false,
    );
    placeRimPiece(
      rimHalfW + (hash2(11, Math.round(z * 6)) - 0.5) * 0.7,
      z - jitter * 0.5,
      1.18 + hash2(14, Math.round(z * 5)) * 0.34,
      hash2(3, Math.round(z * 7)) * Math.PI,
      false,
    );
  }
  const framePad = 0.52;
  const frameMinX = bounds.minX - framePad;
  const frameMaxX = bounds.maxX + framePad;
  const frameMinZ = bounds.minZ - framePad;
  const frameMaxZ = bounds.maxZ + framePad;
  for (let x = frameMinX; x <= frameMaxX; x += 1.35) {
    if (hash2(Math.round(x * 13), 31) > 0.12) {
      placeRimPiece(
        x + (hash2(Math.round(x * 11), 31) - 0.5) * 0.4,
        frameMinZ + (hash2(Math.round(x * 8), 32) - 0.5) * 0.28,
        1.55 + hash2(Math.round(x * 4), 33) * 0.45,
        hash2(Math.round(x * 5), 34) * Math.PI * 2,
        false,
        true,
      );
    }
    if (hash2(Math.round(x * 15), 35) > 0.12) {
      placeRimPiece(
        x + (hash2(Math.round(x * 9), 35) - 0.5) * 0.4,
        frameMaxZ + (hash2(Math.round(x * 6), 36) - 0.5) * 0.28,
        1.48 + hash2(Math.round(x * 3), 37) * 0.42,
        hash2(Math.round(x * 7), 38) * Math.PI * 2,
        false,
        true,
      );
    }
    placeRimPiece(
      x + (hash2(Math.round(x * 10), 51) - 0.5) * 0.4,
      frameMinZ - 0.28 + (hash2(Math.round(x * 4), 52) - 0.5) * 0.3,
      0.22 + hash2(Math.round(x * 2), 53) * 0.14,
      hash2(Math.round(x * 8), 54) * Math.PI * 2,
      true,
      true,
    );
    placeRimPiece(
      x + (hash2(Math.round(x * 12), 55) - 0.5) * 0.4,
      frameMaxZ + 0.28 + (hash2(Math.round(x * 5), 56) - 0.5) * 0.3,
      0.2 + hash2(Math.round(x * 3), 57) * 0.14,
      hash2(Math.round(x * 9), 58) * Math.PI * 2,
      true,
      true,
    );
  }
  for (let z = frameMinZ + 0.9; z <= frameMaxZ - 0.9; z += 1.4) {
    if (hash2(41, Math.round(z * 13)) > 0.12) {
      placeRimPiece(
        frameMinX + (hash2(41, Math.round(z * 8)) - 0.5) * 0.28,
        z + (hash2(42, Math.round(z * 10)) - 0.5) * 0.35,
        1.52 + hash2(43, Math.round(z * 4)) * 0.4,
        hash2(44, Math.round(z * 5)) * Math.PI * 2,
        false,
        true,
      );
    }
    if (hash2(45, Math.round(z * 15)) > 0.12) {
      placeRimPiece(
        frameMaxX + (hash2(45, Math.round(z * 7)) - 0.5) * 0.28,
        z + (hash2(46, Math.round(z * 9)) - 0.5) * 0.35,
        1.46 + hash2(47, Math.round(z * 3)) * 0.4,
        hash2(48, Math.round(z * 6)) * Math.PI * 2,
        false,
        true,
      );
    }
    placeRimPiece(
      frameMinX - 0.26 + (hash2(61, Math.round(z * 6)) - 0.5) * 0.28,
      z + (hash2(62, Math.round(z * 8)) - 0.5) * 0.35,
      0.2 + hash2(63, Math.round(z * 2)) * 0.12,
      hash2(64, Math.round(z * 4)) * Math.PI * 2,
      true,
      true,
    );
    placeRimPiece(
      frameMaxX + 0.26 + (hash2(65, Math.round(z * 5)) - 0.5) * 0.28,
      z + (hash2(66, Math.round(z * 7)) - 0.5) * 0.35,
      0.2 + hash2(67, Math.round(z * 3)) * 0.12,
      hash2(68, Math.round(z * 9)) * Math.PI * 2,
      true,
      true,
    );
  }

  for (let x = -rimHalfW; x <= rimHalfW; x += 0.95) {
    placeRimPiece(
      x + (hash2(Math.round(x * 8), 21) - 0.5) * 0.4,
      -rimHalfH + 0.55 + (hash2(Math.round(x * 5), 22) - 0.5) * 0.35,
      0.26 + hash2(Math.round(x * 2), 23) * 0.12,
      hash2(Math.round(x * 9), 24) * Math.PI,
      true,
    );
    placeRimPiece(
      x + (hash2(Math.round(x * 6), 25) - 0.5) * 0.4,
      rimHalfH - 0.55 + (hash2(Math.round(x * 4), 26) - 0.5) * 0.35,
      0.24 + hash2(Math.round(x * 3), 27) * 0.12,
      hash2(Math.round(x * 7), 28) * Math.PI,
      true,
    );
  }

  const washCanvas = paintRimWash(width, height);
  const washTex = new THREE.CanvasTexture(washCanvas);
  washTex.colorSpace = THREE.SRGBColorSpace;
  washTex.needsUpdate = true;
  const washMat = new THREE.MeshBasicMaterial({
    map: washTex,
    transparent: true,
    depthWrite: false,
  });
  edgeGroup.add(makePlane(width, height, washMat, 0.019, 3));

  const overlayCanvas = paintClaimOverlay(layout);
  const overlayTex = new THREE.CanvasTexture(overlayCanvas);
  overlayTex.colorSpace = THREE.SRGBColorSpace;
  overlayTex.anisotropy = 8;
  overlayTex.needsUpdate = true;
  const overlayMat = new THREE.MeshBasicMaterial({
    map: overlayTex,
    transparent: true,
    depthWrite: false,
  });
  const overlay = makePlane(width, height, overlayMat, 0.022, 4);

  const group = new THREE.Group();
  group.add(groundGroup);
  group.add(wearGroup);
  group.add(flavourGroup);
  group.add(edgeGroup);
  group.add(overlay);

  let groundKind: GroundKind = "full";

  function applyLayers(kind: GroundKind): void {
    groundKind = kind;
    groundGroup.visible = true;
    wearGroup.visible = kind === "full" || kind === "wear";
    flavourGroup.visible = kind === "full" || kind === "flavour";
    edgeGroup.visible = kind === "full" || kind === "edge";
    overlay.visible = kind === "full";
  }

  function cellKindAt(x: number, z: number): CellKind {
    const { ix, iz } = cellIndexAt(x, z);
    return layout.get(cellKey(ix, iz))?.kind ?? "wild";
  }

  applyLayers("full");

  return {
    group,
    biome,
    get groundKind() {
      return groundKind;
    },
    cellKindAt,
    canPlaceAt: (x, z) => cellKindAt(x, z) === "claim",
    setGround: applyLayers,
    cycleGround: () => {
      const index = LAYER_ORDER.indexOf(groundKind);
      const next = LAYER_ORDER[(index + 1) % LAYER_ORDER.length] ?? "full";
      applyLayers(next);
      return next;
    },
    dispose: () => {
      const textures = [
        plateTex,
        baseTex,
        altTex,
        wearTex,
        mottleTex,
        gritTex,
        cracksTex,
        overlayTex,
        washTex,
        hazardTex,
        ...chipTex,
        ...rubbleTex,
        ...frameTex,
        ...chalkTex,
        ...stainTex,
        ...crackPieceTex,
        ...gritPieceTex,
      ];
      for (const texture of textures) texture?.dispose();
      group.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        obj.geometry.dispose();
        const material = obj.material;
        if (Array.isArray(material)) {
          for (const item of material) item.dispose();
        } else {
          material.dispose();
        }
      });
    },
  };
}
