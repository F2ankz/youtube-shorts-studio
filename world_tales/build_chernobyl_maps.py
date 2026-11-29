"""
Downloads z=7 ultra-high-resolution ArcGIS Physical, Shaded Relief, and Satellite Imagery tiles
covering Ukraine, Chernobyl, Pripyat, Kyiv Reservoir, Dnieper River, and Southern Belarus
(x=72..77, y=41..45 => 1536x1280, 22.5°E..39.375°E, 55.776°N..47.040°N),
grades them in the exact GeoGlobeTales Vintage & Satellite palettes,
and registers `"chernobyl"` bounds in `src/map_bounds.json`!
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
    x0, x1 = 72, 77  # 6 tiles wide = 1536px (22.5°E .. 39.375°E)
    y0, y1 = 41, 45  # 5 tiles tall = 1280px (55.776°N .. 47.040°N)

    print(f"Downloading Ultra-High-Res Chernobyl/Ukraine z={z} tiles ({x0}..{x1}, {y0}..{y1})...", flush=True)
    c_phys = fetch_tile_grid("physical", z, x0, x1, y0, y1)
    c_shade = fetch_tile_grid("shaded", z, x0, x1, y0, y1)
    c_img = fetch_tile_grid("imagery", z, x0, x1, y0, y1)

    c_vint = grade_geoglobetales_vintage(c_phys, c_shade)
    c_sat = grade_geoglobetales_satellite(c_img, c_shade)

    vint_p = MAPS_DIR / "chernobyl_vintage_hires.jpg"
    sat_p = MAPS_DIR / "chernobyl_satellite_hires.jpg"
    Image.fromarray(c_vint).save(vint_p, quality=94)
    Image.fromarray(c_sat).save(sat_p, quality=94)

    lon_min, lat_max = tile_to_lon_lat(z, x0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, x1 + 1, y1 + 1)

    mb_path = PROJ / "src" / "map_bounds.json"
    mb = json.loads(mb_path.read_text(encoding="utf-8"))
    mb["chernobyl"] = {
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
    print("Saved chernobyl_vintage_hires.jpg, chernobyl_satellite_hires.jpg, and updated map_bounds.json:", mb["chernobyl"])


if __name__ == "__main__":
    main()
