#!/usr/bin/env python3
"""
Shopee Affiliate Link Pool & Auto-Injector for Reels/Shorts (src/publisher/shopee_affiliate_injector.py):
- Reads and syncs scraped Shopee Affiliate products primarily from:
    1. `<PROJECT_ROOT>/link_affiliate\\shopee_affiliate_pool.json` (and any *.json / *.csv in `link_affiliate/`)
    2. `~/Downloads/shopee_affiliate_*.json` / `.csv`
    3. `output/shopee_affiliate_pool.json` & `credentials/shopee_affiliate_pool.json`
- Automatically cleans out DOM badge/button fragments, repairs `affiliate.shopee.co.th/offer/product_offer/...`
  internal links into public `https://shopee.co.th/product/{shop_id}/{item_id}` links, and fixes `.svg` badge images.
- Rotates and selects the best Shopee Affiliate product link(s) every time a Reel/Short is packaged or uploaded.
- Appends the affiliate product CTA block into the Facebook Reel caption and posts it as the first comment.
"""

from __future__ import annotations

import argparse
import csv
import datetime
import json
import re
import sys
from pathlib import Path

def _resolve_portable_project_root() -> Path:
    here = Path(__file__).resolve().parent
    for sib in (
        here,
        here.parent.parent / "facebook-shopee-affiliate" / "scripts",
        here.parent.parent / "facebook-ai-automation" / "scripts",
    ):
        if sib.exists() and str(sib) not in sys.path:
            sys.path.insert(0, str(sib))
    if ".agents" in here.parts:
        idx = here.parts.index(".agents")
        if idx > 0:
            return Path(*here.parts[:idx])
    if len(here.parents) >= 2 and (here.parents[1] / "src").exists():
        return here.parents[1]
    return Path.cwd()


PROJECT_ROOT = _resolve_portable_project_root()
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

LINK_AFFILIATE_DIR = PROJECT_ROOT / "link_affiliate"
PRIMARY_POOL_PATH = LINK_AFFILIATE_DIR / "shopee_affiliate_pool.json"
POOL_OUTPUT_PATH = PROJECT_ROOT / "output" / "shopee_affiliate_pool.json"
POOL_BACKUP_PATH = PROJECT_ROOT / "credentials" / "shopee_affiliate_pool.json"

JUNK_TITLE_RE = re.compile(
    r"^(?:ขายได้|ขายแล้ว|ยอดขาย|อัตราค่าคอม|ค่าคอมมิชชัน|คอมมิชชัน|เอา\s*ลิงก์|รับ\s*ลิงก์|คัดลอกลิงก์|get\s*link)\b",
    re.IGNORECASE,
)


def _is_valid_product_photo(url: str) -> bool:
    if not url or not isinstance(url, str):
        return False
    u = url.strip().lower()
    if not u.startswith(("http://", "https://")):
        return False
    if u.endswith(".svg") or "label_xtra" in u or "deo.shopeemobile.com" in u:
        return False
    return True


def _extract_shop_and_item_from_url(url: str) -> tuple[str, str, str]:
    """Extract (shop_id, item_id, decoded_slug_title) from any Shopee URL format."""
    if not url or not isinstance(url, str):
        return ("", "", "")
    import urllib.parse

    u = url.strip()
    m_prod = re.search(r"/product/(\d+)/(\d+)", u)
    if m_prod:
        return (m_prod.group(1), m_prod.group(2), "")
    m_slug = re.search(r"shopee\.co\.th/([^/?#]+)-i\.(\d+)\.(\d+)", u)
    if m_slug:
        raw_slug = urllib.parse.unquote(m_slug.group(1)).replace("-", " ").strip()
        return (m_slug.group(2), m_slug.group(3), raw_slug)
    m_offer = re.search(r"/product_offer/(\d+)", u)
    if m_offer:
        return ("", m_offer.group(1), "")
    return ("", "", "")


def _get_product_key(item: dict) -> str:
    if not isinstance(item, dict):
        return ""
    item_id = str(item.get("item_id") or item.get("itemId") or "").strip()
    if item_id:
        return f"id:{item_id}"
    prod_url = str(item.get("product_url") or item.get("affiliate_url") or "").strip()
    _, parsed_item_id, _ = _extract_shop_and_item_from_url(prod_url)
    if parsed_item_id:
        return f"id:{parsed_item_id}"
    aff_url = str(item.get("affiliate_url") or "").strip()
    if aff_url:
        return f"aff:{aff_url.split('?')[0].rstrip('/')}"
    title = str(item.get("title") or "").strip().lower()
    return f"title:{title[:60]}"


