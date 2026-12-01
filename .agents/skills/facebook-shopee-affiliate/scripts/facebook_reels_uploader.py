#!/usr/bin/env python3
"""
Facebook Page Reels Auto-Uploader (src/publisher/facebook_reels_uploader.py):
Uploads rendered final_short.mp4 + metadata.json directly to a Facebook Page as a Reel
using Meta Graph API v21.0 3-step Resumable Reel Upload protocol.
Stores credentials in credentials/facebook_token.json.
"""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import webbrowser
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

try:
    from shopee_affiliate_injector import (
    format_affiliate_caption_block,
    inject_affiliate_into_caption,
    pick_affiliate_products_for_post,
    resolve_or_create_affiliate_product,
)
except ImportError:
    from src.publisher.shopee_affiliate_injector import (
    format_affiliate_caption_block,
    inject_affiliate_into_caption,
    pick_affiliate_products_for_post,
    resolve_or_create_affiliate_product,
)

GRAPH_API_VERSION = "v21.0"
GRAPH_BASE_URL = f"https://graph.facebook.com/{GRAPH_API_VERSION}"
DEFAULT_FB_TOKEN_PATH = PROJECT_ROOT / "credentials" / "facebook_token.json"
DEFAULT_FB_PSYCH_TOKEN_PATH = PROJECT_ROOT / "credentials" / "facebook_token_psych.json"
GRAPH_EXPLORER_URL = "https://developers.facebook.com/tools/explorer/"
TOKEN_DEBUGGER_URL = "https://developers.facebook.com/tools/debug/accesstoken/"
KNOWN_EXISTING_NON_PSYCH_PAGES = {
    "1368520256345341",  # NEXUS ข่าวด่วนทันโลก
    "1133748039821938",  # Storyบอด
    "110260211808075",   # คารม คมอวย
    "417407895514744",   # Jisdin Co.,Ltd.
    "655887444459453",   # AKOJORN
}


def resolve_fb_token_path(channel: str = "default") -> Path:
    ch = (channel or "default").strip().lower()
    if ch in ("psych", "psychology"):
        return DEFAULT_FB_PSYCH_TOKEN_PATH
    return DEFAULT_FB_TOKEN_PATH


def _http_json(url: str, method: str = "GET", data: bytes | None = None, headers: dict | None = None) -> dict:
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Facebook API HTTP {exc.code}: {err_body}") from exc


def inspect_facebook_token(input_token: str, access_token: str | None = None) -> dict:
    """
    Inspect a Meta User or Page Access Token via /debug_token.
    Returns dict with is_valid, expires_at (0 = never expires), is_permanent, app_id, type, scopes.
    """
    tok = (input_token or "").strip()
    auth_tok = (access_token or tok).strip()
    if not tok:
        return {"is_valid": False, "reason": "Empty token"}
    try:
        q = urllib.parse.urlencode({"input_token": tok, "access_token": auth_tok})
        resp = _http_json(f"{GRAPH_BASE_URL}/debug_token?{q}")
        data = resp.get("data") or {}
        expires_at = int(data.get("expires_at") or 0)
        is_valid = bool(data.get("is_valid", False))
        # In Meta Graph API, expires_at == 0 on a valid Page Token means NEVER EXPIRES (permanent)
        is_permanent = is_valid and (expires_at == 0 or (expires_at - int(time.time()) > 86400 * 30))
        return {
            "is_valid": is_valid,
            "expires_at": expires_at,
            "is_permanent": is_permanent,
            "app_id": str(data.get("app_id") or ""),
            "application": str(data.get("application") or ""),
            "type": str(data.get("type") or ""),
            "scopes": data.get("scopes") or [],
        }
    except Exception as exc:
        return {"is_valid": False, "reason": str(exc)}


