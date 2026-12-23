"""Create a seamless noise plate used to break ground-mix edges."""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DST = ROOT / "demo" / "public" / "art" / "mat" / "ground"
REVIEW = ROOT / "art" / "review" / "ground-basics-v1"
SIZE = 512


def value_noise(rng: np.random.Generator, cells: int, size: int) -> np.ndarray:
    grid = rng.random((cells, cells), dtype=np.float32)
    ys = np.linspace(0, cells, size, endpoint=False)
    xs = np.linspace(0, cells, size, endpoint=False)
    y0 = np.floor(ys).astype(np.int32)
    x0 = np.floor(xs).astype(np.int32)
    fy = (ys - y0)[:, None]
    fx = (xs - x0)[None, :]
    fy = fy * fy * (3.0 - 2.0 * fy)
    fx = fx * fx * (3.0 - 2.0 * fx)
    y1 = (y0 + 1) % cells
    x1 = (x0 + 1) % cells
    n00 = grid[y0[:, None], x0[None, :]]
    n10 = grid[y0[:, None], x1[None, :]]
    n01 = grid[y1[:, None], x0[None, :]]
    n11 = grid[y1[:, None], x1[None, :]]
    nx0 = n00 * (1.0 - fx) + n10 * fx
    nx1 = n01 * (1.0 - fx) + n11 * fx
    return nx0 * (1.0 - fy) + nx1 * fy


def fbm(rng: np.random.Generator, size: int) -> np.ndarray:
    total = np.zeros((size, size), dtype=np.float32)
    amp = 1.0
    amp_sum = 0.0
    cells = 4
    for _ in range(5):
        total += value_noise(rng, cells, size) * amp
        amp_sum += amp
        amp *= 0.5
        cells *= 2
    noise = total / amp_sum
    noise -= noise.min()
    noise /= max(float(noise.max()), 1e-6)
    return noise


def main() -> None:
    DST.mkdir(parents=True, exist_ok=True)
    REVIEW.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(23)
    coarse = fbm(rng, SIZE)
    fine = fbm(np.random.default_rng(91), SIZE)
    rgb = np.stack(
        [
            coarse,
            fine,
            np.clip(coarse * 0.55 + fine * 0.45, 0.0, 1.0),
        ],
        axis=-1,
    )
    image = Image.fromarray((rgb * 255.0).astype(np.uint8), "RGB")
    dest = DST / "noise-v1.png"
    image.save(dest, "PNG")
    image.save(REVIEW / "noise-v1.png", "PNG")
    print(f"wrote {dest}")


if __name__ == "__main__":
    main()
