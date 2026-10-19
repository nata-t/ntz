"""Turn the passport photo into the hero's source material.

The original never ships. This script keys out the studio background,
tone-maps the subject for print, and writes:

  public/portrait/source.webp    luminance + alpha, the WebGL shader's input
  public/portrait/halftone.png   ink halftone on transparent (paper side fallback)
  public/portrait/dither.png     1-bit ordered dither on transparent (system side fallback)

Run: python3 scripts/process-portrait.py
"""

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src" / "portrait-original.webp"
OUT = ROOT / "public" / "portrait"

INK = (23, 22, 20)
SYS_INK = (236, 230, 217)

# Shared with the shader (components/gl/portrait-shader.ts) so the
# fallback images and the live render read as the same print.
TEX_HEIGHT = 1100
HALFTONE_CELL = 7.0  # px at TEX_HEIGHT
HALFTONE_ANGLE = np.deg2rad(45)
DITHER_PIXEL = 3  # px at TEX_HEIGHT


def fit_background(rgb: np.ndarray, seeds: np.ndarray) -> np.ndarray:
    """Quadratic surface per channel through confident background pixels."""
    h, w, _ = rgb.shape
    ys, xs = np.nonzero(seeds)
    pick = np.random.default_rng(1).choice(len(xs), size=min(40000, len(xs)), replace=False)
    x = xs[pick] / w
    y = ys[pick] / h
    basis = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], axis=1)
    gy, gx = np.mgrid[0:h, 0:w]
    gx = gx / w
    gy = gy / h
    full = np.stack([np.ones_like(gx), gx, gy, gx * gx, gy * gy, gx * gy], axis=-1)
    model = np.empty_like(rgb)
    for c in range(3):
        coef, *_ = np.linalg.lstsq(basis, rgb[ys[pick], xs[pick], c], rcond=None)
        model[..., c] = full @ coef
    return model


def key_alpha(rgb: np.ndarray) -> np.ndarray:
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    seeds = (b > 225) & (b - r > 22) & (b - g > 14)
    bg = fit_background(rgb, seeds)
    dist = np.linalg.norm(rgb - bg, axis=-1)
    alpha = np.clip((dist - 16) / (58 - 16), 0, 1)

    # Background = low-alpha region connected to the frame edge. Anything
    # low-alpha but enclosed (eye whites, highlights) belongs to the subject.
    h, w = alpha.shape
    # .copy(): fromarray shares the numpy buffer and floodfill would no-op on it.
    low = Image.fromarray(((alpha < 0.5) * 255).astype(np.uint8), "L").copy()
    for x in range(0, w, 7):
        for y in (0, h - 1):
            if low.getpixel((x, y)) == 255:
                ImageDraw.floodfill(low, (x, y), 128)
    for y in range(0, h, 7):
        for x in (0, w - 1):
            if low.getpixel((x, y)) == 255:
                ImageDraw.floodfill(low, (x, y), 128)
    connected = np.array(low) == 128
    # Inside the background region, drop the keying noise floor so the
    # halftone doesn't print faint dots across the empty paper.
    alpha = np.where(connected, np.clip((alpha - 0.18) / 0.82, 0, 1), 1.0)

    # Choke one pixel and feather so curls keep a soft, believable edge.
    a_img = Image.fromarray((alpha * 255).astype(np.uint8), "L")
    a_img = a_img.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    return np.asarray(a_img).astype(np.float32) / 255


def tone(rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    lum = (0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]) / 255
    img = Image.fromarray((lum * 255).astype(np.uint8), "L")
    # Local contrast first, so the face keeps its structure through the screen.
    img = img.filter(ImageFilter.UnsharpMask(radius=24, percent=60, threshold=0))
    img = img.filter(ImageFilter.UnsharpMask(radius=2, percent=80, threshold=2))
    lum = np.asarray(img).astype(np.float32) / 255
    # Levels: black point, white point, then a gentle lift for the skin tones.
    lum = np.clip((lum - 0.05) / (0.80 - 0.05), 0, 1) ** 0.82
    # Floor the subject so the black hoodie still reads as a silhouette
    # (a sparse texture) against pure black on the system side.
    lum = np.where(alpha > 0.02, 0.13 + lum * 0.87, lum)
    return lum


