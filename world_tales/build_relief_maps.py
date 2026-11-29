import concurrent.futures
import io
import json
import math
from pathlib import Path

import cv2
import numpy as np
import requests
from PIL import Image

PROJ = Path(__file__).resolve().parent
MAPS_DIR = PROJ / "public" / "maps"
MAPS_DIR.mkdir(parents=True, exist_ok=True)

SERVICES = {
    "physical": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}",
    "shaded": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}",
    "imagery": "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
}


def tile_to_lon_lat(z: int, x: float, y: float) -> tuple[float, float]:
    n = 2.0 ** z
    lon_deg = x / n * 360.0 - 180.0
    lat_rad = math.atan(math.sinh(math.pi * (1.0 - 2.0 * y / n)))
    lat_deg = math.degrees(lat_rad)
    return lon_deg, lat_deg


def fetch_tile_grid(service: str, z: int, x0: int, x1: int, y0: int, y1: int) -> np.ndarray:
    url_tpl = SERVICES[service]
    w = (x1 - x0 + 1) * 256
    h = (y1 - y0 + 1) * 256
    canvas = Image.new("RGB", (w, h))
    tasks = [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]

    def dl(xy):
        x, y = xy
        r = requests.get(url_tpl.format(z=z, x=x, y=y), headers={"User-Agent": "Mozilla/5.0"}, timeout=20)
        r.raise_for_status()
        return x, y, Image.open(io.BytesIO(r.content)).convert("RGB")

    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        for x, y, im in ex.map(dl, tasks):
            canvas.paste(im, ((x - x0) * 256, (y - y0) * 256))
    return np.array(canvas, dtype=np.uint8)


def grade_geoglobetales_vintage(phys_rgb: np.ndarray, shade_rgb: np.ndarray) -> np.ndarray:
    """Color-grades World_Physical + World_Shaded_Relief into GeoGlobeTales' exact warm parchment 3D relief + deep slate-teal ocean."""
    p = phys_rgb.astype(np.float32) / 255.0
    s = shade_rgb.astype(np.float32).mean(axis=2, keepdims=True) / 255.0

    # Detect water vs land from World_Physical_Map (water has B > R + 0.04)
    water_mask = np.clip((p[:, :, 2] - p[:, :, 0] - 0.02) * 12.0, 0.0, 1.0)[..., None]
    water_mask = cv2.GaussianBlur(water_mask, (9, 9), 2.0)[..., None] if water_mask.ndim == 2 else cv2.GaussianBlur(water_mask[:, :, 0], (9, 9), 2.0)[..., None]

    # Coastal shallow-shelf glow
    coast_glow = cv2.GaussianBlur(1.0 - water_mask[:, :, 0], (25, 25), 7.0)[..., None] * water_mask

    # Ocean: deep vintage GeoGlobeTales blue-slate (#3E6B7E -> #5C899D near coast) + bathymetry variation from p
    ocean_luma = p.mean(axis=2, keepdims=True)
    ocean_deep = np.array([0.23, 0.40, 0.49], dtype=np.float32)
    ocean_shallow = np.array([0.39, 0.57, 0.65], dtype=np.float32)
    ocean = ocean_deep * (0.72 + 0.45 * ocean_luma) + coast_glow * (ocean_shallow - ocean_deep) * 0.85

    # Land: warm olive-tan parchment (#BEA67A) modulated strongly by real 3D topographic relief shading `s`!
    # In World_Shaded_Relief, neutral flat land is ~0.82; sunlit slopes >0.85; shadowed valleys <0.75
    relief_contrast = np.clip(1.0 + (s - 0.80) * 2.15, 0.48, 1.28)
    land_base = np.array([0.76, 0.67, 0.50], dtype=np.float32)
    # Blend 22% of natural physical map green/tan variation so deserts vs forests feel organic!
    land = (land_base * 0.78 + p * 0.22) * relief_contrast

    out = ocean * water_mask + land * (1.0 - water_mask)
    return np.clip(out * 255.0, 0, 255).astype(np.uint8)


def grade_geoglobetales_satellite(img_rgb: np.ndarray, shade_rgb: np.ndarray) -> np.ndarray:
    """Rich cinematic satellite + crisp mountain relief boost (like 00:29-00:39 in BmNSUb8HxCA)."""
    im = img_rgb.astype(np.float32) / 255.0
    s = shade_rgb.astype(np.float32).mean(axis=2, keepdims=True) / 255.0
    relief_boost = np.clip(1.0 + (s - 0.80) * 1.35, 0.62, 1.24)
    # Slightly deepen shadows & enrich ocean blues
    graded = (im ** 1.08) * relief_boost
    graded[:, :, 2] = np.clip(graded[:, :, 2] * 1.06, 0, 1)
    return np.clip(graded * 255.0, 0, 255).astype(np.uint8)


def main():
    bounds_meta = {}

    # 1. Full World z=3 (0..7, 0..7 => 2048x2048)
    print("Downloading World z=3 tiles...")
    w_phys = fetch_tile_grid("physical", 3, 0, 7, 0, 7)
    w_shade = fetch_tile_grid("shaded", 3, 0, 7, 0, 7)
    w_img = fetch_tile_grid("imagery", 3, 0, 7, 0, 7)

    w_vint = grade_geoglobetales_vintage(w_phys, w_shade)
    w_sat = grade_geoglobetales_satellite(w_img, w_shade)
    Image.fromarray(w_vint).save(MAPS_DIR / "world_vintage_2k.jpg", quality=92)
    Image.fromarray(w_sat).save(MAPS_DIR / "world_satellite_2k.jpg", quality=92)
    lon0, lat0 = tile_to_lon_lat(3, 0, 0)
    lon1, lat1 = tile_to_lon_lat(3, 8, 8)
    bounds_meta["world"] = {"z": 3, "x0": 0, "x1": 8, "y0": 0, "y1": 8, "lonMin": lon0, "latMax": lat0, "lonMax": lon1, "latMin": lat1, "w": 2048, "h": 2048}

    # 2. High-Detail Europe z=6 (x=30..39, y=18..25 => 2560x2048 covering UK, France, Germany, Bosnia, Russia, Turkey!)
    print("Downloading High-Res Europe z=6 tiles...")
    e_phys = fetch_tile_grid("physical", 6, 30, 39, 18, 25)
    e_shade = fetch_tile_grid("shaded", 6, 30, 39, 18, 25)
    e_img = fetch_tile_grid("imagery", 6, 30, 39, 18, 25)

    e_vint = grade_geoglobetales_vintage(e_phys, e_shade)
    e_sat = grade_geoglobetales_satellite(e_img, e_shade)
    Image.fromarray(e_vint).save(MAPS_DIR / "europe_vintage_hires.jpg", quality=93)
    Image.fromarray(e_sat).save(MAPS_DIR / "europe_satellite_hires.jpg", quality=93)
    elon0, elat0 = tile_to_lon_lat(6, 30, 18)
    elon1, elat1 = tile_to_lon_lat(6, 40, 26)
    bounds_meta["europe"] = {"z": 6, "x0": 30, "x1": 40, "y0": 18, "y1": 26, "lonMin": elon0, "latMax": elat0, "lonMax": elon1, "latMin": elat1, "w": 2560, "h": 2048}

    (PROJ / "src" / "map_bounds.json").write_text(json.dumps(bounds_meta, indent=2), encoding="utf-8")
    print("Saved all 4 relief maps + map_bounds.json:", bounds_meta)


if __name__ == "__main__":
    main()
