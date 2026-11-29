import shutil
from pathlib import Path
import cv2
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
        BRAIN / "computer_characters_sheet_a_v2_1795696865209.jpg",
        ["cp_turing", "cp_engineer_shock", "cp_bug_moth_log", "cp_garage_inventor"],
    ),
    (
        BRAIN / "computer_props_sheet_1795696886981.jpg",
        ["cp_eniac", "cp_apollo_rocket", "cp_retro_pc", "cp_smartphone_chip"],
    ),
]


def main():
    shutil.copyfile(
        BRAIN / "bg_eniac_room_1946_1795696847646.jpg",
        IMG_DIR / "bg_eniac_room_1946.jpg",
    )
    shutil.copyfile(
        BRAIN / "bg_silicon_garage_1976_1795696884182.jpg",
        IMG_DIR / "bg_silicon_garage_1976.jpg",
    )
    print("Copied EP07 background plates to public/images/")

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
