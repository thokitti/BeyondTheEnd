"""Chroma-cut level badge and XP ring into demo/public/art/ui/."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC_V1 = ROOT / "art" / "review" / "ui-level-v1"
SRC_V2 = ROOT / "art" / "review" / "ui-level-v2"
DST = ROOT / "demo" / "public" / "art" / "ui"
APPROVED = ROOT / "art" / "approved"
DST.mkdir(parents=True, exist_ok=True)
APPROVED.mkdir(parents=True, exist_ok=True)

FILES = (
    (SRC_V1 / "level-badge-v1.png", "level-badge.png"),
    (SRC_V1 / "level-xp-ring-v1.png", "level-xp-ring.png"),
    (SRC_V2 / "level-xp-wrap-v1.png", "level-xp-wrap.png"),
)


def is_chroma_green(r: int, g: int, b: int) -> bool:
    # Tight key so cyan XP segments survive.
    if g < 50:
        return False
    if g > r + 25 and g > b + 15 and (g - max(r, b)) >= 18:
        return True
    return False


def cut(path: Path) -> Image.Image:
    src = Image.open(path).convert("RGBA")
    w, h = src.size
    px = src.load()
    out = Image.new("RGBA", (w, h))
    opx = out.load()
    kept = 0
    cleared = 0
    for y in range(h):
        for x in range(w):
            r, g, b, _a = px[x, y]
            if is_chroma_green(r, g, b):
                opx[x, y] = (0, 0, 0, 0)
                cleared += 1
            else:
                opx[x, y] = (r, g, b, 255)
                kept += 1
    print(f"{path.name}: kept={kept} cleared={cleared} size={w}x{h}")
    return out


def main() -> None:
    for src_path, dst_name in FILES:
        img = cut(src_path)
        img.save(APPROVED / dst_name)
        img.save(DST / dst_name)
        print(f"wrote {DST / dst_name}")


if __name__ == "__main__":
    main()
