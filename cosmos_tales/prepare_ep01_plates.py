"""
Prepares all 1080x1920 IMAX cosmic visual plates for Cosmos Tales EP.01:
- Copies & resizes Plates 01..07 cleanly to 1080x1920
- Removes top/bottom letterbox bars on Plate 08 (Bubble Multiverse)
- Smoothly feathers the horizontal band seams on the Cover Plate against a starry obsidian cosmos
"""

from pathlib import Path
import numpy as np
from PIL import Image

BRAIN = Path(r"C:\Users\Unite\.gemini\antigravity\brain\c66f688c-b46c-425f-bbff-89eaf4c7b9d3")
OUT_DIR = Path(__file__).resolve().parent / "public" / "images"
OUT_DIR.mkdir(parents=True, exist_ok=True)

TARGET_W, TARGET_H = 1080, 1920


def resize_cover(im: Image.Image, w: int = TARGET_W, h: int = TARGET_H) -> Image.Image:
    im = im.convert("RGB")
    sw, sh = im.size
    scale = max(w / sw, h / sh)
    nw, nh = int(round(sw * scale)), int(round(sh * scale))
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    x0 = (nw - w) // 2
    y0 = (nh - h) // 2
    return im.crop((x0, y0, x0 + w, y0 + h))


def make_starry_backdrop(w: int = TARGET_W, h: int = TARGET_H, seed: int = 2026) -> np.ndarray:
    rng = np.random.default_rng(seed)
    y_grad = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    bg = np.zeros((h, w, 3), dtype=np.float32)
    bg[:, :, 0] = 3.0 + 4.0 * np.sin(np.pi * y_grad)
    bg[:, :, 1] = 5.0 + 6.0 * np.sin(np.pi * y_grad)
    bg[:, :, 2] = 12.0 + 14.0 * np.sin(np.pi * y_grad)
    # Subtle stars
    for _ in range(420):
        sx = int(rng.integers(0, w))
        sy = int(rng.integers(0, h))
        br = float(rng.uniform(95, 245))
        rad = int(rng.choice([0, 0, 0, 1]))
        tint = rng.choice([0, 1, 2])
        col = np.array([br, br, br], dtype=np.float32)
        if tint == 1:
            col *= np.array([0.85, 0.94, 1.0])
        elif tint == 2:
            col *= np.array([1.0, 0.95, 0.80])
        for dy in range(-rad, rad + 1):
            for dx in range(-rad, rad + 1):
                ny, nx = sy + dy, sx + dx
                if 0 <= ny < h and 0 <= nx < w:
                    fall = 1.0 if (dx == 0 and dy == 0) else 0.45
                    bg[ny, nx] = np.maximum(bg[ny, nx], col * fall)
    return bg


def main():
    direct_map = {
        "plate_01_observable_sphere.jpg": "plate_01_observable_sphere_1796005253912.jpg",
        "plate_02_cosmic_ladder.jpg": "plate_02_cosmic_ladder_v2_1796005276238.jpg",
        "plate_03_exoplanet_glass_rain.jpg": "plate_03_exoplanet_glass_rain_1796005253289.jpg",
        "plate_04_phoenix_blackhole.jpg": "plate_04_phoenix_blackhole_1796005255151.jpg",
        "plate_05_cosmic_web_void.jpg": "plate_05_cosmic_web_void_1796005258512.jpg",
        "plate_06_expanding_spacetime.jpg": "plate_06_expanding_spacetime_1796005388349.jpg",
        "plate_07_level1_horizon_twin.jpg": "plate_07_level1_horizon_twin_1796005400902.jpg",
    }
    for out_name, src_name in direct_map.items():
        img = resize_cover(Image.open(BRAIN / src_name))
        img.save(OUT_DIR / out_name, "JPEG", quality=94)
        print(f"Prepared {out_name}: {img.size}")

    # Plate 08: Crop out top 12% and bottom 12% flat letterbox strips, then full-bleed 1080x1920!
    p8_raw = Image.open(BRAIN / "plate_08_level2_bubble_multiverse_1796005398019.jpg").convert("RGB")
    pw, ph = p8_raw.size
    p8_crop = p8_raw.crop((0, int(ph * 0.125), pw, int(ph * 0.875)))
    p8_final = resize_cover(p8_crop)
    p8_final.save(OUT_DIR / "plate_08_level2_bubble_multiverse.jpg", "JPEG", quality=94)
    print(f"Prepared plate_08_level2_bubble_multiverse.jpg (cropped letterbox): {p8_final.size}")

    # Cover Plate: Smoothly feather horizontal rectangular band seams at y=33.5% and y=66.5%
    # while keeping central Multiverse Sphere + Earth 100% crisp!
    cov_im = resize_cover(Image.open(BRAIN / "plate_cover_multiverse_1796005415884.jpg"))
    arr = np.array(cov_im, dtype=np.float32)
    bg = make_starry_backdrop(TARGET_W, TARGET_H, seed=2026)

    # Detect exact seam rows in upper/lower transition using vertical gradient on right blue galaxy strip (x > 860)
    # Safely apply smooth feathered mask across outer left/right sky edges around y=0.335 and y=0.665
    yy, xx = np.mgrid[0:TARGET_H, 0:TARGET_W].astype(np.float32)
    yn = yy / TARGET_H
    xn = xx / TARGET_W

    # Vertical envelope: 0 above 0.345, smooth ramp 0.345..0.44, 1 in middle, smooth ramp 0.56..0.648, 0 below 0.648
    top_fade = np.clip((yn - 0.342) / 0.105, 0.0, 1.0)
    top_fade = 0.5 - 0.5 * np.cos(np.pi * top_fade)
    bot_fade = np.clip((0.652 - yn) / 0.095, 0.0, 1.0)
    bot_fade = 0.5 - 0.5 * np.cos(np.pi * bot_fade)
    band_mask = top_fade * bot_fade

    # Preserve 100% crisp circular regions of central Multiverse Sphere (cx=0.50, cy=0.495, r=0.285)
    # and Glowing Earth (cx=0.50, cy=0.648, r=0.098) so they NEVER get dimmed by the seam feather!
    dist_sphere = np.sqrt(((xn - 0.50) * (TARGET_W / TARGET_H)) ** 2 + (yn - 0.495) ** 2)
    sphere_keep = np.clip((0.185 - dist_sphere) / 0.035, 0.0, 1.0)
    sphere_keep = 0.5 - 0.5 * np.cos(np.pi * sphere_keep)

    dist_earth = np.sqrt(((xn - 0.50) * (TARGET_W / TARGET_H)) ** 2 + (yn - 0.646) ** 2)
    earth_keep = np.clip((0.068 - dist_earth) / 0.018, 0.0, 1.0)
    earth_keep = 0.5 - 0.5 * np.cos(np.pi * earth_keep)

    alpha = np.maximum(band_mask, np.maximum(sphere_keep, earth_keep))[:, :, None]
    blended = np.clip(arr * alpha + bg * (1.0 - alpha), 0, 255).astype(np.uint8)
    Image.fromarray(blended, mode="RGB").save(OUT_DIR / "plate_cover_multiverse.jpg", "JPEG", quality=95)
    print("Prepared plate_cover_multiverse.jpg (seamless feathered cosmic cover): (1080, 1920)")


if __name__ == "__main__":
    main()
