"""Prepare Ruin Apron mat layers: unique concrete plate, keyed overlays, extracted pieces."""
from __future__ import annotations

from collections import deque
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC_V3 = ROOT / "art" / "work" / "apron-layers-v3"
SRC_V6 = ROOT / "art" / "work" / "apron-layers-v6"
SRC_V7 = ROOT / "art" / "work" / "apron-layers-v7"
SRC_V8 = ROOT / "art" / "work" / "apron-layers-v8"
DST = ROOT / "demo" / "public" / "art" / "mat" / "apron"
REVIEW = ROOT / "art" / "review" / "apron-layers-v8"
SIZE = 1536
BASE_SIZE = 2048
CELL_X = 1.7
CELL_Z = 2.2
MAP_RANGE = 8
PLATE_PX = 128


def flatten_illumination(arr: np.ndarray) -> np.ndarray:
    """Lift vignette so crops from the plate do not stamp dark corners."""
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")
    blur = np.asarray(img.filter(ImageFilter.GaussianBlur(radius=92)), dtype=np.float32)
    blur = np.maximum(blur, 8.0)
    mean = arr.reshape(-1, 3).mean(axis=0)
    gain = np.clip(mean / blur, 0.74, 1.36)
    return np.clip(arr * gain, 0, 255)


def quiet_base(im: Image.Image) -> Image.Image:
    rgb = im.convert("RGB").resize((BASE_SIZE, BASE_SIZE), Image.Resampling.LANCZOS)
    rgb = ImageEnhance.Color(rgb).enhance(0.90)
    rgb = ImageEnhance.Contrast(rgb).enhance(1.04)
    rgb = ImageEnhance.Brightness(rgb).enhance(0.94)
    arr = np.asarray(rgb, dtype=np.float32)
    arr = flatten_illumination(arr)
    # Cool industrial grey, closer to a loading apron than sand or olive.
    luma = arr.mean(axis=2, keepdims=True)
    arr = luma * 0.42 + arr * 0.58
    arr *= np.array([0.97, 0.98, 1.00], dtype=np.float32)
    arr = arr * 0.90 + np.array([10.0, 10.5, 11.0], dtype=np.float32)
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB")


