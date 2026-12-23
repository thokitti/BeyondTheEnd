import * as THREE from "three";

export type MixBiome = "rural" | "suburbs" | "city";

const MASK_SHORT = 1536;

function fade(t: number): number {
  return t * t * (3 - 2 * t);
}

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function valueNoise(x: number, z: number): number {
  const x0 = Math.floor(x);
  const z0 = Math.floor(z);
  const fx = fade(x - x0);
  const fz = fade(z - z0);
  const n00 = hash2(x0, z0);
  const n10 = hash2(x0 + 1, z0);
  const n01 = hash2(x0, z0 + 1);
  const n11 = hash2(x0 + 1, z0 + 1);
  const nx0 = n00 + (n10 - n00) * fx;
  const nx1 = n01 + (n11 - n01) * fx;
  return nx0 + (nx1 - nx0) * fz;
}

function fbm(x: number, z: number): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 5; i++) {
    sum += valueNoise(x * freq, z * freq) * amp;
    freq *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

export function paintGroundSplat(
  biome: MixBiome,
  width: number,
  height: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  if (width >= height) {
    canvas.width = Math.round(MASK_SHORT * (width / height));
    canvas.height = MASK_SHORT;
  } else {
    canvas.width = MASK_SHORT;
    canvas.height = Math.round(MASK_SHORT * (height / width));
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas context unavailable");

  const image = ctx.createImageData(canvas.width, canvas.height);
  const data = image.data;
  const roadHalf = biome === "city" ? 1.05 : biome === "suburbs" ? 0.82 : 0.62;
  const shoulder = biome === "city" ? 0.32 : 0.4;
  const dirtBias = biome === "city" ? 0.6 : biome === "suburbs" ? 0.54 : 0.6;
  const asphaltPatch = biome === "city" ? 0.66 : 1.2;

  for (let y = 0; y < canvas.height; y++) {
    const v = (y + 0.5) / canvas.height;
    const worldZ = (v - 0.5) * height;
    for (let x = 0; x < canvas.width; x++) {
      const u = (x + 0.5) / canvas.width;
      const worldX = (u - 0.5) * width;
      const nRoad = (fbm(worldX * 0.11, 2.4) - 0.5) * 0.55;
      const nCross = (fbm(3.1, worldZ * 0.11) - 0.5) * 0.55;
      const nEdge = fbm(worldX * 0.42, worldZ * 0.42);
      const nDirt = fbm(worldX * 0.16 + 8.2, worldZ * 0.16 - 3.4);
      const nPatch = fbm(worldX * 0.21 - 4.7, worldZ * 0.21 + 6.1);

      const distRoad = Math.abs(worldZ - nRoad) + (nEdge - 0.5) * 0.34;
      let asphalt = 1 - smoothstep(roadHalf - 0.02, roadHalf + 0.12, distRoad);
      if (biome !== "rural") {
        const distCross = Math.abs(worldX - nCross) + (nEdge - 0.5) * 0.3;
        const cross = 1 - smoothstep(roadHalf * 0.9, roadHalf + 0.12, distCross);
        asphalt = Math.max(asphalt, cross);
      }
      if (biome === "city") {
        asphalt = Math.max(
          asphalt,
          smoothstep(asphaltPatch, asphaltPatch + 0.07, nPatch + (nEdge - 0.5) * 0.08) *
            0.94,
        );
      }

      const shoulderBand =
        (1 - smoothstep(roadHalf + shoulder, roadHalf + shoulder + 0.2, distRoad)) *
        smoothstep(roadHalf - 0.02, roadHalf + 0.1, distRoad);
      const dirtField = nDirt + (nEdge - 0.5) * 0.14;
      let dirt = Math.max(
        shoulderBand * (0.78 + nEdge * 0.22),
        smoothstep(dirtBias, dirtBias + 0.08, dirtField) * (biome === "rural" ? 0.9 : 1),
      );
      if (biome === "suburbs") {
        dirt = Math.max(dirt, smoothstep(0.62, 0.7, nPatch + (nEdge - 0.5) * 0.1) * 0.74);
      }

      dirt *= 1 - asphalt * 0.92;
      const grass = clamp01(1 - asphalt - dirt);
      const i = (y * canvas.width + x) * 4;
      data[i] = Math.round(dirt * 255);
      data[i + 1] = Math.round(asphalt * 255);
      data[i + 2] = Math.round(grass * 255);
      data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas;
}

export type GroundBlendMode = "grass" | "dirt" | "asphalt" | "mix";

export function createGroundBlendMaterial(options: {
  grass: THREE.Texture;
  dirt: THREE.Texture;
  asphalt: THREE.Texture;
  splat: THREE.Texture;
  noise: THREE.Texture;
  repeatX: number;
  repeatY: number;
}): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial({ map: options.grass });
  material.userData.uMode = 3;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.dirtMap = { value: options.dirt };
    shader.uniforms.asphaltMap = { value: options.asphalt };
    shader.uniforms.splatMap = { value: options.splat };
    shader.uniforms.noiseMap = { value: options.noise };
    shader.uniforms.uRepeat = {
      value: new THREE.Vector2(options.repeatX, options.repeatY),
    };
    shader.uniforms.uMode = { value: material.userData.uMode };
    material.userData.shader = shader;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec2 vGroundUv;",
      )
      .replace("#include <uv_vertex>", "#include <uv_vertex>\nvGroundUv = uv;");

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec2 vGroundUv;
uniform sampler2D dirtMap;
uniform sampler2D asphaltMap;
uniform sampler2D splatMap;
uniform sampler2D noiseMap;
uniform vec2 uRepeat;
uniform float uMode;`,
      )
      .replace(
        "#include <map_fragment>",
        `
vec2 tiledUv = vGroundUv * uRepeat;
vec3 grassCol = texture2D(map, tiledUv).rgb;
vec3 dirtCol = texture2D(dirtMap, tiledUv).rgb;
vec3 asphaltCol = texture2D(asphaltMap, tiledUv).rgb;
vec3 splat = texture2D(splatMap, vGroundUv).rgb;
vec3 noise = texture2D(noiseMap, vGroundUv * vec2(11.0, 14.0)).rgb;
float chew = (noise.r - 0.5) * 0.26 + (noise.g - 0.5) * 0.12;
splat.g = smoothstep(0.4 + chew, 0.62 + chew, splat.g);
splat.r = smoothstep(0.36 + chew * 0.85, 0.6 + chew * 0.85, splat.r) * (1.0 - splat.g);
splat.b = max(0.0, 1.0 - splat.r - splat.g);
float splatSum = max(splat.r + splat.g + splat.b, 0.001);
splat /= splatSum;
vec3 mixed = grassCol * splat.b + dirtCol * splat.r + asphaltCol * splat.g;
vec3 chosen = mixed;
if (uMode < 0.5) chosen = grassCol;
else if (uMode < 1.5) chosen = dirtCol;
else if (uMode < 2.5) chosen = asphaltCol;
diffuseColor.rgb *= chosen;
`,
      );
  };
  material.customProgramCacheKey = () => "ground-blend-v1";
  return material;
}

export function prepareSplatTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

export function prepareNoiseTexture(texture: THREE.Texture): THREE.Texture {
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

export function setGroundBlendMode(
  material: THREE.MeshBasicMaterial,
  mode: GroundBlendMode,
): void {
  const value = mode === "grass" ? 0 : mode === "dirt" ? 1 : mode === "asphalt" ? 2 : 3;
  material.userData.uMode = value;
  const shader = material.userData.shader as
    | { uniforms: { uMode: { value: number } } }
    | undefined;
  if (shader) shader.uniforms.uMode.value = value;
}
