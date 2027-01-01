/** Painted pictures that several cards can show at once: one canvas and one texture per look. */

import * as THREE from "three";

/** Looks nobody shows right now, kept in case they come back. */
const KEEP_UNUSED = 24;

type Look = { key: string; texture: THREE.Texture; users: number };

export type FaceLibrary = {
  /** The picture for this key, painted only if nobody has it yet. Give it back with `release`. */
  share: (key: string, paint: () => Promise<HTMLCanvasElement>) => Promise<THREE.Texture>;
  /** The same, for pictures that are drawn at once. */
  shareNow: (key: string, draw: () => HTMLCanvasElement) => THREE.Texture;
  isShared: (texture: THREE.Texture | null) => boolean;
  /** A card stopped showing this texture. Shared ones live on while others use them. */
  release: (texture: THREE.Texture | null) => void;
  counts: () => { looks: number; used: number };
  dispose: () => void;
};

export function createFaceLibrary(
  makeTexture: (canvas: HTMLCanvasElement) => THREE.Texture,
): FaceLibrary {
  /** Oldest use first. */
  const looks = new Map<string, Look>();
  const byTexture = new Map<THREE.Texture, Look>();
  const painting = new Map<string, Promise<void>>();

  function add(key: string, canvas: HTMLCanvasElement): Look {
    const look: Look = { key, texture: makeTexture(canvas), users: 0 };
    looks.set(key, look);
    byTexture.set(look.texture, look);
    return look;
  }

  function use(look: Look): THREE.Texture {
    look.users += 1;
    looks.delete(look.key);
    looks.set(look.key, look);
    return look.texture;
  }

  function drop(look: Look): void {
    looks.delete(look.key);
    byTexture.delete(look.texture);
    look.texture.dispose();
  }

  function dropUnused(): void {
    const unused = [...looks.values()].filter((look) => look.users === 0);
    for (const look of unused.slice(0, Math.max(0, unused.length - KEEP_UNUSED))) drop(look);
  }

  return {
    share: async (key, paint) => {
      for (;;) {
        const known = looks.get(key);
        if (known) return use(known);
        let job = painting.get(key);
        if (!job) {
          job = paint()
            .then((canvas) => void add(key, canvas))
            .finally(() => painting.delete(key));
          painting.set(key, job);
        }
        await job;
      }
    },
    shareNow: (key, draw) => use(looks.get(key) ?? add(key, draw())),
    isShared: (texture) => texture !== null && byTexture.has(texture),
    release: (texture) => {
      if (!texture) return;
      const look = byTexture.get(texture);
      if (!look) {
        texture.dispose();
        return;
      }
      look.users = Math.max(0, look.users - 1);
      if (look.users === 0) dropUnused();
    },
    counts: () => ({
      looks: looks.size,
      used: [...looks.values()].filter((look) => look.users > 0).length,
    }),
    dispose: () => {
      for (const look of [...looks.values()]) drop(look);
    },
  };
}
