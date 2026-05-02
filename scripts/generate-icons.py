from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
ICON_DIR = ROOT / "src-tauri" / "icons"


def lerp(a: int, b: int, t: float) -> int:
    return int(a + (b - a) * t)


def gradient(size: int, top: tuple[int, int, int], bottom: tuple[int, int, int]) -> Image.Image:
    image = Image.new("RGBA", (size, size))
    pixels = image.load()
    for y in range(size):
        t = y / max(size - 1, 1)
        row = (
            lerp(top[0], bottom[0], t),
            lerp(top[1], bottom[1], t),
            lerp(top[2], bottom[2], t),
            255,
        )
        for x in range(size):
            pixels[x, y] = row
    return image


def make_icon(size: int = 1024) -> Image.Image:
    scale = size / 1024
    radius = int(220 * scale)

    base = gradient(size, (20, 22, 34), (8, 10, 18))
    mask = Image.new("L", (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle((0, 0, size, size), radius=radius, fill=255)
    base.putalpha(mask)

    shadow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.ellipse(
        (
            int(160 * scale),
            int(170 * scale),
            int(895 * scale),
            int(905 * scale),
        ),
        fill=(0, 0, 0, 95),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(int(38 * scale)))
    image = Image.alpha_composite(base, shadow)

    disc = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    disc_draw = ImageDraw.Draw(disc)
    disc_bounds = (
        int(155 * scale),
        int(145 * scale),
        int(875 * scale),
        int(865 * scale),
    )
    disc_draw.ellipse(disc_bounds, fill=(255, 49, 105, 255))
    disc_draw.ellipse(
        (
            int(230 * scale),
            int(215 * scale),
            int(845 * scale),
            int(830 * scale),
        ),
        fill=(177, 34, 148, 210),
    )
    disc_draw.ellipse(
        (
            int(335 * scale),
            int(320 * scale),
            int(730 * scale),
            int(715 * scale),
        ),
        fill=(18, 21, 33, 235),
    )
    disc_draw.ellipse(
        (
            int(455 * scale),
            int(440 * scale),
            int(610 * scale),
            int(595 * scale),
        ),
        fill=(255, 221, 232, 255),
    )
    image = Image.alpha_composite(image, disc)

    shine = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    shine_draw = ImageDraw.Draw(shine)
    shine_draw.arc(
        (
            int(245 * scale),
            int(235 * scale),
            int(805 * scale),
            int(795 * scale),
        ),
        start=207,
        end=306,
        fill=(255, 232, 240, 145),
        width=int(30 * scale),
    )
    shine_draw.arc(
        (
            int(270 * scale),
            int(260 * scale),
            int(780 * scale),
            int(770 * scale),
        ),
        start=27,
        end=105,
        fill=(255, 255, 255, 65),
        width=int(18 * scale),
    )
    image = Image.alpha_composite(image, shine)

    note = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    note_draw = ImageDraw.Draw(note)
    white = (255, 246, 250, 255)
    pink = (255, 132, 177, 255)
    note_draw.rounded_rectangle(
        (
            int(575 * scale),
            int(250 * scale),
            int(635 * scale),
            int(635 * scale),
        ),
        radius=int(28 * scale),
        fill=white,
    )
    note_draw.rounded_rectangle(
        (
            int(415 * scale),
            int(300 * scale),
            int(635 * scale),
            int(365 * scale),
        ),
        radius=int(32 * scale),
        fill=white,
    )
    note_draw.rounded_rectangle(
        (
            int(415 * scale),
            int(300 * scale),
            int(475 * scale),
            int(570 * scale),
        ),
        radius=int(28 * scale),
        fill=white,
    )
    note_draw.ellipse(
        (
            int(325 * scale),
            int(530 * scale),
            int(500 * scale),
            int(705 * scale),
        ),
        fill=white,
    )
    note_draw.ellipse(
        (
            int(505 * scale),
            int(600 * scale),
            int(700 * scale),
            int(795 * scale),
        ),
        fill=pink,
    )
    note_draw.ellipse(
        (
            int(365 * scale),
            int(575 * scale),
            int(460 * scale),
            int(670 * scale),
        ),
        fill=(255, 49, 105, 255),
    )
    note_draw.ellipse(
        (
            int(550 * scale),
            int(648 * scale),
            int(655 * scale),
            int(753 * scale),
        ),
        fill=(112, 26, 105, 255),
    )
    image = Image.alpha_composite(image, note)

    border = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    border_draw = ImageDraw.Draw(border)
    border_draw.rounded_rectangle(
        (
            int(10 * scale),
            int(10 * scale),
            int(1014 * scale),
            int(1014 * scale),
        ),
        radius=radius,
        outline=(255, 255, 255, 35),
        width=int(10 * scale),
    )
    return Image.alpha_composite(image, border)


def write_svg() -> None:
    svg = """<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" rx="220" fill="url(#bg)"/>
  <circle cx="515" cy="505" r="360" fill="#ff3169"/>
  <circle cx="538" cy="522" r="308" fill="#b12294" fill-opacity="0.82"/>
  <circle cx="532" cy="518" r="198" fill="#121521" fill-opacity="0.94"/>
  <circle cx="532" cy="518" r="78" fill="#ffdce8"/>
  <path d="M260 617a285 285 0 0 1 423-270" stroke="#fff3f8" stroke-width="30" stroke-linecap="round" opacity=".55"/>
  <path d="M575 250h60v385h-60z" fill="#fff6fa"/>
  <path d="M415 300h220v65H415z" fill="#fff6fa"/>
  <path d="M415 300h60v270h-60z" fill="#fff6fa"/>
  <ellipse cx="413" cy="618" rx="88" ry="88" fill="#fff6fa"/>
  <ellipse cx="603" cy="698" rx="98" ry="98" fill="#ff84b1"/>
  <defs>
    <linearGradient id="bg" x1="0" x2="1024" y1="0" y2="1024" gradientUnits="userSpaceOnUse">
      <stop stop-color="#151724"/>
      <stop offset="1" stop-color="#080a12"/>
    </linearGradient>
  </defs>
</svg>
"""
    (ICON_DIR / "icon.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    ICON_DIR.mkdir(parents=True, exist_ok=True)
    source = make_icon()
    source.save(ICON_DIR / "icon.png")
    source.resize((32, 32), Image.Resampling.LANCZOS).save(ICON_DIR / "32x32.png")
    source.resize((128, 128), Image.Resampling.LANCZOS).save(ICON_DIR / "128x128.png")
    source.resize((256, 256), Image.Resampling.LANCZOS).save(ICON_DIR / "128x128@2x.png")
    source.save(
        ICON_DIR / "icon.ico",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    write_svg()


if __name__ == "__main__":
    main()
