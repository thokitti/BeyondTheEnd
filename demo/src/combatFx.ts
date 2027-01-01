/** What a fight looks like: lunges, jolts, shots, damage numbers, and enemy intent. */

import * as THREE from "three";
import type { Goal } from "./combat";

export type CardPose = {
  x: number;
  y: number;
  z: number;
  yaw: number;
  /** 0–1: how red the card flashes. */
  flash: number;
};

type Lunge = {
  startMs: number;
  impactMs: number;
  backMs: number;
  dx: number;
  dz: number;
  reach: number;
  weight: number;
};
type Jolt = { startMs: number; dx: number; dz: number; power: number };
type Slide = { startMs: number; ms: number; fromX: number; fromZ: number };

type Shot = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  startMs: number;
  ms: number;
  from: THREE.Vector3;
  to: THREE.Vector3;
};
type Spark = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  startMs: number;
  size: number;
};
type IntentLine = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  map: THREE.Texture;
};

export type Intent = {
  id: number;
  /** "move" is a planned walk of our own people. */
  goal: Goal | "move";
  fromX: number;
  fromZ: number;
  toX: number;
  toZ: number;
};

export type CombatFx = {
  lunge: (id: number, dx: number, dz: number, impactMs: number, weight: number, now: number) => void;
  recoil: (id: number, dx: number, dz: number, now: number) => void;
  jolt: (id: number, dx: number, dz: number, power: number, now: number) => void;
  slide: (id: number, fromX: number, fromZ: number, now: number, ms?: number) => void;
  shot: (from: THREE.Vector3, to: THREE.Vector3, ms: number, now: number) => void;
  spark: (at: THREE.Vector3, color: number, size: number, now: number) => void;
  /** Screen position, like the growth labels. */
  pop: (x: number, y: number, text: string, tone: "hurt" | "dealt" | "crit" | "miss" | "heal") => void;
  /** Offset for this card now, or null when it lies still. */
  poseOf: (id: number, restX: number, restZ: number, now: number) => CardPose | null;
  syncIntents: (intents: readonly Intent[], now: number) => void;
  tick: (now: number) => void;
  dispose: () => void;
};

const SLIDE_MS = 650;
const JOLT_MS = 320;
const POP_MS = 1300;
const INTENT_COLOR: Record<Intent["goal"], number> = {
  move: 0x8fd0ff,
  fight: 0xff4b3a,
  steal: 0xffc23a,
  leave: 0x9aa4a8,
  wait: 0x9aa4a8,
};

const easeOut = (t: number) => 1 - (1 - t) ** 3;

function glowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const glow = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  glow.addColorStop(0, "rgba(255,255,255,1)");
  glow.addColorStop(0.25, "rgba(255,255,255,0.75)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2 + 0.3;
    const r = 34 + ((i * 37) % 26);
    ctx.beginPath();
    ctx.moveTo(64 + Math.cos(a) * 10, 64 + Math.sin(a) * 10);
    ctx.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
    ctx.stroke();
  }
  return new THREE.CanvasTexture(canvas);
}

function tracerTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 16;
  const ctx = canvas.getContext("2d")!;
  const run = ctx.createLinearGradient(0, 0, 128, 0);
  run.addColorStop(0, "rgba(255,190,90,0)");
  run.addColorStop(0.75, "rgba(255,214,130,0.85)");
  run.addColorStop(1, "rgba(255,255,235,1)");
  ctx.fillStyle = run;
  ctx.beginPath();
  ctx.ellipse(64, 8, 64, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(canvas);
}

function chevronTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  // Narrow, so it still reads as an arrow on a diagonal.
  ctx.moveTo(14, 18);
  ctx.lineTo(48, 32);
  ctx.lineTo(14, 46);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

