"""Chroma-cut seat badge pieces from the approved review sheets."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "art" / "review" / "seat-badge-ideas-v5" / "seat-badge-ideas-v5-raw.png"
DST = ROOT / "demo" / "public" / "art" / "icons"
REVIEW = ROOT / "art" / "review" / "seat-badge-ideas-v5" / "cut"
DST.mkdir(parents=True, exist_ok=True)
REVIEW.mkdir(parents=True, exist_ok=True)


def is_chroma_green(r: int, g: int, b: int) -> bool:
    if g < 55:
        return False
    if g > r + 20 and g > b + 12 and (g - max(r, b)) >= 12:
        return True
    if g >= r and g >= b and g - min(r, b) >= 25 and g > 70:
        return True
    return False


def cut(im: Image.Image) -> Image.Image:
    src = im.convert("RGBA")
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
                opx[x, y] = (255, 255, 255, 255)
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
    return out


def components(im: Image.Image) -> list[list[tuple[int, int]]]:
    w, h = im.size
    px = im.load()
    seen = [[False] * w for _ in range(h)]
    found: list[list[tuple[int, int]]] = []
    for y in range(h):
        for x in range(w):
            if seen[y][x] or px[x, y][3] == 0:
                continue
            blob: list[tuple[int, int]] = []
            q = deque([(x, y)])
            seen[y][x] = True
            while q:
                cx, cy = q.popleft()
                blob.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not seen[ny][nx] and px[nx, ny][3] > 0:
                        seen[ny][nx] = True
                        q.append((nx, ny))
            found.append(blob)
    found.sort(key=len, reverse=True)
    return found


def pad_image(im: Image.Image, pad: int = 12) -> Image.Image:
    padded = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    padded.alpha_composite(im, (pad, pad))
    return padded


def mask_from(im: Image.Image, blobs: list[list[tuple[int, int]]]) -> Image.Image:
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    px = out.load()
    for blob in blobs:
        for x, y in blob:
            px[x, y] = (255, 255, 255, 255)
    bbox = out.getbbox()
    if bbox:
        out = out.crop(bbox)
    return pad_image(out)


def recenter_arrow(im: Image.Image) -> Image.Image:
    bbox = im.getbbox()
    if not bbox:
        return im
    left, top, right, bottom = bbox
    diameter = bottom - top
    cx = left + diameter / 2
    cy = (top + bottom) / 2
    half = max(cx, im.width - cx, cy, im.height - cy)
    size = int(round(half * 2))
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    canvas.alpha_composite(im, (int(round(size / 2 - cx)), int(round(size / 2 - cy))))
    return canvas


def column_runs(im: Image.Image) -> list[tuple[int, int]]:
    w, h = im.size
    px = im.load()
    cols = []
    for x in range(w):
        hit = False
        for y in range(h):
            if px[x, y][3] > 0:
                hit = True
                break
        cols.append(hit)
    runs: list[tuple[int, int]] = []
    start = None
    for i, hit in enumerate(cols):
        if hit and start is None:
            start = i
        if not hit and start is not None:
            runs.append((start, i - 1))
            start = None
    if start is not None:
        runs.append((start, w - 1))
    return runs


def save(name: str, im: Image.Image) -> None:
    dest = DST / name
    review = REVIEW / name
    im.save(dest)
    im.save(review)
    print("wrote", name, im.size)


def main() -> None:
    sheet = cut(Image.open(SRC))
    runs = column_runs(sheet)
    if len(runs) != 4:
        raise SystemExit(f"expected 4 badge columns, got {runs}")

    pieces = []
    for x0, x1 in runs:
        crop = sheet.crop((x0, 0, x1 + 1, sheet.height))
        pieces.append(crop)

    arrow = recenter_arrow(mask_from(pieces[0], components(pieces[0])))
    crate_blobs = components(pieces[1])
    person_blobs = components(pieces[3])
    crate_ring = mask_from(pieces[1], [crate_blobs[0]])
    crate = mask_from(pieces[1], crate_blobs[1:])
    person = mask_from(pieces[3], person_blobs[1:])

    save("seat-arrow-circle.png", arrow)
    save("seat-circle.png", crate_ring)
    save("seat-crate.png", crate)
    save("seat-person.png", person)


if __name__ == "__main__":
    main()
