import json
import numpy as np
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
    # Stitch seamlessly across the 180° Bering Strait antimeridian at z=5!
    # Left 4 tiles: x=28..31 (Eastern Siberia / Kamchatka, +135E..+180E)
    # Right 7 tiles: x=0..6  (Chukotka tip + ALL of Alaska + Yukon/BC Canada, -180W..-101.25W)
    # Rows: y=6..11 (lat 74.02N down to 40.98N) => 11*256 x 6*256 = 2816 x 1536 seamless North Pacific!
    z, y0, y1_inc = 5, 6, 11
    print("Downloading High-Res Siberia + Bering Strait + Alaska + Canada z=5 tiles...")

    sib_phys = fetch_tile_grid("physical", z, 28, 31, y0, y1_inc)
    sib_shade = fetch_tile_grid("shaded", z, 28, 31, y0, y1_inc)
    sib_img = fetch_tile_grid("imagery", z, 28, 31, y0, y1_inc)

    ak_phys = fetch_tile_grid("physical", z, 0, 6, y0, y1_inc)
    ak_shade = fetch_tile_grid("shaded", z, 0, 6, y0, y1_inc)
    ak_img = fetch_tile_grid("imagery", z, 0, 6, y0, y1_inc)

    full_phys = np.concatenate([sib_phys, ak_phys], axis=1)
    full_shade = np.concatenate([sib_shade, ak_shade], axis=1)
    full_img = np.concatenate([sib_img, ak_img], axis=1)

    vint = grade_geoglobetales_vintage(full_phys, full_shade)
    sat = grade_geoglobetales_satellite(full_img, full_shade)
    Image.fromarray(vint).save(MAPS_DIR / "alaska_vintage_hires.jpg", quality=93)
    Image.fromarray(sat).save(MAPS_DIR / "alaska_satellite_hires.jpg", quality=93)

    # Note: x=0 starts at lon=-180.0; the 4 Siberia tiles sit 45.0 deg to the left of -180.0,
    # and the 7 Alaska/Canada tiles span -180.0 .. -101.25!
    _, lat_max = tile_to_lon_lat(z, 0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, 7, y1_inc + 1)

    bounds_path = PROJ / "src" / "map_bounds.json"
    bounds = json.loads(bounds_path.read_text(encoding="utf-8"))
    bounds["alaska"] = {
        "z": z,
        "eastStartLon": -180.0,
        "eastEndLon": lon_max,
        "westSiberiaTiles": 4,
        "eastAlaskaTiles": 7,
        "latMax": lat_max,
        "latMin": lat_min,
        "w": 2816,
        "h": 1536,
    }
    bounds_path.write_text(json.dumps(bounds, indent=2), encoding="utf-8")
    print("Saved alaska_vintage_hires.jpg + alaska_satellite_hires.jpg + updated map_bounds.json:", bounds["alaska"])


if __name__ == "__main__":
    main()
