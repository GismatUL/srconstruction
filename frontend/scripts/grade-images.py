#!/usr/bin/env python3
"""
Gives every site photo the same look: calmer colour, softer sky, slightly warm, gentle contrast.

The source renders and photos come from different cameras and render engines (neon grass,
electric-blue skies), which makes pages look patched together. This script reads the
ORIGINAL file from git (so it is safe to re-run — it never grades an already graded file)
and writes the graded version to public/images/.

Usage (from frontend/):  python3 scripts/grade-images.py            # all photos
                         python3 scripts/grade-images.py oscar.jpg  # one photo
Needs: pip install opencv-python numpy
"""
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "images"
# Commit that holds the untouched originals (as exported from Figma).
SOURCE_REF = "b96d868753edf86189f204ac176b6f1c92cb3256"

# name -> per-photo options on top of the shared grade.
#   sat: overall saturation   sky: saturation of blues   green: saturation of greens
#   lift: shadow lift (0..1)  warm: warm shift in LAB b   crop: (x0, y0, x1, y1) as fractions
PHOTOS = {
    "central.jpg": dict(green=0.70, sky=0.62),
    "central2.jpg": dict(green=0.62),
    "oscar.jpg": dict(sky=0.58, lift=0.10),
    "oscar2.jpg": dict(sky=0.50, lift=0.22),
    "oscar3.jpg": dict(lift=0.08),
    "building.jpg": dict(sat=0.80, crop=(0.0, 0.0, 1.0, 0.94)),
    "ahmadli.jpg": dict(sky=0.58, lift=0.14),
    "teras.jpg": dict(sky=0.58, lift=0.08),
    "studio.jpg": dict(sat=0.78),
    "news1.jpg": dict(sat=0.70),
    "news2.jpg": dict(),
    "news3.jpg": dict(sat=0.80),
    "news4.jpg": dict(sat=0.72),
}
DEFAULTS = dict(sat=0.86, sky=0.68, green=0.80, lift=0.04, warm=3.0, crop=None)


def original(name: str) -> np.ndarray:
    blob = subprocess.run(
        ["git", "show", f"{SOURCE_REF}:frontend/public/images/{name}"],
        cwd=ROOT, check=True, capture_output=True,
    ).stdout
    return cv2.imdecode(np.frombuffer(blob, np.uint8), cv2.IMREAD_COLOR)


def band(h: np.ndarray, lo: float, hi: float, feather: float = 8.0) -> np.ndarray:
    """Soft 0..1 mask for hues between lo and hi (OpenCV hue, 0..180)."""
    up = np.clip((h - (lo - feather)) / feather, 0, 1)
    down = np.clip(((hi + feather) - h) / feather, 0, 1)
    return up * down


def grade(img: np.ndarray, sat, sky, green, lift, warm, crop) -> np.ndarray:
    if crop:
        hh, ww = img.shape[:2]
        x0, y0, x1, y1 = crop
        img = img[int(y0 * hh):int(y1 * hh), int(x0 * ww):int(x1 * ww)]

    # 1. Saturation: overall, with blues (sky) and greens (render grass) pulled back further.
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV).astype(np.float32)
    h, s = hsv[..., 0], hsv[..., 1]
    factor = np.full_like(s, sat)
    blue, grn = band(h, 92, 128), band(h, 36, 80)
    factor = factor * (1 - blue) + sky * blue
    factor = factor * (1 - grn) + min(sat, green) * grn
    hsv[..., 1] = np.clip(s * factor, 0, 255)
    img = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)

    # 2. Tone: lift shadows, then a gentle S-curve, on lightness only.
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0] / 255.0
    L = L + lift * (1 - L) ** 3
    L = L + 0.06 * np.sin(2 * np.pi * (L - 0.5)) / (2 * np.pi) * 2  # mild contrast
    lab[..., 0] = np.clip(L, 0, 1) * 255.0
    # 3. Warmth: a small shift towards yellow, strongest in the highlights (paper-white skies).
    lab[..., 2] = np.clip(lab[..., 2] + warm * (0.4 + 0.6 * L), 0, 255)
    return cv2.cvtColor(lab.astype(np.uint8), cv2.COLOR_LAB2BGR)


def main() -> None:
    names = sys.argv[1:] or list(PHOTOS)
    for name in names:
        opts = {**DEFAULTS, **PHOTOS[name]}
        out = grade(original(name), **opts)
        cv2.imwrite(str(OUT / name), out, [cv2.IMWRITE_JPEG_QUALITY, 86, cv2.IMWRITE_JPEG_PROGRESSIVE, 1])
        print(f"graded {name}  {out.shape[1]}x{out.shape[0]}")


if __name__ == "__main__":
    main()
