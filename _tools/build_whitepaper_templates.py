"""Build blueprint.whitepaper templates from whiteprint good.

The good whiteprint is the paper master. Copper corner caps are lifted off as
individual overlays. Steel, silver, and gold caps reuse that same geometry.
"""
from __future__ import annotations

from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "demo" / "public" / "art" / "templates" / "whiteprint-good-keyed.png"
REVIEW = ROOT / "art" / "review" / "templates" / "blueprint-whitepaper-v1"
RUNTIME = ROOT / "demo" / "public" / "art" / "templates"

FACE_W, FACE_H = 768, 1024
SEATS = ("tl", "tr", "bl", "br")
METALS = ("steel", "copper", "silver", "gold")
QUALITY_METAL = {
    "crude": None,
    "plain": "steel",
    "good": "copper",
    "superior": "silver",
    "pristine": "gold",
}

SEAT_BOX = {
    "tl": (0, 0, 150, 150),
    "tr": (FACE_W - 150, 0, FACE_W, 150),
    "bl": (0, FACE_H - 150, 150, FACE_H),
    "br": (FACE_W - 150, FACE_H - 150, FACE_W, FACE_H),
}
SEAT_SEED = {
    "tl": (42, 42),
    "tr": (FACE_W - 43, 42),
    "bl": (42, FACE_H - 43),
    "br": (FACE_W - 43, FACE_H - 43),
}


def lum(rgb: np.ndarray) -> np.ndarray:
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]


