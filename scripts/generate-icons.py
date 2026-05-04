from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[1]
ICON_DIR = ROOT / "src-tauri" / "icons"
CANVAS = 1024


Color = tuple[int, int, int, int]


def clamp(value: float, low: int = 0, high: int = 255) -> int:
    return max(low, min(high, int(round(value))))


def mix(a: Color, b: Color, t: float) -> Color:
    t = max(0.0, min(1.0, t))
    return (
        clamp(a[0] + (b[0] - a[0]) * t),
        clamp(a[1] + (b[1] - a[1]) * t),
        clamp(a[2] + (b[2] - a[2]) * t),
        clamp(a[3] + (b[3] - a[3]) * t),
    )


def cubic(
    p0: tuple[float, float],
    p1: tuple[float, float],
    p2: tuple[float, float],
    p3: tuple[float, float],
    t: float,
) -> tuple[float, float]:
    u = 1.0 - t
    x = (u**3 * p0[0]) + (3 * u**2 * t * p1[0]) + (3 * u * t**2 * p2[0]) + (t**3 * p3[0])
    y = (u**3 * p0[1]) + (3 * u**2 * t * p1[1]) + (3 * u * t**2 * p2[1]) + (t**3 * p3[1])
    return x, y


def curve_points(
    p0: tuple[float, float],
    p1: tuple[float, float],
    p2: tuple[float, float],
    p3: tuple[float, float],
    steps: int = 18,
) -> list[tuple[float, float]]:
    return [cubic(p0, p1, p2, p3, i / steps) for i in range(steps + 1)]


def scale_box(box: tuple[float, float, float, float], scale: float) -> tuple[int, int, int, int]:
    return tuple(round(v * scale) for v in box)


def rounded_mask(size: int, radius: int) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.rounded_rectangle((0, 0, size, size), radius=radius, fill=255)
    return mask