def _normalize_pool_item(raw: dict, existing: dict | None = None) -> dict | None:
    if not isinstance(raw, dict):
        return None
    base = dict(existing) if isinstance(existing, dict) else {}

    item_id = str(raw.get("item_id") or raw.get("itemId") or base.get("item_id") or "").strip()
    shop_id = str(raw.get("shop_id") or raw.get("shopId") or base.get("shop_id") or "").strip()

    raw_prod_url = str(
        raw.get("product_url")
        or raw.get("product_link")
        or raw.get("long_link")
        or base.get("product_url")
        or ""
    ).strip()
    raw_aff_url = str(
        raw.get("affiliate_url")
        or raw.get("short_link")
        or raw.get("shortLink")
        or raw.get("offer_link")
        or base.get("affiliate_url")
        or ""
    ).strip()

    slug_title = ""
    for candidate_u in (raw_prod_url, raw_aff_url):
        if candidate_u:
            s_id, i_id, s_title = _extract_shop_and_item_from_url(candidate_u)
            shop_id = shop_id or s_id
            item_id = item_id or i_id
            slug_title = slug_title or s_title

    title = str(
        raw.get("title")
        or raw.get("product_name")
        or base.get("title")
        or slug_title
        or ""
    ).strip()
    if not title or len(title) < 4 or JUNK_TITLE_RE.search(title):
        return None

    # Always prefer public consumer Shopee URL over internal affiliate.shopee.co.th/offer/product_offer/... URL
    if shop_id and item_id:
        prod_url = f"https://shopee.co.th/product/{shop_id}/{item_id}"
    elif raw_prod_url and "affiliate.shopee.co.th/offer/product_offer" not in raw_prod_url:
        prod_url = raw_prod_url
    else:
        prod_url = ""

    aff_url = str(
        raw.get("affiliate_url")
        or raw.get("short_link")
        or raw.get("shortLink")
        or raw.get("offer_link")
        or base.get("affiliate_url")
        or ""
    ).strip()
    if "affiliate.shopee.co.th/offer/product_offer" in aff_url:
        aff_url = ""

    best_link = aff_url or prod_url
    if not best_link:
        return None

    # Clean images & pick real product photo (never .svg badge)
    raw_images = raw.get("images") if isinstance(raw.get("images"), list) else (base.get("images") or [])
    clean_images: list[str] = []
    for img in raw_images:
        if isinstance(img, str) and _is_valid_product_photo(img):
            clean_u = img.strip().replace("_tn", "")
            if clean_u not in clean_images:
                clean_images.append(clean_u)

    raw_img_url = str(raw.get("image_url") or base.get("image_url") or "").strip()
    if _is_valid_product_photo(raw_img_url):
        image_url = raw_img_url.replace("_tn", "")
        if image_url not in clean_images:
            clean_images.insert(0, image_url)
    else:
        image_url = clean_images[0] if clean_images else ""

    def _to_float(val, fallback=None):
        if val is None or val == "":
            return fallback
        try:
            return float(str(val).replace(",", "").replace("฿", "").replace("%", "").strip())
        except Exception:
            return fallback

    price = _to_float(raw.get("price"), base.get("price"))
    comm_rate = _to_float(
        raw.get("commission_rate") or raw.get("commission_rate(%)"),
        base.get("commission_rate"),
    )
    comm_amt = _to_float(
        raw.get("commission_amount") or raw.get("commission_amount(THB)"),
        base.get("commission_amount"),
    )
    if comm_rate and comm_rate > 50 and price and comm_amt:
        # Repair accidental 100% rate from 'แท้100%' in title
        comm_rate = round((comm_amt / price) * 100, 2)

    return {
        "id": item_id or _get_product_key(raw),
        "item_id": item_id,
        "shop_id": shop_id,
        "title": title,
        "price": price,
        "original_price": _to_float(raw.get("original_price"), base.get("original_price")),
        "discount": str(raw.get("discount") or base.get("discount") or "").strip(),
        "commission_rate": comm_rate,
        "commission_amount": comm_amt,
        "sold": raw.get("sold") if raw.get("sold") not in (None, "") else base.get("sold", ""),
        "rating": _to_float(raw.get("rating"), base.get("rating")),
        "shop_name": str(raw.get("shop_name") or base.get("shop_name") or "").strip(),
        "shop_badge": str(raw.get("shop_badge") or base.get("shop_badge") or "").strip(),
        "affiliate_url": aff_url,
        "product_url": prod_url,
        "image_url": image_url,
        "images": clean_images[:8],
        "used_count": int(base.get("used_count") or raw.get("used_count") or 0),
        "last_used_at": str(base.get("last_used_at") or raw.get("last_used_at") or ""),
        "updated_at": datetime.datetime.now().isoformat(timespec="seconds"),
    }


