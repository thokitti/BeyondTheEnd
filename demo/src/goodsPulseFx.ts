/** Pulse on a card-face icon when a delivered card has gone into it. */

import * as THREE from "three";

const PULSE_MS = 500;
const PULSE_GROW = 0.32;
const TEXTURE_PX = 256;
/** The icon fills this share of the texture; the glow takes the rest. */
const ICON_SHARE = 0.5;

export type GoodsPulse = {
  /** Card group the icon belongs to. The pulse moves with it. */
  group: THREE.Group;
  /** The front face. A flipped card can be turned half around under it. */
  front: THREE.Object3D;
  iconSrc: string;
  /** Icon center and size in card-local world units. */
  x: number;
  z: number;
  size: number;
};

type LivePulse = {
  group: THREE.Group;
  iconSrc: string;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  startMs: number;
};

export type GoodsPulseFx = {
  pulse: (at: GoodsPulse, now: number) => void;
  tick: (now: number) => void;
  dispose: () => void;
};

export function createGoodsPulseFx(): GoodsPulseFx {
  const textures = new Map<string, THREE.CanvasTexture>();
  let live: LivePulse[] = [];

  function iconTexture(src: string): THREE.CanvasTexture {
    const hit = textures.get(src);
    if (hit) return hit;
    const canvas = document.createElement("canvas");
    canvas.width = TEXTURE_PX;
    canvas.height = TEXTURE_PX;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.set(src, texture);
    const icon = new Image();
    icon.onload = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const mid = TEXTURE_PX / 2;
      const glow = ctx.createRadialGradient(mid, mid, mid * 0.2, mid, mid, mid);
      glow.addColorStop(0, "rgba(255, 176, 32, 0.4)");
      glow.addColorStop(0.5, "rgba(255, 160, 24, 0.2)");
      glow.addColorStop(1, "rgba(255, 150, 16, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, TEXTURE_PX, TEXTURE_PX);
      const box = TEXTURE_PX * ICON_SHARE;
      const scale = Math.min(box / icon.naturalWidth, box / icon.naturalHeight);
      const w = icon.naturalWidth * scale;
      const h = icon.naturalHeight * scale;
      ctx.drawImage(icon, mid - w / 2, mid - h / 2, w, h);
      texture.needsUpdate = true;
    };
    icon.src = src;
    return texture;
  }

  function remove(pulse: LivePulse): void {
    pulse.mesh.removeFromParent();
    pulse.mesh.geometry.dispose();
    pulse.mesh.material.dispose();
  }

  return {
    pulse: ({ group, front, iconSrc, x, z, size }, now) => {
      live = live.filter((entry) => {
        if (entry.group !== group || entry.iconSrc !== iconSrc) return true;
        remove(entry);
        return false;
      });
      const side = size / ICON_SHARE;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(side, side),
        new THREE.MeshBasicMaterial({
          map: iconTexture(iconSrc),
          transparent: true,
          depthWrite: false,
          depthTest: false,
          opacity: 0,
        }),
      );
      mesh.name = "goods-pulse";
      // Face space: x right, y up the card, z out of it.
      mesh.quaternion.copy(front.quaternion);
      mesh.position.set(x, -z, 0.04).applyQuaternion(front.quaternion);
      mesh.renderOrder = 3400;
      mesh.raycast = () => {};
      group.add(mesh);
      live.push({ group, iconSrc, mesh, startMs: now });
    },
    tick: (now) => {
      live = live.filter((entry) => {
        const t = Math.max(0, (now - entry.startMs) / PULSE_MS);
        if (t >= 1) {
          remove(entry);
          return false;
        }
        const beat = Math.sin(Math.PI * t);
        // At zero the painted icon underneath shows at the same size, so the pulse has no seam.
        entry.mesh.material.opacity = Math.min(1, beat * 1.6);
        const scale = 1 + PULSE_GROW * beat;
        entry.mesh.scale.set(scale, scale, 1);
        return true;
      });
    },
    dispose: () => {
      live.forEach(remove);
      live = [];
      for (const texture of textures.values()) texture.dispose();
      textures.clear();
    },
  };
}
