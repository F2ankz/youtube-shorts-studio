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
        BRAIN / "alaska_characters_sheet_a_v3_1795678780246.jpg",
        ["ak_tsar", "ak_tsar_crying", "ak_seward", "ak_usa_jackpot"],
    ),
    (
        BRAIN / "alaska_characters_sheet_b_v2_1795678758301.jpg",
        ["ak_russian_envoy", "ak_critic", "ak_gold_miner", "ak_polar_bear"],
    ),
    (
        BRAIN / "alaska_props_sheet_1795678740472.jpg",
        ["ak_scroll_1867", "ak_sea_otter", "ak_gold_crate", "ak_oil_derrick"],
    ),
]


def main():
    shutil.copyfile(
        BRAIN / "bg_alaska_snow_tundra_1795678708018.jpg",
        IMG_DIR / "bg_alaska_snow_tundra.jpg",
    )
    shutil.copyfile(
        BRAIN / "bg_alaska_gold_oil_boom_1795678718149.jpg",
        IMG_DIR / "bg_alaska_gold_oil_boom.jpg",
    )
    print("Copied EP05 background plates to public/images/")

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
