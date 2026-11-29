import shutil
from pathlib import Path
import cv2
from PIL import Image
from extract_sprites import extract_clean_rgba, find_valley_split

BRAIN = Path(r"C:\Users\Unite\.gemini\antigravity\brain\a8036df9-a2db-4c31-9501-21099e7520b3")
PROJ = Path(__file__).resolve().parent
OUT_DIR = PROJ / "public" / "sprites"
IMG_DIR = PROJ / "public" / "images"

SHEETS = [
    (
        BRAIN / "louisiana_characters_sheet_a_1795660669445.jpg",
        ["la_napoleon", "la_diplomat1", "la_diplomat2", "la_jefferson"],
    ),
    (
        BRAIN / "louisiana_characters_sheet_b_fixed_1795660694909.jpg",
        ["la_diplomat1_shock", "la_diplomat2_shock", "la_britain", "la_haiti_rebel"],
    ),
    (
        BRAIN / "louisiana_props_sheet_a_1795660667299.jpg",
        ["la_french_soldier", "la_soldier_yellow", "la_ship", "la_napoleon_portrait"],
    ),
    (
        BRAIN / "louisiana_gag_props_sheet_b_clean_1795660707409.jpg",
        ["la_map_easel", "la_briefcase_cash", "la_baguette", "la_empty_wallet"],
    ),
]


def main():
    shutil.copyfile(BRAIN / "haiti_sugarcane_plantation_bg_1795660673061.jpg", IMG_DIR / "bg_haiti_plantation.jpg")
    shutil.copyfile(BRAIN / "haiti_tropical_beach_bg_1795660685389.jpg", IMG_DIR / "bg_haiti_beach.jpg")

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


if __name__ == "__main__":
    main()