def load_affiliate_pool() -> list[dict]:
    """Load the current Shopee Affiliate product pool from disk (`link_affiliate/`, `credentials/`, `output/`)."""
    pool_map: dict[str, dict] = {}
    for path in (POOL_BACKUP_PATH, POOL_OUTPUT_PATH, PRIMARY_POOL_PATH):
        if path.exists():
            try:
                data = json.loads(path.read_text(encoding="utf-8"))
                items = data.get("products", data) if isinstance(data, dict) else data
                if isinstance(items, list):
                    for raw in items:
                        key = _get_product_key(raw)
                        norm = _normalize_pool_item(raw, pool_map.get(key))
                        if norm:
                            pool_map[_get_product_key(norm)] = norm
            except Exception:
                pass
    return list(pool_map.values())


def save_affiliate_pool(products: list[dict]) -> None:
    """Persist the cleaned Shopee Affiliate product pool to `link_affiliate/`, `output/`, and `credentials/`."""
    payload = {
        "updated_at": datetime.datetime.now().isoformat(timespec="seconds"),
        "total_count": len(products),
        "products": products,
    }
    raw_json = json.dumps(payload, ensure_ascii=False, indent=2)
    for path in (PRIMARY_POOL_PATH, POOL_OUTPUT_PATH, POOL_BACKUP_PATH):
        try:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(raw_json, encoding="utf-8")
        except Exception:
            pass


def sync_affiliate_pool_from_downloads() -> list[dict]:
    """
    Automatically scan `<PROJECT_ROOT>/link_affiliate\\`, `~/Downloads`, and `output/`
    for any files exported by the Shopee Affiliate Chrome Extension:
      - shopee_affiliate_pool*.json
      - shopee_affiliate_products*.json
      - story_bundle_shopee*.json
      - shopee_affiliate_products*.csv
    Cleans, normalizes, and merges all valid products into `link_affiliate/shopee_affiliate_pool.json`.
    """
    existing_list = load_affiliate_pool()
    pool_map: dict[str, dict] = {_get_product_key(p): p for p in existing_list}

    search_dirs = [
        LINK_AFFILIATE_DIR,
        Path.home() / "Downloads",
        PROJECT_ROOT / "output",
        PROJECT_ROOT / "shopee_affiliate_extension",
    ]

    candidate_files: list[Path] = []
    for d in search_dirs:
        if not d.exists():
            continue
        for pat in (
            "*.json",
            "*.csv",
        ) if d == LINK_AFFILIATE_DIR else (
            "shopee_affiliate_pool*.json",
            "shopee_affiliate_products*.json",
            "story_bundle_shopee*.json",
            "shopee_affiliate_products*.csv",
        ):
            for f in d.glob(pat):
                if f.is_file() and f.resolve() not in (POOL_OUTPUT_PATH.resolve(), POOL_BACKUP_PATH.resolve()):
                    candidate_files.append(f)

    candidate_files.sort(key=lambda f: f.stat().st_mtime)

    for fpath in candidate_files:
        try:
            if fpath.suffix.lower() == ".json":
                data = json.loads(fpath.read_text(encoding="utf-8"))
                raw_items: list[dict] = []
                if isinstance(data, list):
                    raw_items = data
                elif isinstance(data, dict):
                    if isinstance(data.get("products"), list):
                        raw_items = data["products"]
                    elif isinstance(data.get("shopee_products"), list):
                        raw_items = data["shopee_products"]
                for raw in raw_items:
                    key = _get_product_key(raw)
                    norm = _normalize_pool_item(raw, pool_map.get(key))
                    if norm:
                        pool_map[_get_product_key(norm)] = norm
            elif fpath.suffix.lower() == ".csv":
                with open(fpath, "r", encoding="utf-8-sig", errors="replace") as cf:
                    reader = csv.DictReader(cf)
                    for row in reader:
                        key = _get_product_key(row)
                        norm = _normalize_pool_item(row, pool_map.get(key))
                        if norm:
                            pool_map[_get_product_key(norm)] = norm
        except Exception:
            continue

    merged = list(pool_map.values())
    if merged:
        save_affiliate_pool(merged)
    return merged


