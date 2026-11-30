"""
Downloads z=7 ultra-high-resolution ArcGIS Physical, Shaded Relief, and Satellite Imagery tiles
covering the entire Kingdom of Thailand, Gulf of Thailand, Andaman Sea, Chao Phraya Basin,
Chiang Rai / Northern Mountains, and Eastern Border (x=98..102, y=55..61 => 1280x1792,
95.625°E..109.6875°E, 21.943°N..2.811°N), grades them in GeoGlobeTales Vintage & Satellite palettes,
and registers `"thailand"` bounds in `src/map_bounds.json`!
"""

import json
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
    z = 7
    x0, x1 = 98, 102  # 5 tiles wide = 1280px (95.625°E .. 109.6875°E)
    y0, y1 = 55, 61   # 7 tiles tall = 1792px (21.943°N .. 2.811°N)

    print(f"Downloading Ultra-High-Res Thailand z={z} tiles ({x0}..{x1}, {y0}..{y1})...", flush=True)
    t_phys = fetch_tile_grid("physical", z, x0, x1, y0, y1)
    t_shade = fetch_tile_grid("shaded", z, x0, x1, y0, y1)
    t_img = fetch_tile_grid("imagery", z, x0, x1, y0, y1)

    t_vint = grade_geoglobetales_vintage(t_phys, t_shade)
    t_sat = grade_geoglobetales_satellite(t_img, t_shade)

    vint_p = MAPS_DIR / "thailand_vintage_hires.jpg"
    sat_p = MAPS_DIR / "thailand_satellite_hires.jpg"
    Image.fromarray(t_vint).save(vint_p, quality=94)
    Image.fromarray(t_sat).save(sat_p, quality=94)

    lon_min, lat_max = tile_to_lon_lat(z, x0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, x1 + 1, y1 + 1)

    mb_path = PROJ / "src" / "map_bounds.json"
    mb = json.loads(mb_path.read_text(encoding="utf-8"))
    mb["thailand"] = {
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
    print("Saved thailand_vintage_hires.jpg, thailand_satellite_hires.jpg, and updated map_bounds.json:", mb["thailand"])


if __name__ == "__main__":
    main()
