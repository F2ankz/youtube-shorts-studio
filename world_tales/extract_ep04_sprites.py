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
        BRAIN / "tulip_characters_sheet_a_1795672595128.jpg",
        ["tm_dutch_merchant", "tm_dutch_merchant_shock", "tm_sultan", "tm_botanist"],
    ),
    (
        BRAIN / "tulip_characters_sheet_b_clean_1795672623034.jpg",
        ["tm_tavern_trader", "tm_auctioneer", "tm_sailor_onion", "tm_crying_speculator"],
    ),
    (
        BRAIN / "tulip_props_sheet_1795672616478.jpg",
        ["tm_tulip_augustus", "tm_canal_mansion", "tm_tulip_bulb", "tm_voc_ship"],
    ),
]


def main():
    shutil.copyfile(
        BRAIN / "bg_holland_tulip_windmill_1795672648037.jpg",
        IMG_DIR / "bg_holland_tulip_windmill.jpg",
    )
    shutil.copyfile(
        BRAIN / "bg_amsterdam_tavern_1636_1795672611290.jpg",
        IMG_DIR / "bg_amsterdam_tavern_1636.jpg",
    )
    print("Copied EP04 background plates to public/images/")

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