def resolve_or_create_affiliate_product(
    shopee_url: str,
    title: str = "",
    price: float | None = None,
    save_to_pool: bool = True,
) -> dict | None:
    """
    Accept any Shopee product link (`https://shopee.co.th/product/...`, `https://shopee.co.th/...-i.X.Y`)
    or Shopee Affiliate short link (`https://s.shopee.co.th/...`, `https://shope.ee/...`):
      1. Resolves short link redirect if needed to extract `shop_id`, `item_id`, and URL slug title.
      2. Matches against `shopee_affiliate_pool.json` so existing product title, price, commission, and
         high-res product photos are preserved automatically.
      3. Persists/updates the product in `link_affiliate/shopee_affiliate_pool.json` when `save_to_pool=True`.
    """
    import urllib.request

    raw_url = (shopee_url or "").strip()
    if not raw_url:
        return None

    shop_id, item_id, slug_title = _extract_shop_and_item_from_url(raw_url)
    resolved_long_url = ""

    # If short link (s.shopee.co.th / shope.ee) and no item_id yet, attempt quick HTTP redirect resolution
    if not item_id and any(d in raw_url.lower() for d in ("s.shopee", "shope.ee")):
        try:
            req = urllib.request.Request(
                raw_url,
                headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
                method="GET",
            )
            with urllib.request.urlopen(req, timeout=8) as resp:
                resolved_long_url = resp.geturl() or ""
                s_id, i_id, s_title = _extract_shop_and_item_from_url(resolved_long_url)
                shop_id = shop_id or s_id
                item_id = item_id or i_id
                slug_title = slug_title or s_title
        except Exception:
            pass

    pool = sync_affiliate_pool_from_downloads()
    pool_map: dict[str, dict] = {_get_product_key(p): p for p in pool}

    existing: dict | None = None
    if item_id and f"id:{item_id}" in pool_map:
        existing = pool_map[f"id:{item_id}"]
    else:
        for p in pool:
            if raw_url in (p.get("affiliate_url"), p.get("product_url")):
                existing = p
                break

    is_short = any(d in raw_url.lower() for d in ("s.shopee", "shope.ee"))
    candidate_raw = {
        "item_id": item_id or (existing or {}).get("item_id") or "",
        "shop_id": shop_id or (existing or {}).get("shop_id") or "",
        "title": (title or "").strip()
        or (existing or {}).get("title")
        or slug_title
        or "สินค้าขายดีแนะนำของแท้บน Shopee",
        "price": price if price is not None else (existing or {}).get("price"),
        "affiliate_url": raw_url if is_short else ((existing or {}).get("affiliate_url") or raw_url),
        "product_url": (
            f"https://shopee.co.th/product/{shop_id}/{item_id}"
            if (shop_id and item_id)
            else (resolved_long_url or (existing or {}).get("product_url") or raw_url)
        ),
    }
    norm = _normalize_pool_item(candidate_raw, existing)
    if norm and save_to_pool:
        pool_map[_get_product_key(norm)] = norm
        save_affiliate_pool(list(pool_map.values()))
    return norm