def configure_facebook_token(
    access_token: str,
    page_id: str | None = None,
    app_id: str | None = None,
    app_secret: str | None = None,
    token_path: Path | None = None,
    channel: str = "default",
) -> dict:
    """
    Accept either a Meta User Access Token or a Page Access Token:
      1. Auto-discovers app_id via /debug_token if not passed, and reuses saved app_secret if present.
      2. If app_id & app_secret are available, exchanges for a 60-day long-lived user token first
         (which guarantees /me/accounts returns a NEVER-EXPIRING Page Access Token with expires_at=0).
      3. Queries /me/accounts to auto-discover managed Facebook Pages and extract the Page Access Token.
      4. If /me/accounts is empty (already a Page token), queries /me?fields=id,name directly.
      5. Saves page_id, page_name, page_access_token, expires_at, and is_permanent to credentials/facebook_token[_psych].json.
    """
    if token_path is None:
        token_path = resolve_fb_token_path(channel)
    is_psych_channel = token_path.resolve() == DEFAULT_FB_PSYCH_TOKEN_PATH.resolve() or channel.lower().startswith("psych")
    token = access_token.strip()

    existing_creds: dict = {}
    if token_path.exists():
        try:
            existing_creds = json.loads(token_path.read_text(encoding="utf-8"))
        except Exception:
            existing_creds = {}

    dbg_initial = inspect_facebook_token(token, token)
    resolved_app_id = (app_id or dbg_initial.get("app_id") or existing_creds.get("app_id") or "").strip()
    resolved_app_secret = (app_secret or existing_creds.get("app_secret") or "").strip()

    # Optional: Exchange short-lived token for long-lived token (produces permanent Page Token!)
    if resolved_app_id and resolved_app_secret:
        try:
            params = urllib.parse.urlencode(
                {
                    "grant_type": "fb_exchange_token",
                    "client_id": resolved_app_id,
                    "client_secret": resolved_app_secret,
                    "fb_exchange_token": token,
                }
            )
            ex_data = _http_json(f"{GRAPH_BASE_URL}/oauth/access_token?{params}")
            if ex_data.get("access_token"):
                token = ex_data["access_token"]
                print("[OK] Exchanged for long-lived Meta token (Page Token will be permanent / never expire).")
        except Exception as exc:
            print(f"[WARN] Could not exchange via app_secret ({exc}); continuing with provided token...")

    selected_page = None
    try:
        q = urllib.parse.urlencode({"fields": "id,name,access_token,category", "access_token": token})
        pages_resp = _http_json(f"{GRAPH_BASE_URL}/me/accounts?{q}")
        pages = pages_resp.get("data") or []
        if pages:
            print(f"[INFO] Found {len(pages)} Facebook Page(s) on this account:")
            for idx, p in enumerate(pages, 1):
                print(f"  {idx}. {p.get('name')} (ID: {p.get('id')}, Category: {p.get('category', '-')})")
            if page_id:
                for p in pages:
                    if str(p.get("id")) == str(page_id).strip():
                        selected_page = p
                        break
            if not selected_page:
                if is_psych_channel:
                    # Prefer a page matching Psychology keywords, or a newly created page not in KNOWN_EXISTING_NON_PSYCH_PAGES
                    for p in pages:
                        pname = (p.get("name") or "").lower()
                        if any(k in pname for k in ("จิตวิทยา", "ความลับ", "อ่านใจ", "นิสัย", "psych", "mind")):
                            selected_page = p
                            break
                    if not selected_page:
                        for p in pages:
                            if str(p.get("id")) not in KNOWN_EXISTING_NON_PSYCH_PAGES:
                                selected_page = p
                                break
                else:
                    # Prefer a page matching 'ทันโลก' or 'ข่าว', else pick the newest/first page
                    for p in pages:
                        pname = (p.get("name") or "").lower()
                        if "ทันโลก" in pname or "ข่าว" in pname or "news" in pname or "nexus" in pname:
                            selected_page = p
                            break
                    if not selected_page:
                        selected_page = pages[0]
    except Exception:
        pass

    if selected_page:
        final_page_id = str(selected_page["id"])
        final_page_name = str(selected_page.get("name", "Facebook Page"))
        final_page_token = str(selected_page.get("access_token") or token)
    else:
        # Token might already be a Page Access Token
        q = urllib.parse.urlencode({"fields": "id,name", "access_token": token})
        me_resp = _http_json(f"{GRAPH_BASE_URL}/me?{q}")
        final_page_id = str(page_id or me_resp.get("id") or "").strip()
        final_page_name = str(me_resp.get("name") or "Facebook Page")
        final_page_token = token

    if not final_page_id:
        raise RuntimeError("Could not determine Facebook Page ID. Please pass --page-id <PAGE_ID>.")

    dbg_final = inspect_facebook_token(final_page_token, token)
    expires_at = int(dbg_final.get("expires_at") or 0)
    is_permanent = bool(dbg_final.get("is_permanent", False))

    payload = {
        "page_id": final_page_id,
        "page_name": final_page_name,
        "page_access_token": final_page_token,
        "app_id": resolved_app_id or dbg_final.get("app_id", ""),
        "expires_at": expires_at,
        "is_permanent": is_permanent,
        "updated_at": time.strftime("%Y-%m-%dT%H:%M:%S"),
    }
    if resolved_app_secret:
        payload["app_secret"] = resolved_app_secret

    token_path.parent.mkdir(parents=True, exist_ok=True)
    token_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] Saved Facebook Page credentials to {token_path}")
    print(f"     Page Name  : {final_page_name}")
    print(f"     Page ID    : {final_page_id}")
    if is_permanent:
        print("     Token Life : PERMANENT (Never Expires / ถาวร)")
    else:
        exp_str = time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(expires_at)) if expires_at else "Short-lived (~1h)"
        print(f"     Token Life : SHORT-LIVED (Expires at {exp_str})")
    return payload