def is_paper_pixel(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    L = lum(rgb)
    pale = (L >= 168) & (r >= 150) & (g >= 130)
    grid = (b > r + 12) & (b + 8 >= g) & (L >= 120) & (r < 210)
    stain = (L >= 145) & (r >= 140) & (g >= 120) & (r - b < 70) & (r - g < 40)
    interior = (L >= 150) & (b + 20 >= r) & (g + 10 >= r)
    return (alpha >= 20) & (pale | grid | stain | interior)


def is_metal_candidate(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    r = rgb[..., 0].astype(np.int16)
    g = rgb[..., 1].astype(np.int16)
    b = rgb[..., 2].astype(np.int16)
    L = lum(rgb)
    warm = (r >= g - 2) & (g >= b - 8) & ((r - b) >= 18)
    dark_groove = (L <= 55) & (r >= g - 4) & (g >= b - 10) & (r >= 18)
    copper = warm & (L <= 175) & (L >= 22) & ((r - b) >= 22)
    return (alpha >= 18) & (copper | dark_groove) & ~is_paper_pixel(rgb, alpha)


def flood(mask: np.ndarray, seed: tuple[int, int]) -> np.ndarray:
    h, w = mask.shape
    sx, sy = seed
    out = np.zeros_like(mask, dtype=bool)
    if not (0 <= sx < w and 0 <= sy < h):
        return out
    if not mask[sy, sx]:
        found = False
        for rad in range(1, 24):
            for y in range(max(0, sy - rad), min(h, sy + rad + 1)):
                for x in range(max(0, sx - rad), min(w, sx + rad + 1)):
                    if mask[y, x]:
                        sx, sy = x, y
                        found = True
                        break
                if found:
                    break
            if found:
                break
        if not found:
            return out
    q = deque([(sx, sy)])
    out[sy, sx] = True
    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and mask[ny, nx] and not out[ny, nx]:
                out[ny, nx] = True
                q.append((nx, ny))
    return out


def dilate(mask: np.ndarray, radius: int) -> np.ndarray:
    if radius <= 0:
        return mask
    img = Image.fromarray((mask.astype(np.uint8) * 255), mode="L")
    img = img.filter(ImageFilter.MaxFilter(radius * 2 + 1))
    return np.array(img) > 0


def erode(mask: np.ndarray, radius: int) -> np.ndarray:
    if radius <= 0:
        return mask
    img = Image.fromarray((mask.astype(np.uint8) * 255), mode="L")
    img = img.filter(ImageFilter.MinFilter(radius * 2 + 1))
    return np.array(img) > 0


def extract_corner_masks(rgba: np.ndarray) -> dict[str, np.ndarray]:
    rgb = rgba[..., :3]
    alpha = rgba[..., 3]
    candidates = is_metal_candidate(rgb, alpha)
    masks: dict[str, np.ndarray] = {}
    for seat in SEATS:
        x0, y0, x1, y1 = SEAT_BOX[seat]
        window = np.zeros(candidates.shape, dtype=bool)
        window[y0:y1, x0:x1] = True
        local = candidates & window
        grown = flood(local, SEAT_SEED[seat])
        fringe = dilate(grown, 2) & window & (alpha >= 12) & ~is_paper_pixel(rgb, alpha)
        masks[seat] = grown | fringe
    return masks


def corner_overlay(rgba: np.ndarray, mask: np.ndarray) -> np.ndarray:
    alpha = rgba[..., 3].astype(np.float32)
    paper = is_paper_pixel(rgba[..., :3], rgba[..., 3])
    L = lum(rgba[..., :3])
    r = rgba[..., 0].astype(np.float32)
    b = rgba[..., 2].astype(np.float32)
    metalness = np.clip(((r - b) - 8.0) / 40.0, 0.0, 1.0)
    metalness = np.where(L < 60, np.maximum(metalness, 0.7), metalness)
    metalness = np.where(paper, 0.0, metalness)
    core = erode(mask, 1)
    edge = mask & ~core
    out_a = np.zeros(mask.shape, dtype=np.float32)
    out_a[core] = alpha[core]
    out_a[edge] = alpha[edge] * np.clip(metalness[edge] * 1.15, 0.0, 1.0)
    out = np.zeros_like(rgba)
    out[..., :3] = rgba[..., :3]
    out[..., 3] = np.clip(out_a, 0, 255).astype(np.uint8)
    out[out[..., 3] == 0] = 0
    return out


GRID_X = (59, 138, 384, 629, 707)
GRID_Y = (58, 192, 288, 510, 559, 782, 943)


def nearest_known_fill(rgba: np.ndarray, hole: np.ndarray, known: np.ndarray) -> np.ndarray:
    """Seed hole pixels from the nearest known paper color."""
    h, w = hole.shape
    out = rgba.copy()
    dist = np.full((h, w), 1_000_000, dtype=np.int32)
    src_x = np.full((h, w), -1, dtype=np.int32)
    src_y = np.full((h, w), -1, dtype=np.int32)
    q: deque[tuple[int, int]] = deque()
    ys, xs = np.where(known)
    for y, x in zip(ys.tolist(), xs.tolist()):
        dist[y, x] = 0
        src_x[y, x] = x
        src_y[y, x] = y
        q.append((x, y))
    while q:
        x, y = q.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and dist[ny, nx] > dist[y, x] + 1:
                dist[ny, nx] = dist[y, x] + 1
                src_x[ny, nx] = src_x[y, x]
                src_y[ny, nx] = src_y[y, x]
                q.append((nx, ny))
    fill = hole & (src_x >= 0)
    out[fill, :3] = rgba[src_y[fill], src_x[fill], :3]
    out[fill, 3] = 255
    return out


def restore_grid(rgba: np.ndarray, hole: np.ndarray, original: np.ndarray) -> np.ndarray:
    out = rgba.copy()
    h, w = hole.shape
    grid_rgb = np.array([132, 154, 172], dtype=np.uint8)
    # Prefer a real grid sample from the original sheet.
    for x in GRID_X:
        sample = original[400, x]
        if sample[3] >= 200:
            grid_rgb = sample[:3]
            break
    for x in GRID_X:
        for dx in (-1, 0, 1):
            xx = x + dx
            if not (0 <= xx < w):
                continue
            hit = hole[:, xx]
            if dx == 0:
                out[hit, xx, :3] = grid_rgb
            else:
                out[hit, xx, :3] = (
                    0.55 * out[hit, xx, :3].astype(np.float32) + 0.45 * grid_rgb
                ).astype(np.uint8)
    for y in GRID_Y:
        for dy in (-1, 0, 1):
            yy = y + dy
            if not (0 <= yy < h):
                continue
            hit = hole[yy]
            if dy == 0:
                out[yy, hit, :3] = grid_rgb
            else:
                out[yy, hit, :3] = (
                    0.55 * out[yy, hit, :3].astype(np.float32) + 0.45 * grid_rgb
                ).astype(np.uint8)
    return out


def inpaint_paper(rgba: np.ndarray, hole: np.ndarray) -> np.ndarray:
    alpha = rgba[..., 3]
    known = (~hole) & (alpha >= 180) & is_paper_pixel(rgba[..., :3], alpha)
    seeded = nearest_known_fill(rgba, hole, known)
    work = seeded[..., :3].astype(np.float32)
    for _ in range(28):
        blur = np.array(
            Image.fromarray(np.clip(work, 0, 255).astype(np.uint8), "RGB").filter(
                ImageFilter.BoxBlur(1)
            ),
            dtype=np.float32,
        )
        work[hole] = blur[hole]
        work[known] = rgba[..., :3][known]
    out = seeded.copy()
    out[..., :3] = np.clip(work, 0, 255).astype(np.uint8)
    return restore_grid(out, hole, rgba)


def median_edge(values: list[int | None], fallback: int) -> int:
    nums = [v for v in values if v is not None]
    if not nums:
        return fallback
    return int(np.median(nums))


def reconstruct_blank_paper(rgba: np.ndarray, masks: dict[str, np.ndarray]) -> np.ndarray:
    rgb = rgba[..., :3]
    alpha = rgba[..., 3]
    h, w = alpha.shape

    hole = np.zeros((h, w), dtype=bool)
    L = lum(rgb)
    for seat, mask in masks.items():
        hole |= dilate(mask, 6)
        x0, y0, x1, y1 = SEAT_BOX[seat]
        window = np.zeros((h, w), dtype=bool)
        window[y0:y1, x0:x1] = True
        residue = window & (alpha >= 18) & ~is_paper_pixel(rgb, alpha)
        hole |= residue
        # Cap contact shadows sit on the paper just inside the metal.
        local_paper = window & (alpha >= 180) & is_paper_pixel(rgb, alpha) & ~dilate(mask, 10)
        if local_paper.any():
            paper_L = float(np.median(L[local_paper]))
            shadow = window & (alpha >= 40) & (L < paper_L - 18)
            hole |= shadow

    filled = inpaint_paper(rgba, hole)

    def edge_left(y: int) -> int | None:
        xs = np.where((alpha[y] >= 40) & ~hole[y])[0]
        return int(xs[0]) if len(xs) else None

    def edge_right(y: int) -> int | None:
        xs = np.where((alpha[y] >= 40) & ~hole[y])[0]
        return int(xs[-1]) if len(xs) else None

    def edge_top(x: int) -> int | None:
        ys = np.where((alpha[:, x] >= 40) & ~hole[:, x])[0]
        return int(ys[0]) if len(ys) else None

    def edge_bot(x: int) -> int | None:
        ys = np.where((alpha[:, x] >= 40) & ~hole[:, x])[0]
        return int(ys[-1]) if len(ys) else None

    left = median_edge([edge_left(y) for y in range(170, 260)], 32)
    right = median_edge([edge_right(y) for y in range(170, 260)], w - 33)
    top = median_edge([edge_top(x) for x in range(170, 260)], 33)
    bot = median_edge([edge_bot(x) for x in range(170, 260)], h - 33)
    radius = 18

    paper_alpha = np.zeros((h, w), dtype=np.uint8)
    # Keep original paper silhouette away from the caps.
    keep = (alpha >= 12) & ~hole
    paper_alpha[keep] = alpha[keep]

    yy, xx = np.mgrid[0:h, 0:w]
    inside = (xx >= left) & (xx <= right) & (yy >= top) & (yy <= bot)

    def cut_corner(cx: int, cy: int, qx: np.ndarray, qy: np.ndarray) -> np.ndarray:
        dx = np.maximum(0, qx)
        dy = np.maximum(0, qy)
        return (dx * dx + dy * dy) <= radius * radius

    # Round the four paper corners so they sit inside the later metal caps.
    tl = (xx < left + radius) & (yy < top + radius)
    inside[tl] &= cut_corner(left + radius, top + radius, left + radius - xx[tl], top + radius - yy[tl])
    tr = (xx > right - radius) & (yy < top + radius)
    inside[tr] &= cut_corner(right - radius, top + radius, xx[tr] - (right - radius), top + radius - yy[tr])
    bl = (xx < left + radius) & (yy > bot - radius)
    inside[bl] &= cut_corner(left + radius, bot - radius, left + radius - xx[bl], yy[bl] - (bot - radius))
    br = (xx > right - radius) & (yy > bot - radius)
    inside[br] &= cut_corner(right - radius, bot - radius, xx[br] - (right - radius), yy[br] - (bot - radius))

    # Fill reconstructed corner paper, including the seats the caps covered.
    corner_fill = hole | ((alpha < 12) & inside)
    need = inside & ((paper_alpha < 12) | hole)
    paper_alpha[need] = 255

    # Soft fringe on reconstructed corners.
    fringe = dilate(need, 1) & inside & (paper_alpha < 12)
    paper_alpha[fringe] = 160

    out = filled.copy()
    out[..., 3] = paper_alpha

    # Copy a worn rim from the neighboring sheet edge onto reconstructed corners.
    rim = inside & ~erode(inside, 2)
    rim_ys, rim_xs = np.where(rim & hole)
    for y, x in zip(rim_ys.tolist(), rim_xs.tolist()):
        if y < 160:
            sy, sx = top + 2, int(np.clip(x, left + 40, right - 40))
        elif y > h - 160:
            sy, sx = bot - 2, int(np.clip(x, left + 40, right - 40))
        elif x < 160:
            sy, sx = int(np.clip(y, top + 40, bot - 40)), left + 2
        else:
            sy, sx = int(np.clip(y, top + 40, bot - 40)), right - 2
        if rgba[sy, sx, 3] >= 180:
            out[y, x, :3] = rgba[sy, sx, :3]
    out[out[..., 3] < 8] = 0
    return out


def recolor_metal(overlay: np.ndarray, metal: str) -> np.ndarray:
    if metal == "copper":
        return overlay.copy()
    out = overlay.copy()
    rgb = out[..., :3].astype(np.float32)
    a = out[..., 3]
    mask = a > 0
    if not mask.any():
        return out
    L = lum(rgb)
    metal_L = L[mask]
    lo = float(np.percentile(metal_L, 8))
    hi = float(np.percentile(metal_L, 96))
    span = max(8.0, hi - lo)
    shade = np.clip((L - lo) / span, 0.0, 1.0)

    if metal == "steel":
        base = np.array([78.0, 80.0, 84.0])
        hi_c = np.array([176.0, 178.0, 182.0])
    elif metal == "silver":
        base = np.array([168.0, 172.0, 178.0])
        hi_c = np.array([246.0, 248.0, 250.0])
    elif metal == "gold":
        base = np.array([132.0, 96.0, 28.0])
        hi_c = np.array([242.0, 206.0, 78.0])
    else:
        raise ValueError(metal)

    mapped = base + (hi_c - base) * shade[..., None]
    rgb[mask] = mapped[mask]
    out[..., :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    return out


def crop_opaque(overlay: np.ndarray, pad: int = 4) -> np.ndarray:
    ys, xs = np.where(overlay[..., 3] > 8)
    if len(xs) == 0:
        return overlay
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(FACE_W, int(xs.max()) + pad + 1)
    y1 = min(FACE_H, int(ys.max()) + pad + 1)
    return overlay[y0:y1, x0:x1]


def compose(paper: np.ndarray, corners: list[np.ndarray]) -> np.ndarray:
    face = Image.fromarray(paper, "RGBA")
    for corner in corners:
        face.alpha_composite(Image.fromarray(corner, "RGBA"))
    return np.array(face)


def save_png(arr: np.ndarray, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(arr, "RGBA").save(path)


def contact_sheet(faces: list[np.ndarray]) -> Image.Image:
    slot_w, slot_h = 288, 384
    pad = 18
    sheet = Image.new("RGBA", (pad + len(faces) * (slot_w + pad), slot_h + 48), (18, 20, 18, 255))
    for i, face in enumerate(faces):
        thumb = Image.fromarray(face, "RGBA").resize((slot_w, slot_h), Image.Resampling.LANCZOS)
        x = pad + i * (slot_w + pad)
        sheet.alpha_composite(thumb, (x, 28))
    return sheet.convert("RGB")


def main() -> None:
    src = np.array(Image.open(SRC).convert("RGBA"))
    masks = extract_corner_masks(src)
    copper = {seat: corner_overlay(src, masks[seat]) for seat in SEATS}
    paper = reconstruct_blank_paper(src, masks)

    REVIEW.mkdir(parents=True, exist_ok=True)
    RUNTIME.mkdir(parents=True, exist_ok=True)

    save_png(paper, REVIEW / "whitepaper-keyed.png")
    save_png(paper, RUNTIME / "whitepaper-keyed.png")

    overlays: dict[tuple[str, str], np.ndarray] = {}
    for metal in METALS:
        for seat in SEATS:
            overlay = recolor_metal(copper[seat], metal)
            overlays[(metal, seat)] = overlay
            crop = crop_opaque(overlay)
            save_png(overlay, REVIEW / f"whitepaper-corner-{metal}-{seat}.png")
            save_png(overlay, RUNTIME / f"whitepaper-corner-{metal}-{seat}.png")
            save_png(crop, REVIEW / f"whitepaper-corner-{metal}-{seat}-crop.png")
            save_png(crop, RUNTIME / f"whitepaper-corner-{metal}-{seat}-crop.png")
            print(metal, seat, "opaque", int((overlay[..., 3] > 8).sum()))

    faces = []
    for quality, metal in QUALITY_METAL.items():
        corners = [] if metal is None else [overlays[(metal, seat)] for seat in SEATS]
        face = compose(paper, corners)
        faces.append(face)
        save_png(face, REVIEW / f"whitepaper-{quality}-keyed.png")
        print("face", quality, metal)

    contact_sheet(faces).save(REVIEW / "sheet-whitepaper-quality.png")
    print("wrote", REVIEW)


if __name__ == "__main__":
    main()
