"""Prepare rural mat tiles and keyed blockers for the demo."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "art" / "work" / "mat-rural-v1"
DST = ROOT / "demo" / "public" / "art" / "mat" / "rural"
TILE = 512

TILES = (
    "tile-dirt-v1.png",
    "tile-dirt-v2.png",
    "tile-grass-v1.png",
    "tile-grass-v2.png",
    "tile-road-v1.png",
)
BLOCKERS = (
    "blocker-rubble-v1.png",
    "blocker-wreck-v1.png",
)


def is_chroma_green(r: int, g: int, b: int) -> bool:
    return g > 120 and g > r + 36 and g > b + 36


def quiet_tile(im: Image.Image) -> Image.Image:
    rgb = im.convert("RGB").resize((TILE, TILE), Image.Resampling.LANCZOS)
    rgb = ImageEnhance.Color(rgb).enhance(0.88)
    rgb = ImageEnhance.Contrast(rgb).enhance(0.92)
    rgb = ImageEnhance.Brightness(rgb).enhance(0.94)
    return rgb


def cut_blocker(im: Image.Image) -> Image.Image:
    src = im.convert("RGBA")
    w, h = src.size
    px = src.load()
    seen = [[False] * w for _ in range(h)]
    queue: deque[tuple[int, int]] = deque()

    def try_push(x: int, y: int) -> None:
        if x < 0 or y < 0 or x >= w or y >= h or seen[y][x]:
            return
        r, g, b, _a = px[x, y]
        if not is_chroma_green(r, g, b):
            return
        seen[y][x] = True
        queue.append((x, y))

    for x in range(w):
        try_push(x, 0)
        try_push(x, h - 1)
    for y in range(h):
        try_push(0, y)
        try_push(w - 1, y)

    while queue:
        x, y = queue.popleft()
        try_push(x + 1, y)
        try_push(x - 1, y)
        try_push(x, y + 1)
        try_push(x, y - 1)

    for _ in range(3):
        extra: list[tuple[int, int]] = []
        for y in range(h):
            for x in range(w):
                if seen[y][x]:
                    continue
                r, g, b, _a = px[x, y]
                if g <= r + 18 or g <= b + 18:
                    continue
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= nx < w and 0 <= ny < h and seen[ny][nx]:
                        extra.append((x, y))
                        break
        for x, y in extra:
            seen[y][x] = True

    out = Image.new("RGBA", (w, h))
    opx = out.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if seen[y][x]:
                opx[x, y] = (0, 0, 0, 0)
            else:
                if g > r and g > b:
                    g = max(r, b)
                opx[x, y] = (r, g, b, a)

    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    out.thumbnail((512, 512), Image.Resampling.LANCZOS)
    return out


def main() -> None:
    DST.mkdir(parents=True, exist_ok=True)
    for name in TILES:
        src = SRC / name
        if not src.exists():
            raise SystemExit(f"missing {src}")
        dest = DST / name
        quiet_tile(Image.open(src)).save(dest, "PNG")
        print(f"tile {dest}")
    for name in BLOCKERS:
        src = SRC / name
        if not src.exists():
            raise SystemExit(f"missing {src}")
        cut = cut_blocker(Image.open(src))
        dest = DST / name
        cut.save(dest, "PNG")
        print(f"blocker {dest} {cut.size}")


if __name__ == "__main__":
    main()
