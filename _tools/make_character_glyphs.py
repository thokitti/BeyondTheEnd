"""Printed-ink glyphs for character-card mocks.

Dark sepia ink with paper tooth. Simple silhouettes, no UI plates.
"""
from __future__ import annotations

import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "art" / "review" / "characters-v1" / "icons-v6"
OUT.mkdir(parents=True, exist_ok=True)

SIZE = 512
PAD = 30
INK = (46, 32, 22)
INK_HEALTH = (112, 42, 36)
INK_AMMO = (78, 58, 30)
INK_RATION = (70, 52, 32)


def blank() -> tuple[Image.Image, ImageDraw.ImageDraw]:
    im = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def rotate(im: Image.Image, degrees: float) -> Image.Image:
    return im.rotate(degrees, resample=Image.Resampling.BICUBIC, expand=False)


def sword_layer() -> Image.Image:
    im, d = blank()
    cx = SIZE // 2
    ink = (255, 255, 255, 255)
    d.polygon(
        [(cx, 24), (cx + 26, 86), (cx + 18, 292), (cx - 18, 292), (cx - 26, 86)],
        fill=ink,
    )
    d.polygon(
        [(cx, 96), (cx + 6, 124), (cx + 4, 268), (cx - 4, 268), (cx - 6, 124)],
        fill=(0, 0, 0, 0),
    )
    d.rounded_rectangle((cx - 58, 288, cx + 58, 318), radius=7, fill=ink)
    d.rounded_rectangle((cx - 13, 316, cx + 13, 424), radius=7, fill=ink)
    d.ellipse((cx - 20, 412, cx + 20, 454), fill=ink)
    return im


def melee() -> Image.Image:
    im = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    im.alpha_composite(rotate(sword_layer(), 36))
    im.alpha_composite(rotate(sword_layer(), -36))
    return im


def ranged() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    # Compact pistol. A long rifle collapses at card size; this keeps a square read.
    d.rounded_rectangle((78, 168, 392, 248), radius=16, fill=ink)  # slide
    d.rounded_rectangle((392, 186, 468, 230), radius=8, fill=ink)  # barrel
    d.rectangle((118, 142, 156, 172), fill=ink)  # rear sight
    d.rectangle((340, 142, 368, 172), fill=ink)  # front sight
    d.polygon([(168, 240), (292, 240), (318, 430), (214, 456), (156, 430)], fill=ink)  # grip
    d.polygon([(292, 240), (348, 240), (332, 292), (292, 292)], fill=ink)  # trigger guard top
    d.arc((248, 248, 348, 348), start=10, end=200, fill=ink, width=16)
    d.rounded_rectangle((78, 188, 118, 228), radius=8, fill=ink)  # hammer / back
    return rotate(im, -18)


def defence() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    d.polygon(
        [
            (256, 42),
            (430, 92),
            (456, 168),
            (430, 292),
            (256, 478),
            (82, 292),
            (56, 168),
            (82, 92),
        ],
        fill=ink,
    )
    # Rim cut so it reads as a shield, not a pick.
    d.polygon(
        [
            (256, 86),
            (392, 124),
            (410, 176),
            (390, 276),
            (256, 422),
            (122, 276),
            (102, 176),
            (120, 124),
        ],
        fill=(0, 0, 0, 0),
    )
    d.ellipse((214, 188, 298, 272), fill=ink)
    return im


def nature() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    # Five-lobe leaf. Busy oak teeth disappear at card size.
    d.polygon(
        [
            (256, 40),
            (318, 92),
            (392, 128),
            (348, 176),
            (404, 228),
            (332, 248),
            (348, 318),
            (256, 292),
            (164, 318),
            (180, 248),
            (108, 228),
            (164, 176),
            (120, 128),
            (194, 92),
        ],
        fill=ink,
    )
    d.polygon([(246, 286), (266, 286), (274, 468), (238, 468)], fill=ink)
    slit = Image.new("L", im.size, 0)
    sd = ImageDraw.Draw(slit)
    sd.line([(256, 78), (256, 286)], fill=255, width=10)
    sd.line([(256, 150), (196, 176)], fill=255, width=7)
    sd.line([(256, 150), (316, 176)], fill=255, width=7)
    punched = im.copy()
    punched.paste((0, 0, 0, 0), mask=slit)
    return punched


def industry() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    d.polygon(
        [
            (42, 162),
            (124, 128),
            (438, 128),
            (476, 162),
            (438, 196),
            (304, 196),
            (288, 248),
            (322, 294),
            (190, 294),
            (224, 248),
            (208, 196),
            (124, 196),
        ],
        fill=ink,
    )
    d.polygon([(162, 294), (350, 294), (378, 348), (134, 348)], fill=ink)
    d.rounded_rectangle((112, 348, 400, 394), radius=10, fill=ink)
    d.polygon([(146, 394), (196, 394), (174, 458), (122, 458)], fill=ink)
    d.polygon([(316, 394), (366, 394), (390, 458), (338, 458)], fill=ink)
    return im


