"""Compose BTE starter Location card mocks: frame + plate + icon rules strip."""
from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
APPROVED = ROOT / "art" / "approved"
ICONS = ROOT / "art" / "review" / "icons" / "set-10"
OUT = ROOT / "art" / "review" / "cards"
OUT.mkdir(parents=True, exist_ok=True)

# Frame chroma
GREEN = (0, 255, 0)
BLUE = (0, 0, 255)
# Measured blue art window on 768x1024 frame
ART_BOX = (72, 68, 696, 556)  # left, top, right, bottom

ICON_FILES = {
    "food": ICONS / "food.png",
    "metal": ICONS / "metal.png",
    "fabric": ICONS / "fabric.png",
    "cells": ICONS / "cells.png",
    "item": ICONS / "item.png",
}

CARDS = [
    {
        "id": "rural",
        "name": "RURAL",
        "plate": APPROVED / "plate-rural-krea-style-v1.png",
        "always": [("food", 2)],
        "bonus": [
            (70, None, "—"),
            (15, "fabric", "×1"),
            (15, "item", "?"),
        ],
        "never": [("cells",), ("metal",)],
    },
    {
        "id": "suburbs",
        "name": "SUBURBS",
        "plate": APPROVED / "plate-suburbs-krea-style-v1.png",
        "always": [("food", 1), ("fabric", 1)],
        "bonus": [
            (55, None, "—"),
            (15, "food", "×1"),
            (15, "metal", "×1"),
            (15, "item", "?"),
        ],
        "never": [],
    },
    {
        "id": "city",
        "name": "CITY",
        "plate": APPROVED / "plate-city-krea-style-v1.png",
        "always": [("metal", 2)],
        "bonus": [
            (50, None, "—"),
            (15, "metal", "×1"),
            (15, "food", "×1"),
            (10, "cells", "×1"),
            (10, "item", "?"),
        ],
        "never": [],
    },
]


def key_chroma(im: Image.Image, target, tol: int = 55) -> Image.Image:
    im = im.convert("RGBA")
    px = im.load()
    tr, tg, tb = target
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if abs(r - tr) <= tol and abs(g - tg) <= tol and abs(b - tb) <= tol:
                px[x, y] = (r, g, b, 0)
    return im


def cut_icon(path: Path, size: int) -> Image.Image:
    im = Image.open(path).convert("RGBA")
    # key near-green background
    px = im.load()
    w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            # chroma greens (bright and mid)
            if g > 90 and g > r + 35 and g > b + 25:
                px[x, y] = (r, g, b, 0)
    # trim transparent
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
    im.thumbnail((size, size), Image.Resampling.LANCZOS)
    # pad to square
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    ox = (size - im.width) // 2
    oy = (size - im.height) // 2
    canvas.alpha_composite(im, (ox, oy))
    return canvas


def try_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = [
        "C:/Windows/Fonts/segoeuib.ttf" if bold else "C:/Windows/Fonts/segoeui.ttf",
        "C:/Windows/Fonts/arialbd.ttf" if bold else "C:/Windows/Fonts/arial.ttf",
        "C:/Windows/Fonts/calibrib.ttf" if bold else "C:/Windows/Fonts/calibri.ttf",
    ]
    for c in candidates:
        try:
            return ImageFont.truetype(c, size)
        except OSError:
            continue
    return ImageFont.load_default()


def draw_icon_chip(draw: ImageDraw.ImageDraw, base: Image.Image, icon: Image.Image, xy, count: int | None, fonts):
    x, y = xy
    base.alpha_composite(icon, (x, y))
    if count is not None:
        label = f"×{count}"
        tx = x + icon.width - 2
        ty = y + icon.height - fonts["chip"].size - 2
        # outline
        for dx, dy in ((-1,0),(1,0),(0,-1),(0,1),(-1,-1),(1,1)):
            draw.text((tx + dx, ty + dy), label, font=fonts["chip"], fill=(0, 0, 0, 220))
        draw.text((tx, ty), label, font=fonts["chip"], fill=(245, 236, 210, 255))


