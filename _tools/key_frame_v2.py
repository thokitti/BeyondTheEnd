"""Chroma-key BTE frame v2: green outside + blue art window -> transparent."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "art" / "approved" / "frame-weathered-metal-v2.png"
DESTS = [
    ROOT / "art" / "approved" / "frame-weathered-metal-v2-keyed.png",
    ROOT / "demo" / "public" / "art" / "frame" / "frame-weathered-metal-v2-keyed.png",
]


def is_green(r: int, g: int, b: int) -> bool:
    return g >= 90 and g > r + 25 and g > b + 15 and (g - max(r, b)) >= 20


def is_blue(r: int, g: int, b: int) -> bool:
    return b >= 90 and b > r + 25 and b > g + 15 and (b - max(r, g)) >= 20


def near_backdrop(r: int, g: int, b: int) -> bool:
    if is_green(r, g, b) or is_blue(r, g, b):
        return True
    # muddy green spill
    if g > 70 and g >= r and g >= b and g - min(r, b) > 15:
        return True
    return False


def main() -> None:
    src = Image.open(SRC).convert("RGBA")
    w, h = src.size
    px = src.load()
    out = Image.new("RGBA", (w, h))
    opx = out.load()

    for y in range(h):
        for x in range(w):
            r, g, b, _a = px[x, y]
            if is_green(r, g, b) or is_blue(r, g, b):
                opx[x, y] = (0, 0, 0, 0)
            else:
                opx[x, y] = (r, g, b, 255)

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
        sr, sg, sb, _sa = px[x, y]
        if not near_backdrop(sr, sg, sb):
            continue
        opx[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                q.append((nx, ny))

    # Edge despill / punch leftover green next to transparency
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = opx[x, y]
            if a == 0:
                continue
            neigh_clear = any(
                opx[nx, ny][3] == 0
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
            )
            if not neigh_clear:
                continue
            if is_green(r, g, b) or (g > r + 15 and g > b + 10 and g > 100):
                opx[x, y] = (0, 0, 0, 0)

    for d in DESTS:
        d.parent.mkdir(parents=True, exist_ok=True)
        out.save(d)
        print("wrote", d)

    clear = sum(
        1
        for y in range(0, h, 2)
        for x in range(0, w, 2)
        if opx[x, y][3] < 10
    )
    og = sum(
        1
        for y in range(h)
        for x in range(w)
        if opx[x, y][3] > 200
        and is_green(opx[x, y][0], opx[x, y][1], opx[x, y][2])
    )
    print("sample clear", clear, "opaque green left", og)
    for p in ((0, 0), (767, 512), (384, 280), (700, 10)):
        print(p, opx[p[0], p[1]])


if __name__ == "__main__":
    main()