def pick_affiliate_products_for_post(
    job_dir: Path | None = None,
    context_text: str = "",
    count: int = 1,
    mark_used: bool = True,
) -> list[dict]:
    """
    Pick `count` Shopee Affiliate products to insert into a Reel/Short post:
      1. If `job_dir/story_bundle.json` already specifies `shopee_products`, use those.
      2. If `job_dir/metadata.json` already has `affiliate_products` assigned, reuse them so
         YouTube, Facebook Reels, and TikTok for the same job get the same product link.
      3. Otherwise, sync from `<PROJECT_ROOT>/link_affiliate\\` (and ~/Downloads) and pick the best
         next product(s) from the pool (preferring short affiliate links, least-recently-used rotation,
         and highest commission).
    """
    if job_dir is not None:
        meta_path = job_dir / "metadata.json"
        if meta_path.exists():
            try:
                meta = json.loads(meta_path.read_text(encoding="utf-8"))
                existing_aff = meta.get("affiliate_products")
                if isinstance(existing_aff, list) and existing_aff:
                    valid_existing = [p for p in (_normalize_pool_item(x) for x in existing_aff) if p]
                    if valid_existing:
                        return valid_existing[:count]
            except Exception:
                pass

        bundle_path = job_dir / "story_bundle.json"
        if bundle_path.exists():
            try:
                bundle = json.loads(bundle_path.read_text(encoding="utf-8"))
                bundle_prods = bundle.get("shopee_products")
                if isinstance(bundle_prods, list) and bundle_prods:
                    valid = [p for p in (_normalize_pool_item(x) for x in bundle_prods) if p]
                    if valid:
                        return valid[:count]
            except Exception:
                pass

    pool = sync_affiliate_pool_from_downloads()
    if not pool:
        return []

    ctx_lower = (context_text or "").lower()

    def _score_item(item: dict) -> tuple:
        aff_url = str(item.get("affiliate_url") or "")
        has_short_link = 1 if ("s.shopee" in aff_url or "shope.ee" in aff_url) else (0 if aff_url else -1)
        used_count = int(item.get("used_count") or 0)
        title_words = [w for w in re.findall(r"[ก-๙a-z0-9]{3,}", (item.get("title") or "").lower())]
        kw_hits = sum(1 for w in title_words[:8] if w in ctx_lower) if ctx_lower else 0
        comm_amt = float(item.get("commission_amount") or 0.0)
        comm_rate = float(item.get("commission_rate") or 0.0)
        return (has_short_link, -used_count, kw_hits, comm_amt, comm_rate)

    ranked = sorted(pool, key=_score_item, reverse=True)
    chosen = ranked[: max(1, count)]

    if mark_used and chosen:
        now_iso = datetime.datetime.now().isoformat(timespec="seconds")
        chosen_keys = {_get_product_key(c) for c in chosen}
        for p in pool:
            if _get_product_key(p) in chosen_keys:
                p["used_count"] = int(p.get("used_count") or 0) + 1
                p["last_used_at"] = now_iso
        save_affiliate_pool(pool)

    return chosen


def format_affiliate_caption_block(products: list[dict]) -> str:
    """
    Format 1 or more Shopee Affiliate products into a clean, high-converting CTA block
    for Facebook Reels / YouTube Shorts captions.
    """
    if not products:
        return ""

    lines: list[str] = ["🛒 พิกัดสินค้าน่าช้อป (ของแท้ Shopee):"]
    for idx, prod in enumerate(products, start=1):
        title = re.sub(r"\s+", " ", str(prod.get("title") or "สินค้าขายดี Shopee")).strip()
        short_title = title[:58] + ("..." if len(title) > 58 else "")
        price = prod.get("price")
        price_str = f" (฿{int(price):,})" if isinstance(price, (int, float)) and price > 0 else ""
        link = str(prod.get("affiliate_url") or prod.get("product_url") or "").strip()
        if not link:
            continue
        prefix = f"{idx}. " if len(products) > 1 else "👉 "
        lines.append(f"{prefix}{short_title}{price_str}")
        lines.append(f"📍 พิกัดสั่งซื้อ: {link}")

    return "\n".join(lines) if len(lines) > 1 else ""


def inject_affiliate_into_caption(
    caption: str,
    products: list[dict],
) -> str:
    """
    Insert the Shopee Affiliate product link block into a Reel/Short caption if not already present.
    Places the affiliate block right before the trailing hashtags line so it is visible above the fold.
    """
    if not products:
        return caption
    if any(k in (caption or "") for k in ("s.shopee.co.th", "shope.ee", "shopee.co.th/product", "พิกัดสั่งซื้อ:")):
        return caption

    block = format_affiliate_caption_block(products)
    if not block:
        return caption

    lines = (caption or "").rstrip().splitlines()
    if lines and lines[-1].strip().startswith("#"):
        hashtag_line = lines.pop()
        body = "\n".join(lines).rstrip()
        return f"{body}\n\n{block}\n\n{hashtag_line}".strip()

    return f"{(caption or '').rstrip()}\n\n{block}".strip()


