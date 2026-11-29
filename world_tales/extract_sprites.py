from pathlib import Path
import cv2
import numpy as np
from PIL import Image

BRAIN = Path(r"C:\Users\Unite\.gemini\antigravity\brain\a8036df9-a2db-4c31-9501-21099e7520b3")
OUT_DIR = Path(r"d:\youtube short\world_tales\public\sprites")
OUT_DIR.mkdir(parents=True, exist_ok=True)

SHEETS = [
    (
        BRAIN / "imperial_leaders_sheet_a_1795658563392.jpg",
        ["char_germany", "char_austria", "char_russia", "char_britain"],
    ),
    (
        BRAIN / "historical_characters_sheet_b_1795658573970.jpg",
        ["char_france", "char_archduke_shock", "char_princip", "char_belgium"],
    ),
    (
        BRAIN / "historical_props_sheet_a_v3_1795658631427.jpg",
        ["prop_car_1914", "prop_scroll_1839", "prop_bomb", "prop_explosion"],
    ),
    (
        BRAIN / "historical_props_sheet_b_v2_1795658610889.jpg",
        ["prop_treaty_stack", "char_germany_squished", "char_usa", "prop_wrong_turn_sign"],
    ),
    (
        BRAIN / "reaction_and_props_sheet_c_1795658859290.jpg",
        ["char_germany_shock", "char_russia_shock", "char_serbia", "prop_sandwich"],
    ),
]


def find_valley_split(bgr: np.ndarray) -> tuple[int, int, int]:
    """Finds clean white gutter split lines separately for top row (mx_top), bottom row (mx_bot), and horizontal (my)!"""
    h, w = bgr.shape[:2]
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    fg = (gray < 240).astype(np.int32)

    # Horizontal valley between y in [0.38h .. 0.62h]
    y0, y1 = int(h * 0.38), int(h * 0.62)
    row_sums = fg[y0:y1, :].sum(axis=1)
    my = y0 + int(np.argmin(row_sums))

    # Vertical valley on TOP half between x in [0.38w .. 0.65w]
    x0, x1 = int(w * 0.38), int(w * 0.65)
    top_col_sums = fg[0:my, x0:x1].sum(axis=0)
    mx_top = x0 + int(np.argmin(top_col_sums))

    # Vertical valley on BOTTOM half between x in [0.38w .. 0.65w]
    bot_col_sums = fg[my:h, x0:x1].sum(axis=0)
    mx_bot = x0 + int(np.argmin(bot_col_sums))
    return my, mx_top, mx_bot


def clean_scroll_header(cell_bgr: np.ndarray) -> np.ndarray:
    """Blends out the top cursive word 'Treaty' inside prop_scroll_1839 so Thai title can sit cleanly on the parchment."""
    out = cell_bgr.copy()
    h, w = out.shape[:2]
    # Top parchment band inside scroll body (~y: 0.24..0.33, x: 0.33..0.67) — avoids scroll roller line!
    y0, y1 = int(h * 0.238), int(h * 0.335)
    x0, x1 = int(w * 0.33), int(w * 0.67)
    roi = out[y0:y1, x0:x1]
    gray = cv2.cvtColor(roi, cv2.COLOR_BGR2GRAY)
    ink_mask = (gray < 175).astype(np.uint8) * 255
    ink_mask = cv2.dilate(ink_mask, np.ones((5, 5), np.uint8), iterations=1)
    out[y0:y1, x0:x1] = cv2.inpaint(roi, ink_mask, 5, cv2.INPAINT_TELEA)
    return out


def extract_clean_rgba(cell_bgr: np.ndarray) -> np.ndarray:
    h, w = cell_bgr.shape[:2]
    pad = 6
    padded = cv2.copyMakeBorder(cell_bgr, pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=(255, 255, 255))
    ph, pw = padded.shape[:2]

    gray = cv2.cvtColor(padded, cv2.COLOR_BGR2GRAY)
    sat = padded.max(axis=2).astype(np.int16) - padded.min(axis=2).astype(np.int16)
    near_white = ((gray >= 242) & (sat <= 18)).astype(np.uint8) * 255

    _, labels = cv2.connectedComponents(near_white, connectivity=8)
    bg_label = labels[0, 0]
    fg = (labels != bg_label).astype(np.float32)

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
    fg_eroded = cv2.erode(fg, kernel, iterations=1)
    alpha = cv2.GaussianBlur(fg_eroded, (3, 3), 0.75)
    alpha = np.clip((alpha - 0.12) / 0.88, 0.0, 1.0)

    alpha = alpha[pad : ph - pad, pad : pw - pad]
    rgb = cv2.cvtColor(cell_bgr, cv2.COLOR_BGR2RGB).astype(np.float32)

    edge_band = ((alpha > 0.02) & (alpha < 0.92)).astype(np.float32)[..., None]
    ink_rgb = np.array([27.0, 22.0, 19.0], dtype=np.float32)
    rgb = rgb * (1.0 - edge_band * 0.75) + ink_rgb * (edge_band * 0.75)

    rgba = np.dstack([np.clip(rgb, 0, 255).astype(np.uint8), (alpha * 255.0).astype(np.uint8)])

    ys, xs = np.where(rgba[:, :, 3] > 10)
    if len(xs) > 0 and len(ys) > 0:
        x0 = max(0, int(xs.min()) - 8)
        x1 = min(w, int(xs.max()) + 9)
        y0 = max(0, int(ys.min()) - 8)
        y1 = min(h, int(ys.max()) + 9)
        rgba = rgba[y0:y1, x0:x1]
    return rgba


def main():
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
            if name == "prop_scroll_1839":
                q_bgr = clean_scroll_header(q_bgr)
            rgba = extract_clean_rgba(q_bgr)
            out_p = OUT_DIR / f"{name}.png"
            Image.fromarray(rgba, mode="RGBA").save(out_p)
            print(f"Saved {out_p.name}: {rgba.shape[1]}x{rgba.shape[0]}")


if __name__ == "__main__":
    main()
