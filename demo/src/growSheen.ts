/**
 * Soft light on the back bars of skills and groups that are growing right now:
 * a sheen drifts along the filled part, and the tip of the fill breathes.
 * It lives in the card back's own material, so it follows flips, fades, and
 * stacking, and the face is never repainted for it.
 */

import * as THREE from "three";
import { FRAME_FACE } from "./cardFrame";
import { characterBackBars } from "./cards/paintCharacterFace";
import type { CharacterCard, CharacterSkillId } from "./characterData";
import { groupOf } from "./growth";

const SHEEN = {
  /** Seconds for one pass along a bar. */
  passSeconds: 2.8,
  /** Seconds for one breath of the tip. */
  breathSeconds: 2.2,
  sheenStrength: 0.42,
  tipStrength: 0.5,
  /** Keep the light this long after the last work, then let it fade. */
  holdMs: 600,
  fadeMs: 450,
} as const;

/** Most bars lit at once on one card. More than this stay plain. */
const MAX_LIT = 10;

const FRAGMENT_HEAD = `
uniform int uLitCount;
uniform vec4 uLitBox[${MAX_LIT}];
uniform vec2 uLitFill[${MAX_LIT}];
uniform float uLitTime;
uniform float uLitMotion;
`;

/** Runs on the painted face before the tint. Dark ink stays dark. */
const FRAGMENT_LIGHT = `
#ifdef USE_MAP
if (uLitCount > 0) {
  vec2 px = vec2(vMapUv.x * ${FRAME_FACE.width.toFixed(1)}, (1.0 - vMapUv.y) * ${FRAME_FACE.height.toFixed(1)});
  float ink = smoothstep(0.05, 0.3, dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)));
  for (int i = 0; i < ${MAX_LIT}; i++) {
    if (i >= uLitCount) break;
    vec4 box = uLitBox[i];
    if (px.x < box.x || px.x > box.z || px.y < box.y || px.y > box.w) continue;
    float tipX = uLitFill[i].x;
    float pass = fract(uLitTime / ${SHEEN.passSeconds.toFixed(2)} + float(i) * 0.17);
    float sheenX = mix(box.x - 70.0, box.z + 70.0, pass);
    float away = (px.x - sheenX + (px.y - box.y) * 0.35) / 34.0;
    float sheen = exp(-away * away) * step(px.x, tipX) * uLitMotion;
    float breath = 0.65 + 0.35 * sin(uLitTime * ${((Math.PI * 2) / SHEEN.breathSeconds).toFixed(4)}) * uLitMotion;
    float tip = exp(-abs(px.x - tipX) / 9.0) * breath;
    float light = (sheen * ${SHEEN.sheenStrength.toFixed(2)} + tip * ${SHEEN.tipStrength.toFixed(2)}) * uLitFill[i].y * ink;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.68, 1.0, 1.0), min(light, 0.8));
  }
}
#endif
`;

export type GrowSheen = {
  /** Call when the back is painted, so the light meets the painted fill. */
  setBars: (character: CharacterCard) => void;
  /** This skill and its group got work now. */
  mark: (skillId: CharacterSkillId, now: number) => void;
  tick: (now: number) => void;
};

export function createGrowSheen(material: THREE.MeshBasicMaterial): GrowSheen {
  const boxes = Array.from({ length: MAX_LIT }, () => new THREE.Vector4());
  const fills = Array.from({ length: MAX_LIT }, () => new THREE.Vector2());
  const uniforms = {
    uLitCount: { value: 0 },
    uLitBox: { value: boxes },
    uLitFill: { value: fills },
    uLitTime: { value: 0 },
    uLitMotion: {
      value: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1,
    },
  };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader =
      FRAGMENT_HEAD +
      shader.fragmentShader.replace(
        "#include <map_fragment>",
        `#include <map_fragment>\n${FRAGMENT_LIGHT}`,
      );
  };
  material.customProgramCacheKey = () => "card-back-grow-sheen";

  let bars = new Map<string, ReturnType<typeof characterBackBars>[number]>();
  const lit = new Map<string, { workedAt: number; strength: number }>();
  let tickedAt = 0;

  const light = (id: string, now: number) => {
    const entry = lit.get(id);
    if (entry) entry.workedAt = now;
    else lit.set(id, { workedAt: now, strength: 0 });
  };

  return {
    setBars: (character) => {
      bars = new Map(characterBackBars(character).map((bar) => [bar.id, bar]));
    },
    mark: (skillId, now) => {
      light(`skill:${skillId}`, now);
      light(`group:${groupOf(skillId).id}`, now);
    },
    tick: (now) => {
      const step = Math.min(100, now - tickedAt) / SHEEN.fadeMs;
      tickedAt = now;
      if (lit.size === 0) return;
      let count = 0;
      for (const [id, entry] of lit) {
        const growing = now - entry.workedAt < SHEEN.holdMs;
        entry.strength = Math.max(
          0,
          Math.min(1, entry.strength + (growing ? step : -step)),
        );
        if (!growing && entry.strength === 0) {
          lit.delete(id);
          continue;
        }
        const bar = bars.get(id);
        if (!bar || count >= MAX_LIT) continue;
        const fill = Math.max(0, Math.min(1, bar.progress));
        boxes[count].set(bar.x0, bar.y, bar.x1, bar.y + bar.height);
        fills[count].set(bar.x0 + (bar.x1 - bar.x0) * fill, entry.strength);
        count += 1;
      }
      uniforms.uLitCount.value = count;
      // Wrapped where both cycles meet, so the numbers stay small and smooth.
      uniforms.uLitTime.value =
        (now / 1000) % (SHEEN.passSeconds * SHEEN.breathSeconds * 25);
    },
  };
}
