#!/usr/bin/env python3
"""
Interactive Automated Meta Graph API Explorer & App Setup (src/publisher/meta_auto_setup.py):
Opens a visible Google Chrome window, navigates through Facebook Login -> Meta App Creation ->
Graph API Explorer, auto-adds permissions (pages_show_list, pages_read_engagement, pages_manage_posts),
triggers 'Generate Access Token', and automatically captures & saves the Facebook Page Access Token
into credentials/facebook_token.json as soon as it is generated.
"""

from __future__ import annotations

import json
import re
import sys
import time
import urllib.parse
import urllib.request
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
    from facebook_reels_uploader import (
    DEFAULT_FB_TOKEN_PATH,
    GRAPH_BASE_URL,
    configure_facebook_token,
)
except ImportError:
    from src.publisher.facebook_reels_uploader import (
    DEFAULT_FB_TOKEN_PATH,
    GRAPH_BASE_URL,
    configure_facebook_token,
)

PROFILE_DIR = PROJECT_ROOT / "credentials" / "meta_browser_profile"
STATUS_LOG = PROJECT_ROOT / "credentials" / "meta_setup_status.log"


def log_status(msg: str) -> None:
    ts = time.strftime("%H:%M:%S")
    line = f"[{ts}] {msg}"
    print(line, flush=True)
    try:
        STATUS_LOG.parent.mkdir(parents=True, exist_ok=True)
        with open(STATUS_LOG, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def _update_overlay(page, title: str, detail: str, bg: str = "#0B1938", border: str = "#00D8FF") -> None:
    """Inject or update a floating Thai status banner in the bottom-left corner of the browser."""
    js = """
    ([title, detail, bg, border]) => {
        if (!document.body) return;
        let el = document.getElementById('ag-meta-helper');
        if (!el) {
            el = document.createElement('div');
            el.id = 'ag-meta-helper';
            el.style.cssText = 'position:fixed;bottom:18px;left:18px;z-index:2147483647;max-width:480px;padding:14px 18px;border-radius:14px;font-family:sans-serif;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,0.45);pointer-events:none;transition:all 0.2s ease;';
            document.body.appendChild(el);
        }
        el.style.background = bg;
        el.style.border = '3px solid ' + border;
        el.innerHTML = `<div style="font-size:16px;font-weight:bold;color:#FFD43B;margin-bottom:4px;">${title}</div><div style="font-size:14px;line-height:1.45;color:#F8FAFC;">${detail}</div>`;
    }
    """
    try:
        page.evaluate(js, [title, detail, bg, border])
    except Exception:
        pass


def _check_token_has_pages(token: str) -> tuple[bool, list[dict]]:
    """Return (True, pages_list) if this EAA token can access at least 1 Facebook Page."""
    try:
        q = urllib.parse.urlencode({"fields": "id,name,access_token,category", "access_token": token})
        req = urllib.request.Request(f"{GRAPH_BASE_URL}/me/accounts?{q}")
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            pages = data.get("data") or []
            if pages:
                return True, pages
    except Exception:
        pass
    return False, []


def _extract_eaa_token_from_page(page) -> str:
    """Find any EAA... access token currently in an input/textarea on Graph API Explorer."""
    js = """
    () => {
        const inputs = Array.from(document.querySelectorAll('input, textarea'));
        for (const inp of inputs) {
            const val = (inp.value || '').trim();
            if (val.startsWith('EAA') && val.length > 50) {
                return val;
            }
        }
        return '';
    }
    """
    try:
        return page.evaluate(js) or ""
    except Exception:
        return ""


def _is_logged_out_developer_page(page) -> bool:
    """Detect if developers.facebook.com is showing a logged-out view."""
    js = """
    () => {
        const links = Array.from(document.querySelectorAll('a, button, div[role="button"]'));
        let hasLoginLink = false;
        let hasGenToken = false;
        for (const el of links) {
            const t = (el.innerText || '').trim();
            const href = (el.getAttribute('href') || '');
            if (t === 'Log In' || t === 'เข้าสู่ระบบ' || href.includes('facebook.com/login')) {
                hasLoginLink = true;
            }
            if (t.includes('Generate Access Token') || t.includes('สร้างโทเค็น')) {
                hasGenToken = true;
            }
        }
        return hasLoginLink && !hasGenToken;
    }
    """
    try:
        return bool(page.evaluate(js))
    except Exception:
        return False


def _try_auto_fill_create_app_wizard(page) -> None:
    """Automatically fill App Name and select 'Other' / 'Business' in Meta's Create App wizard."""
    js = """
    () => {
        // 1. If App Name input is visible, fill it
        const inputs = Array.from(document.querySelectorAll('input[type="text"], input:not([type])'));
        for (const inp of inputs) {
            const ph = ((inp.placeholder || '') + ' ' + (inp.getAttribute('aria-label') || '')).toLowerCase();
            const rect = inp.getBoundingClientRect();
            if (rect.width > 80 && rect.height > 15 && !inp.value) {
                if (ph.includes('app') || ph.includes('แอพ') || ph.includes('ชื่อ') || inputs.length <= 4) {
                    inp.focus();
                    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                    setter.call(inp, 'Tanlok60s Reels Bot');
                    inp.dispatchEvent(new Event('input', { bubbles: true }));
                    inp.dispatchEvent(new Event('change', { bubbles: true }));
                    return 'filled_app_name';
                }
            }
        }

        // 2. Click 'Other' / 'อื่นๆ' or 'Business' / 'ธุรกิจ' if visible
        const all = Array.from(document.querySelectorAll('div[role="button"], button, span, label, div[tabindex="0"]'));
        for (const lbl of ['Other', 'อื่นๆ', 'Business', 'ธุรกิจ']) {
            for (const el of all) {
                const t = (el.innerText || '').trim();
                if (t === lbl) {
                    const r = el.getBoundingClientRect();
                    if (r.width > 20 && r.height > 12) {
                        el.click();
                        return 'selected:' + lbl;
                    }
                }
            }
        }
        return null;
    }
    """
    try:
        res = page.evaluate(js)
        if res:
            log_status(f"[WIZARD] Auto-action: {res}")
    except Exception:
        pass


def _try_auto_add_explorer_permissions_and_generate(page, include_messaging: bool = True) -> bool:
    """
    In Graph API Explorer:
      1. Add pages_show_list, pages_read_engagement, pages_manage_posts
         (plus pages_manage_engagement, pages_messaging, pages_manage_metadata when include_messaging=True)
      2. Click 'Generate Access Token' / 'สร้างโทเค็นการเข้าถึง' automatically once!
    """
    perms = ["pages_show_list", "pages_read_engagement", "pages_manage_posts"]
    if include_messaging:
        perms.extend(["pages_manage_engagement", "pages_messaging", "pages_manage_metadata"])
    added_count = 0
    try:
        body_text = page.locator("body").inner_text(timeout=2000)
    except Exception:
        return False

    for perm in perms:
        if perm in body_text:
            added_count += 1
            continue
        try:
            search_inp = page.locator(
                'input[placeholder*="Permission"], input[placeholder*="สิทธิ์"], input[aria-label*="Permission"], input[aria-label*="สิทธิ์"]'
            ).first
            if search_inp.count() > 0 and search_inp.is_visible():
                search_inp.click()
                search_inp.fill(perm)
                time.sleep(0.45)
                page.keyboard.press("ArrowDown")
                page.keyboard.press("Enter")
                time.sleep(0.4)
                added_count += 1
                log_status(f"[EXPLORER] Auto-added permission: {perm}")
        except Exception:
            pass

    if added_count > 0:
        # Try clicking "Generate Access Token" / "สร้างโทเค็นการเข้าถึง"
        try:
            gen_btn = page.locator(
                'div[role="button"]:has-text("Generate Access Token"), '
                'button:has-text("Generate Access Token"), '
                'div[role="button"]:has-text("สร้างโทเค็นการเข้าถึง"), '
                'button:has-text("สร้างโทเค็นการเข้าถึง")'
            ).first
            if gen_btn.count() > 0 and gen_btn.is_visible():
                log_status("[EXPLORER] Auto-clicking 'Generate Access Token' button...")
                gen_btn.click()
                return True
        except Exception:
            pass
    return added_count > 0


def main() -> None:
    import argparse
    from playwright.sync_api import sync_playwright

    parser = argparse.ArgumentParser(description="Interactive Automated Meta Graph API Explorer & App Setup")
    parser.add_argument(
        "--channel",
        default="all",
        choices=["all", "news", "psych"],
        help="Target channel token file to configure ('news', 'psych', or 'all')",
    )
    parser.add_argument(
        "--with-messaging",
        action="store_true",
        default=True,
        help="Also request pages_messaging, pages_manage_engagement, and pages_manage_metadata for AI Chat + Comment Automation",
    )
    args = parser.parse_args()

    PROFILE_DIR.mkdir(parents=True, exist_ok=True)
    if STATUS_LOG.exists():
        STATUS_LOG.unlink()

    log_status("[START] Launching Google Chrome for Meta Graph API Explorer setup...")

    with sync_playwright() as p:
        context = p.chromium.launch_persistent_context(
            user_data_dir=str(PROFILE_DIR),
            channel="chrome",
            headless=False,
            viewport=None,
            args=[
                "--start-maximized",
                "--disable-blink-features=AutomationControlled",
            ],
        )

        page = context.pages[0] if context.pages else context.new_page()
        target_url = "https://developers.facebook.com/tools/explorer/"
        log_status(f"[NAVIGATE] Opening {target_url} ...")
        page.goto(target_url, wait_until="domcontentloaded", timeout=60000)

        tested_tokens: set[str] = set()
        permissions_attempted = False
        last_logged_state = ""
        start_ts = time.time()

        while time.time() - start_ts < 1800:
            # Keep main page pointed at the developers.facebook.com tab (ignore oauth popup tabs)
            dev_pages = [
                pg
                for pg in context.pages
                if not pg.is_closed() and ("developers.facebook.com" in pg.url or "facebook.com/login" in pg.url or "checkpoint" in pg.url)
            ]
            if dev_pages:
                page = dev_pages[-1]
            else:
                open_pages = [pg for pg in context.pages if not pg.is_closed()]
                if not open_pages:
                    log_status("[EXIT] Browser window was closed by user.")
                    break
                page = open_pages[0]

            url = page.url
            try:
                body_txt = page.locator("body").inner_text(timeout=1500)
            except Exception:
                body_txt = ""

            # 1. Check if on Facebook Login / 2FA page
            if "facebook.com/login" in url or "checkpoint" in url or "two_step_verification" in url or "recover" in url:
                if last_logged_state != "login":
                    log_status(f"[WAIT_LOGIN] Waiting for user to log into Facebook ({url[:65]}...)")
                    last_logged_state = "login"
                _update_overlay(
                    page,
                    "🔐 กรุณาล็อกอิน Facebook / ยืนยันตัวตน 2 ชั้น",
                    "กรอกอีเมล รหัสผ่าน และยืนยันตัวตน 2 ชั้นได้เลยครับ เมื่อเข้าสู่ระบบเสร็จ บอทจะพาไปตั้งค่า Graph API Explorer ต่อให้อัตโนมัติทันที",
                    bg="#1E293B",
                    border="#F59E0B",
                )
                time.sleep(2.0)
                continue

            # 2. If on developers.facebook.com but logged out -> redirect straight to Facebook Login!
            if "developers.facebook.com" in url and _is_logged_out_developer_page(page):
                log_status("[AUTO_LOGIN_REDIRECT] Logged-out developer page detected; redirecting to Facebook Login...")
                login_target = "https://www.facebook.com/login.php?next=" + urllib.parse.quote(
                    "https://developers.facebook.com/tools/explorer/"
                )
                page.goto(login_target, wait_until="domcontentloaded")
                time.sleep(2.0)
                continue

            # 3. If redirected to Developer Registration (/async/registration)
            if "async/registration" in url:
                if last_logged_state != "registration":
                    log_status("[DEV_REGISTER] User is on Meta Developer registration screen...")
                    last_logged_state = "registration"
                _update_overlay(
                    page,
                    "📝 ยืนยันการเปิดบัญชี Meta Developer (ทำครั้งเดียว)",
                    "กดปุ่ม 'ดำเนินการต่อ (Continue / Next)' ตามขั้นตอนบนหน้าจอได้เลยครับ เสร็จแล้วบอทจะสร้างแอปต่อให้อัตโนมัติ",
                    bg="#0B1938",
                    border="#00D8FF",
                )
                time.sleep(2.0)
                continue

            # 4. If on My Apps / Create App (/apps)
            if "developers.facebook.com/apps" in url:
                if last_logged_state != "apps":
                    log_status(f"[APPS_PAGE] On Meta Apps page: {url}")
                    last_logged_state = "apps"
                _try_auto_fill_create_app_wizard(page)
                _update_overlay(
                    page,
                    "🛠️ ขั้นตอนสร้างแอป Meta (ทำครั้งเดียว)",
                    "บอทช่วยเลือก 'อื่นๆ (Other)' -> 'ธุรกิจ (Business)' และตั้งชื่อแอปให้แล้ว เพียงกดปุ่ม <b>ถัดไป (Next) / สร้างแอพ (Create app)</b> (และใส่รหัสผ่านหากระบบถาม) เมื่อสร้างเสร็จบอทจะพากลับไปหน้า Graph API Explorer อัตโนมัติครับ!",
                )
                m_app = re.search(r"developers\.facebook\.com/apps/(\d{10,22})", url)
                if m_app and "create" not in url:
                    app_id = m_app.group(1)
                    log_status(f"[APP_CREATED] Detected Meta App ID: {app_id}! Redirecting to Graph API Explorer...")
                    page.goto(f"https://developers.facebook.com/tools/explorer/{app_id}/", wait_until="domcontentloaded")
                    time.sleep(2.0)
                    continue

            # 5. If on Graph API Explorer
            if "tools/explorer" in url:
                if last_logged_state != "explorer":
                    log_status(f"[EXPLORER_READY] On Graph API Explorer ({url})")
                    last_logged_state = "explorer"

                # Check if user has no Meta App yet ("Create App" / "สร้างแอพ" button instead of app dropdown)
                if ("Create App" in body_txt or "สร้างแอพ" in body_txt) and (
                    "Generate Access Token" not in body_txt and "สร้างโทเค็น" not in body_txt
                ):
                    log_status("[NO_APP_YET] Account has no Meta App yet; navigating to /apps/create/...")
                    page.goto("https://developers.facebook.com/apps/create/", wait_until="domcontentloaded")
                    time.sleep(2.0)
                    continue

                if not permissions_attempted:
                    if _try_auto_add_explorer_permissions_and_generate(page, include_messaging=args.with_messaging):
                        permissions_attempted = True

                token = _extract_eaa_token_from_page(page)
                if token and token not in tested_tokens:
                    tested_tokens.add(token)
                    log_status(f"[TOKEN_DETECTED] Found EAA token ({token[:14]}...); testing Page access...")
                    ok, pages = _check_token_has_pages(token)
                    if ok:
                        log_status(f"[SUCCESS] Token has access to {len(pages)} Facebook Page(s)! Saving credentials...")
                        target_channels = ["news", "psych"] if args.channel == "all" else [args.channel]
                        saved = {}
                        for ch_name in target_channels:
                            saved = configure_facebook_token(access_token=token, channel=ch_name)
                        _update_overlay(
                            page,
                            "✅ เชื่อมต่อเพจ Facebook สำเร็จเรียบร้อย!",
                            f"ผูกเพจ '{saved.get('page_name')}' (ID: {saved.get('page_id')}) และบันทึก Token ลงระบบเรียบร้อยแล้ว! ปิดหน้าต่างนี้ได้เลยครับ",
                            bg="#065F46",
                            border="#10B981",
                        )
                        time.sleep(5.0)
                        context.close()
                        return
                    else:
                        log_status(
                            "[TOKEN_NEEDS_PERMS] Current token cannot see Pages yet. "
                            "Waiting for user to approve Page permissions in popup..."
                        )

                _update_overlay(
                    page,
                    "⚡ ตั้งค่า Meta Graph API Explorer (สำหรับ AI ตอบเม้น + ตอบแชท)",
                    "1) ตรวจสอบว่าช่อง Permissions มี: <b>pages_show_list</b>, <b>pages_read_engagement</b>, <b>pages_manage_posts</b>, <b>pages_manage_engagement</b>, <b>pages_messaging</b><br>"
                    "2) กดปุ่มสีฟ้า <b>Generate Access Token (สร้างโทเค็นการเข้าถึง)</b><br>"
                    "3) ในหน้าต่างที่เด้งขึ้นมา ให้ติ๊กเลือกเพจของคุณแล้วกดดำเนินการต่อ — บอทจะดึงรหัสไปบันทึกให้อัตโนมัติทันที!",
                )

            time.sleep(1.8)


if __name__ == "__main__":
    main()