def backfill_existing_reels_with_affiliate(output_root: Path | None = None) -> list[dict]:
    """
    Ensure any already-uploaded Facebook Reels in `output/` (across both News Page and Psychology Page)
    that were uploaded before affiliate links were attached get their Facebook Reel caption updated
    and first comment posted with a Shopee Affiliate link.
    """
    import urllib.parse
    try:
        from facebook_reels_uploader import (
        DEFAULT_FB_PSYCH_TOKEN_PATH,
        DEFAULT_FB_TOKEN_PATH,
        GRAPH_BASE_URL,
        _http_json,
        )
    except ImportError:
        from src.publisher.facebook_reels_uploader import (
        DEFAULT_FB_PSYCH_TOKEN_PATH,
        DEFAULT_FB_TOKEN_PATH,
        GRAPH_BASE_URL,
        _http_json,
        )

    out_dir = output_root or (PROJECT_ROOT / "output")
    if not out_dir.exists():
        return []

    updated_list: list[dict] = []
    for folder in sorted(out_dir.iterdir()):
        if not folder.is_dir():
            continue
        fb_file = folder / "upload_result_facebook.json"
        meta_file = folder / "metadata.json"
        if not fb_file.exists() or not meta_file.exists():
            continue

        try:
            fb_data = json.loads(fb_file.read_text(encoding="utf-8"))
            if fb_data.get("affiliate_products"):
                continue
            vid_id = str(fb_data.get("video_id") or "").strip()
            if not vid_id:
                continue

            is_psych = "_psych-" in folder.name.lower() or folder.name.lower().startswith("psych-")
            tok_path = DEFAULT_FB_PSYCH_TOKEN_PATH if is_psych else DEFAULT_FB_TOKEN_PATH
            if not tok_path.exists():
                continue
            creds = json.loads(tok_path.read_text(encoding="utf-8"))
            page_token = str(creds.get("page_access_token") or "").strip()
            page_name = str(creds.get("page_name") or "")
            if not page_token:
                continue

            meta = json.loads(meta_file.read_text(encoding="utf-8"))
            old_cap = (
                ((meta.get("platform_captions") or {}).get("facebook_reels") or {}).get("caption")
                or meta.get("description")
                or ""
            )
            aff_prods = pick_affiliate_products_for_post(
                job_dir=folder,
                context_text=old_cap,
                count=1,
                mark_used=True,
            )
            if not aff_prods:
                continue

            new_cap = inject_affiliate_into_caption(old_cap, aff_prods)
            caption_updated = False
            comment_posted = False

            try:
                upd_params = urllib.parse.urlencode(
                    {"access_token": page_token, "description": new_cap[:2200]}
                ).encode("utf-8")
                _http_json(
                    f"{GRAPH_BASE_URL}/{vid_id}",
                    method="POST",
                    data=upd_params,
                    headers={"Content-Type": "application/x-www-form-urlencoded"},
                )
                caption_updated = True
                print(
                    f"[BACKFILL-OK] Updated Reel caption on '{page_name}' ({vid_id}) "
                    f"-> {aff_prods[0]['title'][:42]} ({aff_prods[0].get('affiliate_url') or aff_prods[0].get('product_url')})"
                )
            except Exception as exc:
                print(f"[BACKFILL-WARN] Caption update on {vid_id}: {exc}")

            try:
                c_text = format_affiliate_caption_block(aff_prods)
                c_params = urllib.parse.urlencode(
                    {"access_token": page_token, "message": c_text}
                ).encode("utf-8")
                c_resp = _http_json(
                    f"{GRAPH_BASE_URL}/{vid_id}/comments",
                    method="POST",
                    data=c_params,
                    headers={"Content-Type": "application/x-www-form-urlencoded"},
                )
                comment_posted = True
                fb_data["comment_response"] = c_resp
                print(f"[BACKFILL-COMMENT-OK] Posted Affiliate comment on '{page_name}' ({vid_id})")
            except Exception as exc:
                print(f"[BACKFILL-COMMENT-INFO] {vid_id}: {exc}")

            meta["affiliate_products"] = aff_prods
            meta.setdefault("platform_captions", {}).setdefault("facebook_reels", {})["caption"] = new_cap
            meta_file.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")

            fb_data["affiliate_products"] = aff_prods
            fb_file.write_text(json.dumps(fb_data, ensure_ascii=False, indent=2), encoding="utf-8")

            updated_list.append(
                {
                    "folder": folder.name,
                    "page_name": page_name,
                    "video_id": vid_id,
                    "product": aff_prods[0]["title"],
                    "link": aff_prods[0].get("affiliate_url") or aff_prods[0].get("product_url"),
                    "caption_updated": caption_updated,
                    "comment_posted": comment_posted,
                }
            )
        except Exception as exc:
            print(f"[BACKFILL-ERR] {folder.name}: {exc}")

    return updated_list