def smoothstep(t: np.ndarray) -> np.ndarray:
    t = np.clip(t, 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def blend_opposite_edges(arr: np.ndarray, band: int) -> np.ndarray:
    """Match opposite borders without painting a dark cross through the interior."""
    out = arr.copy()
    h, w, _ = out.shape
    fade = 0.5 * (1.0 - smoothstep(np.arange(band, dtype=np.float32) / max(band, 1)))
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
    src = np.asarray(quiet_base(im), dtype=np.float32)
    healed = blend_opposite_edges(src, 48)
    return Image.fromarray(np.clip(healed, 0, 255).astype(np.uint8), "RGB")


def hash01(ix: int, iz: int, salt: int = 0) -> float:
    n = np.sin(ix * 127.1 + iz * 311.7 + salt * 74.7) * 43758.5453
    return float(n - np.floor(n))


def apply_macro_wear(plate: np.ndarray) -> np.ndarray:
    """Low-frequency dirt so a unique plate does not read as a repeating stamp."""
    h, w, _ = plate.shape
    yy, xx = np.mgrid[0:h, 0:w]
    nx = xx.astype(np.float32) / max(w - 1, 1)
    ny = yy.astype(np.float32) / max(h - 1, 1)
    wear = (
        0.55 * np.sin(nx * 5.1 + ny * 2.4)
        + 0.32 * np.sin(nx * 11.2 - ny * 7.6)
        + 0.22 * np.sin((nx + ny) * 16.4)
        + 0.14 * np.sin(nx * 23.0 + ny * 13.0)
    )
    wear = (wear - wear.min()) / max(float(wear.max() - wear.min()), 1e-4)
    shade = 0.93 + wear * 0.09
    dirt = np.stack(
        [
            10.0 * (1.0 - wear),
            8.0 * (1.0 - wear),
            5.0 * (1.0 - wear),
        ],
        axis=2,
    )
    out = plate * shade[:, :, None] - dirt * 0.18
    return np.clip(out, 0, 255)


def paint_slab_joints(plate: np.ndarray) -> np.ndarray:
    """Broken expansion seams. Keep a poured apron, not a bathroom tile grid."""
    h, w, _ = plate.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    warp_x = 11.0 * np.sin(yy * 0.007) + 6.5 * np.sin(yy * 0.019 + 1.7)
    warp_y = 12.0 * np.sin(xx * 0.006) + 5.4 * np.cos(xx * 0.017 + 0.8)
    pitch_x = 3.35 * CELL_X * PLATE_PX
    pitch_y = 3.15 * CELL_Z * PLATE_PX
    dx = np.abs(((xx + warp_x) % pitch_x) - pitch_x * 0.5)
    dy = np.abs(((yy + warp_y) % pitch_y) - pitch_y * 0.5)
    # Break seams into worn runs so they never close a full tile.
    run_x = 0.42 + 0.58 * (0.5 + 0.5 * np.sin(yy * 0.021 + xx * 0.004))
    run_y = 0.42 + 0.58 * (0.5 + 0.5 * np.sin(xx * 0.018 - yy * 0.005 + 1.1))
    skip_x = (np.sin(yy * 0.013 + 0.6) > -0.15).astype(np.float32)
    skip_y = (np.sin(xx * 0.011 - 0.4) > -0.05).astype(np.float32)
    joint_x = np.clip(1.0 - dx / 2.0, 0.0, 1.0) * run_x * skip_x
    joint_y = np.clip(1.0 - dy / 2.0, 0.0, 1.0) * run_y * skip_y
    joint = np.maximum(joint_x, joint_y)
    dirt = np.maximum(
        np.clip(1.0 - dx / 9.0, 0.0, 1.0) * run_x * skip_x,
        np.clip(1.0 - dy / 9.0, 0.0, 1.0) * run_y * skip_y,
    ) * 0.16
    fade = joint * 0.30 + dirt
    out = plate * (1.0 - fade[:, :, None] * 0.34)
    out[:, :, 0] -= fade * 4.0
    out[:, :, 1] -= fade * 3.6
    out[:, :, 2] -= fade * 2.8
    return np.clip(out, 0, 255)


def bake_unique_plate(tiles: list[Image.Image]) -> Image.Image:
    """Cover the whole map once from overlapping random crops, not a bathroom grid."""
    cols = MAP_RANGE * 2 + 1
    world_w = cols * CELL_X
    world_h = cols * CELL_Z
    width = int(round(world_w * PLATE_PX))
    height = int(round(world_h * PLATE_PX))
    canvas = np.zeros((height, width, 3), dtype=np.float32)
    weight = np.zeros((height, width), dtype=np.float32)

    stamp = int(round(6.4 * PLATE_PX))
    overlap = max(48, int(round(stamp * 0.38)))
    step = stamp - overlap
    yy, xx = np.mgrid[0:stamp, 0:stamp]
    edge = np.minimum(
        np.minimum(xx, stamp - 1 - xx),
        np.minimum(yy, stamp - 1 - yy),
    ).astype(np.float32)
    mask = smoothstep(edge / float(overlap))

    prepared: list[np.ndarray] = []
    target_mean = np.array([128.0, 122.0, 110.0], dtype=np.float32)
    for tile in tiles:
        arr = np.asarray(tile.convert("RGB"), dtype=np.float32)
        mean = arr.reshape(-1, 3).mean(axis=0)
        arr = arr + (target_mean - mean)
        prepared.append(np.clip(arr, 0, 255))

    gy = 0
    y = -stamp // 6
    while y < height:
        gx = 0
        x = -stamp // 6
        while x < width:
            src = prepared[int(hash01(gx, gy, 3) * len(prepared)) % len(prepared)]
            src_h, src_w, _ = src.shape
            max_l = max(src_w - stamp, 0)
            max_t = max(src_h - stamp, 0)
            crop_l = int(hash01(gx, gy, 7) * max_l) if max_l else 0
            crop_t = int(hash01(gx, gy, 13) * max_t) if max_t else 0
            patch = src[crop_t : crop_t + stamp, crop_l : crop_l + stamp]
            if patch.shape[0] != stamp or patch.shape[1] != stamp:
                patch_im = Image.fromarray(src.astype(np.uint8), "RGB").resize(
                    (stamp, stamp), Image.Resampling.LANCZOS
                )
                patch = np.asarray(patch_im, dtype=np.float32)
            rot = int(hash01(gx, gy, 17) * 4.0) % 4
            if rot:
                patch = np.rot90(patch, rot)
            if hash01(gx, gy, 23) > 0.5:
                patch = np.flip(patch, axis=1)
            jitter_x = int((hash01(gx, gy, 29) - 0.5) * overlap * 0.22)
            jitter_y = int((hash01(gx, gy, 31) - 0.5) * overlap * 0.22)
            left = x + jitter_x
            top = y + jitter_y
            src_l = max(0, -left)
            src_t = max(0, -top)
            dst_l = max(0, left)
            dst_t = max(0, top)
            dst_r = min(width, left + stamp)
            dst_b = min(height, top + stamp)
            src_r = src_l + (dst_r - dst_l)
            src_b = src_t + (dst_b - dst_t)
            if dst_r > dst_l and dst_b > dst_t:
                piece = patch[src_t:src_b, src_l:src_r]
                m = mask[src_t:src_b, src_l:src_r]
                canvas[dst_t:dst_b, dst_l:dst_r] += piece * m[:, :, None]
                weight[dst_t:dst_b, dst_l:dst_r] += m
            x += step
            gx += 1
        y += step
        gy += 1

    weight = np.maximum(weight, 1e-4)
    plate = canvas / weight[:, :, None]
    plate = plate * 0.98 + 4.0
    plate = apply_macro_wear(plate)
    plate = paint_slab_joints(plate)
    return Image.fromarray(np.clip(plate, 0, 255).astype(np.uint8), "RGB")


def flood_from_border(mask: np.ndarray) -> np.ndarray:
    h, w = mask.shape
    seen = np.zeros((h, w), dtype=bool)
    queue: deque[tuple[int, int]] = deque()

    def try_push(x: int, y: int) -> None:
        if x < 0 or y < 0 or x >= w or y >= h or seen[y, x] or not mask[y, x]:
            return
        seen[y, x] = True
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
    return seen


def chroma_green_mask(rgb: np.ndarray) -> np.ndarray:
    r = rgb[:, :, 0]
    g = rgb[:, :, 1]
    b = rgb[:, :, 2]
    strong = (g > r + 18) & (g > b + 12) & (g >= 70)
    muddy = (g > r + 8) & (g > b + 8) & (g >= 80) & ((g - np.minimum(r, b)) >= 22)
    return strong | muddy


def cut_chroma(im: Image.Image) -> Image.Image:
    """Key chroma / muddy green without trusting corner colors."""
    src = im.convert("RGBA").resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    rgb = np.asarray(src.convert("RGB"), dtype=np.float32)
    green = chroma_green_mask(rgb)
    seen = flood_from_border(green)
    punch = seen | green

    out = rgb.copy()
    fringe = (~punch) & (out[:, :, 1] > out[:, :, 0] + 4) & (out[:, :, 1] > out[:, :, 2] + 4)
    out[:, :, 1] = np.where(fringe, np.maximum(out[:, :, 0], out[:, :, 2]), out[:, :, 1])

    g = rgb[:, :, 1]
    dominance = g - np.maximum(rgb[:, :, 0], rgb[:, :, 2])
    mild = np.clip((dominance - 6.0) / 22.0, 0.0, 1.0)
    alpha = np.where(punch, 0.0, 1.0 - mild * 0.85)
    keyed = Image.fromarray(
        np.dstack([np.clip(out, 0, 255).astype(np.uint8), (alpha * 255.0).astype(np.uint8)]),
        "RGBA",
    )
    soft = np.asarray(keyed.getchannel("A").filter(ImageFilter.GaussianBlur(radius=0.6)), dtype=np.float32)
    soft = np.where(punch, 0.0, soft)
    rgba = np.dstack([np.clip(out, 0, 255).astype(np.uint8), soft.astype(np.uint8)])
    rgba[soft < 10, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def cut_white_overlay(im: Image.Image, floor: float = 12.0, span: float = 64.0) -> tuple[np.ndarray, np.ndarray]:
    rgb = np.asarray(
        im.convert("RGB").resize((SIZE, SIZE), Image.Resampling.LANCZOS),
        dtype=np.float32,
    )
    luma = rgb.mean(axis=2)
    dist = np.linalg.norm(rgb - 255.0, axis=2)
    alpha = np.clip((dist - floor) / span, 0.0, 1.0)
    alpha = np.where(luma > 246.0, 0.0, alpha)
    return rgb, alpha


def corner_luma(im: Image.Image) -> float:
    rgb = np.asarray(im.convert("RGB"), dtype=np.float32)
    h, w, _ = rgb.shape
    patches = [
        rgb[:24, :24],
        rgb[:24, w - 24 :],
        rgb[h - 24 :, :24],
        rgb[h - 24 :, w - 24 :],
    ]
    return float(np.mean([patch.mean() for patch in patches]))


def soak_stain_rgb(rgb: np.ndarray, alpha: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    luma = rgb.mean(axis=2)
    stain = rgb.copy()
    pale = (luma > 128.0) & (alpha > 0.04)
    stain[pale] = stain[pale] * 0.18 + np.array([34.0, 24.0, 16.0])
    mid = (luma <= 128.0) & (luma > 70.0)
    stain[mid] = stain[mid] * 0.42 + np.array([24.0, 16.0, 11.0])
    dark = luma <= 70.0
    stain[dark] = stain[dark] * 0.62 + np.array([16.0, 11.0, 8.0])
    stain = np.clip(stain, 0, 255)
    alpha = np.clip(alpha * 0.82, 0.0, 1.0)
    keyed = Image.fromarray(
        np.dstack([stain.astype(np.uint8), (alpha * 255.0).astype(np.uint8)]),
        "RGBA",
    )
    soft = np.asarray(keyed.getchannel("A").filter(ImageFilter.GaussianBlur(radius=1.8)), dtype=np.float32)
    pale_fringe = luma > 230.0
    soft = np.where(pale_fringe, 0.0, soft)
    rgba_alpha = soft
    stain = np.where(rgba_alpha[:, :, None] < 8, 0, stain)
    return stain, rgba_alpha


def keep_large_alpha_blobs(alpha: np.ndarray, min_area: int) -> np.ndarray:
    """Drop aggregate pits so only soaked puddles survive."""
    mask = alpha > 0.16
    h, w = mask.shape
    seen = np.zeros((h, w), dtype=bool)
    keep = np.zeros((h, w), dtype=bool)
    ys, xs = np.where(mask)
    for y, x in zip(ys.tolist(), xs.tolist()):
        if seen[y, x]:
            continue
        queue: deque[tuple[int, int]] = deque([(int(x), int(y))])
        seen[y, x] = True
        cells = [(int(x), int(y))]
        while queue:
            cx, cy = queue.popleft()
            for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                if nx < 0 or ny < 0 or nx >= w or ny >= h or seen[ny, nx] or not mask[ny, nx]:
                    continue
                seen[ny, nx] = True
                queue.append((nx, ny))
                cells.append((nx, ny))
        if len(cells) >= min_area:
            for cx, cy in cells:
                keep[cy, cx] = True
    out = alpha.copy()
    out[~keep] *= 0.0
    return out


def cut_stains_on_slab(im: Image.Image) -> Image.Image:
    """Pull soaked oil out of a concrete photo instead of a white overlay."""
    rgb = np.asarray(
        im.convert("RGB").resize((SIZE, SIZE), Image.Resampling.LANCZOS),
        dtype=np.float32,
    )
    luma = rgb.mean(axis=2)
    blur = np.asarray(
        Image.fromarray(luma.astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(radius=18)),
        dtype=np.float32,
    )
    local = np.clip((blur - luma - 10.0) / 28.0, 0.0, 1.0)
    median = float(np.median(luma))
    absolute = np.clip((median - 28.0 - luma) / 40.0, 0.0, 1.0)
    alpha = np.maximum(local, absolute * 0.92)
    alpha = np.where(luma > median - 18.0, 0.0, alpha)
    closed = np.asarray(
        Image.fromarray((np.clip(alpha, 0, 1) * 255).astype(np.uint8), "L")
        .filter(ImageFilter.MaxFilter(5))
        .filter(ImageFilter.MinFilter(5)),
        dtype=np.float32,
    ) / 255.0
    alpha = np.maximum(alpha, closed * 0.85)
    alpha = keep_large_alpha_blobs(alpha, min_area=2400)
    stain, soft = soak_stain_rgb(rgb, alpha)
    pale = (soft > 10) & (stain.mean(axis=2) > 78.0)
    stain[pale] = stain[pale] * 0.22 + np.array([32.0, 22.0, 15.0])
    rgba = np.dstack([stain.astype(np.uint8), soft.astype(np.uint8)])
    rgba[soft < 8, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def cut_stains(im: Image.Image) -> Image.Image:
    """Keep oil/soot colour. Soak it into the slab instead of camouflage patches."""
    if corner_luma(im) < 210.0:
        return cut_stains_on_slab(im)
    rgb, alpha = cut_white_overlay(im, floor=14.0, span=52.0)
    stain, soft = soak_stain_rgb(rgb, alpha)
    rgba = np.dstack([stain.astype(np.uint8), soft.astype(np.uint8)])
    rgba[soft < 8, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def stain_looks_unusable(im: Image.Image) -> bool:
    """Reject coffee rings, perfect circles, and splash explosions."""
    keyed = im.convert("RGBA")
    arr = np.asarray(keyed)
    alpha = arr[:, :, 3] > 36
    if float(alpha.mean()) < 0.02:
        return True
    # Coffee rings keep a pale hole; soaked oil stays filled.
    h, w = alpha.shape
    exterior = flood_from_border(~alpha)
    holes = (~alpha) & (~exterior)
    if float(holes.mean()) > 0.012:
        return True
    luma = arr[:, :, :3].astype(np.float32).mean(axis=2)
    eroded = np.asarray(
        Image.fromarray((alpha.astype(np.uint8) * 255), "L").filter(ImageFilter.MinFilter(9)),
        dtype=np.uint8,
    ) > 127
    rim = alpha & ~eroded
    core = eroded
    if rim.any() and core.any():
        # Hollow coffee rings stay pale in the middle. Soaked oil stays dark.
        if (
            float(luma[core].mean()) > 72.0
            and float(luma[rim].mean()) + 10.0 < float(luma[core].mean())
        ):
            return True
    # Cheap circularity: occupied bbox fill close to a disk.
    ys, xs = np.where(alpha)
    if len(xs) == 0:
        return True
    # Use connected components via a coarse scan of bounding boxes from extract-like flood.
    seen = np.zeros_like(alpha, dtype=bool)
    blobs = 0
    round_blobs = 0
    for y, x in zip(ys[::17], xs[::17]):
        if seen[y, x] or not alpha[y, x]:
            continue
        queue = deque([(int(x), int(y))])
        seen[y, x] = True
        min_x = max_x = int(x)
        min_y = max_y = int(y)
        area = 0
        while queue:
            cx, cy = queue.popleft()
            area += 1
            min_x = min(min_x, cx)
            max_x = max(max_x, cx)
            min_y = min(min_y, cy)
            max_y = max(max_y, cy)
            for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                if nx < 0 or ny < 0 or nx >= w or ny >= h or seen[ny, nx] or not alpha[ny, nx]:
                    continue
                seen[ny, nx] = True
                queue.append((nx, ny))
        if area < 900:
            continue
        blobs += 1
        bw = max_x - min_x + 1
        bh = max_y - min_y + 1
        fill = area / max(bw * bh, 1)
        aspect = min(bw, bh) / max(bw, bh, 1)
        if fill > 0.68 and aspect > 0.82:
            round_blobs += 1
    if blobs >= 2 and round_blobs / blobs >= 0.6:
        return True
    return False


def cut_mottle(im: Image.Image) -> Image.Image:
    rgb, alpha = cut_white_overlay(im, floor=8.0, span=78.0)
    luma = rgb.mean(axis=2)
    mottle = rgb.copy()
    pale = luma > 150.0
    mottle[pale] = mottle[pale] * 0.22 + np.array([96.0, 88.0, 74.0])
    mottle[~pale] = mottle[~pale] * 0.38 + np.array([72.0, 64.0, 50.0])
    mottle = np.clip(mottle, 0, 255)
    alpha = np.clip(alpha * 0.38, 0.0, 1.0)
    keyed = Image.fromarray(
        np.dstack([mottle.astype(np.uint8), (alpha * 255.0).astype(np.uint8)]),
        "RGBA",
    )
    soft = np.asarray(keyed.getchannel("A").filter(ImageFilter.GaussianBlur(radius=4.2)), dtype=np.float32)
    pale_fringe = luma > 236.0
    soft = np.where(pale_fringe, 0.0, soft)
    rgba = np.dstack([mottle.astype(np.uint8), soft.astype(np.uint8)])
    rgba[soft < 6, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def cut_cracks(im: Image.Image) -> Image.Image:
    rgb, alpha = cut_white_overlay(im, floor=10.0, span=48.0)
    luma = rgb.mean(axis=2)
    # Hairlines need a tighter key so pale paper noise does not become tape strips.
    alpha = np.where(luma > 214.0, 0.0, alpha)
    alpha = np.clip((alpha - 0.04) / 0.62, 0.0, 1.0)
    crack = np.clip(rgb * 0.18 + np.array([36.0, 32.0, 26.0]) * 0.82, 0, 255)
    keyed = Image.fromarray(
        np.dstack([crack.astype(np.uint8), (alpha * 255.0).astype(np.uint8)]),
        "RGBA",
    )
    soft = np.asarray(keyed.getchannel("A").filter(ImageFilter.GaussianBlur(radius=0.45)), dtype=np.float32)
    rgba = np.dstack([crack.astype(np.uint8), soft.astype(np.uint8)])
    rgba[soft < 14, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def cut_chalk(im: Image.Image) -> Image.Image:
    rgb = np.asarray(
        im.convert("RGB").resize((SIZE, SIZE), Image.Resampling.LANCZOS),
        dtype=np.float32,
    )
    luma = rgb.mean(axis=2)
    alpha = np.clip((luma - 22.0) / 78.0, 0.0, 1.0)
    chalk = np.clip(rgb * 0.28 + np.array([206.0, 196.0, 168.0]) * 0.72, 0, 255)
    keyed = Image.fromarray(
        np.dstack([chalk.astype(np.uint8), (alpha * 255.0).astype(np.uint8)]),
        "RGBA",
    )
    soft = np.asarray(keyed.getchannel("A").filter(ImageFilter.GaussianBlur(radius=0.8)), dtype=np.float32)
    rgba = np.dstack([chalk.astype(np.uint8), soft.astype(np.uint8)])
    rgba[soft < 10, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def cut_ash(im: Image.Image) -> Image.Image:
    keyed = cut_chroma(im)
    arr = np.asarray(keyed).copy()
    rgb = arr[:, :, :3].astype(np.float32)
    alpha = arr[:, :, 3].astype(np.float32) / 255.0
    # Dust should sit as a dirty film, not white salt.
    dusty = rgb * 0.58 + np.array([112.0, 104.0, 88.0]) * 0.42
    arr[:, :, :3] = np.clip(dusty, 0, 255).astype(np.uint8)
    arr[:, :, 3] = np.clip(alpha * 0.84 * 255.0, 0, 255).astype(np.uint8)
    arr[arr[:, :, 3] < 10, :3] = 0
    return Image.fromarray(arr, "RGBA")


def clear_piece_dirs(prefix: str) -> tuple[Path, Path]:
    pieces_dir = DST / "pieces"
    review_dir = REVIEW / "pieces"
    pieces_dir.mkdir(parents=True, exist_ok=True)
    review_dir.mkdir(parents=True, exist_ok=True)
    for folder in (pieces_dir, review_dir):
        for old in folder.glob(f"{prefix}-*.png"):
            old.unlink()
    return pieces_dir, review_dir


def save_piece(
    piece: Image.Image,
    prefix: str,
    count: int,
    pieces_dir: Path,
    review_dir: Path,
    area: int,
) -> dict[str, int | str]:
    name = f"{prefix}-{count:02d}.png"
    piece.save(pieces_dir / name, "PNG")
    piece.save(review_dir / name, "PNG")
    return {
        "file": name,
        "w": piece.size[0],
        "h": piece.size[1],
        "area": area,
    }


def extract_pieces(
    im: Image.Image,
    prefix: str,
    min_area: int = 80,
    max_area: int | None = None,
    min_fill: float = 0.0,
) -> list[dict[str, int | str]]:
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()
    seen = [[False] * w for _ in range(h)]
    pieces_dir, review_dir = clear_piece_dirs(prefix)
    count = 0
    records: list[dict[str, int | str]] = []

    for y in range(h):
        for x in range(w):
            if seen[y][x] or px[x, y][3] < 28:
                continue
            queue: deque[tuple[int, int]] = deque([(x, y)])
            seen[y][x] = True
            blob: list[tuple[int, int]] = []
            min_x = max_x = x
            min_y = max_y = y
            while queue:
                cx, cy = queue.popleft()
                blob.append((cx, cy))
                min_x = min(min_x, cx)
                max_x = max(max_x, cx)
                min_y = min(min_y, cy)
                max_y = max(max_y, cy)
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if nx < 0 or ny < 0 or nx >= w or ny >= h or seen[ny][nx]:
                        continue
                    if px[nx, ny][3] < 28:
                        continue
                    seen[ny][nx] = True
                    queue.append((nx, ny))
            area = len(blob)
            if area < min_area:
                continue
            if max_area is not None and area > max_area:
                continue
            fill = area / max((max_x - min_x + 1) * (max_y - min_y + 1), 1)
            if fill < min_fill:
                continue
            pad = 2
            left = max(0, min_x - pad)
            top = max(0, min_y - pad)
            right = min(w, max_x + 1 + pad)
            bottom = min(h, max_y + 1 + pad)
            # Keep only this blob. A bounding crop otherwise drags in neighbour
            # tape strips and rubble corners, which then read as broken scraps.
            tile = np.zeros((bottom - top, right - left, 4), dtype=np.uint8)
            for bx, by in blob:
                tile[by - top, bx - left] = px[bx, by]
            piece = Image.fromarray(tile, "RGBA")
            records.append(save_piece(piece, prefix, count, pieces_dir, review_dir, area))
            count += 1
    records.sort(key=lambda item: int(item["area"]), reverse=True)
    return records


def extract_clusters(
    im: Image.Image,
    prefix: str,
    min_area: int = 900,
    max_clusters: int = 18,
    dilate: int = 17,
) -> list[dict[str, int | str]]:
    """Group nearby stones into irregular rim patches instead of square cells."""
    rgba = im.convert("RGBA")
    arr = np.asarray(rgba)
    alpha = Image.fromarray(arr[:, :, 3], "L")
    grown = np.asarray(alpha.filter(ImageFilter.MaxFilter(dilate)), dtype=np.uint8)
    mask = grown > 28
    h, w = mask.shape
    seen = np.zeros((h, w), dtype=bool)
    pieces_dir, review_dir = clear_piece_dirs(prefix)
    records: list[dict[str, int | str]] = []
    count = 0

    for y in range(h):
        for x in range(w):
            if seen[y, x] or not mask[y, x]:
                continue
            queue: deque[tuple[int, int]] = deque([(x, y)])
            seen[y, x] = True
            min_x = max_x = x
            min_y = max_y = y
            while queue:
                cx, cy = queue.popleft()
                min_x = min(min_x, cx)
                max_x = max(max_x, cx)
                min_y = min(min_y, cy)
                max_y = max(max_y, cy)
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if nx < 0 or ny < 0 or nx >= w or ny >= h or seen[ny, nx]:
                        continue
                    if not mask[ny, nx]:
                        continue
                    seen[ny, nx] = True
                    queue.append((nx, ny))
            pad = 6
            left = max(0, min_x - pad)
            top = max(0, min_y - pad)
            right = min(w, max_x + 1 + pad)
            bottom = min(h, max_y + 1 + pad)
            tile = arr[top:bottom, left:right].copy()
            tile[:, :, 3] = np.where(arr[top:bottom, left:right, 3] > 18, tile[:, :, 3], 0)
            tile[tile[:, :, 3] == 0, :3] = 0
            area = int((tile[:, :, 3] > 28).sum())
            if area < min_area:
                continue
            ys, xs = np.where(tile[:, :, 3] > 18)
            if len(xs) == 0:
                continue
            trim = 3
            x0 = max(0, int(xs.min()) - trim)
            y0 = max(0, int(ys.min()) - trim)
            x1 = min(tile.shape[1], int(xs.max()) + 1 + trim)
            y1 = min(tile.shape[0], int(ys.max()) + 1 + trim)
            piece = Image.fromarray(tile[y0:y1, x0:x1], "RGBA")
            records.append(save_piece(piece, prefix, count, pieces_dir, review_dir, area))
            count += 1

    records.sort(key=lambda item: int(item["area"]), reverse=True)
    keep = records[:max_clusters]
    keep_files = {item["file"] for item in keep}
    for folder in (pieces_dir, review_dir):
        for extra in folder.glob(f"{prefix}-*.png"):
            if extra.name not in keep_files:
                extra.unlink()
    return keep


def value_noise(h: int, w: int, scale: float, rng: np.random.Generator) -> np.ndarray:
    gh = max(3, int(round(h / scale)) + 2)
    gw = max(3, int(round(w / scale)) + 2)
    grid = rng.random((gh, gw)).astype(np.float32)
    ys = np.linspace(0, gh - 1.001, h, dtype=np.float32)
    xs = np.linspace(0, gw - 1.001, w, dtype=np.float32)
    y0 = np.floor(ys).astype(np.int32)
    x0 = np.floor(xs).astype(np.int32)
    fy = (ys - y0)[:, None]
    fx = (xs - x0)[None, :]
    n00 = grid[y0[:, None], x0[None, :]]
    n10 = grid[y0[:, None], np.minimum(x0[None, :] + 1, gw - 1)]
    n01 = grid[np.minimum(y0[:, None] + 1, gh - 1), x0[None, :]]
    n11 = grid[np.minimum(y0[:, None] + 1, gh - 1), np.minimum(x0[None, :] + 1, gw - 1)]
    nx0 = n00 * (1.0 - fx) + n10 * fx
    nx1 = n01 * (1.0 - fx) + n11 * fx
    return nx0 * (1.0 - fy) + nx1 * fy


def soak_stains(count: int = 7) -> Image.Image:
    """Fallback soaked oil/soot when Sogni returns rings, circles, or splashes."""
    rng = np.random.default_rng(19)
    canvas = np.zeros((SIZE, SIZE, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    noise = value_noise(SIZE, SIZE, 38.0, rng)
    fine = value_noise(SIZE, SIZE, 14.0, rng)
    for _ in range(count):
        cx = float(rng.integers(160, SIZE - 160))
        cy = float(rng.integers(160, SIZE - 160))
        rx = float(rng.integers(78, 168))
        ry = float(rng.integers(48, 128))
        rot = float(rng.random() * np.pi)
        dx = xx - cx
        dy = yy - cy
        xr = dx * np.cos(rot) + dy * np.sin(rot)
        yr = -dx * np.sin(rot) + dy * np.cos(rot)
        warp = (noise - 0.5) * 0.72 + (fine - 0.5) * 0.28
        field = (xr / rx) ** 2 + (yr / ry) ** 2
        alpha = np.clip(1.08 - field + warp, 0.0, 1.0)
        alpha = alpha ** 1.55
        alpha *= 0.62 + 0.28 * noise
        soot = rng.random() > 0.4
        color = np.array([26.0, 18.0, 13.0] if soot else [40.0, 26.0, 16.0], dtype=np.float32)
        for c in range(3):
            canvas[:, :, c] = np.maximum(canvas[:, :, c], color[c] * alpha)
        canvas[:, :, 3] = np.maximum(canvas[:, :, 3], alpha * 198.0)
    keyed = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8), "RGBA")
    soft = np.asarray(keyed.getchannel("A").filter(ImageFilter.GaussianBlur(radius=4.2)), dtype=np.float32)
    rgb = np.asarray(keyed)[:, :, :3]
    rgba = np.dstack([rgb, soft.astype(np.uint8)])
    rgba[soft < 8, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def mottle_from_base(base: Image.Image) -> Image.Image:
    """Low-frequency dirt pulled from the slab itself, not cow-spot camouflage."""
    rgb = np.asarray(
        base.convert("RGB").resize((SIZE, SIZE), Image.Resampling.LANCZOS),
        dtype=np.float32,
    )
    blur = np.asarray(
        Image.fromarray(rgb.astype(np.uint8), "RGB").filter(ImageFilter.GaussianBlur(radius=28)),
        dtype=np.float32,
    )
    dirt = np.clip((blur.mean(axis=2).mean() - blur.mean(axis=2)) / 28.0, 0.0, 1.0)
    alpha = np.clip(dirt * 0.42, 0.0, 0.38)
    tone = np.clip(blur * 0.55 + np.array([78.0, 70.0, 56.0]) * 0.45, 0, 255)
    rgba = np.dstack([tone.astype(np.uint8), (alpha * 255.0).astype(np.uint8)])
    rgba[rgba[:, :, 3] < 6, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def chips_from_concrete(base: Image.Image, count: int = 32) -> Image.Image:
    """Fallback chips cut from the concrete albedo when Sogni returns a carpet."""
    rng = np.random.default_rng(11)
    src = np.asarray(
        base.convert("RGB").resize((SIZE, SIZE), Image.Resampling.LANCZOS),
        dtype=np.uint8,
    )
    canvas = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    for _ in range(count):
        cx = int(rng.integers(36, SIZE - 36))
        cy = int(rng.integers(36, SIZE - 36))
        rx = float(rng.integers(9, 26))
        ry = float(rng.integers(7, 20))
        rot = float(rng.random() * np.pi)
        dx = xx - cx
        dy = yy - cy
        xr = dx * np.cos(rot) + dy * np.sin(rot)
        yr = -dx * np.sin(rot) + dy * np.cos(rot)
        wobble = 0.18 * np.sin(xr * 0.35) + 0.14 * np.cos(yr * 0.41)
        mask = (xr / rx) ** 2 + (yr / ry) ** 2 <= 1.0 + wobble
        if not mask.any():
            continue
        shard = src[mask].astype(np.float32)
        shard = shard * 0.78 + np.array([126.0, 122.0, 114.0], dtype=np.float32) * 0.22
        canvas[mask, :3] = np.clip(shard, 0, 255).astype(np.uint8)
        canvas[mask, 3] = 214
        eroded = (
            np.asarray(
                Image.fromarray((mask.astype(np.uint8) * 255), "L").filter(ImageFilter.MinFilter(3)),
                dtype=np.uint8,
            )
            > 127
        )
        rim = mask & ~eroded
        canvas[rim, :3] = np.clip(canvas[rim, :3].astype(np.float32) * 0.78, 0, 255).astype(np.uint8)
    return Image.fromarray(canvas, "RGBA")


def rubble_from_concrete(base: Image.Image, count: int = 10) -> Image.Image:
    """Broken floor shards cut from the slab when Sogni returns pebbles or piles."""
    rng = np.random.default_rng(29)
    src = np.asarray(
        base.convert("RGB").resize((SIZE, SIZE), Image.Resampling.LANCZOS),
        dtype=np.uint8,
    )
    canvas = np.zeros((SIZE, SIZE, 4), dtype=np.uint8)
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    for _ in range(count):
        cx = int(rng.integers(110, SIZE - 110))
        cy = int(rng.integers(110, SIZE - 110))
        rx = float(rng.integers(62, 118))
        ry = float(rng.integers(46, 96))
        rot = float(rng.random() * np.pi)
        dx = xx - cx
        dy = yy - cy
        xr = dx * np.cos(rot) + dy * np.sin(rot)
        yr = -dx * np.sin(rot) + dy * np.cos(rot)
        wobble = (
            0.22 * np.sin(xr * 0.11 + rng.random() * 6.0)
            + 0.16 * np.cos(yr * 0.13 + rng.random() * 6.0)
        )
        mask = (xr / rx) ** 2 + (yr / ry) ** 2 <= 1.0 + wobble
        if int(mask.sum()) < 900:
            continue
        shard = src[mask].astype(np.float32)
        shard = shard * 0.90 + np.array([118.0, 114.0, 106.0], dtype=np.float32) * 0.10
        canvas[mask, :3] = np.clip(shard, 0, 255).astype(np.uint8)
        canvas[mask, 3] = 228
        eroded = (
            np.asarray(
                Image.fromarray((mask.astype(np.uint8) * 255), "L").filter(ImageFilter.MinFilter(5)),
                dtype=np.uint8,
            )
            > 127
        )
        rim = mask & ~eroded
        canvas[rim, :3] = np.clip(canvas[rim, :3].astype(np.float32) * 0.70, 0, 255).astype(np.uint8)
    return Image.fromarray(canvas, "RGBA")


def save_tile_preview(im: Image.Image, dest: Path) -> None:
    tile = im.convert("RGB").resize((768, 768), Image.Resampling.LANCZOS)
    prev = Image.new("RGB", (1536, 1536))
    for y in (0, 768):
        for x in (0, 768):
            prev.paste(tile, (x, y))
    prev.save(dest, "PNG")


def composite_on_base(base: Image.Image, overlay: Image.Image, dest: Path) -> None:
    plate = base.convert("RGBA").resize((SIZE, SIZE), Image.Resampling.LANCZOS)
    ov = overlay.convert("RGBA").resize(plate.size, Image.Resampling.LANCZOS)
    Image.alpha_composite(plate, ov).convert("RGB").save(dest, "PNG")


def first_existing(paths: list[Path]) -> Path | None:
    for path in paths:
        if path.exists():
            return path
    return None


def source_candidates(*names: str, folders: list[Path]) -> list[Path]:
    paths: list[Path] = []
    for name in names:
        for folder in folders:
            paths.append(folder / name)
            review = ROOT / "art" / "review" / folder.name
            paths.append(review / name)
    return paths


def keyed_coverage(im: Image.Image) -> float:
    alpha = np.asarray(im.convert("RGBA").getchannel("A"), dtype=np.uint8)
    return float((alpha > 28).mean())


def pick_keyed(
    paths: list[Path],
    cutter,
    min_cov: float,
    max_cov: float,
) -> tuple[Path, Image.Image] | None:
    scored: list[tuple[float, Path, Image.Image]] = []
    for path in paths:
        if not path.exists():
            continue
        keyed = cutter(Image.open(path))
        cov = keyed_coverage(keyed)
        print(f"  candidate {path.name} coverage={cov:.3f}")
        if min_cov <= cov <= max_cov:
            scored.append((abs(cov - (min_cov + max_cov) * 0.35), path, keyed))
    if not scored:
        return None
    scored.sort(key=lambda item: item[0])
    _score, path, keyed = scored[0]
    return path, keyed


def copy_raw(path: Path) -> None:
    Image.open(path).save(REVIEW / f"raw-{path.name}", "PNG")


def flatten_chips(im: Image.Image) -> Image.Image:
    """Drop leftover green fringe and keep shards as flat floor decals."""
    arr = np.asarray(im.convert("RGBA")).copy()
    rgb = arr[:, :, :3].astype(np.float32)
    alpha = arr[:, :, 3]
    luma = rgb.mean(axis=2)
    # Crush remaining height cues: darken only the outer rim, keep the face quiet.
    rim = (alpha > 28) & (luma < 70)
    rgb[rim] = rgb[rim] * 0.72 + np.array([42.0, 38.0, 32.0])
    arr[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    arr[alpha < 12, :3] = 0
    return Image.fromarray(arr, "RGBA")


def match_floor_tone(im: Image.Image, base: Image.Image, mix: float = 0.62) -> Image.Image:
    """Pull pale generated shards toward the poured-apron colour."""
    arr = np.asarray(im.convert("RGBA")).copy()
    rgb = arr[:, :, :3].astype(np.float32)
    alpha = arr[:, :, 3]
    floor = np.asarray(
        base.convert("RGB").resize((64, 64), Image.Resampling.BOX),
        dtype=np.float32,
    ).reshape(-1, 3).mean(axis=0)
    visible = alpha > 18
    if visible.any():
        current = rgb[visible].mean(axis=0)
        shift = (floor - current) * mix
        rgb[visible] = np.clip(rgb[visible] + shift, 0, 255)
        # Keep crack contrast after the lift.
        luma = rgb.mean(axis=2)
        cracks = visible & (luma < float(floor.mean()) - 18.0)
        rgb[cracks] *= 0.86
    arr[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
    arr[alpha < 12, :3] = 0
    return Image.fromarray(arr, "RGBA")


def grit_from_dust(count: int = 10) -> Image.Image:
    """Sparse cement dust films when Sogni returns smoke or gravel."""
    rng = np.random.default_rng(23)
    canvas = np.zeros((SIZE, SIZE, 4), dtype=np.float32)
    yy, xx = np.mgrid[0:SIZE, 0:SIZE]
    noise = value_noise(SIZE, SIZE, 22.0, rng)
    for _ in range(count):
        cx = float(rng.integers(90, SIZE - 90))
        cy = float(rng.integers(90, SIZE - 90))
        rx = float(rng.integers(48, 110))
        ry = float(rng.integers(36, 92))
        rot = float(rng.random() * np.pi)
        dx = xx - cx
        dy = yy - cy
        xr = dx * np.cos(rot) + dy * np.sin(rot)
        yr = -dx * np.sin(rot) + dy * np.cos(rot)
        field = (xr / rx) ** 2 + (yr / ry) ** 2
        alpha = np.clip(1.05 - field + (noise - 0.5) * 0.55, 0.0, 1.0) ** 1.7
        alpha *= 0.34 + 0.28 * noise
        tone = np.array([118.0, 108.0, 92.0], dtype=np.float32)
        for c in range(3):
            canvas[:, :, c] = np.maximum(canvas[:, :, c], tone[c] * np.clip(alpha * 1.4, 0, 1))
        canvas[:, :, 3] = np.maximum(canvas[:, :, 3], alpha * 150.0)
    keyed = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8), "RGBA")
    soft = np.asarray(keyed.getchannel("A").filter(ImageFilter.GaussianBlur(radius=2.6)), dtype=np.float32)
    rgb = np.asarray(keyed)[:, :, :3]
    rgba = np.dstack([rgb, soft.astype(np.uint8)])
    rgba[soft < 8, :3] = 0
    return Image.fromarray(rgba, "RGBA")


def main() -> None:
    DST.mkdir(parents=True, exist_ok=True)
    REVIEW.mkdir(parents=True, exist_ok=True)
    (DST / "pieces").mkdir(parents=True, exist_ok=True)

    base_paths = [
        first_existing(source_candidates("apron-base-v11a.png", folders=[SRC_V8])),
    ]
    tiles: list[Image.Image] = []
    seen_bases: set[Path] = set()
    for path in base_paths:
        if path is None or path in seen_bases:
            continue
        seen_bases.add(path)
        copy_raw(path)
        tiles.append(make_seamless(Image.open(path)))
    if not tiles:
        raise SystemExit("missing apron base plates")

    primary = tiles[0]
    primary.save(DST / "apron-base-v1.png", "PNG")
    primary.save(REVIEW / "apron-base-v1.png", "PNG")
    save_tile_preview(primary, REVIEW / "apron-base-v1-2x2.png")
    alt = tiles[1] if len(tiles) > 1 else tiles[0]
    alt.save(DST / "apron-base-alt-v1.png", "PNG")
    alt.save(REVIEW / "apron-base-alt-v1.png", "PNG")
    plate = bake_unique_plate(tiles)
    plate.save(DST / "apron-plate-v1.png", "PNG")
    plate.save(REVIEW / "apron-plate-v1.png", "PNG")
    print(f"wrote seamless bases and unique plate from {len(tiles)} plates")

    catalog: dict[str, list[dict[str, int | str]]] = {}

    mottle_src = first_existing(
        source_candidates("apron-mottle-v9k.png", "apron-mottle-v8k.png", folders=[SRC_V8])
    )
    mottle: Image.Image | None = None
    if mottle_src is not None:
        copy_raw(mottle_src)
        keyed_mottle = cut_mottle(Image.open(mottle_src))
        cov = keyed_coverage(keyed_mottle)
        print(f"  mottle {mottle_src.name} coverage={cov:.3f}")
        if 0.02 <= cov <= 0.42:
            mottle = keyed_mottle
            print(f"wrote mottle from {mottle_src.name}")
        else:
            print("mottle coverage out of range; using slab dirt instead")
    if mottle is None:
        mottle = mottle_from_base(primary)
        print("mottle fallback from base plate")
    mottle.save(DST / "apron-mottle-v1.png", "PNG")
    mottle.save(REVIEW / "apron-mottle-v1.png", "PNG")
    composite_on_base(primary, mottle, REVIEW / "comp-apron-mottle-v1.png")

    stains_pick = None
    for stain_path in source_candidates(
        "apron-stains-v10c.png",
        folders=[SRC_V8],
    ):
        if not stain_path.exists():
            continue
        keyed_stain = cut_stains(Image.open(stain_path))
        cov = keyed_coverage(keyed_stain)
        print(f"  stain {stain_path.name} coverage={cov:.3f}")
        if not (0.02 <= cov <= 0.34):
            continue
        if stain_looks_unusable(keyed_stain):
            print(f"  stain {stain_path.name} rejected as rings/circles")
            continue
        stains_pick = (stain_path, keyed_stain)
        break
    if stains_pick is not None:
        stains_src, wear = stains_pick
        copy_raw(stains_src)
        print(f"stain source {stains_src.name}")
    else:
        wear = soak_stains()
        print("stain fallback from soaked blotches")
    wear.save(DST / "apron-wear-v1.png", "PNG")
    wear.save(REVIEW / "apron-wear-v1.png", "PNG")
    composite_on_base(primary, wear, REVIEW / "comp-wear.png")
    catalog["stains"] = extract_pieces(wear, "stains", min_area=1400, max_area=420000)
    catalog["stains"] = catalog["stains"][:10]
    if not catalog["stains"] or int(catalog["stains"][0]["area"]) < 4000:
        wear = soak_stains()
        wear.save(DST / "apron-wear-v1.png", "PNG")
        wear.save(REVIEW / "apron-wear-v1.png", "PNG")
        composite_on_base(primary, wear, REVIEW / "comp-wear.png")
        catalog["stains"] = extract_pieces(wear, "stains", min_area=1400, max_area=420000)
        catalog["stains"] = catalog["stains"][:10]
        print("stain pieces were only droplets; rebuilt soaked blotches")
    keep_stains = {item["file"] for item in catalog["stains"]}
    for folder in (DST / "pieces", REVIEW / "pieces"):
        for extra in folder.glob("stains-*.png"):
            if extra.name not in keep_stains:
                extra.unlink()
    print(f"wrote {DST / 'apron-wear-v1.png'} stains={len(catalog['stains'])}")

    crack_src = first_existing(
        source_candidates(
            "apron-cracks-v7k.png",
            "apron-cracks-v7q.png",
            folders=[SRC_V7],
        )
    )
    if crack_src is not None:
        copy_raw(crack_src)
        cracks = cut_cracks(Image.open(crack_src))
        print(f"  cracks {crack_src.name} coverage={keyed_coverage(cracks):.3f}")
        cracks.save(DST / "apron-cracks-v1.png", "PNG")
        cracks.save(REVIEW / "apron-cracks-v1.png", "PNG")
        composite_on_base(primary, cracks, REVIEW / "comp-apron-cracks-v1.png")
        catalog["cracks"] = extract_pieces(cracks, "cracks", min_area=40, max_area=22000)
        catalog["cracks"] = catalog["cracks"][:18]
        print(f"wrote cracks from {crack_src.name} pieces={len(catalog['cracks'])}")
    else:
        catalog["cracks"] = []
        print("missing crack overlay")

    chalk_src = first_existing(
        source_candidates("apron-chalk-v6.png", "apron-chalk-v3.png", folders=[SRC_V6, SRC_V3])
    )
    if chalk_src is not None:
        copy_raw(chalk_src)
        chalk = cut_chalk(Image.open(chalk_src))
        chalk.save(DST / "apron-chalk-v1.png", "PNG")
        chalk.save(REVIEW / "apron-chalk-v1.png", "PNG")
        composite_on_base(primary, chalk, REVIEW / "comp-apron-chalk-v1.png")
        catalog["chalk"] = extract_pieces(chalk, "chalk", min_area=180)
        print(f"wrote {DST / 'apron-chalk-v1.png'} pieces={len(catalog['chalk'])}")

    rubble_src = first_existing(
        source_candidates(
            "apron-rubble-v9k.png",
            "apron-rubble-v11k.png",
            folders=[SRC_V8],
        )
    )
    rubble_keyed: Image.Image | None = None
    if rubble_src is not None:
        copy_raw(rubble_src)
        rubble_keyed = match_floor_tone(
            flatten_chips(cut_chroma(Image.open(rubble_src))),
            primary,
            mix=0.38,
        )
        cov = keyed_coverage(rubble_keyed)
        print(f"  rubble {rubble_src.name} coverage={cov:.3f}")
        if not (0.04 <= cov <= 0.62):
            print(f"  rubble {rubble_src.name} coverage out of range")
            rubble_keyed = None
    if rubble_keyed is None:
        rubble_keyed = rubble_from_concrete(primary)
        print("rubble fallback from concrete shards")
    rubble_keyed.save(DST / "apron-rubble-v1.png", "PNG")
    rubble_keyed.save(REVIEW / "apron-rubble-v1.png", "PNG")
    composite_on_base(primary, rubble_keyed, REVIEW / "comp-apron-rubble-v1.png")
    catalog["rubble"] = extract_pieces(
        rubble_keyed,
        "rubble",
        min_area=2800,
        max_area=220000,
        min_fill=0.34,
    )
    catalog["rubble"] = catalog["rubble"][:12]
    if len(catalog["rubble"]) < 3:
        catalog["rubble"] = extract_clusters(
            rubble_keyed, "rubble", min_area=700, max_clusters=10, dilate=21
        )
    print(f"wrote rubble pieces={len(catalog['rubble'])}")

    chips_pick = None
    chips_keyed: Image.Image | None = None
    if chips_pick is not None:
        chips_src, chips_keyed = chips_pick
        copy_raw(chips_src)
        chips_keyed = match_floor_tone(flatten_chips(chips_keyed), primary, mix=0.55)
        print(f"chips source {chips_src.name}")
    else:
        chips_keyed = chips_from_concrete(primary)
        print("chips fallback from concrete shards")
    chips_keyed.save(DST / "apron-chips-v1.png", "PNG")
    chips_keyed.save(REVIEW / "apron-chips-v1.png", "PNG")
    composite_on_base(primary, chips_keyed, REVIEW / "comp-apron-chips-v1.png")
    chips = extract_pieces(chips_keyed, "chips", min_area=220, max_area=80000)
    catalog["chips"] = chips[:28]
    keep = {item["file"] for item in catalog["chips"]}
    for folder in (DST / "pieces", REVIEW / "pieces"):
        for extra in folder.glob("chips-*.png"):
            if extra.name not in keep:
                extra.unlink()
    print(f"  pieces chips={len(catalog['chips'])}")

    tape_pick = None
    for tape_path in source_candidates("apron-tape-v8k.png", "apron-tape-v8q.png", folders=[SRC_V8]):
        if not tape_path.exists():
            continue
        keyed_tape = cut_chroma(Image.open(tape_path))
        cov = keyed_coverage(keyed_tape)
        print(f"  tape {tape_path.name} coverage={cov:.3f}")
        if 0.02 <= cov <= 0.42:
            tape_pick = (tape_path, keyed_tape)
            break
    if tape_pick is not None:
        tape_src, tape = tape_pick
        copy_raw(tape_src)
        tape.save(DST / "apron-tape-v1.png", "PNG")
        tape.save(REVIEW / "apron-tape-v1.png", "PNG")
        composite_on_base(primary, tape, REVIEW / "comp-apron-tape-v1.png")
        catalog["tape"] = extract_pieces(tape, "tape", min_area=900, max_area=180000)
        catalog["tape"] = catalog["tape"][:10]
        keep_tape = {item["file"] for item in catalog["tape"]}
        for folder in (DST / "pieces", REVIEW / "pieces"):
            for extra in folder.glob("tape-*.png"):
                if extra.name not in keep_tape:
                    extra.unlink()
        print(f"wrote tape from {tape_src.name} pieces={len(catalog['tape'])}")
    else:
        catalog["tape"] = []
        for folder in (DST / "pieces", REVIEW / "pieces"):
            for extra in folder.glob("tape-*.png"):
                extra.unlink()
        print("no isolated tape strips yet")

    grit_pick = None
    if grit_pick is not None:
        grit_src, grit = grit_pick
        copy_raw(grit_src)
        print(f"wrote grit from {grit_src.name}")
    else:
        grit = grit_from_dust()
        print("grit fallback from sparse dust films")
    grit.save(DST / "apron-grit-v1.png", "PNG")
    grit.save(REVIEW / "apron-grit-v1.png", "PNG")
    composite_on_base(primary, grit, REVIEW / "comp-apron-grit-v1.png")
    catalog["grit"] = extract_pieces(grit, "grit", min_area=180, max_area=80000)
    catalog["grit"] = catalog["grit"][:16]
    print(f"  pieces grit={len(catalog['grit'])}")

    (DST / "pieces.json").write_text(json.dumps(catalog, indent=2), encoding="utf-8")
    print(f"wrote {DST / 'pieces.json'}")
    for leftover in ("slabs",):
        for folder in (DST / "pieces", REVIEW / "pieces"):
            for extra in folder.glob(f"{leftover}-*.png"):
                extra.unlink()
    keep_grit = {item["file"] for item in catalog.get("grit", [])}
    for folder in (DST / "pieces", REVIEW / "pieces"):
        for extra in folder.glob("grit-*.png"):
            if extra.name not in keep_grit:
                extra.unlink()


if __name__ == "__main__":
    main()