def engineering() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    cx = cy = SIZE // 2
    teeth = 8
    outer, inner, hole = 198, 150, 64
    pts: list[tuple[float, float]] = []
    for i in range(teeth):
        a0 = (i / teeth) * math.tau - math.pi / 2
        a1 = ((i + 0.28) / teeth) * math.tau - math.pi / 2
        a2 = ((i + 0.50) / teeth) * math.tau - math.pi / 2
        a3 = ((i + 0.78) / teeth) * math.tau - math.pi / 2
        for ang, rad in ((a0, inner), (a1, outer), (a2, outer), (a3, inner)):
            pts.append((cx + math.cos(ang) * rad, cy + math.sin(ang) * rad))
    d.polygon(pts, fill=ink)
    d.ellipse((cx - hole, cy - hole, cx + hole, cy + hole), fill=(0, 0, 0, 0))
    d.ellipse((cx - 28, cy - 28, cx + 28, cy + 28), fill=ink)
    return im


def health() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    d.ellipse((86, 96, 268, 286), fill=ink)
    d.ellipse((244, 96, 426, 286), fill=ink)
    d.polygon([(94, 208), (418, 208), (256, 448)], fill=ink)
    return im


def ammo() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    d.polygon([(196, 118), (316, 118), (332, 168), (332, 392), (180, 392), (180, 168)], fill=ink)
    d.polygon([(196, 118), (256, 42), (316, 118)], fill=ink)
    d.rectangle((168, 392, 344, 434), fill=ink)
    d.rectangle((188, 434, 324, 462), fill=ink)
    return im


def rations() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    d.rounded_rectangle((108, 156, 404, 424), radius=26, fill=ink)
    d.ellipse((108, 112, 404, 204), fill=ink)
    d.ellipse((136, 132, 376, 188), fill=(0, 0, 0, 0))
    d.ellipse((150, 144, 362, 180), fill=ink)
    d.rectangle((108, 172, 404, 200), fill=ink)
    d.rounded_rectangle((220, 88, 292, 128), radius=10, fill=ink)
    return im


def character() -> Image.Image:
    im, d = blank()
    ink = (255, 255, 255, 255)
    d.ellipse((176, 52, 336, 212), fill=ink)
    d.pieslice((88, 226, 424, 524), start=200, end=340, fill=ink)
    d.rectangle((88, 362, 424, 434), fill=ink)
    return im


SHAPES = {
    "melee": melee,
    "ranged": ranged,
    "defence": defence,
    "nature": nature,
    "industry": industry,
    "engineering": engineering,
    "health": health,
    "ammo": ammo,
    "rations": rations,
    "character": character,
}

INKS = {
    "health": INK_HEALTH,
    "ammo": INK_AMMO,
    "rations": INK_RATION,
}


def ink_stamp(shape: Image.Image, rgb: tuple[int, int, int], seed: int) -> Image.Image:
    alpha = shape.split()[-1]
    # Close thin gaps, then give the edge a little paper bite.
    alpha = alpha.filter(ImageFilter.MaxFilter(3))
    mask = np.array(alpha, dtype=np.float32) / 255.0
    rng = np.random.default_rng(seed)
    tooth = rng.random(mask.shape).astype(np.float32)
    mask = np.clip(mask * (0.82 + 0.18 * tooth), 0.0, 1.0)
    # Soft bleed into the paper.
    bleed = Image.fromarray((mask * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(0.8))
    mask = np.maximum(mask, np.array(bleed, dtype=np.float32) / 255.0 * 0.55)

    h, w = mask.shape
    yy = np.linspace(0.0, 1.0, h, dtype=np.float32)[:, None]
    xx = np.linspace(0.0, 1.0, w, dtype=np.float32)[None, :]
    shade = 0.70 + 0.22 * (1.0 - yy) + 0.08 * (1.0 - xx)
    rgb_a = np.array(rgb, dtype=np.float32)
    color = np.clip(rgb_a * shade[..., None] + 8.0, 0, 255)

    # Same-ink letterpress: light from top-left, lip on bottom-right.
    shift = 4
    up = np.roll(mask, -shift, axis=0)
    left = np.roll(mask, -shift, axis=1)
    down = np.roll(mask, shift, axis=0)
    right = np.roll(mask, shift, axis=1)
    highlight = np.clip(mask - np.minimum(up, left), 0.0, 1.0)
    lip = np.clip(mask - np.minimum(down, right), 0.0, 1.0)
    color = np.clip(color + highlight[..., None] * 28.0 - lip[..., None] * 18.0, 0, 255)

    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[..., :3] = color.astype(np.uint8)
    rgba[..., 3] = (mask * 255.0).astype(np.uint8)
    stamped = Image.fromarray(rgba, "RGBA")

    bbox = stamped.getbbox()
    if bbox:
        stamped = stamped.crop(bbox)
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    fitted = stamped.copy()
    fitted.thumbnail((SIZE - PAD * 2, SIZE - PAD * 2), Image.Resampling.LANCZOS)
    ox = (SIZE - fitted.width) // 2
    oy = (SIZE - fitted.height) // 2
    canvas.alpha_composite(fitted, (ox, oy))
    return canvas.resize((256, 256), Image.Resampling.LANCZOS)


def main() -> None:
    for i, (name, fn) in enumerate(SHAPES.items()):
        im = ink_stamp(fn(), INKS.get(name, INK), seed=11 + i * 7)
        path = OUT / f"{name}.png"
        im.save(path)
        print("wrote", path, im.size, im.getbbox())


if __name__ == "__main__":
    main()