def _insert_aff_block_into_youtube_description(desc: str, aff_block: str) -> str:
    if not aff_block or "พิกัดสั่งซื้อ:" in (desc or ""):
        return desc
    if "━━━━━━━━━━━━━━━━━━━━━━" in desc:
        head, tail = desc.split("━━━━━━━━━━━━━━━━━━━━━━", 1)
        return f"{head.rstrip()}\n\n{aff_block}\n\n━━━━━━━━━━━━━━━━━━━━━━{tail}"
    return inject_affiliate_into_caption(desc, []) if not aff_block else f"{desc.rstrip()}\n\n{aff_block}"


def backfill_existing_youtube_shorts_with_affiliate(
    output_root: Path | None = None,
    backfill_live_channels: bool = False,
) -> list[dict]:
    """
    Disabled for YouTube Shorts:
    YouTube Shorts descriptions and comments do not render clickable external URLs,
    and automated external e-commerce links on Shorts trigger spam/reach throttling.
    Shopee Affiliate injection remains active exclusively for Facebook Reels.
    """
    return []



def main() -> None:
    parser = argparse.ArgumentParser(description="Manage and test Shopee Affiliate Pool for Reel/Short posts")
    parser.add_argument("--sync", action="store_true", help="Sync exported files from link_affiliate/ and ~/Downloads")
    parser.add_argument("--status", action="store_true", help="Show current affiliate product pool count and top items")
    parser.add_argument("--backfill", action="store_true", help="Backfill affiliate links onto already-uploaded Reels & YouTube Shorts")
    parser.add_argument("--add-link", help="Quickly add a single Shopee Affiliate short link to the pool")
    parser.add_argument("--title", default="สินค้าขายดีแนะนำบน Shopee", help="Product title when using --add-link")
    parser.add_argument("--price", type=float, default=None, help="Optional product price when using --add-link")
    args = parser.parse_args()

    if args.backfill:
        res_fb = backfill_existing_reels_with_affiliate()
        res_yt = backfill_existing_youtube_shorts_with_affiliate(backfill_live_channels=True)
        print(
            f"[DONE] Backfilled {len(res_fb)} Facebook Reel(s) and {len(res_yt)} YouTube Short(s) across News & Psychology channels."
        )
        return

    if args.add_link:
        new_item = resolve_or_create_affiliate_product(
            shopee_url=args.add_link.strip(),
            title="" if args.title == "สินค้าขายดีแนะนำบน Shopee" else args.title,
            price=args.price,
            save_to_pool=True,
        )
        if new_item:
            print(
                f"[OK] Added/Updated affiliate link in pool: {new_item['title']} "
                f"-> {new_item.get('affiliate_url') or new_item.get('product_url')}"
            )
        return

    pool = sync_affiliate_pool_from_downloads()
    print(f"[POOL] Source folder: {LINK_AFFILIATE_DIR}")
    print(f"[POOL] Total cleaned Shopee Affiliate products ready for Reels: {len(pool)}")
    for idx, p in enumerate(pool[:19], start=1):
        link = p.get("affiliate_url") or p.get("product_url")
        print(
            f"  {idx:02d}. {p.get('title', '')[:45]} | ฿{p.get('price') or '-'} | "
            f"Comm: {p.get('commission_rate') or '-'}% (฿{p.get('commission_amount') or '-'}) | "
            f"Used: {p.get('used_count', 0)}x | {link}"
        )


if __name__ == "__main__":
    main()
