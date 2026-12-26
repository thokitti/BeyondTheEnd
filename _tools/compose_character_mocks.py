"""Compose review character cards: paper + portrait + frame + printed ink."""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FRAME_DIR = ROOT / "demo" / "public" / "art" / "frame"
FONT_DIR = ROOT / "demo" / "public" / "fonts"
REVIEW = ROOT / "art" / "review" / "characters-v1"
ICON_DIR = REVIEW / "icons-v6"
PORTRAITS = REVIEW / "portraits"
OUT = REVIEW / "cards"
OUT.mkdir(parents=True, exist_ok=True)

FACE = (768, 1024)
ART_BOX = (62, 190, 706, 544)
NAME_BOX = (108, 82, 668, 158)
RULES_BOX = (110, 600, 658, 900)
TYPE_MARK_BOX = (80, 92, 132, 144)

INK = (46, 32, 22, 255)
INK_SOFT = (92, 72, 52, 255)
PARCHMENT = (236, 223, 208, 255)
MAT = (22, 24, 20, 255)

VITALS = (
    ("health", "Health", 8),
    ("ammo", "Ammo", 6),
    ("rations", "Rations", 5),
)
SKILLS = (
    ("melee", "Melee"),
    ("ranged", "Ranged"),
    ("defence", "Defence"),
    ("nature", "Nature"),
    ("industry", "Industry"),
    ("engineering", "Engineering"),
)

CARDS = [
    {
        "id": "maya",
        "name": "Maya",
        "quality": "good",
        "portrait": PORTRAITS / "maya.png",
        "health": 8,
        "ammo": 4,
        "rations": 3,
        "skills": {
            "melee": 3,
            "ranged": 2,
            "defence": 3,
            "nature": 2,
            "industry": 2,
            "engineering": 3,
        },
    },
    {
        "id": "jonah",
        "name": "Jonah",
        "quality": "plain",
        "portrait": PORTRAITS / "jonah.png",
        "health": 7,
        "ammo": 6,
        "rations": 4,
        "skills": {
            "melee": 2,
            "ranged": 4,
            "defence": 2,
            "nature": 5,
            "industry": 1,
            "engineering": 1,
        },
    },
    {
        "id": "rhee",
        "name": "Rhee",
        "quality": "crude",
        "portrait": PORTRAITS / "rhee.png",
        "health": 6,
        "ammo": 2,
        "rations": 2,
        "skills": {
            "melee": 2,
            "ranged": 1,
            "defence": 3,
            "nature": 1,
            "industry": 5,
            "engineering": 2,
        },
    },
    {
        "id": "calder",
        "name": "Calder",
        "quality": "superior",
        "portrait": PORTRAITS / "calder.png",
        "health": 8,
        "ammo": 1,
        "rations": 5,
        "skills": {
            "melee": 1,
            "ranged": 2,
            "defence": 2,
            "nature": 1,
            "industry": 3,
            "engineering": 5,
        },
    },
]


def fit_square(im: Image.Image, size: int) -> Image.Image:
    canvas = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    fitted = im.copy()
    fitted.thumbnail((size, size), Image.Resampling.LANCZOS)
    ox = (size - fitted.width) // 2
    oy = (size - fitted.height) // 2
    canvas.alpha_composite(fitted, (ox, oy))
    return canvas


def fade(im: Image.Image, amount: float) -> Image.Image:
    out = im.copy()
    alpha = out.split()[-1].point(lambda v: int(v * amount))
    out.putalpha(alpha)
    return out


def cover_crop(im: Image.Image, box: tuple[int, int, int, int]) -> Image.Image:
    left, top, right, bottom = box
    tw, th = right - left, bottom - top
    src = im.convert("RGB")
    scale = max(tw / src.width, th / src.height)
    nw, nh = int(src.width * scale + 0.5), int(src.height * scale + 0.5)
    src = src.resize((nw, nh), Image.Resampling.LANCZOS)
    cx = (nw - tw) // 2
    cy = 0
    return src.crop((cx, cy, cx + tw, cy + th))


def font(path: Path, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(path), size)


def load_glyphs() -> dict[str, Image.Image]:
    keys = [k for k, *_ in VITALS] + [k for k, _ in SKILLS] + ["character"]
    return {key: Image.open(ICON_DIR / f"{key}.png").convert("RGBA") for key in keys}


def type_mark(person: Image.Image, size: int = 52) -> Image.Image:
    mark = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(mark)
    draw.ellipse((1, 1, size - 2, size - 2), outline=INK, width=2)
    glyph = fit_square(person, size - 14)
    mark.alpha_composite(glyph, (7, 7))
    return mark


def draw_skill(
    canvas: Image.Image,
    draw: ImageDraw.ImageDraw,
    icon: Image.Image,
    value: int,
    cx: float,
    cy: float,
    icon_size: int,
    num_font: ImageFont.FreeTypeFont,
) -> None:
    glyph = fit_square(icon, icon_size)
    label = str(value)
    bbox = draw.textbbox((0, 0), label, font=num_font)
    num_w = bbox[2] - bbox[0]
    pair_w = icon_size + 8 + num_w
    ix = int(cx - pair_w / 2)
    iy = int(cy - icon_size / 2)
    canvas.alpha_composite(glyph, (ix, iy))
    draw.text((ix + icon_size + 8, cy), label, font=num_font, fill=INK, anchor="lm")


