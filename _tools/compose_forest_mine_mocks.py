"""Compose Forest and Mine review cards on the current Location frame."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FRAME_DIR = ROOT / "demo" / "public" / "art" / "frame"
FONT_DIR = ROOT / "demo" / "public" / "fonts"
PLATES = ROOT / "art" / "approved"
ICONS = ROOT / "demo" / "public" / "art" / "icons"
OUT = ROOT / "art" / "review" / "locations-forest-mine-v1" / "cards"
OUT.mkdir(parents=True, exist_ok=True)

FACE = (768, 1024)
ART_BOX = (62, 190, 706, 544)
NAME_BOX = (108, 82, 668, 158)
THEME_BOX = (122, 612, 646, 742)
IO_BOX = (122, 748, 646, 896)
MAT = (22, 24, 20, 255)
INK = (10, 7, 5, 255)
INK_SOFT = (110, 85, 64, 255)

CARDS = [
    {
        "id": "forest",
        "name": "FOREST",
        "theme": "Timber, forage, undergrowth. Mainly harvest. Odd finds also turn up.",
        "plate": PLATES / "plate-forest-krea-style-v1.png",
        "always": ["wood"],
        "chance": True,
    },
    {
        "id": "mine",
        "name": "MINE",
        "theme": "Stable Iron ore source.",
        "plate": PLATES / "plate-mine-krea-style-v1.png",
        "always": ["ore"],
        "chance": False,
    },
]


def cover_crop(im: Image.Image, box: tuple[int, int, int, int]) -> Image.Image:
    left, top, right, bottom = box
    tw, th = right - left, bottom - top
    src = im.convert("RGB")
    scale = max(tw / src.width, th / src.height)
    nw, nh = int(src.width * scale + 0.5), int(src.height * scale + 0.5)
    src = src.resize((nw, nh), Image.Resampling.LANCZOS)
    cx = (nw - tw) // 2
    cy = (nh - th) // 2
    return src.crop((cx, cy, cx + tw, cy + th))


def fit_square(im: Image.Image, size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    fitted = im.copy()
    fitted.thumbnail((size, size), Image.Resampling.LANCZOS)
    ox = (size - fitted.width) // 2
    oy = (size - fitted.height) // 2
    canvas.alpha_composite(fitted, (ox, oy))
    return canvas


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font: ImageFont.FreeTypeFont, width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if draw.textlength(trial, font=font) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def compose(card: dict) -> Image.Image:
    paper = Image.open(FRAME_DIR / "paper-plain-keyed.png").convert("RGBA")
    frame = Image.open(FRAME_DIR / "type-location-plain-keyed.png").convert("RGBA")
    canvas = Image.new("RGBA", FACE, MAT)
    canvas.alpha_composite(paper)

    plate = cover_crop(Image.open(card["plate"]), ART_BOX)
    canvas.paste(plate, (ART_BOX[0], ART_BOX[1]))
    canvas.alpha_composite(frame)

    draw = ImageDraw.Draw(canvas)
    name_font = ImageFont.truetype(str(FONT_DIR / "BebasNeue-Regular.ttf"), 56)
    theme_font = ImageFont.truetype(str(FONT_DIR / "TitilliumWeb-Bold.ttf"), 28)

    name_cx = (NAME_BOX[0] + NAME_BOX[2]) / 2
    name_cy = (NAME_BOX[1] + NAME_BOX[3]) / 2
    draw.text((name_cx, name_cy), card["name"], font=name_font, fill=INK, anchor="mm")

    theme_left, theme_top, theme_right, theme_bottom = THEME_BOX
    y = theme_top
    for line in wrap_text(draw, card["theme"], theme_font, theme_right - theme_left):
        if y + 28 > theme_bottom:
            break
        draw.text((theme_left, y), line, font=theme_font, fill=INK)
        y += 32

    chip = 92
    gap = 14
    icons = [fit_square(Image.open(ICONS / f"{key}.png").convert("RGBA"), chip - 12) for key in card["always"]]
    n = len(icons) + (1 if card["chance"] else 0)
    total = n * chip + (n - 1) * gap
    io_mid = (IO_BOX[0] + IO_BOX[2]) / 2
    x = int(io_mid - total / 2)
    y = IO_BOX[1] + ((IO_BOX[3] - IO_BOX[1] - chip) // 2)

    for icon in icons:
        canvas.alpha_composite(icon, (x + 6, y + 6))
        x += chip + gap

    if card["chance"]:
        draw.rounded_rectangle((x, y, x + chip, y + chip), radius=8, outline=(40, 24, 16, 90), width=2)
        chance_icon = fit_square(Image.open(ICONS / "item.png").convert("RGBA"), chip - 16)
        canvas.alpha_composite(chance_icon, (x + 8, y + 8))

    return canvas


def main() -> None:
    paths = []
    for card in CARDS:
        im = compose(card)
        path = OUT / f"mock-{card['id']}.png"
        im.save(path)
        paths.append(path)
        print("wrote", path, im.size)

    imgs = [Image.open(p).convert("RGBA") for p in paths]
    pad = 24
    sheet = Image.new(
        "RGBA",
        (pad + len(imgs) * (imgs[0].width + pad), pad * 2 + imgs[0].height),
        MAT,
    )
    x = pad
    for im in imgs:
        sheet.alpha_composite(im, (x, pad))
        x += im.width + pad
    sheet_path = OUT / "mock-forest-mine-sheet.png"
    sheet.save(sheet_path)
    print("wrote", sheet_path)


if __name__ == "__main__":
    main()
