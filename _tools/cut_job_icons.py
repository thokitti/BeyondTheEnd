"""Cut the black-on-white job icons into transparent masks for the job ring.

art/approved/job-icons/<job>.png -> demo/public/art/icons/job-<job>.png
"""
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "art" / "approved" / "job-icons"
DST = ROOT / "demo" / "public" / "art" / "icons"
SIZE = 256
INK = (46, 40, 34)


def cut(path: Path) -> Image.Image:
    # The median drops paper specks that only turn to noise at card size.
    gray = Image.open(path).convert("L").filter(ImageFilter.MedianFilter(9))
    alpha = gray.point([max(0, min(255, round((200 - v) / 140 * 255))) for v in range(256)])
    alpha = alpha.crop(alpha.point([0] * 128 + [255] * 128).getbbox())
    scale = SIZE / max(alpha.size)
    mask = alpha.resize(
        (round(alpha.width * scale), round(alpha.height * scale)), Image.Resampling.LANCZOS
    )
    full = Image.new("L", (SIZE, SIZE), 0)
    full.paste(mask, ((SIZE - mask.width) // 2, (SIZE - mask.height) // 2))
    icon = Image.new("RGBA", (SIZE, SIZE), (*INK, 0))
    icon.putalpha(full)
    return icon


if __name__ == "__main__":
    for source in sorted(SRC.glob("*.png")):
        out = DST / f"job-{source.stem}.png"
        cut(source).save(out)
        print(out.name)
