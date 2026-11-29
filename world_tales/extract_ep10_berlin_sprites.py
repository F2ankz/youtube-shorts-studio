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
        BRAIN / "berlin_characters_sheet_a_1795746568606.jpg",
        ["bw_allied_pilot", "bw_east_guard", "bw_schabowski_oops", "bw_celebrating_germans"],
    ),
    (
        BRAIN / "berlin_props_sheet_1795746516722.jpg",
        ["bw_cargo_plane", "bw_wall_segment", "bw_checkpoint_sign", "bw_supply_parachute"],
    ),
]


def main():
    shutil.copyfile(
        BRAIN / "bg_berlin_wall_death_strip_1795746522661.jpg",
        IMG_DIR / "bg_berlin_wall_death_strip.jpg",
    )
    shutil.copyfile(
        BRAIN / "bg_brandenburg_fall_1989_1795746532357.jpg",
        IMG_DIR / "bg_brandenburg_fall_1989.jpg",
    )
    print("Copied EP10 Berlin background plates to public/images/")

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

    # Clean enclosed studio-white pockets inside cords, rebar holes, & mic cables
    roi_map = {
        "bw_allied_pilot.png": [(305, 173, 438, 294), (78, 342, 104, 480)],
        "bw_supply_parachute.png": [(18, 148, 345, 295)],
        "bw_wall_segment.png": [(185, 140, 260, 310), (245, 270, 285, 375)],
        "bw_schabowski_oops.png": [(45, 345, 95, 415), (275, 315, 390, 415)],
        "bw_checkpoint_sign.png": [(350, 75, 385, 215)],
    }
    for fname, rois in roi_map.items():
        p = OUT_DIR / fname
        arr = np.array(Image.open(p).convert("RGBA"))
        for x0, y0, x1, y1 in rois:
            sub = arr[y0:y1, x0:x1]
            r, g, b, a = sub[:, :, 0].astype(np.int16), sub[:, :, 1].astype(np.int16), sub[:, :, 2].astype(np.int16), sub[:, :, 3]
            spread = np.maximum(np.maximum(r, g), b) - np.minimum(np.minimum(r, g), b)
            min_c = np.minimum(np.minimum(r, g), b)
            white = (min_c >= 230) & (spread <= 20)
            sub[:, :, 3] = np.where(white, 0, a)
            soft = (~white) & (min_c >= 210) & (spread <= 24)
            sub[:, :, 3] = np.where(soft, np.minimum(a, ((230 - min_c) * 12).clip(0, 255)).astype(np.uint8), sub[:, :, 3])
        if fname == "bw_checkpoint_sign.png":
            sub = arr[15:130, 250:368]
            r, g, b, a = sub[:, :, 0].astype(np.int16), sub[:, :, 1].astype(np.int16), sub[:, :, 2].astype(np.int16), sub[:, :, 3]
            halo = (r >= 242) & (g >= 232) & (b >= 205)
            warmth = np.clip((255 - b) * 5, 0, 220).astype(np.uint8)
            sub[:, :, 3] = np.where(halo, np.minimum(a, warmth), a)
        Image.fromarray(arr, mode="RGBA").save(p)
    print("Cleaned interior pockets on EP10 sprites!")


if __name__ == "__main__":
    main()
