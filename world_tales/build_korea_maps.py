"""
Downloads z=6 high-resolution ArcGIS Physical, Shaded Relief, and Satellite Imagery tiles
covering the Korean Peninsula, Yellow Sea, Manchuria/Yalu River, Jeju Island, and Sea of Japan
(x=52..56, y=22..27 => 1280x1536), grades them in the exact GeoGlobeTales Vintage & Satellite palettes,
and registers `"korea"` bounds in `src/map_bounds.json` for sub-pixel Mercator alignment!
"""

import json
from pathlib import Path
from PIL import Image
from build_relief_maps import (
    MAPS_DIR,
    PROJ,
    fetch_tile_grid,
    grade_geoglobetales_satellite,
    grade_geoglobetales_vintage,
    tile_to_lon_lat,
)


def main():
    z = 6
    x0, x1 = 52, 56  # 5 tiles wide = 1280px (112.5°E .. 140.625°E)
    y0, y1 = 22, 27  # 6 tiles tall = 1536px (48.922°N .. 27.059°N)

    print(f"Downloading High-Res Korea z={z} tiles ({x0}..{x1}, {y0}..{y1})...", flush=True)
    k_phys = fetch_tile_grid("physical", z, x0, x1, y0, y1)
    k_shade = fetch_tile_grid("shaded", z, x0, x1, y0, y1)
    k_img = fetch_tile_grid("imagery", z, x0, x1, y0, y1)

    k_vint = grade_geoglobetales_vintage(k_phys, k_shade)
    k_sat = grade_geoglobetales_satellite(k_img, k_shade)

    vint_p = MAPS_DIR / "korea_vintage_hires.jpg"
    sat_p = MAPS_DIR / "korea_satellite_hires.jpg"
    Image.fromarray(k_vint).save(vint_p, quality=94)
    Image.fromarray(k_sat).save(sat_p, quality=94)

    lon_min, lat_max = tile_to_lon_lat(z, x0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, x1 + 1, y1 + 1)

    mb_path = PROJ / "src" / "map_bounds.json"
    mb = json.loads(mb_path.read_text(encoding="utf-8"))
    mb["korea"] = {
        "z": z,
        "x0": x0,
        "x1": x1 + 1,
        "y0": y0,
        "y1": y1 + 1,
        "lonMin": lon_min,
        "latMax": lat_max,
        "lonMax": lon_max,
        "latMin": lat_min,
        "w": (x1 - x0 + 1) * 256,
        "h": (y1 - y0 + 1) * 256,
    }
    mb_path.write_text(json.dumps(mb, indent=2), encoding="utf-8")
    print("Saved korea_vintage_hires.jpg, korea_satellite_hires.jpg, and updated map_bounds.json:", mb["korea"])


if __name__ == "__main__":
    main()
