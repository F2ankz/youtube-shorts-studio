import shutil
from pathlib import Path
import cv2
from PIL import Image
from extract_sprites import extract_clean_rgba, find_valley_split

BRAIN_MAIN = Path(r"C:\Users\Unite\.gemini\antigravity\brain\a8036df9-a2db-4c31-9501-21099e7520b3")
BRAIN_BG = Path(r"C:\Users\Unite\.gemini\antigravity\brain\b0fc532a-ec32-4e17-8684-47e9c9cf8c58")
PROJ = Path(__file__).resolve().parent
OUT_DIR = PROJ / "public" / "sprites"
IMG_DIR = PROJ / "public" / "images"

SHEETS = [
    (
        BRAIN_MAIN / "tordesillas_characters_sheet_a_1795668966010.jpg",
        ["td_spain", "td_portugal", "td_spain_shock", "td_pope"],
    ),
    (
        BRAIN_MAIN / "tordesillas_characters_sheet_b_1795668980276.jpg",
        ["td_columbus", "td_cabral", "td_ottoman", "td_rivals_duo"],
    ),
    (
        BRAIN_MAIN / "historical_props_sheet_1795668932113.jpg",
        ["td_caravel", "td_spice_chest", "td_scroll_1494", "td_compass_quill"],
    ),
]


def main():
    bg_src = BRAIN_BG / "bahia_1500_coast_bg_1795668936077.jpg"
    if not bg_src.exists():
        bg_src = BRAIN_MAIN / "bahia_1500_coast_bg_1795668936077.jpg"
    shutil.copyfile(bg_src, IMG_DIR / "bg_brazil_1500.jpg")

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
