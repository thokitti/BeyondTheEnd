"""Build irregular top-down rubble clusters for the apron frame."""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
PLATE = ROOT / "demo" / "public" / "art" / "mat" / "apron" / "apron-plate-v1.png"
DST = ROOT / "demo" / "public" / "art" / "mat" / "apron"
PIECES = DST / "pieces"
CATALOG = DST / "pieces.json"
REVIEW = ROOT / "art" / "review" / "apron-layers-v8" / "pieces"
COUNT = 12
SIZE = 512


def stone_mask(size: int, rng: np.random.Generator) -> np.ndarray:
    yy, xx = np.mgrid[0:size, 0:size]
    cx = size * 0.5
    cy = size * 0.5
    rx = rng.uniform(0.30, 0.46) * size
    ry = rng.uniform(0.24, 0.42) * size
    rot = rng.uniform(0, np.pi)
    dx = xx - cx
    dy = yy - cy
    xr = dx * np.cos(rot) + dy * np.sin(rot)
    yr = -dx * np.sin(rot) + dy * np.cos(rot)
    wobble = (
        0.20 * np.sin(xr * 0.15 + rng.random() * 6.0)
        + 0.16 * np.cos(yr * 0.17 + rng.random() * 6.0)
        + 0.09 * np.sin((xr + yr) * 0.10)
    )
    return (xr / rx) ** 2 + (yr / ry) ** 2 <= 1.0 + wobble


def paint_cluster(plate: np.ndarray, seed: int) -> Image.Image:
    rng = np.random.default_rng(seed)
    canvas = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    dirt = np.exp(
        -(((xx - SIZE * 0.5) / 118.0) ** 2 + ((yy - SIZE * 0.52) / 92.0) ** 2)
    )
    dirt *= 0.16 + 0.08 * rng.random()
    dirt = np.clip(dirt, 0, 0.22)
    canvas[:, :, 0] = 78
    canvas[:, :, 1] = 70
    canvas[:, :, 2] = 58
    canvas[:, :, 3] = (dirt * 255).astype(np.uint8)

    stones = int(rng.integers(8, 13))
    ph, pw = plate.shape[:2]
    for i in range(stones):
        sw = int(rng.integers(96, 198))
        sh = int(rng.integers(78, 172))
        mask_local = stone_mask(max(sw, sh), rng)
        mask_img = Image.fromarray((mask_local.astype(np.uint8) * 255), "L").resize(
            (sw, sh), Image.Resampling.BILINEAR
        )
        mask = np.asarray(mask_img, dtype=np.uint8) > 88
        if int(mask.sum()) < 80:
            continue
        src_x = int(rng.integers(0, max(1, pw - sw)))
        src_y = int(rng.integers(0, max(1, ph - sh)))
        crop = plate[src_y : src_y + sh, src_x : src_x + sw].astype(np.float32)
        shade = rng.uniform(0.92, 1.12)
        crop *= shade
        crop[:, :, 0] *= rng.uniform(0.99, 1.04)
        crop[:, :, 2] *= rng.uniform(0.94, 1.00)
        # Lift contrast so individual stones read at board scale.
        crop = (crop - 108.0) * 1.18 + 112.0
        eroded = (
            np.asarray(
                Image.fromarray((mask.astype(np.uint8) * 255), "L").filter(ImageFilter.MinFilter(5)),
                dtype=np.uint8,
            )
            > 127
        )
        rim = mask & ~eroded
        crop[rim] *= 0.52
        # Cheap top-left catch light so the chunks feel like stones, not stains.
        yy, xx = np.mgrid[0:sh, 0:sw]
        light = np.clip(1.08 - (xx / max(sw, 1)) * 0.16 - (yy / max(sh, 1)) * 0.12, 0.88, 1.10)
        crop *= light[:, :, None]
        # Bias stones into a loose band so the cluster reads as a rim pile.
        ox = int(np.clip(rng.normal(SIZE * 0.5, 58), 28, SIZE - sw - 28))
        oy = int(np.clip(rng.normal(SIZE * 0.5, 46), 28, SIZE - sh - 28))
        if i < 4:
            ox = int(np.clip(rng.normal(SIZE * 0.5, 36), 28, SIZE - sw - 28))
            oy = int(np.clip(rng.normal(SIZE * 0.5, 30), 28, SIZE - sh - 28))
        region = canvas[oy : oy + sh, ox : ox + sw]
        alpha = mask.astype(np.float32)
        for c in range(3):
            region[:, :, c] = np.where(mask, np.clip(crop[:, :, c], 0, 255), region[:, :, c])
        region[:, :, 3] = np.maximum(region[:, :, 3], (alpha * 242).astype(np.uint8))

    arr = np.asarray(Image.fromarray(canvas, "RGBA")).copy()
    alpha = Image.fromarray(arr[:, :, 3], "L").filter(ImageFilter.GaussianBlur(radius=0.8))
    arr[:, :, 3] = np.asarray(alpha)
    return Image.fromarray(arr, "RGBA")


def trim(im: Image.Image) -> Image.Image:
    arr = np.asarray(im)
    ys, xs = np.where(arr[:, :, 3] > 36)
    if len(xs) == 0:
        return im
    pad = 6
    left = max(0, int(xs.min()) - pad)
    right = min(im.width, int(xs.max()) + pad + 1)
    top = max(0, int(ys.min()) - pad)
    bottom = min(im.height, int(ys.max()) + pad + 1)
    return im.crop((left, top, right, bottom))


def main() -> None:
    plate = np.asarray(Image.open(PLATE).convert("RGB"), dtype=np.uint8)
    PIECES.mkdir(parents=True, exist_ok=True)
    REVIEW.mkdir(parents=True, exist_ok=True)
    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    records: list[dict[str, int | str]] = []
    for i in range(COUNT):
        piece = trim(paint_cluster(plate, 4100 + i * 17))
        name = f"frame-{i:02d}.png"
        piece.save(PIECES / name, "PNG")
        piece.save(REVIEW / name, "PNG")
        arr = np.asarray(piece)
        records.append(
            {
                "file": name,
                "w": piece.width,
                "h": piece.height,
                "area": int((arr[:, :, 3] > 36).sum()),
            }
        )
    records.sort(key=lambda item: int(item["area"]), reverse=True)
    catalog["frame"] = records
    CATALOG.write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    print(f"wrote frame pieces={len(records)}")


if __name__ == "__main__":
    main()