def background(size: int) -> Image.Image:
    image = Image.new("RGBA", (size, size))
    pixels = image.load()
    cx = size * 0.52
    cy = size * 0.50

    for y in range(size):
        for x in range(size):
            ny = y / max(size - 1, 1)
            radial = min(1.0, math.hypot((x - cx) / size, (y - cy) / size) * 1.55)
            top = mix((8, 8, 20, 255), (22, 16, 46, 255), 1.0 - radial)
            tint = mix((7, 11, 29, 255), (18, 10, 31, 255), ny)
            color = mix(top, tint, 0.58)
            if x < size * 0.32:
                color = mix(color, (42, 13, 54, 255), 0.22 * (1.0 - x / (size * 0.32)))
            pixels[x, y] = color

    radius = round(size * 0.185)
    mask = rounded_mask(size, radius)
    image.putalpha(mask)

    edge = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    edge_draw = ImageDraw.Draw(edge)
    inset = round(size * 0.008)
    edge_draw.rounded_rectangle(
        (inset, inset, size - inset, size - inset),
        radius=radius,
        outline=(210, 190, 255, 44),
        width=max(2, round(size * 0.006)),
    )
    edge = edge.filter(ImageFilter.GaussianBlur(max(1, round(size * 0.003))))
    image = Image.alpha_composite(image, edge)

    stars = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(stars)
    star_specs = [
        (188, 178, 42, (255, 167, 255, 245)),
        (850, 818, 44, (167, 135, 255, 245)),
        (845, 300, 10, (160, 119, 255, 210)),
        (892, 658, 7, (177, 130, 255, 210)),
        (116, 342, 8, (230, 73, 255, 220)),
        (236, 178, 5, (240, 130, 255, 190)),
        (820, 190, 7, (130, 102, 255, 200)),
        (268, 880, 5, (171, 92, 255, 180)),
        (720, 898, 4, (92, 103, 255, 180)),
    ]
    for x, y, r, color in star_specs:
        x = round(x * size / CANVAS)
        y = round(y * size / CANVAS)
        r = max(1, round(r * size / CANVAS))
        if r > 12 * size / CANVAS:
            draw.polygon([(x, y - r), (x + r // 4, y - r // 4), (x + r, y), (x + r // 4, y + r // 4), (x, y + r), (x - r // 4, y + r // 4), (x - r, y), (x - r // 4, y - r // 4)], fill=color)
        else:
            draw.ellipse((x - r, y - r, x + r, y + r), fill=color)
    stars = stars.filter(ImageFilter.GaussianBlur(max(0.4, size * 0.0008)))
    return Image.alpha_composite(image, stars)


def crescent_mask(size: int) -> Image.Image:
    scale = size / CANVAS
    outer = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(outer)
    draw.ellipse(scale_box((160, 175, 860, 875), scale), fill=255)

    inner = Image.new("L", (size, size), 0)
    inner_draw = ImageDraw.Draw(inner)
    inner_draw.ellipse(scale_box((306, 156, 902, 804), scale), fill=255)

    mask = Image.new("L", (size, size), 0)
    mask_pixels = mask.load()
    outer_pixels = outer.load()
    inner_pixels = inner.load()
    for y in range(size):
        for x in range(size):
            value = max(0, outer_pixels[x, y] - inner_pixels[x, y])
            mask_pixels[x, y] = value
    return mask.filter(ImageFilter.GaussianBlur(max(0.25, size * 0.00035)))


def gradient_fill_from_mask(mask: Image.Image, left: Color, mid: Color, right: Color) -> Image.Image:
    size = mask.size[0]
    image = Image.new("RGBA", mask.size, (0, 0, 0, 0))
    pixels = image.load()
    mask_pixels = mask.load()
    for y in range(size):
        for x in range(size):
            alpha = mask_pixels[x, y]
            if alpha == 0:
                continue
            t = (x + y * 0.34) / (size * 1.34)
            color = mix(left, mid, min(1.0, t * 1.55)) if t < 0.65 else mix(mid, right, (t - 0.65) / 0.35)
            noise = (((x * 73856093) ^ (y * 19349663)) & 255) / 255
            sparkle = 0.975 + (noise - 0.5) * 0.07
            pixels[x, y] = (
                clamp(color[0] * sparkle),
                clamp(color[1] * sparkle),
                clamp(color[2] * sparkle),
                alpha,
            )
    return image


def add_crescent(image: Image.Image) -> Image.Image:
    size = image.size[0]
    mask = crescent_mask(size)

    glow = Image.new("RGBA", image.size, (255, 38, 168, 0))
    glow.putalpha(mask.filter(ImageFilter.GaussianBlur(max(8, round(size * 0.028)))))
    glow_pixels = glow.load()
    for y in range(size):
        for x in range(size):
            alpha = glow_pixels[x, y][3]
            if alpha:
                glow_pixels[x, y] = (204, 54, 255, clamp(alpha * 0.58),)
    image = Image.alpha_composite(image, glow)

    moon = gradient_fill_from_mask(
        mask,
        (255, 62, 144, 255),
        (211, 61, 255, 255),
        (60, 128, 255, 255),
    )
    image = Image.alpha_composite(image, moon)

    scale = size / CANVAS
    highlight = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(highlight)
    draw.arc(
        scale_box((168, 180, 850, 870), scale),
        start=122,
        end=246,
        fill=(255, 236, 246, 200),
        width=max(2, round(8 * scale)),
    )
    draw.arc(
        scale_box((168, 178, 850, 872), scale),
        start=32,
        end=118,
        fill=(139, 96, 255, 105),
        width=max(2, round(6 * scale)),
    )
    return Image.alpha_composite(image, highlight)


def add_disc(image: Image.Image) -> Image.Image:
    size = image.size[0]
    scale = size / CANVAS
    disc = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(disc)

    shadow = Image.new("RGBA", image.size, (0, 0, 0, 0))
    shadow_draw = ImageDraw.Draw(shadow)
    shadow_draw.ellipse(scale_box((268, 180, 870, 800), scale), fill=(0, 0, 0, 170))
    shadow = shadow.filter(ImageFilter.GaussianBlur(max(10, round(28 * scale))))
    image = Image.alpha_composite(image, shadow)

    disc_bounds = scale_box((290, 190, 870, 790), scale)
    draw.ellipse(disc_bounds, fill=(5, 7, 23, 244), outline=(68, 38, 125, 130), width=max(2, round(3 * scale)))

    for i, alpha in enumerate([72, 58, 48, 38, 30, 24, 20]):
        inset = round((44 + i * 34) * scale)
        box = (disc_bounds[0] + inset, disc_bounds[1] + inset, disc_bounds[2] - inset, disc_bounds[3] - inset)
        color = (100, 54, 150, alpha) if i % 2 == 0 else (50, 85, 180, alpha)
        draw.ellipse(box, outline=color, width=max(1, round(2 * scale)))

    draw.arc(scale_box((324, 225, 825, 738), scale), 158, 266, fill=(255, 78, 169, 120), width=max(2, round(4 * scale)))
    draw.arc(scale_box((323, 218, 838, 744), scale), 330, 52, fill=(77, 124, 255, 105), width=max(2, round(4 * scale)))

    draw.ellipse(scale_box((462, 452, 584, 574), scale), fill=(30, 14, 55, 250), outline=(184, 52, 230, 160), width=max(2, round(4 * scale)))
    draw.ellipse(scale_box((488, 478, 558, 548), scale), fill=(18, 14, 38, 245))

    return Image.alpha_composite(image, disc)


def note_mask(size: int) -> Image.Image:
    scale = size / CANVAS
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)

    draw.rounded_rectangle(scale_box((628, 240, 677, 638), scale), radius=round(22 * scale), fill=255)
    draw.ellipse(scale_box((498, 610, 666, 766), scale), fill=255)

    flag_outer = (
        curve_points((656, 244), (714, 244), (776, 314), (792, 390), 18)
        + curve_points((792, 390), (803, 468), (742, 548), (679, 604), 18)[1:]
        + curve_points((679, 604), (715, 512), (696, 456), (664, 398), 18)[1:]
        + curve_points((664, 398), (644, 360), (638, 305), (656, 244), 18)[1:]
    )
    draw.polygon([(round(x * scale), round(y * scale)) for x, y in flag_outer], fill=255)

    return mask.filter(ImageFilter.GaussianBlur(max(0.2, size * 0.00025)))


def add_note(image: Image.Image) -> Image.Image:
    size = image.size[0]
    scale = size / CANVAS
    mask = note_mask(size)

    glow_mask = mask.filter(ImageFilter.GaussianBlur(max(8, round(18 * scale))))
    glow = Image.new("RGBA", image.size, (76, 129, 255, 0))
    glow.putalpha(glow_mask)
    glow_pixels = glow.load()
    for y in range(size):
        for x in range(size):
            alpha = glow_pixels[x, y][3]
            if alpha:
                glow_pixels[x, y] = (100, 95, 255, clamp(alpha * 0.58))
    image = Image.alpha_composite(image, glow)

    fill = gradient_fill_from_mask(
        mask,
        (255, 86, 185, 255),
        (196, 108, 255, 255),
        (118, 224, 255, 255),
    )
    image = Image.alpha_composite(image, fill)

    shine = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(shine)
    draw.rounded_rectangle(scale_box((641, 252, 655, 623), scale), radius=round(8 * scale), fill=(255, 255, 255, 150))
    draw.arc(scale_box((520, 625, 642, 742), scale), start=210, end=332, fill=(255, 234, 250, 130), width=max(2, round(6 * scale)))
    draw.arc(scale_box((650, 262, 774, 494), scale), start=98, end=230, fill=(231, 255, 255, 110), width=max(2, round(5 * scale)))
    return Image.alpha_composite(image, shine)


def make_icon(size: int = CANVAS) -> Image.Image:
    image = background(size)
    image = add_crescent(image)
    image = add_disc(image)
    image = add_note(image)

    radius = round(size * 0.185)
    mask = rounded_mask(size, radius)
    image.putalpha(mask)
    return image


def write_svg() -> None:
    svg = """<svg width="1024" height="1024" viewBox="0 0 1024 1024" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" rx="190" fill="url(#bg)"/>
  <path d="M514 181c-190 0-344 154-344 344s154 344 344 344c96 0 183-39 245-102-49 28-106 45-167 45-183 0-331-148-331-331 0-118 62-222 155-281a344 344 0 0 1 98-19Z" fill="url(#moon)"/>
  <circle cx="580" cy="490" r="292" fill="#050717" stroke="#44207d" stroke-opacity=".65" stroke-width="6"/>
  <circle cx="580" cy="490" r="230" stroke="#7d3db6" stroke-opacity=".34" stroke-width="3"/>
  <circle cx="580" cy="490" r="185" stroke="#315abf" stroke-opacity=".25" stroke-width="3"/>
  <circle cx="523" cy="513" r="61" fill="#140e27" stroke="#bf34e6" stroke-opacity=".72" stroke-width="6"/>
  <path d="M628 240h49v398h-49z" fill="url(#note)"/>
  <ellipse cx="582" cy="688" rx="84" ry="78" fill="url(#note)"/>
  <path d="M660 244c82 22 142 96 129 171-9 52-43 114-111 185V410c-24-39-36-96-18-166Z" fill="url(#note)"/>
  <path d="M191 178 205 215 243 228 205 241 191 279 178 241 139 228 178 215Z" fill="#ffc8ff"/>
  <path d="M850 795 863 831 900 844 863 856 850 893 837 856 800 844 837 831Z" fill="#d8c8ff"/>
  <defs>
    <linearGradient id="bg" x1="102" y1="58" x2="909" y2="945" gradientUnits="userSpaceOnUse">
      <stop stop-color="#090816"/>
      <stop offset=".5" stop-color="#151136"/>
      <stop offset="1" stop-color="#05091d"/>
    </linearGradient>
    <linearGradient id="moon" x1="178" y1="235" x2="771" y2="875" gradientUnits="userSpaceOnUse">
      <stop stop-color="#ff6ba5"/>
      <stop offset=".55" stop-color="#c23cff"/>
      <stop offset="1" stop-color="#3f86ff"/>
    </linearGradient>
    <linearGradient id="note" x1="516" y1="732" x2="780" y2="268" gradientUnits="userSpaceOnUse">
      <stop stop-color="#ff54ba"/>
      <stop offset=".52" stop-color="#b66dff"/>
      <stop offset="1" stop-color="#8ae6ff"/>
    </linearGradient>
  </defs>
</svg>
"""
    (ICON_DIR / "icon.svg").write_text(svg, encoding="utf-8")


def main() -> None:
    ICON_DIR.mkdir(parents=True, exist_ok=True)

    source = make_icon(CANVAS * 2).resize((CANVAS, CANVAS), Image.Resampling.LANCZOS)
    source.save(ICON_DIR / "source-icon.png")
    source.save(ICON_DIR / "icon.png")
    source.resize((32, 32), Image.Resampling.LANCZOS).save(ICON_DIR / "32x32.png")
    source.resize((128, 128), Image.Resampling.LANCZOS).save(ICON_DIR / "128x128.png")
    source.resize((256, 256), Image.Resampling.LANCZOS).save(ICON_DIR / "128x128@2x.png")
    source.resize((256, 256), Image.Resampling.LANCZOS).save(ICON_DIR / "256x256.png")
    source.save(
        ICON_DIR / "icon.ico",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    write_svg()


if __name__ == "__main__":
    main()
