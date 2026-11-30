"""
Downloads z=6 high-resolution ArcGIS Physical, Shaded Relief, and Satellite Imagery tiles
covering Central Asia: The Aral Sea Basin, Kazakhstan, Uzbekistan, Turkmenistan, Caspian East Coast,
and the Amu Darya & Syr Darya rivers (x=41..45, y=20..25 => 1280x1536, 50.625°E..78.75°E, 55.776°N..34.307°N),
grades them in the exact GeoGlobeTales Vintage & Satellite palettes,
and registers `"aral"` bounds in `src/map_bounds.json`!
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
    x0, x1 = 41, 45  # 5 tiles wide = 1280px (50.625°E .. 78.75°E)
    y0, y1 = 20, 25  # 6 tiles tall = 1536px (55.776°N .. 34.307°N)

    print(f"Downloading High-Res Central Asia / Aral Sea z={z} tiles ({x0}..{x1}, {y0}..{y1})...", flush=True)
    a_phys = fetch_tile_grid("physical", z, x0, x1, y0, y1)
    a_shade = fetch_tile_grid("shaded", z, x0, x1, y0, y1)
    a_img = fetch_tile_grid("imagery", z, x0, x1, y0, y1)

    a_vint = grade_geoglobetales_vintage(a_phys, a_shade)
    a_sat = grade_geoglobetales_satellite(a_img, a_shade)

    vint_p = MAPS_DIR / "aral_vintage_hires.jpg"
    sat_p = MAPS_DIR / "aral_satellite_hires.jpg"
    Image.fromarray(a_vint).save(vint_p, quality=94)
    Image.fromarray(a_sat).save(sat_p, quality=94)

    lon_min, lat_max = tile_to_lon_lat(z, x0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, x1 + 1, y1 + 1)

    mb_path = PROJ / "src" / "map_bounds.json"
    mb = json.loads(mb_path.read_text(encoding="utf-8"))
    mb["aral"] = {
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
    print("Saved aral_vintage_hires.jpg, aral_satellite_hires.jpg, and updated map_bounds.json:", mb["aral"])


if __name__ == "__main__":
    main()
