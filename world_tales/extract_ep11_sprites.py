import shutil
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from extract_sprites import extract_clean_rgba, find_valley_split

BRAIN = Path(r"C:\Users\Unite\.gemini\antigravity\brain\a8036df9-a2db-4c31-9501-21099e7520b3")
PROJ = Path(__file__).resolve().parent
OUT_DIR = PROJ / "public" / "sprites"
IMG_DIR = PROJ / "public" / "images"
OUT_DIR.mkdir(parents=True, exist_ok=True)
IMG_DIR.mkdir(parents=True, exist_ok=True)

SHEETS = [
    (
        BRAIN / "cuban_characters_sheet_1795770513291.jpg",
        ["cm_jfk_tense", "cm_khrushchev", "cm_arkhipov_hero", "cm_castro"],
    ),
    (
        BRAIN / "cuban_props_sheet_1795770514958.jpg",
        ["cm_nuclear_missile", "cm_b59_submarine", "cm_u2_spyplane", "cm_red_hotline"],
    ),
]


def main():
    shutil.copyfile(
        BRAIN / "bg_b59_submarine_interior_1795770478688.jpg",
        IMG_DIR / "bg_b59_submarine_interior.jpg",
    )
    shutil.copyfile(
        BRAIN / "bg_whitehouse_war_room_1962_1795770487155.jpg",
        IMG_DIR / "bg_whitehouse_war_room_1962.jpg",
    )
    print("Copied EP11 Cuban Missile Crisis background plates to public/images/")

    for sheet_path, names in SHEETS:
        bgr = cv2.imread(str(sheet_path), cv2.IMREAD_COLOR)
        h, w = bgr.shape[:2]
        my, mx_top, mx_bot = find_valley_split(bgr)
        quads = [
            bgr[0:my, 0:mx_top],
            bgr[0:my, mx_top:w],
            bgr[my:h, 0:mx_bot],
            bgr[my:h, mx_bot:w],
        ]
        for q_bgr, name in zip(quads, names):
            rgba = extract_clean_rgba(q_bgr)
            out_p = OUT_DIR / f"{name}.png"
            Image.fromarray(rgba, mode="RGBA").save(out_p)
            print(f"Saved {out_p.name}: {rgba.shape[1]}x{rgba.shape[0]}")

    # Scan & report any remaining enclosed studio-white pockets > 40px
    for p in sorted(OUT_DIR.glob("cm_*.png")):
        im = cv2.imread(str(p), cv2.IMREAD_UNCHANGED)
        b, g, r, a = im[:, :, 0], im[:, :, 1], im[:, :, 2], im[:, :, 3]
        spread = np.maximum(np.maximum(r.astype(int), g.astype(int)), b.astype(int)) - np.minimum(np.minimum(r.astype(int), g.astype(int)), b.astype(int))
        white_opaque = (a > 200) & (r > 240) & (g > 240) & (b > 240) & (spread <= 16)
        num, labels, stats, _ = cv2.connectedComponentsWithStats(white_opaque.astype(np.uint8))
        big = [
            (int(stats[i, cv2.CC_STAT_AREA]), int(stats[i, cv2.CC_STAT_LEFT]), int(stats[i, cv2.CC_STAT_TOP]), int(stats[i, cv2.CC_STAT_WIDTH]), int(stats[i, cv2.CC_STAT_HEIGHT]))
            for i in range(1, num)
            if stats[i, cv2.CC_STAT_AREA] > 40
        ]
        if big:
            print(f"  [White check] {p.name}: {big}")


if __name__ == "__main__":
    main()
