"""Chroma-cut resource icons into demo/public/art/icons/ — hard transparent bg."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "art" / "review" / "icons" / "set-10"
DST = ROOT / "demo" / "public" / "art" / "icons"
DST.mkdir(parents=True, exist_ok=True)

NAMES = ("food", "metal", "fabric", "cells", "item")


def is_chroma_green(r: int, g: int, b: int) -> bool:
    # Broad green-screen catch (pure + muddy spill)
    if g < 55:
        return False
    if g > r + 20 and g > b + 12 and (g - max(r, b)) >= 12:
        return True
    # mid green screen (e.g. 32,83,16 still green-dominant)
    if g >= r and g >= b and g - min(r, b) >= 25 and g > 70:
        return True
    return False


def cut(path: Path) -> Image.Image:
    src = Image.open(path).convert("RGBA")
    w, h = src.size
    px = src.load()
    out = Image.new("RGBA", (w, h))
    opx = out.load()

    for y in range(h):
        for x in range(w):
            r, g, b, _a = px[x, y]
            if is_chroma_green(r, g, b):
                opx[x, y] = (0, 0, 0, 0)
            else:
                opx[x, y] = (r, g, b, 255)

    # Flood from borders: clear connected leftover backdrop
    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))

    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or visited[y][x]:
            continue
        visited[y][x] = True
        sr, sg, sb, _ = px[x, y]
        r, g, b, a = opx[x, y]
        if a == 0 or is_chroma_green(sr, sg, sb) or is_chroma_green(r, g, b):
            opx[x, y] = (0, 0, 0, 0)
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                    q.append((nx, ny))

    # Punch green fringe next to transparency; despill green cast on edge pixels
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = opx[x, y]
            if a == 0:
                continue
            neigh = any(
                opx[nx, ny][3] == 0
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
            )
            if not neigh:
                continue
            if is_chroma_green(r, g, b):
                opx[x, y] = (0, 0, 0, 0)
            elif g > r + 12 and g > b + 8:
                # pull green toward neutral so no light/green halo
                ng = max(r, b)
                opx[x, y] = (r, ng, b, a)

    # Tight crop to opaque content
    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)

    # Small transparent pad so CSS can inset without clipping art
    pad = 12
    padded = Image.new(
        "RGBA", (out.width + pad * 2, out.height + pad * 2), (0, 0, 0, 0)
    )
    padded.alpha_composite(out, (pad, pad))
    return padded


def main() -> None:
    for name in NAMES:
        src = SRC / f"{name}.png"
        result = cut(src)
        dest = DST / f"{name}.png"
        result.save(dest)
        # also keep a review copy
        review = ROOT / "art" / "review" / "icons" / "cut" / f"{name}.png"
        review.parent.mkdir(parents=True, exist_ok=True)
        result.save(review)
        # leftover green check
        px = result.load()
        og = sum(
            1
            for y in range(result.height)
            for x in range(result.width)
            if px[x, y][3] > 200
            and is_chroma_green(px[x, y][0], px[x, y][1], px[x, y][2])
        )
        print("wrote", dest.name, result.size, "opaque-green-left", og)


if __name__ == "__main__":
    main()