def crop_box(alpha: np.ndarray, pad: float = 0.04) -> tuple[int, int, int, int]:
    ys, xs = np.nonzero(alpha > 0.05)
    h, w = alpha.shape
    p = int(pad * h)
    top = max(0, ys.min() - p)
    left = max(0, xs.min() - p)
    right = min(w, xs.max() + p)
    return left, top, right, h  # keep the bottom edge: the photo is cut by the frame


def halftone(lum: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    h, w = lum.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32) + 0.5
    ca, sa = np.cos(HALFTONE_ANGLE), np.sin(HALFTONE_ANGLE)
    u = (xx * ca + yy * sa) / HALFTONE_CELL
    v = (-xx * sa + yy * ca) / HALFTONE_CELL
    cu = np.floor(u) + 0.5
    cv = np.floor(v) + 0.5
    # Cell center back in image space; sample tone there.
    cx = (cu * ca - cv * sa) * HALFTONE_CELL
    cy = (cu * sa + cv * ca) * HALFTONE_CELL
    ix = np.clip(cx.astype(int), 0, w - 1)
    iy = np.clip(cy.astype(int), 0, h - 1)
    blurred = np.asarray(
        Image.fromarray((lum * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(HALFTONE_CELL * 0.35))
    ).astype(np.float32) / 255
    ink = (1 - blurred[iy, ix]) * alpha[iy, ix]
    radius = np.sqrt(np.clip(ink, 0, 1)) * 0.74
    d = np.hypot(u - cu, v - cv)
    # The +0.5 antialiasing offset would print a half dot at every empty
    # cell center; fade it out as the radius approaches zero.
    cover = np.clip((radius - d) * HALFTONE_CELL + 0.5, 0, 1) * np.clip(radius * HALFTONE_CELL, 0, 1)
    out = np.zeros((h, w, 4), np.uint8)
    out[..., :3] = INK
    out[..., 3] = (cover * 255).astype(np.uint8)
    return out


def bayer(n: int) -> np.ndarray:
    m = np.array([[0, 2], [3, 1]], np.float32)
    while m.shape[0] < n:
        m = np.block([[4 * m, 4 * m + 2], [4 * m + 3, 4 * m + 1]])
    return (m + 0.5) / (n * n)


def dither(lum: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    h, w = lum.shape
    gh, gw = h // DITHER_PIXEL, w // DITHER_PIXEL
    small_l = np.asarray(Image.fromarray((lum * 255).astype(np.uint8)).resize((gw, gh), Image.BOX)).astype(np.float32) / 255
    small_a = np.asarray(Image.fromarray((alpha * 255).astype(np.uint8)).resize((gw, gh), Image.BOX)).astype(np.float32) / 255
    b = bayer(8)
    thresh = np.tile(b, (gh // 8 + 1, gw // 8 + 1))[:gh, :gw]
    lit = (small_l * small_a) > thresh
    out = np.zeros((gh, gw, 4), np.uint8)
    out[..., :3] = SYS_INK
    out[..., 3] = np.where(lit, 255, 0)
    return np.asarray(Image.fromarray(out, "RGBA").resize((gw * DITHER_PIXEL, gh * DITHER_PIXEL), Image.NEAREST))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    rgb = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
    alpha = key_alpha(rgb)
    lum = tone(rgb, alpha)

    box = crop_box(alpha)
    l_img = Image.fromarray((lum * 255).astype(np.uint8)).crop(box)
    a_img = Image.fromarray((alpha * 255).astype(np.uint8)).crop(box)
    scale = TEX_HEIGHT / l_img.height
    size = (round(l_img.width * scale), TEX_HEIGHT)
    l_img = l_img.resize(size, Image.LANCZOS)
    a_img = a_img.resize(size, Image.LANCZOS)

    # Shader source: luminance in RGB, cutout in alpha.
    source = Image.merge("RGBA", (l_img, l_img, l_img, a_img))
    source.save(OUT / "source.webp", "WEBP", quality=90, method=6)

    lum_c = np.asarray(l_img).astype(np.float32) / 255
    alpha_c = np.asarray(a_img).astype(np.float32) / 255
    Image.fromarray(halftone(lum_c, alpha_c), "RGBA").save(OUT / "halftone.png", optimize=True)
    Image.fromarray(dither(lum_c, alpha_c), "RGBA").save(OUT / "dither.png", optimize=True)

    print("source", size, "->", OUT)


if __name__ == "__main__":
    main()