export function createCombatFx(scene: THREE.Scene, host: HTMLElement): CombatFx {
  const lunges = new Map<number, Lunge>();
  const jolts = new Map<number, Jolt>();
  const slides = new Map<number, Slide>();
  const shots = new Set<Shot>();
  const sparks = new Set<Spark>();
  const intentLines = new Map<number, IntentLine>();
  const pops = new Set<HTMLElement>();
  const glow = glowTexture();
  const tracer = tracerTexture();
  const chevron = chevronTexture();
  const plane = new THREE.PlaneGeometry(1, 1);

  function flat(map: THREE.Texture, color: number, order: number) {
    const mesh = new THREE.Mesh(
      plane,
      new THREE.MeshBasicMaterial({
        map,
        color,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      }),
    );
    mesh.rotation.order = "YXZ";
    mesh.rotation.x = -Math.PI / 2;
    mesh.renderOrder = order;
    mesh.raycast = () => {};
    scene.add(mesh);
    return mesh;
  }

  function addSpark(at: THREE.Vector3, color: number, size: number, now: number): void {
    const mesh = flat(glow, color, 4100);
    mesh.material.blending = THREE.AdditiveBlending;
    mesh.position.copy(at);
    mesh.rotation.z = Math.random() * Math.PI * 2;
    sparks.add({ mesh, startMs: now, size });
  }

  function drop(mesh: Shot["mesh"]): void {
    scene.remove(mesh);
    mesh.material.dispose();
  }

  return {
    lunge: (id, dx, dz, impactMs, weight, now) => {
      lunges.set(id, { startMs: now, impactMs, backMs: 260 + weight * 160, dx, dz, reach: 1, weight });
    },
    recoil: (id, dx, dz, now) => {
      jolts.set(id, { startMs: now, dx: -dx, dz: -dz, power: 0.09 });
    },
    jolt: (id, dx, dz, power, now) => {
      jolts.set(id, { startMs: now, dx, dz, power });
    },
    slide: (id, fromX, fromZ, now, ms = SLIDE_MS) => {
      slides.set(id, { startMs: now, ms, fromX, fromZ });
    },
    shot: (from, to, ms, now) => {
      const mesh = flat(tracer, 0xffffff, 4090);
      mesh.material.blending = THREE.AdditiveBlending;
      mesh.rotation.y = -Math.atan2(to.z - from.z, to.x - from.x);
      shots.add({ mesh, startMs: now, ms, from: from.clone(), to: to.clone() });
      addSpark(from, 0xffc060, 0.75, now);
    },
    spark: addSpark,
    pop: (x, y, text, tone) => {
      const el = document.createElement("div");
      el.className = `combat-pop is-${tone}`;
      el.textContent = text;
      el.style.left = `${x + (Math.random() - 0.5) * 26}px`;
      el.style.top = `${y}px`;
      host.appendChild(el);
      pops.add(el);
      window.setTimeout(() => {
        pops.delete(el);
        el.remove();
      }, POP_MS);
    },
    poseOf: (id, restX, restZ, now) => {
      const pose: CardPose = { x: 0, y: 0, z: 0, yaw: 0, flash: 0 };
      let moving = false;
      const slide = slides.get(id);
      if (slide) {
        const t = (now - slide.startMs) / slide.ms;
        if (t >= 1) slides.delete(id);
        else {
          const left = 1 - easeOut(Math.max(0, t));
          pose.x += (slide.fromX - restX) * left;
          pose.z += (slide.fromZ - restZ) * left;
          // Small steps, as if someone moves the piece by hand.
          pose.y += Math.sin(Math.min(1, Math.max(0, t)) * Math.PI) * 0.12;
          moving = true;
        }
      }
      const lunge = lunges.get(id);
      if (lunge) {
        const time = now - lunge.startMs;
        const windup = lunge.impactMs * 0.62;
        let amount = 0;
        if (time < windup) {
          amount = -easeOut(time / windup) * (0.1 + lunge.weight * 0.14);
          pose.y += easeOut(time / windup) * (0.12 + lunge.weight * 0.18);
        } else if (time < lunge.impactMs) {
          const t = (time - windup) / (lunge.impactMs - windup);
          const back = -(0.1 + lunge.weight * 0.14);
          amount = back + (0.3 - back) * t * t;
          pose.y += 0.12 + lunge.weight * 0.18;
        } else if (time < lunge.impactMs + lunge.backMs) {
          const t = (time - lunge.impactMs) / lunge.backMs;
          amount = 0.3 * (1 - easeOut(t));
          pose.y += (0.12 + lunge.weight * 0.18) * (1 - easeOut(t));
        } else lunges.delete(id);
        pose.x += lunge.dx * amount;
        pose.z += lunge.dz * amount;
        pose.yaw += amount * 0.12 * (lunge.dx !== 0 ? 1 : -1);
        moving = true;
      }
      const jolt = jolts.get(id);
      if (jolt) {
        const t = (now - jolt.startMs) / JOLT_MS;
        if (t >= 1) jolts.delete(id);
        else {
          const swing = Math.sin(t * Math.PI * 3) * (1 - t) ** 2;
          const push = Math.sin(Math.min(1, t * 2.2) * Math.PI * 0.5) * (1 - t) ** 1.5;
          pose.x += jolt.dx * jolt.power * push;
          pose.z += jolt.dz * jolt.power * push;
          pose.yaw += swing * jolt.power * 0.5;
          if (jolt.power > 0.1) pose.flash = (1 - t) ** 1.4;
          moving = true;
        }
      }
      return moving ? pose : null;
    },
    syncIntents: (intents, now) => {
      const wanted = new Set(intents.map((intent) => intent.id));
      for (const [id, line] of intentLines) {
        if (wanted.has(id)) continue;
        drop(line.mesh);
        line.map.dispose();
        intentLines.delete(id);
      }
      for (const intent of intents) {
        let line = intentLines.get(intent.id);
        if (!line) {
          const map = chevron.clone();
          map.needsUpdate = true;
          line = { mesh: flat(map, 0xffffff, 7), map };
          line.mesh.material.depthTest = true;
          intentLines.set(intent.id, line);
        }
        const dx = intent.toX - intent.fromX;
        const dz = intent.toZ - intent.fromZ;
        const length = Math.hypot(dx, dz);
        line.mesh.visible = length > 0.1;
        // Lies on the ground, so cards cover it.
        line.mesh.position.set((intent.fromX + intent.toX) / 2, 0.02, (intent.fromZ + intent.toZ) / 2);
        line.mesh.rotation.y = -Math.atan2(dz, dx);
        line.mesh.scale.set(length, 0.3, 1);
        line.map.repeat.set(Math.max(1, Math.round(length / 0.3)), 1);
        line.map.offset.x = -((now / 900) % 1);
        line.mesh.material.color.setHex(INTENT_COLOR[intent.goal]);
        line.mesh.material.opacity = 0.72 + Math.sin(now / 260) * 0.14;
      }
    },
    tick: (now) => {
      for (const shot of shots) {
        const t = (now - shot.startMs) / shot.ms;
        if (t >= 1) {
          drop(shot.mesh);
          shots.delete(shot);
          continue;
        }
        const length = Math.min(1.5, shot.from.distanceTo(shot.to) * 0.5);
        shot.mesh.position.lerpVectors(shot.from, shot.to, Math.max(0, t));
        shot.mesh.scale.set(length, 0.13, 1);
      }
      for (const spark of sparks) {
        const t = (now - spark.startMs) / 240;
        if (t >= 1) {
          drop(spark.mesh);
          sparks.delete(spark);
          continue;
        }
        const size = spark.size * (0.5 + easeOut(Math.max(0, t)) * 0.8);
        spark.mesh.scale.set(size, size, 1);
        spark.mesh.material.opacity = 1 - t * t;
      }
    },
    dispose: () => {
      for (const shot of shots) drop(shot.mesh);
      for (const spark of sparks) drop(spark.mesh);
      for (const line of intentLines.values()) {
        drop(line.mesh);
        line.map.dispose();
      }
      for (const el of pops) el.remove();
      shots.clear();
      sparks.clear();
      intentLines.clear();
      for (const texture of [glow, tracer, chevron]) texture.dispose();
      plane.dispose();
    },
  };
}
