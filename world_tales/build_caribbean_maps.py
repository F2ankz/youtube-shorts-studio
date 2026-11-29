"""
Downloads z=6 high-resolution ArcGIS Physical, Shaded Relief, and Satellite Imagery tiles
covering Cuba, Florida, Gulf of Mexico, Bahamas, Caribbean Sea, and US East Coast up to Washington D.C.
(x=15..19, y=24..28 => 1280x1280), grades them in the exact GeoGlobeTales Vintage & Satellite palettes,
and registers `"caribbean"` bounds in `src/map_bounds.json` for sub-pixel Mercator alignment!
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
    z = 6
    x0, x1 = 15, 19  # 5 tiles wide = 1280px (-95.625°W .. -67.5°W)
    y0, y1 = 24, 28  # 5 tiles tall = 1280px (40.980°N .. 14.945°N)

    print(f"Downloading High-Res Caribbean/US-East z={z} tiles ({x0}..{x1}, {y0}..{y1})...", flush=True)
    c_phys = fetch_tile_grid("physical", z, x0, x1, y0, y1)
    c_shade = fetch_tile_grid("shaded", z, x0, x1, y0, y1)
    c_img = fetch_tile_grid("imagery", z, x0, x1, y0, y1)

    c_vint = grade_geoglobetales_vintage(c_phys, c_shade)
    c_sat = grade_geoglobetales_satellite(c_img, c_shade)

    vint_p = MAPS_DIR / "caribbean_vintage_hires.jpg"
    sat_p = MAPS_DIR / "caribbean_satellite_hires.jpg"
    Image.fromarray(c_vint).save(vint_p, quality=94)
    Image.fromarray(c_sat).save(sat_p, quality=94)

    lon_min, lat_max = tile_to_lon_lat(z, x0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, x1 + 1, y1 + 1)

    mb_path = PROJ / "src" / "map_bounds.json"
    mb = json.loads(mb_path.read_text(encoding="utf-8"))
    mb["caribbean"] = {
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
    print("Saved caribbean_vintage_hires.jpg, caribbean_satellite_hires.jpg, and updated map_bounds.json:", mb["caribbean"])


if __name__ == "__main__":
    main()
