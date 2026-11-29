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
    # High-res z=5 East & Southeast Asia (x=23..28, y=10..15 => 1536x1536)
    # Covers lon 78.75E..146.25E, lat 11.18N..55.78N (China, Wuhan, Thailand/Bangkok, Korea, Japan!)
    z, x0, x1_inc, y0, y1_inc = 5, 23, 28, 10, 15
    print("Downloading High-Res East & Southeast Asia z=5 tiles...")
    ea_phys = fetch_tile_grid("physical", z, x0, x1_inc, y0, y1_inc)
    ea_shade = fetch_tile_grid("shaded", z, x0, x1_inc, y0, y1_inc)
    ea_img = fetch_tile_grid("imagery", z, x0, x1_inc, y0, y1_inc)

    ea_vint = grade_geoglobetales_vintage(ea_phys, ea_shade)
    ea_sat = grade_geoglobetales_satellite(ea_img, ea_shade)
    Image.fromarray(ea_vint).save(MAPS_DIR / "east_asia_vintage_hires.jpg", quality=93)
    Image.fromarray(ea_sat).save(MAPS_DIR / "east_asia_satellite_hires.jpg", quality=93)

    lon_min, lat_max = tile_to_lon_lat(z, x0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, x1_inc + 1, y1_inc + 1)

    bounds_path = PROJ / "src" / "map_bounds.json"
    bounds = json.loads(bounds_path.read_text(encoding="utf-8"))
    bounds["east_asia"] = {
        "z": z,
        "lonMin": lon_min,
        "latMax": lat_max,
        "lonMax": lon_max,
        "latMin": lat_min,
        "w": (x1_inc - x0 + 1) * 256,
        "h": (y1_inc - y0 + 1) * 256,
    }
    bounds_path.write_text(json.dumps(bounds, indent=2), encoding="utf-8")
    print("Saved east_asia_vintage_hires.jpg + east_asia_satellite_hires.jpg + updated map_bounds.json:", bounds["east_asia"])


if __name__ == "__main__":
    main()
