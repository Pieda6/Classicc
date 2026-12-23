"""Crop the client's second batch of photos to the shop's 4:5 frame and brighten the dark ones.

Run from the repo root: python3 scripts/process-batch2.py
Reads client-assets/products/<nn-slug>/ and writes public/products/<slug>/<n>.webp.
"""
import os
from PIL import Image, ImageEnhance

SRC = "client-assets/products"
MAX_W = 1040  # larger photos are scaled down to this width; smaller ones are left as they are

# (source folder, file, output slug, output number, crop box or top offset, brighten)
# A number is the top of a full-width 4:5 crop; a tuple is an explicit (left, top, width) 4:5 crop.
JOBS = [
    ("09-flowy", "1-thumbnail.webp", "classiccc-flowy", 1, 150, False),
    ("09-flowy", "2-pair-full.webp", "classiccc-flowy", 2, 480, False),
    ("09-flowy", "3-two-women-indoor.webp", "classiccc-flowy", 3, 150, True),
    ("09-flowy", "4-pair-indoor.webp", "classiccc-flowy", 4, 200, True),
    ("09-flowy", "5-two-women-closeup.webp", "classiccc-flowy", 5, 40, True),
    ("10-essence-set", "1-thumbnail.webp", "essence-set", 1, (225, 600, 900), False),
    ("10-essence-set", "2-solo-full.webp", "essence-set", 2, 450, False),
    ("10-essence-set", "3-pair-full.webp", "essence-set", 3, 480, False),
    ("10-essence-set", "4-pair-side.webp", "essence-set", 4, 400, False),
    ("11-essence-tee", "1-white.webp", "essence-tee", 1, 100, False),
    ("11-essence-tee", "2-cream-pair-full.webp", "essence-tee", 2, 500, False),
    ("11-essence-tee", "3-cream-pair-closeup.webp", "essence-tee", 3, 0, False),
    ("12-essence-longsleeves", "1-trio.webp", "essence-longsleeves", 1, 300, False),
    ("12-essence-longsleeves", "3-back-closeup.webp", "essence-longsleeves", 2, 250, True),
    ("12-essence-longsleeves", "2-trio-indoor.webp", "essence-longsleeves", 3, 250, True),
    ("13-h-e", "1-pair.webp", "h-e", 1, 380, False),
    ("13-h-e", "2-pair-front.webp", "h-e", 2, 100, False),
    ("13-h-e", "3-pair-room.webp", "h-e", 3, 330, False),
]


def mean_luma(im):
    g = im.convert("L").resize((64, 64))
    return sum(g.getdata()) / (64 * 64 * 255)


def brighten(im, target=0.36):
    """Lift shadows with a gamma curve until the average brightness reaches the target."""
    m = mean_luma(im)
    if m >= target:
        return im
    gamma = 1.0
    for _ in range(30):
        gamma *= 0.92
        lut = [round(255 * (i / 255) ** gamma) for i in range(256)]
        trial = im.point(lut * 3)
        if mean_luma(trial) >= target:
            break
    trial = ImageEnhance.Contrast(trial).enhance(1.08)
    return ImageEnhance.Color(trial).enhance(1.06)


def crop45(im, spec):
    w, h = im.size
    if isinstance(spec, tuple):
        left, top, cw = spec
    else:
        left, top, cw = 0, spec, w
    ch = round(cw * 5 / 4)
    top = max(0, min(top, h - ch))
    return im.crop((left, top, left + cw, top + ch))


for folder, name, slug, n, spec, dark in JOBS:
    im = Image.open(os.path.join(SRC, folder, name)).convert("RGB")
    im = crop45(im, spec)
    before = mean_luma(im)
    if dark:
        im = brighten(im)
    im = ImageEnhance.Contrast(im).enhance(1.04)
    if im.width > MAX_W:
        im = im.resize((MAX_W, round(MAX_W * im.height / im.width)), Image.LANCZOS)
    os.makedirs(f"public/products/{slug}", exist_ok=True)
    out = f"public/products/{slug}/{n}.webp"
    im.save(out, "WEBP", quality=88, method=6)
    print(f"{out:45} {im.size}  brightness {before:.2f} -> {mean_luma(im):.2f}  {os.path.getsize(out)//1024} KB")
