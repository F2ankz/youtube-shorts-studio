"""
Extract EP.14 Chernobyl 1986 sprites & copy full-bleed 9:16 scenery plates.
Generates a dark-background QA sheet (`episodes/ep14_qa/sprites_qa_sheet.png`)
to verify zero white halos, open Ferris wheel spokes, and intact white lab coat!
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
QA_DIR = PROJ / "episodes" / "ep14_qa"

CHAR_SHEET = BRAIN / "chernobyl_characters_sheet_1795975286159.jpg"
PROP_SHEET = BRAIN / "chernobyl_props_sheet_1795975271374.jpg"
BG_PRIPYAT = BRAIN / "bg_pripyat_ghost_city_1986_1795975266204.jpg"
BG_CORRIDOR = BRAIN / "bg_reactor_flooded_corridor_1986_1795975275497.jpg"


def remove_white_bg(
    cell_img: Image.Image,
    remove_enclosed_gaps: bool = False,
    min_gap_px: int = 22,
    min_y_frac: float = 0.34,
) -> Image.Image:
    rgba = np.array(cell_img.convert("RGBA"), dtype=np.uint8)
    h, w, _ = rgba.shape
    r, g, b = rgba[:, :, 0], rgba[:, :, 1], rgba[:, :, 2]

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
        pure_white = (~visited) & (r > 246) & (g > 246) & (b > 246)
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
                    if len(comp) >= min_gap_px and avg_y >= h * min_y_frac:
                        for py, px in comp:
                            visited[py, px] = True

    rgba[visited, 3] = 0

    alpha = rgba[:, :, 3].astype(np.float32)
    lum = 0.299 * r + 0.587 * g + 0.114 * b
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

    # Discard any tiny detached floating artifacts (e.g. faint edge strip detached from main sprite)
    fg = rgba[:, :, 3] > 12
    fg_vis = np.zeros((h, w), dtype=bool)
    fg_comps = []
    for sy in range(h):
        for sx in range(w):
            if fg[sy, sx] and not fg_vis[sy, sx]:
                comp = []
                cq = deque([(sy, sx)])
                fg_vis[sy, sx] = True
                while cq:
                    cy, cx = cq.popleft()
                    comp.append((cy, cx))
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            if dy == 0 and dx == 0:
                                continue
                            ny, nx = cy + dy, cx + dx
                            if 0 <= ny < h and 0 <= nx < w and fg[ny, nx] and not fg_vis[ny, nx]:
                                fg_vis[ny, nx] = True
                                cq.append((ny, nx))
                fg_comps.append(comp)
    if fg_comps:
        max_len = max(len(c) for c in fg_comps)
        for comp in fg_comps:
            if len(comp) < max_len * 0.08:
                for py, px in comp:
                    rgba[py, px, 3] = 0

    ys, xs = np.where(rgba[:, :, 3] > 10)
    if len(ys) > 0:
        pad = 12
        y0, y1 = max(0, int(ys.min()) - pad), min(h, int(ys.max()) + pad + 1)
        x0, x1 = max(0, int(xs.min()) - pad), min(w, int(xs.max()) + pad + 1)
        rgba = rgba[y0:y1, x0:x1]

    return Image.fromarray(rgba, mode="RGBA")


def extract_2x2(sheet_path: Path, configs: list[tuple[str, bool, float]]) -> list[Path]:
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
    for box, (name, rm_gaps, y_frac) in zip(boxes, configs):
        cell = sheet.crop(box)
        clean = remove_white_bg(cell, remove_enclosed_gaps=rm_gaps, min_y_frac=y_frac)
        out_path = SPRITES_DIR / f"{name}.png"
        clean.save(out_path, "PNG")
        print(f"Saved {out_path.name}: {clean.size[0]}x{clean.size[1]} (rm_gaps={rm_gaps})")
        saved.append(out_path)
    return saved


def main():
    SPRITES_DIR.mkdir(parents=True, exist_ok=True)
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)

    shutil.copy2(BG_PRIPYAT, IMAGES_DIR / "bg_pripyat_ghost_city_1986.jpg")
    shutil.copy2(BG_CORRIDOR, IMAGES_DIR / "bg_reactor_flooded_corridor_1986.jpg")
    print("Copied 2 background plates to public/images/")

    char_paths = extract_2x2(
        CHAR_SHEET,
        [
            ("ch_control_engineer", False, 0.9),  # Keep white lab coat & cap 100% solid!
            ("ch_liquidator_hazmat", True, 0.30), # Remove cable loop & arm slits
            ("ch_suicide_diver", True, 0.35),
            ("ch_swedish_scientist", True, 0.45),
        ],
    )
    prop_paths = extract_2x2(
        PROP_SHEET,
        [
            ("ch_reactor_ruin", False, 0.9),      # Keep white chimney stripes intact!
            ("ch_pripyat_ferris", True, 0.0),     # Hollow out ALL pure-white Ferris wheel spoke gaps!
            ("ch_radiation_cloud", False, 0.9),
            ("ch_sarcophagus_arch", False, 0.9),  # Keep bright silver arch highlights intact!
        ],
    )

    all_paths = char_paths + prop_paths
    cols, rows = 4, 2
    cell_w, cell_h = 360, 420
    qa = Image.new("RGBA", (cols * cell_w, rows * cell_h), (18, 34, 48, 255))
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
