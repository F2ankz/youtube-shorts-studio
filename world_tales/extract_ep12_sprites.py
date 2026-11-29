import shutil
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from extract_sprites import extract_clean_rgba, find_valley_split

BRAIN_MAIN = Path(r"C:\Users\Unite\.gemini\antigravity\brain\a8036df9-a2db-4c31-9501-21099e7520b3")
BRAIN_PROPS = Path(r"C:\Users\Unite\.gemini\antigravity\brain\b950944e-b3eb-4de4-b380-630e9decfe4d")
PROJ = Path(__file__).resolve().parent
OUT_DIR = PROJ / "public" / "sprites"
IMG_DIR = PROJ / "public" / "images"
OUT_DIR.mkdir(parents=True, exist_ok=True)
IMG_DIR.mkdir(parents=True, exist_ok=True)

SHEETS = [
    (
        BRAIN_MAIN / "siam_characters_sheet_1795927600527.jpg",
        ["sm_siam_statesman", "sm_british_general", "sm_french_admiral", "sm_tsar_russia"],
    ),
    (
        BRAIN_MAIN / "siam_props_sheet_1795927558685.jpg",
        ["sm_french_gunboat", "sm_red_bag_gold", "sm_steam_train", "sm_treaty_scroll"],
    ),
]


def main():
    shutil.copyfile(
        BRAIN_MAIN / "bg_chaophraya_paknam_1893_1795927562856.jpg",
        IMG_DIR / "bg_chaophraya_paknam_1893.jpg",
    )
    shutil.copyfile(
        BRAIN_MAIN / "bg_europe_palace_diplomacy_1897_1795927576529.jpg",
        IMG_DIR / "bg_europe_palace_diplomacy_1897.jpg",
    )
    print("Copied EP12 Siam background plates to public/images/")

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
            if name == "sm_siam_statesman":
                # Trim bottom white margin up to the tunic hem and seal the bottom hem so flood-fill never enters white fabric!
                gray = cv2.cvtColor(q_bgr, cv2.COLOR_BGR2GRAY)
                ink_rows = np.where((gray < 140).sum(axis=1) > 8)[0]
                if len(ink_rows):
                    bot_y = int(ink_rows[-1])
                    q_bgr = q_bgr[: bot_y + 1].copy()
                    bot_ink_x = np.where(gray[bot_y] < 180)[0]
                    if len(bot_ink_x) >= 2:
                        q_bgr[-2:, int(bot_ink_x[0]) : int(bot_ink_x[-1]) + 1] = (20, 18, 16)
            rgba = extract_clean_rgba(q_bgr)
            if name == "sm_siam_statesman":
                # Clear tiny enclosed arm-gap slivers under left/right elbows
                for (x0, y0, x1, y1) in [(76, 355, 98, 405), (264, 272, 290, 305)]:
                    sub = rgba[y0:y1, x0:x1]
                    r, g, b, a = sub[:, :, 0].astype(int), sub[:, :, 1].astype(int), sub[:, :, 2].astype(int), sub[:, :, 3]
                    min_c = np.minimum(np.minimum(r, g), b)
                    spread = np.maximum(np.maximum(r, g), b) - min_c
                    sub[:, :, 3] = np.where((min_c >= 232) & (spread <= 16), 0, a)
                assert int(rgba[300:360, 195:235, 3].mean()) > 250, "Tunic must remain 100% opaque!"
            elif name in ("sm_french_gunboat", "sm_steam_train"):
                boxes = [(220, 145, 305, 195)] if name == "sm_french_gunboat" else [(88, 165, 168, 215)]
                for (x0, y0, x1, y1) in boxes:
                    sub = rgba[y0:y1, x0:x1]
                    r, g, b, a = sub[:, :, 0].astype(int), sub[:, :, 1].astype(int), sub[:, :, 2].astype(int), sub[:, :, 3]
                    min_c = np.minimum(np.minimum(r, g), b)
                    spread = np.maximum(np.maximum(r, g), b) - min_c
                    sub[:, :, 3] = np.where((min_c >= 232) & (spread <= 16), 0, a)
            out_p = OUT_DIR / f"{name}.png"
            Image.fromarray(rgba, mode="RGBA").save(out_p)
            print(f"Saved {out_p.name}: {rgba.shape[1]}x{rgba.shape[0]}")

    for p in sorted(OUT_DIR.glob("sm_*.png")):
        im = cv2.imread(str(p), cv2.IMREAD_UNCHANGED)
        b, g, r, a = im[:, :, 0], im[:, :, 1], im[:, :, 2], im[:, :, 3]
        spread = np.maximum(np.maximum(r.astype(int), g.astype(int)), b.astype(int)) - np.minimum(np.minimum(r.astype(int), g.astype(int)), b.astype(int))
        white_opaque = (a > 200) & (r > 240) & (g > 240) & (b > 240) & (spread <= 16)
        num, _, stats, _ = cv2.connectedComponentsWithStats(white_opaque.astype(np.uint8))
        big = [
            (int(stats[i, cv2.CC_STAT_AREA]), int(stats[i, cv2.CC_STAT_LEFT]), int(stats[i, cv2.CC_STAT_TOP]), int(stats[i, cv2.CC_STAT_WIDTH]), int(stats[i, cv2.CC_STAT_HEIGHT]))
            for i in range(1, num)
            if stats[i, cv2.CC_STAT_AREA] > 60
        ]
        if big:
            print(f"  [White check] {p.name}: {big}")


if __name__ == "__main__":
    main()
