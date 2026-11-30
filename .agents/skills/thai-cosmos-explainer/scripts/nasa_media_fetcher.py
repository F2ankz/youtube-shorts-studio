#!/usr/bin/env python3
"""
NASA Media & Exoplanet Archive Fetcher for Thai Cosmos Explainer Shorts.
Zero-dependency standard library Python script (optional: requests not required).

Capabilities:
  1. Search & download public-domain NASA Image & Video Library assets (no API key needed)
  2. Query live confirmed exoplanet parameters from NASA Exoplanet Archive TAP API (no API key needed)
  3. Fetch NASA Astronomy Picture of the Day (APOD) using NASA_API_KEY or DEMO_KEY

Usage examples:
  python nasa_media_fetcher.py search "Carina Nebula Webb" --limit 5
  python nasa_media_fetcher.py search "Saturn hexagon Cassini" --limit 3 --download ./media
  python nasa_media_fetcher.py exoplanet "HD 189733 b"
  python nasa_media_fetcher.py exoplanet --top-hot 5
  python nasa_media_fetcher.py apod
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

USER_AGENT = "thai-cosmos-explainer/1.0 (YouTube Shorts Research Studio)"


def _http_get_json(url: str, timeout: int = 25) -> dict | list:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _download_file(url: str, dest: Path, timeout: int = 60) -> Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        dest.write_bytes(resp.read())
    return dest


def _safe_filename(text: str, max_len: int = 64) -> str:
    cleaned = re.sub(r"[^a-zA-Z0-9_-]+", "_", text).strip("_")
    return cleaned[:max_len] or "nasa_asset"


def cmd_search(args: argparse.Namespace) -> int:
    params = urllib.parse.urlencode(
        {
            "q": args.query,
            "media_type": args.media_type,
        }
    )
    url = f"https://images-api.nasa.gov/search?{params}"
    data = _http_get_json(url)
    items = data.get("collection", {}).get("items", [])[: args.limit]
    if not items:
        print(f"No NASA assets found for query: {args.query}")
        return 0

    results = []
    for idx, item in enumerate(items, start=1):
        meta = (item.get("data") or [{}])[0]
        nasa_id = meta.get("nasa_id", f"item_{idx}")
        title = meta.get("title", "Untitled")
        date_created = (meta.get("date_created") or "")[:10]
        center = meta.get("center", "NASA")
        desc = (meta.get("description") or "").replace("\n", " ").strip()
        if len(desc) > 180:
            desc = desc[:177] + "..."

        preview_url = None
        for link in item.get("links") or []:
            if link.get("rel") == "preview":
                preview_url = link.get("href")
                break

        best_asset_url = preview_url
        if args.download and item.get("href"):
            try:
                asset_list = _http_get_json(item["href"])
                preferred = [
                    u
                    for u in asset_list
                    if isinstance(u, str)
                    and (
                        u.lower().endswith("~large.jpg")
                        or u.lower().endswith("~orig.jpg")
                        or u.lower().endswith("~orig.png")
                        or u.lower().endswith("~medium.jpg")
                        or (args.media_type == "video" and u.lower().endswith(".mp4"))
                    )
                ]
                # Prefer ~large.jpg for crisp 1080x1920 Shorts without multi-hundred-MB TIFFs
                for suffix in ("~large.jpg", "~orig.jpg", "~orig.png", "~medium.jpg", ".mp4"):
                    match = next((u for u in preferred if u.lower().endswith(suffix)), None)
                    if match:
                        best_asset_url = match
                        break
            except Exception as exc:
                print(f"  [warn] could not resolve asset manifest for {nasa_id}: {exc}", file=sys.stderr)

        entry = {
            "index": idx,
            "nasa_id": nasa_id,
            "title": title,
            "date": date_created,
            "credit": f"NASA/{center}",
            "url": best_asset_url,
            "description": desc,
        }

        if args.download and best_asset_url:
            ext = Path(urllib.parse.urlparse(best_asset_url).path).suffix or ".jpg"
            fname = f"{idx:02d}_{_safe_filename(nasa_id)}{ext}"
            out_path = Path(args.download) / fname
            encoded_url = urllib.parse.quote(best_asset_url, safe=":/?=&%#")
            _download_file(encoded_url, out_path)
            entry["saved_to"] = str(out_path.resolve())

        results.append(entry)

    if args.json:
        print(json.dumps(results, ensure_ascii=False, indent=2))
    else:
        for r in results:
            print(f"[{r['index']}] {r['title']} ({r['date']}) | ID: {r['nasa_id']} | Credit: {r['credit']}")
            print(f"    URL: {r['url']}")
            if "saved_to" in r:
                print(f"    Saved: {r['saved_to']}")
            print(f"    Desc: {r['description']}\n")
    return 0


def cmd_exoplanet(args: argparse.Namespace) -> int:
    cols = "pl_name,hostname,discoverymethod,disc_year,pl_orbper,pl_rade,pl_bmasse,pl_eqt,sy_dist"
    if args.top_hot:
        adql = (
            f"select top {int(args.top_hot)} {cols} from pscomppars "
            "where pl_eqt is not null order by pl_eqt desc"
        )
    elif args.name:
        safe_name = args.name.replace("'", "''")
        adql = f"select top 10 {cols} from pscomppars where upper(pl_name) like upper('%{safe_name}%')"
    else:
        adql = "select count(*) as confirmed_count from pscomppars"

    url = (
        "https://exoplanetarchive.ipac.caltech.edu/TAP/sync?"
        + urllib.parse.urlencode({"query": adql, "format": "json"})
    )
    rows = _http_get_json(url)
    if args.json:
        print(json.dumps(rows, ensure_ascii=False, indent=2))
        return 0

    if not rows:
        print("No matching exoplanets found.")
        return 0

    if "confirmed_count" in rows[0]:
        print(f"NASA Exoplanet Archive — Confirmed Exoplanets: {rows[0]['confirmed_count']:,}")
        return 0

    for row in rows:
        dist_pc = row.get("sy_dist")
        dist_ly = f"{dist_pc * 3.26156:,.1f} ly" if dist_pc is not None else "N/A"
        eqt_k = row.get("pl_eqt")
        eqt_c = f"{eqt_k - 273.15:,.0f} °C ({eqt_k:,.0f} K)" if eqt_k is not None else "N/A"
        print(f"=== {row.get('pl_name')} (Host: {row.get('hostname')}) ===")
        print(f"  Discovered : {row.get('disc_year')} via {row.get('discoverymethod')}")
        print(f"  Distance   : {dist_ly}")
        print(f"  Radius     : {row.get('pl_rade')} x Earth | Mass: {row.get('pl_bmasse')} x Earth")
        print(f"  Orbit      : {row.get('pl_orbper')} days | Eq. Temp: {eqt_c}\n")
    return 0


def cmd_apod(args: argparse.Namespace) -> int:
    api_key = os.environ.get("NASA_API_KEY", "DEMO_KEY")
    params = {"api_key": api_key}
    if args.date:
        params["date"] = args.date
    url = "https://api.nasa.gov/planetary/apod?" + urllib.parse.urlencode(params)
    data = _http_get_json(url)
    if args.json:
        print(json.dumps(data, ensure_ascii=False, indent=2))
    else:
        print(f"APOD ({data.get('date')}): {data.get('title')}")
        print(f"Media Type: {data.get('media_type')}")
        print(f"HD URL    : {data.get('hdurl') or data.get('url')}")
        print(f"Copyright : {data.get('copyright', 'Public Domain / NASA')}")
        print(f"\n{data.get('explanation')}")
    return 0


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")

    parser = argparse.ArgumentParser(description="NASA Media & Exoplanet Archive Fetcher")
    sub = parser.add_subparsers(dest="command", required=True)

    p_search = sub.add_parser("search", help="Search NASA Image & Video Library (no key required)")
    p_search.add_argument("query", help="Search keywords, e.g. 'Carina Nebula Webb'")
    p_search.add_argument("--media-type", choices=["image", "video"], default="image")
    p_search.add_argument("--limit", type=int, default=5)
    p_search.add_argument("--download", help="Optional directory to download assets into")
    p_search.add_argument("--json", action="store_true")
    p_search.set_defaults(func=cmd_search)

    p_exo = sub.add_parser("exoplanet", help="Query live NASA Exoplanet Archive (no key required)")
    p_exo.add_argument("name", nargs="?", help="Planet name filter, e.g. 'K2-18 b' or 'HD 189733 b'")
    p_exo.add_argument("--top-hot", type=int, help="List N hottest confirmed exoplanets")
    p_exo.add_argument("--json", action="store_true")
    p_exo.set_defaults(func=cmd_exoplanet)

    p_apod = sub.add_parser("apod", help="Fetch NASA Astronomy Picture of the Day")
    p_apod.add_argument("--date", help="Optional YYYY-MM-DD date")
    p_apod.add_argument("--json", action="store_true")
    p_apod.set_defaults(func=cmd_apod)

    args = parser.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