def compose(card: dict) -> Image.Image:
    frame = Image.open(APPROVED / "frame-weathered-metal-v1.png").convert("RGBA")
    plate = Image.open(card["plate"]).convert("RGB")

    # Card canvas slightly larger so green-keyed frame sits with margin
    W, H = frame.size
    canvas = Image.new("RGBA", (W, H), (18, 20, 22, 255))

    # Fit plate into art window
    aw = ART_BOX[2] - ART_BOX[0]
    ah = ART_BOX[3] - ART_BOX[1]
    fitted = plate.copy()
    fitted = fitted.resize((aw, ah), Image.Resampling.LANCZOS)
    canvas.paste(fitted, (ART_BOX[0], ART_BOX[1]))

    # Key green outside + blue window on frame, then overlay
    keyed = key_chroma(frame, GREEN, tol=70)
    keyed = key_chroma(keyed, BLUE, tol=70)
    canvas.alpha_composite(keyed)

    draw = ImageDraw.Draw(canvas)
    fonts = {
        "title": try_font(42, bold=True),
        "label": try_font(18, bold=True),
        "body": try_font(16, bold=False),
        "chip": try_font(18, bold=True),
        "pct": try_font(15, bold=True),
    }

    # Rules panel lives in lower parchment area ~ y 600-980
    panel_top = 590
    left = 90
    right = W - 90

    # Name
    draw.text((left, panel_top), card["name"], font=fonts["title"], fill=(28, 24, 18, 255))

    # External tag
    draw.text((left, panel_top + 48), "LOCATION · EXTERNAL", font=fonts["label"], fill=(90, 70, 40, 255))

    # Input -> Output row
    y = panel_top + 78
    draw.text((left, y), "IN", font=fonts["label"], fill=(90, 70, 40, 255))
    # empty input placeholder
    box = [left + 36, y - 2, left + 36 + 44, y - 2 + 44]
    draw.rounded_rectangle(box, radius=6, outline=(120, 100, 70, 180), width=2)
    draw.text((box[0] + 14, box[1] + 10), "—", font=fonts["body"], fill=(120, 100, 70, 200))

    arrow_x = left + 95
    draw.text((arrow_x, y + 8), "→", font=fonts["title"], fill=(40, 32, 22, 255))

    draw.text((arrow_x + 50, y), "OUT", font=fonts["label"], fill=(90, 70, 40, 255))

    icon_cache = {k: cut_icon(p, 52) for k, p in ICON_FILES.items()}
    ox = arrow_x + 100
    for key, count in card["always"]:
        draw_icon_chip(draw, canvas, icon_cache[key], (ox, y - 6), count, fonts)
        ox += 64

    # Bonus table
    y = panel_top + 145
    draw.text((left, y), "BONUS", font=fonts["label"], fill=(90, 70, 40, 255))
    y += 24
    small = {k: cut_icon(p, 34) for k, p in ICON_FILES.items()}
    for pct, key, suffix in card["bonus"]:
        draw.text((left, y + 6), f"{pct}%", font=fonts["pct"], fill=(40, 32, 22, 255))
        if key is None:
            draw.text((left + 58, y + 6), "—", font=fonts["body"], fill=(90, 70, 40, 220))
        else:
            canvas.alpha_composite(small[key], (left + 58, y))
            if suffix:
                draw.text((left + 100, y + 6), suffix, font=fonts["body"], fill=(40, 32, 22, 255))
        y += 40

    # Never line
    if card["never"]:
        draw.text((left, y + 4), "NEVER", font=fonts["label"], fill=(120, 50, 40, 255))
        nx = left + 70
        for keys in card["never"]:
            for k in keys:
                ico = small[k].copy()
                # red X overlay
                canvas.alpha_composite(ico, (nx, y))
                d2 = ImageDraw.Draw(canvas)
                d2.line((nx + 4, y + 4, nx + 30, y + 30), fill=(180, 40, 30, 230), width=3)
                d2.line((nx + 30, y + 4, nx + 4, y + 30), fill=(180, 40, 30, 230), width=3)
                nx += 42

    return canvas


def main():
    paths = []
    for card in CARDS:
        im = compose(card)
        path = OUT / f"mock-{card['id']}.png"
        im.save(path)
        paths.append(path)
        print("wrote", path, im.size)
    # contact sheet
    imgs = [Image.open(p).convert("RGBA") for p in paths]
    pad = 24
    tw = sum(i.width for i in imgs) + pad * (len(imgs) + 1)
    th = max(i.height for i in imgs) + pad * 2
    sheet = Image.new("RGBA", (tw, th), (12, 14, 16, 255))
    x = pad
    for im in imgs:
        sheet.alpha_composite(im, (x, pad))
        x += im.width + pad
    sheet_path = OUT / "mock-starters-sheet.png"
    sheet.save(sheet_path)
    print("wrote", sheet_path)


if __name__ == "__main__":
    main()
