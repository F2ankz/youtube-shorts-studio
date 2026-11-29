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
        BRAIN / "covid_characters_sheet_a_1795683824739.jpg",
        ["cv_doctor", "cv_traveler_shock", "cv_panic_shopper", "cv_wfh_guy"],
    ),
    (
        BRAIN / "covid_props_sheet_1795683855400.jpg",
        ["cv_virus", "cv_airplane", "cv_lockdown_barrier", "cv_vaccine_vial"],
    ),
]


def main():
    shutil.copyfile(
        BRAIN / "bg_empty_city_2020_1795683828488.jpg",
        IMG_DIR / "bg_empty_city_2020.jpg",
    )
    shutil.copyfile(
        BRAIN / "bg_vaccine_lab_2020_1795683839190.jpg",
        IMG_DIR / "bg_vaccine_lab_2020.jpg",
    )
    print("Copied EP06 background plates to public/images/")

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
