"""Prepare high-res seamless grass, dirt, and asphalt ground tiles."""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "art" / "work" / "ground-basics-v1"
DST = ROOT / "demo" / "public" / "art" / "mat" / "ground"
REVIEW = ROOT / "art" / "review" / "ground-basics-v1"
SIZE = 1024
BAND = 56

FILES = ("grass-v1.png", "dirt-v1.png", "asphalt-v1.png")


def quiet(im: Image.Image) -> Image.Image:
    rgb = im.convert("RGB").resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    rgb = ImageEnhance.Color(rgb).enhance(0.94)
    rgb = ImageEnhance.Contrast(rgb).enhance(0.97)
    rgb = ImageEnhance.Brightness(rgb).enhance(0.98)
    return rgb


def smoothstep(t: np.ndarray) -> np.ndarray:
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def blend_opposite_edges(arr: np.ndarray, band: int) -> np.ndarray:
    """Make opposite borders match while leaving the interior untouched."""
    out = arr.copy()
    h, w, _ = out.shape
    fade = 0.5 * (1.0 - smoothstep(np.arange(band, dtype=np.float32) / band))

    for i, mix in enumerate(fade):
        left = out[:, i].copy()
        right = out[:, w - 1 - i].copy()
        out[:, i] = left * (1.0 - mix) + right * mix
        out[:, w - 1 - i] = right * (1.0 - mix) + left * mix

    for i, mix in enumerate(fade):
        top = out[i, :].copy()
        bottom = out[h - 1 - i, :].copy()
        out[i, :] = top * (1.0 - mix) + bottom * mix
        out[h - 1 - i, :] = bottom * (1.0 - mix) + top * mix

    return out


def make_seamless(im: Image.Image) -> Image.Image:
    src = np.asarray(quiet(im), dtype=np.float32)
    healed = blend_opposite_edges(src, BAND)
    return Image.fromarray(np.clip(healed, 0, 255).astype(np.uint8), "RGB")


def save_tile_preview(im: Image.Image, dest: Path) -> None:
    tile = im.resize((512, 512), Image.Resampling.LANCZOS)
    prev = Image.new("RGB", (1024, 1024))
    for y in (0, 512):
        for x in (0, 512):
            prev.paste(tile, (x, y))
    prev.save(dest, "PNG")


def main() -> None:
    DST.mkdir(parents=True, exist_ok=True)
    REVIEW.mkdir(parents=True, exist_ok=True)
    for name in FILES:
        src = SRC / name
        if not src.exists():
            raise SystemExit(f"missing {src}")
        tile = make_seamless(Image.open(src))
        dest = DST / name
        tile.save(dest, "PNG")
        save_tile_preview(tile, REVIEW / f"{Path(name).stem}-seamless-2x2.png")
        tile.save(REVIEW / f"{Path(name).stem}-seamless.png", "PNG")
        print(f"wrote {dest}")


if __name__ == "__main__":
    main()
