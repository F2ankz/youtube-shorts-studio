"""
Downloads z=6 high-resolution ArcGIS Physical, Shaded Relief, and Satellite Imagery tiles
covering Mainland Southeast Asia (Thailand/Siam, Myanmar, Laos, Cambodia, Vietnam, Peninsular Malaysia)
(x=48..52, y=27..31 => 1280x1280), grades them in the exact GeoGlobeTales Vintage & Satellite palettes,
and registers `"indochina"` bounds in `src/map_bounds.json` for sub-pixel Mercator alignment!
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
    x0, x1 = 48, 52  # 5 tiles wide = 1280px (90.0°E .. 118.125°E)
    y0, y1 = 27, 31  # 5 tiles tall = 1280px (27.059°N .. 0.0°N)

    print(f"Downloading High-Res Indochina/Siam z={z} tiles ({x0}..{x1}, {y0}..{y1})...", flush=True)
    i_phys = fetch_tile_grid("physical", z, x0, x1, y0, y1)
    i_shade = fetch_tile_grid("shaded", z, x0, x1, y0, y1)
    i_img = fetch_tile_grid("imagery", z, x0, x1, y0, y1)

    i_vint = grade_geoglobetales_vintage(i_phys, i_shade)
    i_sat = grade_geoglobetales_satellite(i_img, i_shade)

    vint_p = MAPS_DIR / "indochina_vintage_hires.jpg"
    sat_p = MAPS_DIR / "indochina_satellite_hires.jpg"
    Image.fromarray(i_vint).save(vint_p, quality=94)
    Image.fromarray(i_sat).save(sat_p, quality=94)

    lon_min, lat_max = tile_to_lon_lat(z, x0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, x1 + 1, y1 + 1)

    mb_path = PROJ / "src" / "map_bounds.json"
    mb = json.loads(mb_path.read_text(encoding="utf-8"))
    mb["indochina"] = {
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
    print("Saved indochina_vintage_hires.jpg, indochina_satellite_hires.jpg, and updated map_bounds.json:", mb["indochina"])


if __name__ == "__main__":
    main()
