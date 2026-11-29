"""
Extract EP.13 Japan 2011 Tsunami sprites & copy full-bleed 9:16 scenery plates.
Generates a dark-background QA sheet (`episodes/ep13_qa/sprites_qa_sheet.png`)
to verify zero white halos, zero enclosed background pockets, and intact white fills.
"""

import shutil
from collections import deque
from pathlib import Path
import numpy as np
from PIL import Image

BRAIN = Path(r"C:\Users\Unite\.gemini\antigravity\brain\a8036df9-a2db-4c31-9501-21099e7520b3")
PROJ = Path(__file__).resolve().parent
SPRITES_DIR = PROJ / "public" / "sprites"
IMAGES_DIR = PROJ / "public" / "images"
QA_DIR = PROJ / "episodes" / "ep13_qa"

CHAR_SHEET = BRAIN / "japan_tsunami_characters_sheet_1795931858504.jpg"
PROP_SHEET = BRAIN / "japan_tsunami_props_sheet_final_1795931889112.jpg"
BG_SEAWALL = BRAIN / "bg_tohoku_seawall_storm_2011_1795931836997.jpg"
BG_ANEYOSHI = BRAIN / "bg_aneyoshi_hillside_shrine_1795931846391.jpg"


def remove_white_bg(cell_img: Image.Image, remove_enclosed_gaps: bool = False, min_gap_px: int = 24) -> Image.Image:
    rgba = np.array(cell_img.convert("RGBA"), dtype=np.uint8)
    h, w, _ = rgba.shape
    r, g, b = rgba[:, :, 0], rgba[:, :, 1], rgba[:, :, 2]

    # Studio white mask for exterior flood fill
    bg_candidate = (r > 236) & (g > 236) & (b > 236) & (np.abs(r.astype(int) - b.astype(int)) < 16)
    visited = np.zeros((h, w), dtype=bool)
    q = deque()

    for x in range(w):
        if bg_candidate[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if bg_candidate[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if bg_candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if bg_candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and bg_candidate[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    if remove_enclosed_gaps:
        # Only remove pure studio-white enclosed background gaps (e.g. cable loop, gap between figures)
        # located in the lower/middle body (y > 0.30*h) so white hair, visors, or paper scrolls stay 100% solid!
        pure_white = (~visited) & (r > 248) & (g > 248) & (b > 248)
        comp_vis = np.zeros((h, w), dtype=bool)
        for sy in range(h):
            for sx in range(w):
                if pure_white[sy, sx] and not comp_vis[sy, sx]:
                    comp = []
                    cq = deque([(sy, sx)])
                    comp_vis[sy, sx] = True
                    while cq:
                        cy, cx = cq.popleft()
                        comp.append((cy, cx))
                        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < h and 0 <= nx < w and pure_white[ny, nx] and not comp_vis[ny, nx]:
                                comp_vis[ny, nx] = True
                                cq.append((ny, nx))
                    avg_y = sum(p[0] for p in comp) / len(comp)
                    if len(comp) >= min_gap_px and avg_y > h * 0.36:
                        for py, px in comp:
                            visited[py, px] = True

    rgba[visited, 3] = 0

    # Soft 1px anti-aliased edge cleanup against black ink outlines
    alpha = rgba[:, :, 3].astype(np.float32)
    lum = (0.299 * r + 0.587 * g + 0.114 * b)
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            if alpha[y, x] > 0 and lum[y, x] > 218:
                if (
                    visited[y - 1, x]
                    or visited[y + 1, x]
                    or visited[y, x - 1]
                    or visited[y, x + 1]
                ):
                    fade = np.clip((250.0 - lum[y, x]) / 35.0, 0.0, 1.0)
                    rgba[y, x, 3] = int(alpha[y, x] * fade)

    # Crop tight to non-transparent bounds with 12px padding
    ys, xs = np.where(rgba[:, :, 3] > 10)
    if len(ys) > 0:
        pad = 12
        y0, y1 = max(0, int(ys.min()) - pad), min(h, int(ys.max()) + pad + 1)
        x0, x1 = max(0, int(xs.min()) - pad), min(w, int(xs.max()) + pad + 1)
        rgba = rgba[y0:y1, x0:x1]

    return Image.fromarray(rgba, mode="RGBA")


def extract_2x2(sheet_path: Path, names: list[str], gap_flags: list[bool]) -> list[Path]:
    sheet = Image.open(sheet_path).convert("RGBA")
    W, H = sheet.size
    mx, my = W // 2, H // 2
    boxes = [
        (0, 0, mx, my),
        (mx, 0, W, my),
        (0, my, mx, H),
        (mx, my, W, H),
    ]
    saved = []
    for box, name, rm_gaps in zip(boxes, names, gap_flags):
        cell = sheet.crop(box)
        clean = remove_white_bg(cell, remove_enclosed_gaps=rm_gaps)
        out_path = SPRITES_DIR / f"{name}.png"
        clean.save(out_path, "PNG")
        print(f"Saved {out_path.name}: {clean.size[0]}x{clean.size[1]} (rm_gaps={rm_gaps})")
        saved.append(out_path)
    return saved


def main():
    SPRITES_DIR.mkdir(parents=True, exist_ok=True)
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    shutil.copy2(BG_SEAWALL, IMAGES_DIR / "bg_tohoku_seawall_storm_2011.jpg")
    shutil.copy2(BG_ANEYOSHI, IMAGES_DIR / "bg_aneyoshi_hillside_shrine.jpg")
    print("Copied 2 background plates to public/images/")

    char_paths = extract_2x2(
        CHAR_SHEET,
        ["jp_rescue_worker", "jp_seismologist", "jp_hazmat_tech", "jp_safe_family"],
        [True, False, True, True],
    )
    prop_paths = extract_2x2(
        PROP_SHEET,
        ["jp_tsunami_wave", "jp_tsunami_stone", "jp_nuclear_plant", "jp_warning_buoy"],
        [False, False, False, False],
    )

    # Build dark emerald/navy contact sheet to visually verify alpha channels & white fills
    all_paths = char_paths + prop_paths
    cols, rows = 4, 2
    cell_w, cell_h = 360, 420
    qa = Image.new("RGBA", (cols * cell_w, rows * cell_h), (18, 34, 48, 255))
    # Subtle checkerboard blocks so any hole inside white surfaces is immediately obvious
    qa_arr = np.array(qa)
    for y in range(qa.height):
        for x in range(qa.width):
            if ((x // 24) + (y // 24)) % 2 == 1:
                qa_arr[y, x, :3] = (28, 52, 72)
    qa = Image.fromarray(qa_arr, "RGBA")

    for idx, p in enumerate(all_paths):
        sp = Image.open(p).convert("RGBA")
        sp.thumbnail((cell_w - 40, cell_h - 40), Image.Resampling.LANCZOS)
        cx = (idx % cols) * cell_w + (cell_w - sp.width) // 2
        cy = (idx // cols) * cell_h + (cell_h - sp.height) // 2
        qa.alpha_composite(sp, (cx, cy))

    qa_out = QA_DIR / "sprites_qa_sheet.png"
    qa.convert("RGB").save(qa_out, "PNG")
    print(f"Wrote QA sheet: {qa_out}")


if __name__ == "__main__":
    main()
