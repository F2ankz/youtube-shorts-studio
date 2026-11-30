"""
Extract EP.18 (King Taksin), EP.19 (Ayutthaya 1688 Siege), and EP.20 (Cold War Border)
cute full-body Chibi sprites & copy 9:16 backgrounds.
Preserves small expressive details (flying sweat drops, clay pot shards) via `min_fg_ratio=0.0004`.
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


def remove_white_bg(
    cell_img: Image.Image,
    remove_enclosed_gaps: bool = False,
    min_gap_px: int = 40,
    max_gap_px: int = 999999,
    min_y_frac: float = 0.0,
    max_y_frac: float = 1.0,
    min_x_frac: float = 0.0,
    strict_white: int = 250,
    min_fg_ratio: float = 0.0004,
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
        pure_white = (~visited) & (r >= strict_white) & (g >= strict_white) & (b >= strict_white)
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
                    avg_x = sum(p[1] for p in comp) / len(comp)
                    if (
                        min_gap_px <= len(comp) <= max_gap_px
                        and h * min_y_frac <= avg_y <= h * max_y_frac
                        and avg_x >= w * min_x_frac
                    ):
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
            if len(comp) < max_len * min_fg_ratio:
                for py, px in comp:
                    rgba[py, px, 3] = 0

    ys, xs = np.where(rgba[:, :, 3] > 10)
    if len(ys) > 0:
        pad = 12
        y0, y1 = max(0, int(ys.min()) - pad), min(h, int(ys.max()) + pad + 1)
        x0, x1 = max(0, int(xs.min()) - pad), min(w, int(xs.max()) + pad + 1)
        rgba = rgba[y0:y1, x0:x1]

    return Image.fromarray(rgba, mode="RGBA")


def extract_2x2(sheet_path: Path, configs: list[dict]) -> list[Path]:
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
    for box, cfg in zip(boxes, configs):
        cell = sheet.crop(box)
        clean = remove_white_bg(
            cell,
            remove_enclosed_gaps=cfg.get("rm_gaps", False),
            min_gap_px=cfg.get("min_gap_px", 40),
            max_gap_px=cfg.get("max_gap_px", 999999),
            min_y_frac=cfg.get("min_y_frac", 0.0),
            max_y_frac=cfg.get("max_y_frac", 1.0),
            min_x_frac=cfg.get("min_x_frac", 0.0),
            strict_white=cfg.get("strict_white", 250),
            min_fg_ratio=cfg.get("min_fg_ratio", 0.0004),
        )
        out_path = SPRITES_DIR / f"{cfg['name']}.png"
        clean.save(out_path, "PNG")
        print(f"Saved {out_path.name}: {clean.size[0]}x{clean.size[1]} (rm_gaps={cfg.get('rm_gaps', False)})")
        saved.append(out_path)
    return saved


def build_qa_sheet(paths: list[Path], out_path: Path):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    cols, rows = 4, 2
    cell_w, cell_h = 360, 420
    qa = Image.new("RGBA", (cols * cell_w, rows * cell_h), (18, 34, 48, 255))
    qa_arr = np.array(qa)
    for y in range(qa.height):
        for x in range(qa.width):
            if ((x // 24) + (y // 24)) % 2 == 1:
                qa_arr[y, x, :3] = (28, 52, 72)
    qa = Image.fromarray(qa_arr, "RGBA")

    for idx, p in enumerate(paths):
        sp = Image.open(p).convert("RGBA")
        sp.thumbnail((cell_w - 40, cell_h - 40), Image.Resampling.LANCZOS)
        cx = (idx % cols) * cell_w + (cell_w - sp.width) // 2
        cy = (idx // cols) * cell_h + (cell_h - sp.height) // 2
        qa.alpha_composite(sp, (cx, cy))

    qa.convert("RGB").save(out_path, "PNG")
    print(f"Wrote QA sheet: {out_path}")


def main():
    SPRITES_DIR.mkdir(parents=True, exist_ok=True)
    IMAGES_DIR.mkdir(parents=True, exist_ok=True)

    shutil.copy2(BRAIN / "bg_chantaburi_night_rain_1767_1796033060058.jpg", IMAGES_DIR / "bg_chantaburi_night_rain_1767.jpg")
    shutil.copy2(BRAIN / "bg_bangkok_star_fort_1688_1796033272881.jpg", IMAGES_DIR / "bg_bangkok_star_fort_1688.jpg")
    shutil.copy2(BRAIN / "bg_chong_bok_jungle_hill_1987_1796033553219.jpg", IMAGES_DIR / "bg_chong_bok_jungle_hill_1987.jpg")
    print("Copied EP.18, EP.19, EP.20 backgrounds to public/images/")

    # EP.18
    ep18_chars = extract_2x2(
        BRAIN / "ep18_taksin_chars_1796033028077.jpg",
        [
            {"name": "tk_king_taksin", "rm_gaps": True, "min_y_frac": 0.60, "strict_white": 250},
            {"name": "tk_burmese_general_shock", "rm_gaps": False},
            {"name": "tk_thai_warrior", "rm_gaps": True, "min_x_frac": 0.45, "min_y_frac": 0.55, "strict_white": 251},
            {"name": "tk_chantaburi_guard", "rm_gaps": True, "min_y_frac": 0.52, "strict_white": 250},
        ],
    )
    ep18_props = extract_2x2(
        BRAIN / "ep18_taksin_props_1796033044737.jpg",
        [
            {"name": "tk_smashed_rice_pot", "rm_gaps": False},
            {"name": "tk_war_elephant", "rm_gaps": True, "min_x_frac": 0.58, "max_y_frac": 0.28, "strict_white": 250},
            {"name": "tk_royal_war_junk", "rm_gaps": True, "min_x_frac": 0.35, "strict_white": 250},
            {"name": "tk_ayutthaya_spire", "rm_gaps": False},
        ],
    )
    build_qa_sheet(ep18_chars + ep18_props, PROJ / "episodes" / "ep18_qa" / "sprites_qa_sheet.png")

    # EP.19
    ep19_chars = extract_2x2(
        BRAIN / "ep19_ayutthaya_chars_clean_1796033241862.jpg",
        [
            {"name": "ay_phetracha_commander", "rm_gaps": False},
            {"name": "ay_french_general_shock", "rm_gaps": False},
            {"name": "ay_phaulkon_nervous", "rm_gaps": False},
            {"name": "ay_siamese_musketeer", "rm_gaps": False},
        ],
    )
    ep19_props = extract_2x2(
        BRAIN / "ep19_ayutthaya_props_1796033257014.jpg",
        [
            {"name": "ay_french_manowar", "rm_gaps": True, "min_y_frac": 0.14, "max_y_frac": 0.78, "strict_white": 250},
            {"name": "ay_bangkok_star_fort", "rm_gaps": False},
            {"name": "ay_bronze_cannon", "rm_gaps": False},
            {"name": "ay_royal_letter", "rm_gaps": False},
        ],
    )
    build_qa_sheet(ep19_chars + ep19_props, PROJ / "episodes" / "ep19_qa" / "sprites_qa_sheet.png")

    # EP.20
    ep20_chars = extract_2x2(
        BRAIN / "ep20_coldwar_chars_1796033523866.jpg",
        [
            {"name": "cb_thai_ranger", "rm_gaps": True, "min_y_frac": 0.48, "strict_white": 250},
            {"name": "cb_invading_general_shock", "rm_gaps": False},
            {"name": "cb_thai_diplomat", "rm_gaps": False},
            {"name": "cb_artillery_crew", "rm_gaps": False},
        ],
    )
    ep20_props = extract_2x2(
        BRAIN / "ep20_coldwar_props_1796033538359.jpg",
        [
            {"name": "cb_t54_tank", "rm_gaps": True, "min_y_frac": 0.55, "strict_white": 250},
            {"name": "cb_f5_jet", "rm_gaps": False},
            {"name": "cb_bunker_sandbag", "rm_gaps": True, "min_y_frac": 0.45, "strict_white": 246},
            {"name": "cb_border_marker", "rm_gaps": False},
        ],
    )
    build_qa_sheet(ep20_chars + ep20_props, PROJ / "episodes" / "ep20_qa" / "sprites_qa_sheet.png")


if __name__ == "__main__":
    main()