def draw_pips(
    canvas: Image.Image,
    icon: Image.Image,
    value: int,
    maximum: int,
    x: int,
    y: int,
    pip: int,
    gap: int,
) -> int:
    filled = fit_square(icon, pip)
    empty = fade(filled, 0.26)
    for i in range(maximum):
        canvas.alpha_composite(filled if i < value else empty, (x + i * (pip + gap), y))
    return x + maximum * pip + (maximum - 1) * gap


def compose_card(card: dict, glyphs: dict[str, Image.Image]) -> Image.Image:
    paper = Image.open(FRAME_DIR / f"paper-{card['quality']}-keyed.png").convert("RGBA")
    frame = Image.open(FRAME_DIR / f"type-character-{card['quality']}-keyed.png").convert("RGBA")
    canvas = Image.new("RGBA", FACE, MAT)
    canvas.alpha_composite(paper)

    portrait = cover_crop(Image.open(card["portrait"]), ART_BOX)
    canvas.paste(portrait, (ART_BOX[0], ART_BOX[1]))
    canvas.alpha_composite(frame)

    mark = type_mark(glyphs["character"])
    canvas.alpha_composite(mark, (TYPE_MARK_BOX[0], TYPE_MARK_BOX[1]))

    draw = ImageDraw.Draw(canvas)
    name_font = font(FONT_DIR / "BebasNeue-Regular.ttf", 62)
    skill_font = font(FONT_DIR / "TitilliumWeb-Bold.ttf", 40)
    vital_font = font(FONT_DIR / "TitilliumWeb-Bold.ttf", 28)

    name = card["name"].upper()
    name_cx = (NAME_BOX[0] + NAME_BOX[2]) / 2 + 8
    name_cy = (NAME_BOX[1] + NAME_BOX[3]) / 2 + 4
    draw.text((name_cx, name_cy), name, font=name_font, fill=INK, anchor="mm")

    left, top, right, bottom = RULES_BOX

    # Health is a full-width wound track. Ammo and rations sit under it as carried counts.
    health_end = draw_pips(canvas, glyphs["health"], card["health"], 8, left + 8, top + 10, 26, 5)
    draw.text((health_end + 14, top + 23), str(card["health"]), font=vital_font, fill=INK, anchor="lm")

    ammo_end = draw_pips(canvas, glyphs["ammo"], card["ammo"], 6, left + 8, top + 46, 22, 5)
    draw.text((ammo_end + 12, top + 57), str(card["ammo"]), font=vital_font, fill=INK, anchor="lm")

    ration_x = left + 250
    ration_end = draw_pips(canvas, glyphs["rations"], card["rations"], 5, ration_x, top + 46, 22, 5)
    draw.text((ration_end + 12, top + 57), str(card["rations"]), font=vital_font, fill=INK, anchor="lm")

    draw.line((left + 16, top + 80, right - 16, top + 80), fill=INK_SOFT, width=1)

    cols = 3
    cell_w = (right - left) / cols
    icon_size = 76
    row_h = 100
    row0 = top + 132
    for i, (key, _label) in enumerate(SKILLS):
        col = i % cols
        row = i // cols
        cx = left + cell_w * col + cell_w / 2
        cy = row0 + row * row_h
        draw_skill(canvas, draw, glyphs[key], card["skills"][key], cx, cy, icon_size, skill_font)

    return canvas


def icon_sheet(glyphs: dict[str, Image.Image]) -> Image.Image:
    items = [("character", "Character"), *[(k, lab) for k, lab, *_ in VITALS], *SKILLS]
    pad = 24
    cell = 140
    label_h = 32
    cols = 5
    rows = 2
    w = pad + cols * (cell + pad)
    h = pad + rows * (cell + label_h + pad)
    sheet = Image.new("RGBA", (w, h), PARCHMENT)
    draw = ImageDraw.Draw(sheet)
    label_font = font(FONT_DIR / "TitilliumWeb-Bold.ttf", 20)
    for i, (key, label) in enumerate(items):
        col = i % cols
        row = i // cols
        x = pad + col * (cell + pad)
        y = pad + row * (cell + label_h + pad)
        big = fit_square(glyphs[key], cell)
        sheet.alpha_composite(big, (x, y))
        draw.text((x + cell / 2, y + cell + 16), label, font=label_font, fill=INK, anchor="mm")
    return sheet


def contact_sheet(paths: list[Path]) -> Image.Image:
    imgs = [Image.open(p).convert("RGBA") for p in paths]
    pad = 24
    tw = pad + len(imgs) * (imgs[0].width + pad)
    th = pad * 2 + imgs[0].height
    sheet = Image.new("RGBA", (tw, th), MAT)
    x = pad
    for im in imgs:
        sheet.alpha_composite(im, (x, pad))
        x += im.width + pad
    return sheet


def main() -> None:
    glyphs = load_glyphs()
    sheet = icon_sheet(glyphs)
    sheet_path = REVIEW / "skill-icons-sheet-v4.png"
    sheet.save(sheet_path)
    print("wrote", sheet_path)

    card_paths = []
    for card in CARDS:
        im = compose_card(card, glyphs)
        path = OUT / f"mock-{card['id']}-v4.png"
        im.save(path)
        card_paths.append(path)
        print("wrote", path)

    contact = contact_sheet(card_paths)
    contact_path = REVIEW / "character-cards-sheet-v4.png"
    contact.save(contact_path)
    print("wrote", contact_path)


if __name__ == "__main__":
    main()