def upload_reel_to_facebook(
    job_dir: Path | None = None,
    token_path: Path = DEFAULT_FB_TOKEN_PATH,
    dry_run: bool = False,
    video_file: Path | None = None,
    custom_caption: str | None = None,
    shopee_link: str | None = None,
    product_title: str | None = None,
    product_price: float | None = None,
) -> dict:
    """
    Upload final_short.mp4 + metadata.json in job_dir (or a standalone --video file)
    to Facebook Page Reels via Graph API v21.0, attaching Shopee Affiliate link(s)
    both in the Reel Caption and in the First Comment.
    - News clips (`_news-` / `_worldnews-`) upload to `DEFAULT_FB_TOKEN_PATH` (`NEXUS ข่าวด่วนทันโลก`).
    - Psychology clips (`_psych-`) strictly require `DEFAULT_FB_PSYCH_TOKEN_PATH` (`credentials/facebook_token_psych.json`)
      so they only upload to the dedicated Psychology Facebook Page (`ความลับจิตวิทยา`) and never to the News Page.
    """
    import re as _re

    if job_dir is None and video_file is not None:
        job_dir = video_file.parent

    if job_dir is None:
        raise ValueError("Either job_dir or video_file must be provided.")

    folder_low = job_dir.name.lower()
    is_psych_clip = "_psych-" in folder_low or folder_low.startswith("psych-")
    if is_psych_clip and token_path.resolve() == DEFAULT_FB_TOKEN_PATH.resolve():
        print(
            f"[FB-REELS-SKIP] '{job_dir.name}' is a Psychology clip; refusing to upload to News Page. "
            f"Use credentials/facebook_token_psych.json (--channel psych) instead."
        )
        return {
            "status": "skipped_wrong_channel",
            "platform": "facebook_reels",
            "job_dir": str(job_dir),
        }

    video_path = video_file if video_file is not None else (job_dir / "final_short.mp4")
    meta_path = job_dir / "metadata.json"

    if not video_path.exists() and not dry_run:
        raise FileNotFoundError(f"Video file not found: {video_path}")

    meta: dict = {}
    if meta_path.exists():
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
        except Exception:
            meta = {}

    fb_cap = (custom_caption or "").strip() or (
        ((meta.get("platform_captions") or {}).get("facebook_reels") or {}).get("caption")
    )
    if not fb_cap:
        title = (meta.get("selected_title") or video_path.stem).replace("#Shorts", "").replace("#shorts", "").strip()
        desc = meta.get("description", "")
        source_info = meta.get("source_info", "")
        fb_cap = f"{title}\n\n{desc}".strip() if desc else title
        if source_info:
            fb_cap += f"\n\nที่มา: {source_info}"
        if is_psych_clip:
            fb_cap += "\n\n#Reels #ReelsTH #จิตวิทยา #ความลับจิตวิทยา #อ่านใจคน #นิสัยมนุษย์ #พัฒนาตัวเอง"
        else:
            fb_cap += "\n\n#Reels #ReelsTH #ข่าวด่วน #ข่าวใหญ่ #ทันโลก60วิ #สรุปข่าว #รีวิวของดีบอกต่อ"

    # 1. If an explicit --shopee-link is passed, resolve/create that exact product and override any old affiliate block
    aff_products: list[dict] = []
    if shopee_link and shopee_link.strip():
        explicit_prod = resolve_or_create_affiliate_product(
            shopee_url=shopee_link.strip(),
            title=(product_title or "").strip(),
            price=product_price,
            save_to_pool=not dry_run,
        )
        if explicit_prod:
            aff_products = [explicit_prod]
            # Strip any previous affiliate block from fb_cap before injecting the explicit one
            fb_cap = _re.sub(
                r"\n*🛒 พิกัดสินค้าน่าช้อป[^\n]*(?:\n(?:👉|\d+\.|📍)[^\n]*)+",
                "",
                fb_cap,
            ).strip()

    # 2. Otherwise, pick the best Shopee Affiliate product from the pool
    if not aff_products:
        aff_products = pick_affiliate_products_for_post(
            job_dir=job_dir if meta_path.exists() else None,
            context_text=fb_cap,
            count=1,
            mark_used=not dry_run,
        )

    if aff_products:
        fb_cap = inject_affiliate_into_caption(fb_cap, aff_products)
        if meta_path.exists() and not dry_run:
            meta["affiliate_products"] = aff_products
            meta.setdefault("platform_captions", {}).setdefault("facebook_reels", {})["caption"] = fb_cap
            try:
                meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
            except Exception:
                pass

    token_configured = token_path.exists()
    creds = json.loads(token_path.read_text(encoding="utf-8")) if token_configured else {}
    page_id = creds.get("page_id", "")
    page_name = creds.get("page_name", "")
    page_token = creds.get("page_access_token", "")

    if dry_run:
        aff_info = (
            f"{aff_products[0].get('title', '')[:45]} -> {aff_products[0].get('affiliate_url') or aff_products[0].get('product_url')}"
            if aff_products
            else "NONE"
        )
        print(f"[DRY-RUN] Ready to upload '{video_path.name}' to Facebook Page Reels:")
        print(f"  Page         : {page_name or 'NOT CONFIGURED'} ({page_id or 'missing'})")
        print(f"  Token File   : {'FOUND' if token_configured else 'MISSING (' + str(token_path) + ')'}")
        print(f"  Shopee Link  : {aff_info}")
        print(f"  Caption (1st): {fb_cap.splitlines()[0] if fb_cap else ''}")
        return {
            "status": "dry_run",
            "platform": "facebook_reels",
            "page_id": page_id,
            "caption": fb_cap,
            "affiliate_products": aff_products,
            "video_path": str(video_path),
        }

    if not page_id or not page_token:
        raise FileNotFoundError(
            f"Missing Facebook Page credentials in {token_path}. "
            "Run: python src/publisher/facebook_reels_uploader.py --set-token <ACCESS_TOKEN>"
        )

    file_size = video_path.stat().st_size
    print(f"[FB-REELS] Step 1/3: Initializing Reel upload for Page '{page_name}' ({page_id})...")

    # Step 1: Initialize upload session
    init_url = f"{GRAPH_BASE_URL}/{page_id}/video_reels"
    init_body = json.dumps(
        {
            "upload_phase": "start",
            "access_token": page_token,
        }
    ).encode("utf-8")
    init_resp = _http_json(
        init_url,
        method="POST",
        data=init_body,
        headers={"Content-Type": "application/json"},
    )
    video_id = init_resp["video_id"]
    upload_url = init_resp.get("upload_url") or f"https://rupload.facebook.com/video-upload/{GRAPH_API_VERSION}/{video_id}"

    # Step 2: Upload binary MP4 to rupload.facebook.com
    print(f"[FB-REELS] Step 2/3: Uploading {file_size // 1024} KB binary to {upload_url}...")
    video_bytes = video_path.read_bytes()
    up_headers = {
        "Authorization": f"OAuth {page_token}",
        "offset": "0",
        "file_size": str(file_size),
        "Content-Type": "application/octet-stream",
    }
    _http_json(upload_url, method="POST", data=video_bytes, headers=up_headers)

    # Step 3: Finish & Publish Reel
    print(f"[FB-REELS] Step 3/3: Publishing Reel (video_id={video_id})...")
    finish_params = urllib.parse.urlencode(
        {
            "access_token": page_token,
            "video_id": video_id,
            "upload_phase": "finish",
            "video_state": "PUBLISHED",
            "description": fb_cap[:2200],
        }
    ).encode("utf-8")
    finish_resp = _http_json(
        init_url,
        method="POST",
        data=finish_params,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )

    reel_url = f"https://www.facebook.com/reel/{video_id}"
    comment_resp = None
    if aff_products:
        aff_comment_text = format_affiliate_caption_block(aff_products)
        if aff_comment_text:
            try:
                comment_url = f"{GRAPH_BASE_URL}/{video_id}/comments"
                comment_params = urllib.parse.urlencode(
                    {
                        "access_token": page_token,
                        "message": aff_comment_text,
                    }
                ).encode("utf-8")
                comment_resp = _http_json(
                    comment_url,
                    method="POST",
                    data=comment_params,
                    headers={"Content-Type": "application/x-www-form-urlencoded"},
                )
                print(f"[FB-REELS] Posted Affiliate link in Reel first comment! (id={comment_resp.get('id', '-')})")
            except Exception as c_exc:
                print(f"[FB-REELS-INFO] Affiliate link included in Reel caption (comment API skipped: {c_exc})")

    result = {
        "status": "uploaded",
        "platform": "facebook_reels",
        "page_id": page_id,
        "page_name": page_name,
        "video_id": video_id,
        "url": reel_url,
        "affiliate_products": aff_products,
        "comment_response": comment_resp,
        "api_response": finish_resp,
    }
    out_file = job_dir / "upload_result_facebook.json"
    out_file.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"[OK] Uploaded Facebook Reel! URL: {reel_url}")
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description="Upload Short to Facebook Page Reels via Meta Graph API v21.0 + Shopee Affiliate")
    parser.add_argument("--job-dir", help="Path to output/YYYY-MM-DD_<slug> folder")
    parser.add_argument("--video", help="Direct path to an .mp4 video file (alternative to --job-dir)")
    parser.add_argument("--caption", help="Optional custom caption for the Facebook Reel")
    parser.add_argument("--shopee-link", help="Explicit Shopee product URL or Shopee Affiliate short link (s.shopee.co.th/...)")
    parser.add_argument("--product-title", help="Optional Shopee product title when using --shopee-link")
    parser.add_argument("--product-price", type=float, default=None, help="Optional Shopee product price (THB) when using --shopee-link")
    parser.add_argument("--dry-run", action="store_true", help="Verify payload without uploading")
    parser.add_argument("--open-token-tool", action="store_true", help="Open Meta Graph API Explorer in browser")
    parser.add_argument("--set-token", help="Save User/Page Access Token and auto-discover Facebook Page ID")
    parser.add_argument("--page-id", help="Optional explicit Facebook Page ID")
    parser.add_argument("--channel", default="default", choices=["default", "news", "psych"], help="Channel profile (default/news or psych)")
    parser.add_argument("--app-id", help="Optional Meta App ID to exchange for a 60-day long-lived token")
    parser.add_argument("--app-secret", help="Optional Meta App Secret to exchange for a 60-day long-lived token")
    args = parser.parse_args()

    if args.open_token_tool:
        print(f"[BROWSER] Opening Meta Graph API Explorer: {GRAPH_EXPLORER_URL}")
        print(
            "Required Permissions to select before clicking 'Generate Access Token':\n"
            "  - pages_show_list\n"
            "  - pages_read_engagement\n"
            "  - pages_manage_posts\n"
            "  - business_management (if Page is in Meta Business Suite)"
        )
        webbrowser.open(GRAPH_EXPLORER_URL)
        return

    if args.set_token:
        configure_facebook_token(
            access_token=args.set_token,
            page_id=args.page_id,
            app_id=args.app_id,
            app_secret=args.app_secret,
            channel=args.channel,
        )
        return

    if not args.job_dir and not args.video:
        parser.error("Either --job-dir or --video is required unless --open-token-tool or --set-token is used")

    upload_reel_to_facebook(
        job_dir=Path(args.job_dir) if args.job_dir else None,
        token_path=resolve_fb_token_path(args.channel),
        dry_run=args.dry_run,
        video_file=Path(args.video) if args.video else None,
        custom_caption=args.caption,
        shopee_link=args.shopee_link,
        product_title=args.product_title,
        product_price=args.product_price,
    )


if __name__ == "__main__":
    main()
