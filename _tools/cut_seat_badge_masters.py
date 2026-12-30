"""Export seat-badge masters to matching 1024 squares."""
from __future__ import annotations

from collections import deque
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ARROW_SRC = ROOT / "art" / "review" / "seat-badge-ideas-v5" / "seat-badge-ideas-v5-raw.png"
ICON_SRC = ROOT / "art" / "review" / "seat-badge-masters-v1" / "seat-badge-masters-v1-edit-raw.png"
DST = ROOT / "demo" / "public" / "art" / "icons"
REVIEW = ROOT / "art" / "review" / "seat-badge-masters-v1" / "cut"
MASTER = 1024
PAD = 96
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
            opx[x, y] = (0, 0, 0, 0) if is_chroma_green(r, g, b) else (255, 255, 255, 255)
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
        _r, _g, _b, a = opx[x, y]
        if a == 0 or is_chroma_green(sr, sg, sb):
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


def mask_from(im: Image.Image, blobs: list[list[tuple[int, int]]]) -> Image.Image:
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    px = out.load()
    for blob in blobs:
        for x, y in blob:
            px[x, y] = (255, 255, 255, 255)
    return out


def column_runs(im: Image.Image) -> list[tuple[int, int]]:
    w, h = im.size
    px = im.load()
    cols = [any(px[x, y][3] > 0 for y in range(h)) for x in range(w)]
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


def harden(im: Image.Image) -> Image.Image:
    out = im.convert("RGBA")
    px = out.load()
    w, h = out.size
    for y in range(h):
        for x in range(w):
            _r, _g, _b, a = px[x, y]
            px[x, y] = (255, 255, 255, 255) if a >= 128 else (0, 0, 0, 0)
    return out


def fit_on_master(im: Image.Image, target: int) -> Image.Image:
    bbox = im.getbbox()
    if not bbox:
        raise SystemExit("empty master")
    cropped = im.crop(bbox)
    scale = target / max(cropped.width, cropped.height)
    size = (
        max(1, int(round(cropped.width * scale))),
        max(1, int(round(cropped.height * scale))),
    )
    resized = harden(cropped.resize(size, Image.Resampling.NEAREST))
    canvas = Image.new("RGBA", (MASTER, MASTER), (0, 0, 0, 0))
    canvas.alpha_composite(
        resized,
        ((MASTER - resized.width) // 2, (MASTER - resized.height) // 2),
    )
    return canvas


def place_arrow(im: Image.Image) -> tuple[Image.Image, float]:
    bbox = im.getbbox()
    if not bbox:
        raise SystemExit("empty arrow")
    left, top, right, bottom = bbox
    diameter = bottom - top
    cx = left + diameter / 2
    cy = (top + bottom) / 2
    target_width = MASTER - PAD * 2
    scale = target_width / (right - left)
    target_diameter = diameter * scale
    resized = harden(
        im.resize(
            (max(1, int(round(im.width * scale))), max(1, int(round(im.height * scale)))),
            Image.Resampling.NEAREST,
        )
    )
    canvas = Image.new("RGBA", (MASTER, MASTER), (0, 0, 0, 0))
    canvas.alpha_composite(
        resized,
        (
            int(round(MASTER / 2 - cx * scale)),
            int(round(MASTER / 2 - cy * scale)),
        ),
    )
    inner = target_diameter * 0.58
    return canvas, inner, target_diameter


def circle_from_arrow(arrow: Image.Image, diameter: float) -> Image.Image:
    src = arrow.load()
    cx = MASTER / 2.0
    cy = MASTER / 2.0
    outer = diameter / 2.0
    # Measure the clean left half of the ring so the head join is not used.
    samples: list[float] = []
    for y in range(MASTER):
        for x in range(int(cx)):
            if src[x, y][3] == 0:
                continue
            samples.append(((x - cx) ** 2 + (y - cy) ** 2) ** 0.5)
    if not samples:
        raise SystemExit("empty circle stroke")
    inner = min(samples)
    outer = max(samples)
    out = Image.new("RGBA", arrow.size, (0, 0, 0, 0))
    px = out.load()
    pad = 1.25
    inner_sq = max(0.0, inner - pad) ** 2
    outer_sq = (outer + pad) ** 2
    for y in range(MASTER):
        for x in range(MASTER):
            dist_sq = (x - cx) ** 2 + (y - cy) ** 2
            if inner_sq <= dist_sq <= outer_sq:
                px[x, y] = (255, 255, 255, 255)
    return out


def save(name: str, im: Image.Image) -> None:
    dest = DST / name
    review = REVIEW / name
    im.save(dest)
    im.save(review)
    print("wrote", name, im.size, im.getbbox())


def main() -> None:
    arrow_sheet = cut(Image.open(ARROW_SRC))
    icon_sheet = cut(Image.open(ICON_SRC))
    arrow_runs = column_runs(arrow_sheet)
    icon_runs = column_runs(icon_sheet)
    if len(arrow_runs) < 1:
        raise SystemExit("missing arrow column")
    if len(icon_runs) != 4:
        raise SystemExit(f"expected 4 icon columns, got {icon_runs}")

    ax0, ax1 = arrow_runs[0]
    arrow_piece = arrow_sheet.crop((ax0, 0, ax1 + 1, arrow_sheet.height))
    icon_pieces = [icon_sheet.crop((x0, 0, x1 + 1, icon_sheet.height)) for x0, x1 in icon_runs]
    crate_blobs = components(icon_pieces[1])
    person_blobs = components(icon_pieces[2])

    arrow, inner, diameter = place_arrow(mask_from(arrow_piece, components(arrow_piece)))
    crate = fit_on_master(mask_from(icon_pieces[1], crate_blobs[1:]), int(round(inner * 0.92)))
    person = fit_on_master(mask_from(icon_pieces[2], person_blobs[1:]), int(round(inner * 0.92)))
    slash = fit_on_master(mask_from(icon_pieces[3], components(icon_pieces[3])), int(round(inner)))
    circle = circle_from_arrow(arrow, diameter)

    disk = Image.new("RGBA", (MASTER, MASTER), (0, 0, 0, 0))
    disk_px = disk.load()
    fill_r = inner + 8.0
    fill_sq = fill_r * fill_r
    cx = cy = (MASTER - 1) * 0.5
    for y in range(MASTER):
        for x in range(MASTER):
            if (x - cx) ** 2 + (y - cy) ** 2 <= fill_sq:
                disk_px[x, y] = (255, 255, 255, 255)

    save("seat-arrow-circle.png", arrow)
    save("seat-circle.png", circle)
    save("seat-disk.png", disk)
    save("seat-crate.png", crate)
    save("seat-person.png", person)
    save("seat-none.png", slash)

    def preview(name: str, ring: Image.Image, icon: Image.Image) -> None:
        canvas = Image.new("RGBA", (MASTER, MASTER), (24, 24, 24, 255))
        canvas.alpha_composite(disk)
        canvas.alpha_composite(ring)
        canvas.alpha_composite(icon)
        canvas.save(REVIEW / name)

    preview("preview-crate.png", arrow, crate)
    preview("preview-person.png", arrow, person)
    preview("preview-none.png", circle, slash)
    print("inner", round(inner, 1))


if __name__ == "__main__":
    main()
