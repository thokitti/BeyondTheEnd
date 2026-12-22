"""Key dark-iron frames: black outside + black art window -> transparent."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
FRAMES = [
    "character",
    "location",
    "item",
    "event",
    "blueprint",
]


def is_black(r: int, g: int, b: int) -> bool:
    return r <= 16 and g <= 16 and b <= 16


def flood(px, w: int, h: int, seeds: list[tuple[int, int]]) -> list[tuple[int, int]]:
    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque(seeds)
    cells: list[tuple[int, int]] = []
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or visited[y][x]:
            continue
        visited[y][x] = True
        r, g, b, _a = px[x, y]
        if not is_black(r, g, b):
            continue
        cells.append((x, y))
        q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return cells


def key_frame(src: Path) -> Image.Image:
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    px = im.load()
    out = im.copy()
    opx = out.load()

    edge_seeds = (
        [(x, 0) for x in range(w)]
        + [(x, h - 1) for x in range(w)]
        + [(0, y) for y in range(h)]
        + [(w - 1, y) for y in range(h)]
    )
    outside = flood(px, w, h, edge_seeds)
    hole = flood(px, w, h, [(w // 2, 300)])

    for x, y in outside + hole:
        opx[x, y] = (0, 0, 0, 0)

    # Punch leftover near-black fringe next to transparency.
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = opx[x, y]
            if a == 0:
                continue
            if r > 22 or g > 22 or b > 22:
                continue
            if any(
                opx[nx, ny][3] == 0
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))
            ):
                opx[x, y] = (0, 0, 0, 0)
    return out


def main() -> None:
    for name in FRAMES:
        src = ROOT / "art" / "approved" / f"frame-dark-iron-{name}-v1.png"
        keyed = key_frame(src)
        dests = [
            ROOT / "art" / "approved" / f"frame-dark-iron-{name}-v1-keyed.png",
            ROOT / "demo" / "public" / "art" / "frame" / f"frame-dark-iron-{name}-v1-keyed.png",
        ]
        runtime_src = ROOT / "demo" / "public" / "art" / "frame" / f"frame-dark-iron-{name}-v1.png"
        runtime_src.parent.mkdir(parents=True, exist_ok=True)
        Image.open(src).save(runtime_src)
        for dest in dests:
            dest.parent.mkdir(parents=True, exist_ok=True)
            keyed.save(dest)
            print("wrote", dest)

        px = keyed.load()
        w, h = keyed.size
        clear = sum(1 for y in range(0, h, 2) for x in range(0, w, 2) if px[x, y][3] < 10)
        print(name, "sample clear", clear, "corner", px[0, 0], "hole", px[w // 2, 300], "rail", px[w // 2, 10])


if __name__ == "__main__":
    main()
