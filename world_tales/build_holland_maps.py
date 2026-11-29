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
    # High-res z=7 Low Countries & North Sea (x=63..68, y=40..44 => 1536x1280)
    # Covers lon -2.8125..14.0625, lat 47.0402..55.7766 (Amsterdam, Haarlem, Leiden, Rotterdam, UK coast, Rhine!)
    z, x0, x1_inc, y0, y1_inc = 7, 63, 68, 40, 44
    print("Downloading High-Res Holland / Low Countries z=7 tiles...")
    h_phys = fetch_tile_grid("physical", z, x0, x1_inc, y0, y1_inc)
    h_shade = fetch_tile_grid("shaded", z, x0, x1_inc, y0, y1_inc)
    h_img = fetch_tile_grid("imagery", z, x0, x1_inc, y0, y1_inc)

    h_vint = grade_geoglobetales_vintage(h_phys, h_shade)
    h_sat = grade_geoglobetales_satellite(h_img, h_shade)
    Image.fromarray(h_vint).save(MAPS_DIR / "holland_vintage_hires.jpg", quality=94)
    Image.fromarray(h_sat).save(MAPS_DIR / "holland_satellite_hires.jpg", quality=94)

    lon_min, lat_max = tile_to_lon_lat(z, x0, y0)
    lon_max, lat_min = tile_to_lon_lat(z, x1_inc + 1, y1_inc + 1)

    bounds_path = PROJ / "src" / "map_bounds.json"
    bounds = json.loads(bounds_path.read_text(encoding="utf-8"))
    bounds["holland"] = {
        "z": z,
        "lonMin": lon_min,
        "latMax": lat_max,
        "lonMax": lon_max,
        "latMin": lat_min,
        "w": (x1_inc - x0 + 1) * 256,
        "h": (y1_inc - y0 + 1) * 256,
    }
    bounds_path.write_text(json.dumps(bounds, indent=2), encoding="utf-8")
    print("Saved holland_vintage_hires.jpg + holland_satellite_hires.jpg + updated map_bounds.json:", bounds["holland"])


if __name__ == "__main__":
    main()
