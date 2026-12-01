#!/usr/bin/env python3
"""
Facebook Page AI Automation Engine (src/publisher/facebook_ai_agent.py):
Connects Facebook Pages (Meta Graph API v21.0) to an autonomous AI Agent that handles:
  1. Auto-Replying to Page Comments (Reels, Videos, and Feed/Photo Posts)
     - Likes viewer comments (`POST /{comment_id}/likes`)
     - Replies publicly (`POST /{comment_id}/comments`) with context-aware AI (Gemini 2.5 Flash + Thai NLP fallback)
     - Auto-hides gambling/spam comments (`POST /{comment_id}` with `is_hidden=true`)
  2. Auto-Replying to Facebook Messenger Chats (Page Inbox)
     - Polls recent conversations (`GET /{page_id}/conversations?fields=participants,messages{...}`)
     - Sends contextual AI replies + Shopee Affiliate product links (`POST /me/messages`)
  3. Comment-to-Messenger Private Replies (`POST /{comment_id}/private_replies`)
     - When a viewer comments asking for a link/price ("ขอพิกัด", "สนใจ", "ราคาเท่าไหร่", "ทักแชท"),
       automatically sends the product link directly into their Messenger Inbox AND replies under their comment.
  4. Real-Time Meta Webhook Server (`--webhook-server`)
     - Handles `GET /webhook` (`hub.challenge` verification) and `POST /webhook` (`feed` comments & `messaging` chat events).
"""

from __future__ import annotations

import argparse
import datetime
import hashlib
import http.server
import json
import os
import re
import sys
import time
import urllib.error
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
    from comment_auto_replier import (
    generate_comment_reply,
    is_spam_or_unsafe_comment,
    load_reply_history,
    log_reply_msg,
    record_reply_in_history,
    scan_and_reply_facebook_page,
)
except ImportError:
    from src.publisher.comment_auto_replier import (
    generate_comment_reply,
    is_spam_or_unsafe_comment,
    load_reply_history,
    log_reply_msg,
    record_reply_in_history,
    scan_and_reply_facebook_page,
)
try:
    from facebook_reels_uploader import (
    DEFAULT_FB_PSYCH_TOKEN_PATH,
    DEFAULT_FB_TOKEN_PATH,
    GRAPH_BASE_URL,
    _http_json,
    configure_facebook_token,
    inspect_facebook_token,
    resolve_fb_token_path,
)
except ImportError:
    from src.publisher.facebook_reels_uploader import (
    DEFAULT_FB_PSYCH_TOKEN_PATH,
    DEFAULT_FB_TOKEN_PATH,
    GRAPH_BASE_URL,
    _http_json,
    configure_facebook_token,
    inspect_facebook_token,
    resolve_fb_token_path,
)
try:
    from shopee_affiliate_injector import (
    pick_affiliate_products_for_post,
)
except ImportError:
    from src.publisher.shopee_affiliate_injector import (
    pick_affiliate_products_for_post,
)

CREDS_DIR = PROJECT_ROOT / "credentials"
OUTPUT_DIR = PROJECT_ROOT / "output"
MESSENGER_HISTORY_PATH = OUTPUT_DIR / "messenger_replies_history.json"
FB_AI_LOG_PATH = OUTPUT_DIR / "_facebook_ai_agent.log"

PRODUCT_INTENT_KEYWORDS = (
    "ขอพิกัด",
    "พิกัด",
    "ซื้อที่ไหน",
    "ขอลิงก์",
    "ขอลิ้ง",
    "ราคาเท่าไหร่",
    "ราคา",
    "สนใจ",
    "สั่งซื้อ",
    "ทักแชท",
    "อินบ็อกซ์",
    "inbox",
    "cf",
    "มีของไหม",
)


def log_fb_ai(msg: str) -> None:
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{ts}] [FB-AI-AGENT] {msg}"
    print(line, flush=True)
    try:
        FB_AI_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
        with open(FB_AI_LOG_PATH, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def load_messenger_history() -> dict:
    default_data: dict = {
        "replied_message_ids": {},
        "private_replied_comment_ids": {},
        "history": [],
    }
    if not MESSENGER_HISTORY_PATH.exists():
        return default_data
    try:
        raw = json.loads(MESSENGER_HISTORY_PATH.read_text(encoding="utf-8"))
        if isinstance(raw, dict):
            raw.setdefault("replied_message_ids", {})
            raw.setdefault("private_replied_comment_ids", {})
            raw.setdefault("history", [])
            return raw
    except Exception:
        pass
    return default_data


def save_messenger_history(data: dict) -> None:
    try:
        MESSENGER_HISTORY_PATH.parent.mkdir(parents=True, exist_ok=True)
        MESSENGER_HISTORY_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    except Exception:
        pass


def has_product_intent(text: str) -> bool:
    low = (text or "").strip().lower()
    if not low:
        return False
    return any(k in low for k in PRODUCT_INTENT_KEYWORDS)


def _get_gemini_api_key() -> str:
    api_key = (os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or "").strip()
    if not api_key:
        cfg_file = CREDS_DIR / "llm_config.json"
        if cfg_file.exists():
            try:
                cfg = json.loads(cfg_file.read_text(encoding="utf-8"))
                api_key = str(cfg.get("gemini_api_key") or cfg.get("google_api_key") or "").strip()
            except Exception:
                pass
    return api_key


# ==============================================================================
# 1. CONNECTION & PERMISSION DOCTOR (--check)
# ==============================================================================


def check_facebook_ai_readiness(channel: str = "all") -> dict:
    """
    Inspect saved Facebook Page tokens and verify readiness for:
      - Comment Auto-Reply (`pages_read_engagement`, `pages_manage_posts` / `pages_manage_engagement`)
      - Messenger Chat Auto-Reply (`pages_messaging`)
      - Private Reply from Comment (`pages_messaging`)
      - Webhook Subscription (`pages_manage_metadata`)
    """
    channels = ["news", "psych"] if channel == "all" else [channel]
    report: dict = {"channels": {}}

    for ch in channels:
        tok_path = resolve_fb_token_path(ch)
        if not tok_path.exists():
            report["channels"][ch] = {
                "connected": False,
                "token_file": str(tok_path),
                "error": "Token file not found",
            }
            continue

        try:
            creds = json.loads(tok_path.read_text(encoding="utf-8"))
            page_id = str(creds.get("page_id") or "")
            page_name = str(creds.get("page_name") or "")
            page_token = str(creds.get("page_access_token") or "")
            dbg = inspect_facebook_token(page_token)
            scopes = set(dbg.get("scopes") or [])

            can_reply_comments = bool(
                dbg.get("is_valid")
                and ("pages_manage_posts" in scopes or "pages_manage_engagement" in scopes)
                and "pages_read_engagement" in scopes
            )
            has_messaging_scope = "pages_messaging" in scopes

            # Live probe /conversations if pages_messaging is present (or test anyway)
            inbox_accessible = False
            inbox_error = ""
            if dbg.get("is_valid") and page_id:
                try:
                    q = urllib.parse.urlencode({"limit": "1", "access_token": page_token})
                    _http_json(f"{GRAPH_BASE_URL}/{page_id}/conversations?{q}")
                    inbox_accessible = True
                except Exception as exc:
                    inbox_error = str(exc)[:180]

            missing_for_chat = []
            if not has_messaging_scope and not inbox_accessible:
                missing_for_chat.append("pages_messaging")

            report["channels"][ch] = {
                "connected": bool(dbg.get("is_valid")),
                "page_id": page_id,
                "page_name": page_name,
                "app_id": dbg.get("app_id"),
                "application": dbg.get("application"),
                "is_permanent": dbg.get("is_permanent"),
                "expires_at": dbg.get("expires_at"),
                "scopes": sorted(scopes),
                "capabilities": {
                    "comment_auto_reply": can_reply_comments,
                    "messenger_chat_auto_reply": inbox_accessible or has_messaging_scope,
                    "comment_to_inbox_private_reply": inbox_accessible or has_messaging_scope,
                    "webhook_subscription": "pages_manage_metadata" in scopes,
                },
                "missing_scopes_for_chat": missing_for_chat,
                "inbox_probe_note": "OK" if inbox_accessible else inbox_error,
                "llm_engine": "Gemini 2.5 Flash + Thai NLP" if _get_gemini_api_key() else "Built-in Thai Contextual NLP (Set GEMINI_API_KEY or credentials/llm_config.json for Gemini LLM)",
            }
        except Exception as exc:
            report["channels"][ch] = {
                "connected": False,
                "token_file": str(tok_path),
                "error": str(exc),
            }

    return report


# ==============================================================================
# 2. AI MESSENGER CHAT RESPONSE GENERATOR
# ==============================================================================


def generate_messenger_reply(
    channel: str,
    sender_name: str,
    user_message: str,
    conversation_context: list[str] | None = None,
) -> str:
    """
    Generate a natural Thai/English reply for Facebook Page Messenger Inbox (`POST /me/messages`).
    Automatically recommends matching Shopee Affiliate products if the user asks for a product, link, or price.
    """
    clean_msg = (user_message or "").strip()
    low_msg = clean_msg.lower()

    # 1. Check if user is asking for a product / Shopee link / price or if we should match a product
    matched_product = None
    if has_product_intent(clean_msg):
        prods = pick_affiliate_products_for_post(
            job_dir=None,
            context_text=clean_msg,
            count=1,
            mark_used=False,
        )
        if prods:
            matched_product = prods[0]

    aff_info_text = ""
    if matched_product:
        p_title = matched_product.get("title", "สินค้าแนะนำ")
        p_price = matched_product.get("price", 0)
        p_link = matched_product.get("affiliate_url") or matched_product.get("product_url") or ""
        price_str = f" (ราคาประมาณ ฿{p_price:,})" if p_price else ""
        aff_info_text = f"{p_title}{price_str} พิกัดสั่งซื้อของแท้: {p_link}"

    # 2. Try Gemini 2.5 Flash if configured
    api_key = _get_gemini_api_key()
    if api_key:
        persona = (
            "แอดมินเพจ 'ความลับจิตวิทยา' ผู้เชี่ยวชาญด้านจิตวิทยาอ่านใจคน ภาษากาย และการพัฒนาตัวเอง พูดจาอบอุ่น สุภาพ เป็นกันเอง ลงท้ายด้วยครับ"
            if channel == "psych"
            else "แอดมินเพจ 'NEXUS ข่าวด่วนทันโลก / ทันโลก 60 วิ' เพจสรุปข่าวด่วนรอบโลก เทคโนโลยี อวกาศ และเศรษฐกิจ พูดจาสุภาพ กระชับ น่าเชื่อถือ เป็นกันเอง ลงท้ายด้วยครับ"
        )
        history_block = "\n".join(conversation_context[-5:]) if conversation_context else "ไม่มีประวัติก่อนหน้า"
        prompt = (
            f"คุณคือ {persona} กำลังตอบแชทลูกเพจใน Facebook Messenger\n"
            f"ชื่อลูกเพจ: {sender_name}\n"
            f"ประวัติแชทล่าสุด:\n{history_block}\n"
            f"ข้อความล่าสุดจากลูกเพจ: \"{clean_msg}\"\n"
            f"ข้อมูลสินค้าแนะนำจากทางเพจ (ใช้เฉพาะเมื่อลูกเพจถามหาสินค้า/พิกัด/ราคา): {aff_info_text or 'ไม่มี'}\n\n"
            "กรุณาเขียนข้อความตอบกลับแชทนี้ความยาว 1-3 ประโยคอย่างเป็นธรรมชาติ สุภาพ และช่วยเหลือลูกเพจได้ตรงจุด "
            "หากลูกเพจถามหาพิกัดสินค้าให้แนบลิงก์สินค้าไปด้วย ห้ามใส่เครื่องหมายคำพูดครอบคำตอบ"
        )
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
        payload = json.dumps(
            {
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"temperature": 0.45, "maxOutputTokens": 240},
            }
        ).encode("utf-8")
        req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"}, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=12) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            candidates = data.get("candidates") or []
            if candidates:
                parts = ((candidates[0].get("content") or {}).get("parts")) or []
                if parts and parts[0].get("text"):
                    reply = re.sub(r"\s+", " ", parts[0]["text"]).strip().strip('"“”')
                    if len(reply) >= 6:
                        return reply
        except Exception:
            pass

    # 3. Built-in Thai Contextual NLP Responder for Messenger Chat
    if matched_product:
        p_title = matched_product.get("title", "สินค้าแนะนำ")
        p_price = matched_product.get("price", 0)
        p_link = matched_product.get("affiliate_url") or matched_product.get("product_url") or ""
        price_str = f" (฿{p_price:,})" if p_price else ""
        return (
            f"สวัสดีครับคุณ {sender_name} 🙏 สำหรับพิกัดสินค้าที่สอบถามเข้ามา แนะนำตัวนี้เลยครับ:\n"
            f"👉 {p_title}{price_str}\n"
            f"🛒 กดดูรายละเอียดและสั่งซื้อของแท้ได้ที่นี่เลยครับ: {p_link}"
        )

    if any(k in low_msg for k in ("สวัสดี", "ทัก", "ดีครับ", "ดีค่ะ", "hello", "hi")):
        if channel == "psych":
            return (
                f"สวัสดีครับคุณ {sender_name} 🙏 ยินดีต้อนรับสู่เพจ ความลับจิตวิทยา ครับ 🧠✨ "
                "มีคำถามเรื่องจิตวิทยา ภาษากาย หรือต้องการขอพิกัดหนังสือ/สินค้าตัวไหน พิมพ์แจ้งแอดมินไว้ได้เลยนะครับ!"
            )
        return (
            f"สวัสดีครับคุณ {sender_name} 🙏 ยินดีต้อนรับสู่เพจ NEXUS ข่าวด่วนทันโลก ครับ 🌍⚡ "
            "มีข้อมูลข่าวสารเรื่องไหนที่อยากสอบถามเพิ่มเติม หรือต้องการขอพิกัดสินค้าในคลิป พิมพ์แจ้งไว้ได้เลยครับ!"
        )

    if any(k in low_msg for k in ("ติดต่อ", "โฆษณา", "สปอนเซอร์", "ลงงาน", "เรท", "รีวิว")):
        return (
            f"สวัสดีครับคุณ {sender_name} 🙏 ขอบคุณที่สนใจร่วมงานกับทางเพจครับ "
            "สามารถแจ้งรายละเอียดสินค้า รูปแบบงาน และงบประมาณเบื้องต้นไว้ในแชทนี้ได้เลย เดี๋ยวทีมงานรีบตรวจสอบและติดต่อกลับโดยเร็วที่สุดครับ ✨"
        )

    if channel == "psych":
        return (
            f"ขอบคุณที่ทักเข้ามาพูดคุยกันนะครับคุณ {sender_name} 🧠✨ "
            "สำหรับเรื่องจิตวิทยาและพฤติกรรมมนุษย์ หากอยากให้ทางเพจทำคลิปเจาะลึกหัวข้อไหนเพิ่มเติม หรือต้องการพิกัดสินค้าในคลิปไหน พิมพ์บอกได้เลยนะครับ 🙏"
        )
    return (
        f"ขอบคุณที่ทักข้อความเข้ามาหาเพจนะครับคุณ {sender_name} 🌍⚡ "
        "หากมีประเด็นข่าวไหนที่อยากให้สรุปเจาะลึก หรือสอบถามพิกัดสินค้าจากในคลิป สามารถพิมพ์แจ้งรายละเอียดไว้ได้เลยครับ 🙏"
    )


# ==============================================================================
# 3. MESSENGER INBOX SCANNER & AUTO-REPLIER
# ==============================================================================


def send_messenger_text(page_token: str, recipient_psid: str, text: str) -> dict:
    """Send a text message to a user PSID via Meta Send API (`POST /me/messages`)."""
    payload = json.dumps(
        {
            "recipient": {"id": recipient_psid},
            "messaging_type": "RESPONSE",
            "message": {"text": text[:1900]},
        }
    ).encode("utf-8")
    q = urllib.parse.urlencode({"access_token": page_token})
    return _http_json(
        f"{GRAPH_BASE_URL}/me/messages?{q}",
        method="POST",
        data=payload,
        headers={"Content-Type": "application/json"},
    )


def send_comment_private_reply(page_token: str, comment_id: str, text: str) -> dict:
    """
    Send a Private Reply into Messenger Inbox directly from a viewer's Page comment
    via `POST /{comment_id}/private_replies` (valid within 7 days of comment).
    """
    payload = urllib.parse.urlencode(
        {
            "message": text[:1900],
            "access_token": page_token,
        }
    ).encode("utf-8")
    return _http_json(
        f"{GRAPH_BASE_URL}/{comment_id}/private_replies",
        method="POST",
        data=payload,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )


def scan_and_reply_facebook_messenger(
    channel: str = "news",
    dry_run: bool = False,
    max_replies_per_run: int = 15,
) -> list[dict]:
    """
    Poll recent Messenger conversations on the Facebook Page (`GET /{page_id}/conversations`)
    and automatically reply to any unanswered user messages.
    """
    fb_token_path = resolve_fb_token_path(channel)
    if not fb_token_path.exists():
        return []

    try:
        creds = json.loads(fb_token_path.read_text(encoding="utf-8"))
        page_id = str(creds.get("page_id") or "").strip()
        page_name = str(creds.get("page_name") or "Facebook Page").strip()
        page_token = str(creds.get("page_access_token") or "").strip()
        if not page_id or not page_token:
            return []
    except Exception as exc:
        log_fb_ai(f"[MSG-{channel.upper()}-ERR] Could not read token: {exc}")
        return []

    hist = load_messenger_history()
    replied_msg_ids: dict = hist.get("replied_message_ids", {})

    q = urllib.parse.urlencode(
        {
            "fields": "id,updated_time,participants,messages.limit(6){id,from,to,message,created_time}",
            "limit": "20",
            "access_token": page_token,
        }
    )
    try:
        resp = _http_json(f"{GRAPH_BASE_URL}/{page_id}/conversations?{q}")
    except Exception as exc:
        log_fb_ai(
            f"[MSG-{channel.upper()}-SKIP] Cannot query /{page_id}/conversations (Ensure 'pages_messaging' permission is enabled): {exc}"
        )
        return []

    actions_taken: list[dict] = []
    for conv in resp.get("data") or []:
        if len(actions_taken) >= max_replies_per_run:
            break
        conv_id = str(conv.get("id") or "")
        messages = ((conv.get("messages") or {}).get("data")) or []
        if not messages:
            continue

        # Meta returns messages newest-first (`messages[0]` is the latest message)
        latest_msg = messages[0]
        msg_id = str(latest_msg.get("id") or "")
        msg_text = str(latest_msg.get("message") or "").strip()
        sender = latest_msg.get("from") or {}
        sender_id = str(sender.get("id") or "")
        sender_name = str(sender.get("name") or "ลูกเพจ")

        # Skip if latest message was sent by our own Page or already replied
        if not msg_id or not msg_text or sender_id == page_id or msg_id in replied_msg_ids:
            continue
        if is_spam_or_unsafe_comment(msg_text):
            continue

        # Build chronological context from last few messages
        chronological_context: list[str] = []
        for m in reversed(messages[:5]):
            m_from = (m.get("from") or {}).get("name") or "User"
            m_txt = (m.get("message") or "").strip()
            if m_txt:
                chronological_context.append(f"{m_from}: {m_txt}")

        reply_text = generate_messenger_reply(
            channel=channel,
            sender_name=sender_name,
            user_message=msg_text,
            conversation_context=chronological_context,
        )

        if dry_run:
            log_fb_ai(
                f"[DRY-RUN][MSG:{channel}] Conv {conv_id} | From {sender_name} ({sender_id}): {msg_text!r} -> Reply: {reply_text!r}"
            )
            actions_taken.append(
                {
                    "status": "dry_run",
                    "type": "messenger_chat",
                    "channel": channel,
                    "page_name": page_name,
                    "conversation_id": conv_id,
                    "message_id": msg_id,
                    "sender_id": sender_id,
                    "sender_name": sender_name,
                    "user_message": msg_text,
                    "reply_text": reply_text,
                }
            )
            continue

        try:
            send_res = send_messenger_text(page_token, sender_id, reply_text)
            reply_msg_id = str(send_res.get("message_id") or "")
            now_iso = datetime.datetime.now().isoformat(timespec="seconds")
            replied_msg_ids[msg_id] = {
                "reply_message_id": reply_msg_id,
                "replied_at": now_iso,
                "channel": channel,
            }
            entry = {
                "type": "messenger_chat",
                "channel": channel,
                "page_name": page_name,
                "conversation_id": conv_id,
                "message_id": msg_id,
                "sender_id": sender_id,
                "sender_name": sender_name,
                "user_message": msg_text,
                "reply_message_id": reply_msg_id,
                "reply_text": reply_text,
                "replied_at": now_iso,
            }
            hist["history"].append(entry)
            save_messenger_history(hist)
            log_fb_ai(f"[REPLIED][MSG:{channel}] To {sender_name} ({sender_id}): {reply_text}")
            actions_taken.append({"status": "replied", **entry})
        except Exception as exc:
            log_fb_ai(f"[MSG-REPLY-ERR][{channel}] Failed sending message to {sender_name} ({sender_id}): {exc}")

    return actions_taken


# ==============================================================================
# 4. EXTENDED FACEBOOK FEED POSTS COMMENT SCANNER + COMMENT-TO-INBOX PRIVATE REPLY
# ==============================================================================


def scan_and_reply_all_facebook_comments(
    channel: str = "news",
    dry_run: bool = False,
    max_replies_per_run: int = 20,
    enable_private_reply: bool = True,
    hide_spam: bool = False,
) -> list[dict]:
    """
    1. Runs the Reel & Video comment auto-replier (`scan_and_reply_facebook_page`).
    2. Also scans regular Page Feed Posts (`/{page_id}/posts`) for comments.
    3. When a viewer comment has product/link inquiry intent ("ขอพิกัด", "สนใจ", "ราคา"),
       sends a Private Reply directly into their Messenger Inbox (`POST /{comment_id}/private_replies`)
       if `enable_private_reply` is True.
    """
    actions = list(
        scan_and_reply_facebook_page(
            channel=channel,
            dry_run=dry_run,
            max_replies_per_run=max_replies_per_run,
        )
    )

    fb_token_path = resolve_fb_token_path(channel)
    if not fb_token_path.exists():
        return actions

    try:
        creds = json.loads(fb_token_path.read_text(encoding="utf-8"))
        page_id = str(creds.get("page_id") or "").strip()
        page_name = str(creds.get("page_name") or "Facebook Page").strip()
        page_token = str(creds.get("page_access_token") or "").strip()
        if not page_id or not page_token:
            return actions
    except Exception:
        return actions

    # Also scan /{page_id}/posts for regular feed posts & check for Private Reply opportunities
    comment_hist = load_reply_history()
    replied_comment_ids: dict = comment_hist.get("replied_comment_ids", {})
    msg_hist = load_messenger_history()
    private_replied_ids: dict = msg_hist.get("private_replied_comment_ids", {})

    q = urllib.parse.urlencode(
        {
            "fields": (
                "id,message,created_time,"
                "comments.limit(30){id,from,message,created_time,"
                "comments.limit(15){id,from,message,created_time}}"
            ),
            "limit": "15",
            "access_token": page_token,
        }
    )
    try:
        posts_resp = _http_json(f"{GRAPH_BASE_URL}/{page_id}/posts?{q}")
    except Exception:
        posts_resp = {"data": []}

    for post_obj in posts_resp.get("data") or []:
        if len(actions) >= max_replies_per_run:
            break
        post_id = str(post_obj.get("id") or "")
        desc = str(post_obj.get("message") or "").strip()
        title_line = desc.splitlines()[0].strip() if desc else f"Post {post_id}"
        top_comments = ((post_obj.get("comments") or {}).get("data")) or []

        for c_obj in top_comments:
            if len(actions) >= max_replies_per_run:
                break
            c_id = str(c_obj.get("id") or "")
            c_msg = str(c_obj.get("message") or "").strip()
            c_from = c_obj.get("from") or {}
            c_from_id = str(c_from.get("id") or "")
            c_from_name = str(c_from.get("name") or "ผู้ชม")
            sub_comments = ((c_obj.get("comments") or {}).get("data")) or []

            if not c_id or c_from_id == page_id or "พิกัดสั่งซื้อ:" in c_msg:
                continue

            # Optional: hide spam/gambling comments on Page
            if is_spam_or_unsafe_comment(c_msg):
                if hide_spam and not dry_run:
                    try:
                        hide_data = urllib.parse.urlencode({"is_hidden": "true", "access_token": page_token}).encode("utf-8")
                        _http_json(f"{GRAPH_BASE_URL}/{c_id}", method="POST", data=hide_data)
                        log_fb_ai(f"[SPAM-HIDDEN][FB:{channel}] Hid spam comment {c_id} from {c_from_name}")
                    except Exception:
                        pass
                continue

            has_page_reply = any(str((sr.get("from") or {}).get("id") or "") == page_id for sr in sub_comments)
            if not has_page_reply and c_id not in replied_comment_ids:
                reply_text = generate_comment_reply(
                    channel=channel,
                    video_title=title_line,
                    video_description=desc,
                    viewer_name=c_from_name,
                    comment_text=c_msg,
                    is_sub_reply=False,
                )
                if dry_run:
                    actions.append(
                        {
                            "status": "dry_run",
                            "platform": "facebook_post",
                            "channel": channel,
                            "page_name": page_name,
                            "video_id": post_id,
                            "comment_id": c_id,
                            "viewer_name": c_from_name,
                            "viewer_comment": c_msg,
                            "reply_text": reply_text,
                        }
                    )
                else:
                    try:
                        # Like + Reply
                        like_params = urllib.parse.urlencode({"access_token": page_token}).encode("utf-8")
                        try:
                            _http_json(f"{GRAPH_BASE_URL}/{c_id}/likes", method="POST", data=like_params)
                        except Exception:
                            pass
                        reply_params = urllib.parse.urlencode({"access_token": page_token, "message": reply_text[:1800]}).encode("utf-8")
                        r_res = _http_json(f"{GRAPH_BASE_URL}/{c_id}/comments", method="POST", data=reply_params)
                        reply_id = str(r_res.get("id") or "")
                        record_reply_in_history(
                            platform="facebook",
                            channel=channel,
                            video_id=post_id,
                            video_title=title_line,
                            comment_id=c_id,
                            parent_thread_id=c_id,
                            viewer_name=c_from_name,
                            viewer_comment=c_msg,
                            reply_id=reply_id,
                            reply_text=reply_text,
                        )
                        replied_comment_ids[c_id] = True
                        actions.append(
                            {
                                "status": "replied",
                                "platform": "facebook_post",
                                "channel": channel,
                                "page_name": page_name,
                                "video_id": post_id,
                                "comment_id": c_id,
                                "viewer_name": c_from_name,
                                "viewer_comment": c_msg,
                                "reply_id": reply_id,
                                "reply_text": reply_text,
                            }
                        )
                    except Exception as exc:
                        log_fb_ai(f"[FB-POST-REPLY-ERR][{channel}] {c_id}: {exc}")

            # Trigger Comment-to-Inbox Private Reply if viewer asked for product/link/price
            if enable_private_reply and has_product_intent(c_msg) and c_id not in private_replied_ids:
                dm_text = generate_messenger_reply(
                    channel=channel,
                    sender_name=c_from_name,
                    user_message=f"{c_msg} (จากโพสต์: {title_line})",
                )
                if not dry_run:
                    try:
                        dm_res = send_comment_private_reply(page_token, c_id, dm_text)
                        private_replied_ids[c_id] = {
                            "replied_at": datetime.datetime.now().isoformat(timespec="seconds"),
                            "dm_id": dm_res.get("id"),
                        }
                        save_messenger_history(msg_hist)
                        log_fb_ai(f"[PRIVATE-REPLY-OK][FB:{channel}] Sent Inbox DM to {c_from_name} from comment {c_id}")
                    except Exception:
                        pass

    return actions


# ==============================================================================
# 5. REAL-TIME FACEBOOK WEBHOOK SERVER (--webhook-server)
# ==============================================================================


def run_facebook_webhook_server(
    port: int = 8080,
    verify_token: str = "nexus_fb_ai_verify_2026",
    default_channel: str = "news",
) -> None:
    """
    Start a lightweight HTTP Webhook Server for Meta App Webhooks (`page` object: `feed` & `messages` events).
    - `GET /webhook?hub.mode=subscribe&hub.verify_token=...&hub.challenge=...` -> Verifies token and echoes challenge
    - `POST /webhook` -> Processes incoming Page comments (`feed`) and Messenger messages (`messaging`) in real time!
    """
    page_map: dict[str, dict] = {}
    for ch in ("news", "psych"):
        p = resolve_fb_token_path(ch)
        if p.exists():
            try:
                c = json.loads(p.read_text(encoding="utf-8"))
                pid = str(c.get("page_id") or "").strip()
                if pid:
                    page_map[pid] = {
                        "channel": ch,
                        "page_name": c.get("page_name", ch),
                        "page_token": c.get("page_access_token", ""),
                    }
            except Exception:
                pass

    class MetaWebhookHandler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            parsed = urllib.parse.urlparse(self.path)
            params = urllib.parse.parse_qs(parsed.query)
            mode = (params.get("hub.mode") or [""])[0]
            token = (params.get("hub.verify_token") or [""])[0]
            challenge = (params.get("hub.challenge") or [""])[0]

            if mode == "subscribe" and token == verify_token:
                log_fb_ai(f"[WEBHOOK-VERIFY-OK] Verified Meta Webhook challenge ({challenge})")
                body = challenge.encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.send_header("Content-Length", str(len(body)))
                self.end_headers()
                self.wfile.write(body)
            else:
                self.send_response(403)
                self.end_headers()
                self.wfile.write(b"Forbidden: Invalid hub.verify_token")

        def do_POST(self):
            length = int(self.headers.get("Content-Length") or 0)
            raw_body = self.rfile.read(length) if length > 0 else b"{}"
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(b'{"status":"EVENT_RECEIVED"}')

            try:
                payload = json.loads(raw_body.decode("utf-8"))
                if payload.get("object") != "page":
                    return
                for entry in payload.get("entry") or []:
                    page_id = str(entry.get("id") or "")
                    p_info = page_map.get(page_id) or next(iter(page_map.values()), None)
                    if not p_info:
                        continue
                    ch = p_info["channel"]
                    ptok = p_info["page_token"]

                    # A. Handle real-time Messenger chat events (`entry.messaging`)
                    for messaging_event in entry.get("messaging") or []:
                        sender_id = str((messaging_event.get("sender") or {}).get("id") or "")
                        message_obj = messaging_event.get("message") or {}
                        # Ignore echo messages sent by the Page itself
                        if not sender_id or sender_id == page_id or message_obj.get("is_echo"):
                            continue
                        msg_text = str(message_obj.get("text") or "").strip()
                        if not msg_text or is_spam_or_unsafe_comment(msg_text):
                            continue
                        reply_text = generate_messenger_reply(
                            channel=ch,
                            sender_name="คุณลูกค้า",
                            user_message=msg_text,
                        )
                        send_messenger_text(ptok, sender_id, reply_text)
                        log_fb_ai(f"[WEBHOOK-MSG-REPLIED][{ch}] PSID {sender_id}: {msg_text!r} -> {reply_text!r}")

                    # B. Handle real-time Page Feed Comment events (`entry.changes`)
                    for change in entry.get("changes") or []:
                        if change.get("field") != "feed":
                            continue
                        val = change.get("value") or {}
                        if val.get("item") == "comment" and val.get("verb") == "add":
                            c_id = str(val.get("comment_id") or "")
                            c_msg = str(val.get("message") or "").strip()
                            from_obj = val.get("from") or {}
                            from_id = str(from_obj.get("id") or "")
                            from_name = str(from_obj.get("name") or "ผู้ชม")
                            post_id = str(val.get("post_id") or "")
                            if not c_id or from_id == page_id or not c_msg or is_spam_or_unsafe_comment(c_msg):
                                continue
                            reply_text = generate_comment_reply(
                                channel=ch,
                                video_title=f"Post {post_id}",
                                video_description="",
                                viewer_name=from_name,
                                comment_text=c_msg,
                            )
                            like_data = urllib.parse.urlencode({"access_token": ptok}).encode("utf-8")
                            try:
                                _http_json(f"{GRAPH_BASE_URL}/{c_id}/likes", method="POST", data=like_data)
                            except Exception:
                                pass
                            rep_data = urllib.parse.urlencode({"access_token": ptok, "message": reply_text[:1800]}).encode("utf-8")
                            _http_json(f"{GRAPH_BASE_URL}/{c_id}/comments", method="POST", data=rep_data)
                            log_fb_ai(f"[WEBHOOK-COMMENT-REPLIED][{ch}] {from_name} ({c_id}): {c_msg!r} -> {reply_text!r}")

                            if has_product_intent(c_msg):
                                try:
                                    dm_text = generate_messenger_reply(channel=ch, sender_name=from_name, user_message=c_msg)
                                    send_comment_private_reply(ptok, c_id, dm_text)
                                    log_fb_ai(f"[WEBHOOK-PRIVATE-REPLY][{ch}] Sent Inbox DM for comment {c_id}")
                                except Exception:
                                    pass
            except Exception as exc:
                log_fb_ai(f"[WEBHOOK-ERR] {exc}")

        def log_message(self, format, *args):
            return

    server = http.server.ThreadingHTTPServer(("0.0.0.0", port), MetaWebhookHandler)
    log_fb_ai(
        f"[WEBHOOK-START] Listening on http://0.0.0.0:{port}/webhook | Verify Token: '{verify_token}' | Loaded Pages: {list(page_map.keys())}"
    )
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        log_fb_ai("[WEBHOOK-STOP] Server stopped.")


# ==============================================================================
# 6. CLI ENTRYPOINT
# ==============================================================================


def run_facebook_ai_cycle(
    channel: str = "all",
    mode: str = "all",
    dry_run: bool = False,
    max_replies: int = 20,
    hide_spam: bool = False,
) -> dict:
    channels = ["news", "psych"] if channel == "all" else [channel]
    do_comments = mode in ("all", "comments")
    do_chat = mode in ("all", "chat", "messenger")

    summary: dict = {
        "timestamp": datetime.datetime.now().isoformat(timespec="seconds"),
        "dry_run": dry_run,
        "comments_replied": [],
        "messenger_replied": [],
        "total_actions": 0,
    }

    for ch in channels:
        if do_comments:
            c_actions = scan_and_reply_all_facebook_comments(
                channel=ch,
                dry_run=dry_run,
                max_replies_per_run=max_replies,
                enable_private_reply=True,
                hide_spam=hide_spam,
            )
            summary["comments_replied"].extend(c_actions)
        if do_chat:
            m_actions = scan_and_reply_facebook_messenger(
                channel=ch,
                dry_run=dry_run,
                max_replies_per_run=max_replies,
            )
            summary["messenger_replied"].extend(m_actions)

    summary["total_actions"] = len(summary["comments_replied"]) + len(summary["messenger_replied"])
    return summary


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Facebook Page AI Automation Engine (Auto-Reply Comments + Messenger Chat + Private Replies + Webhook)"
    )
    parser.add_argument(
        "--channel",
        default="all",
        choices=["all", "news", "psych"],
        help="Target Facebook Page profile ('news' = NEXUS ข่าวด่วนทันโลก, 'psych' = ความลับจิตวิทยา, 'all' = both)",
    )
    parser.add_argument(
        "--mode",
        default="all",
        choices=["all", "comments", "chat"],
        help="Automation mode: 'comments' (Reels/Videos/Posts), 'chat' (Messenger Inbox), or 'all' (both)",
    )
    parser.add_argument("--check", action="store_true", help="Inspect Facebook Page tokens, permissions, and AI readiness")
    parser.add_argument("--dry-run", action="store_true", help="Preview AI replies for comments and chat without sending")
    parser.add_argument("--hide-spam", action="store_true", help="Automatically hide gambling/spam comments on Facebook Page")
    parser.add_argument("--max-replies", type=int, default=20, help="Maximum replies per channel per cycle")
    parser.add_argument("--set-gemini-key", help="Save a Gemini API key to credentials/llm_config.json for LLM-powered replies")
    parser.add_argument("--send-chat", help="Manually send a Messenger message to a specific PSID (--send-chat <PSID> --text '...')")
    parser.add_argument("--private-reply", help="Manually send a Private Reply to a viewer comment ID (--private-reply <COMMENT_ID> --text '...')")
    parser.add_argument("--text", help="Message text for --send-chat or --private-reply")
    parser.add_argument("--daemon", action="store_true", help="Run continuously in background polling comments & chats")
    parser.add_argument("--interval-seconds", type=int, default=120, help="Polling interval in seconds when running with --daemon")
    parser.add_argument("--webhook-server", action="store_true", help="Run real-time Meta Webhook HTTP server")
    parser.add_argument("--port", type=int, default=8080, help="Port for --webhook-server (default: 8080)")
    parser.add_argument("--verify-token", default="nexus_fb_ai_verify_2026", help="Verify token for Meta Webhook setup")
    args = parser.parse_args()

    if args.set_gemini_key:
        cfg_file = CREDS_DIR / "llm_config.json"
        cfg_file.parent.mkdir(parents=True, exist_ok=True)
        existing = {}
        if cfg_file.exists():
            try:
                existing = json.loads(cfg_file.read_text(encoding="utf-8"))
            except Exception:
                pass
        existing["gemini_api_key"] = args.set_gemini_key.strip()
        cfg_file.write_text(json.dumps(existing, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[OK] Saved Gemini API Key to {cfg_file}")
        return

    if args.check:
        rep = check_facebook_ai_readiness(args.channel)
        print(json.dumps(rep, ensure_ascii=False, indent=2))
        return

    if args.send_chat:
        if not args.text:
            parser.error("--text is required with --send-chat")
        ch = "psych" if args.channel == "psych" else "news"
        creds = json.loads(resolve_fb_token_path(ch).read_text(encoding="utf-8"))
        res = send_messenger_text(creds["page_access_token"], args.send_chat.strip(), args.text.strip())
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return

    if args.private_reply:
        if not args.text:
            parser.error("--text is required with --private-reply")
        ch = "psych" if args.channel == "psych" else "news"
        creds = json.loads(resolve_fb_token_path(ch).read_text(encoding="utf-8"))
        res = send_comment_private_reply(creds["page_access_token"], args.private_reply.strip(), args.text.strip())
        print(json.dumps(res, ensure_ascii=False, indent=2))
        return

    if args.webhook_server:
        run_facebook_webhook_server(
            port=args.port,
            verify_token=args.verify_token,
            default_channel="psych" if args.channel == "psych" else "news",
        )
        return

    if args.daemon:
        log_fb_ai(
            f"[DAEMON-START] Polling Facebook Comments & Messenger every {args.interval_seconds}s (channel={args.channel}, mode={args.mode})"
        )
        while True:
            try:
                run_facebook_ai_cycle(
                    channel=args.channel,
                    mode=args.mode,
                    dry_run=args.dry_run,
                    max_replies=args.max_replies,
                    hide_spam=args.hide_spam,
                )
            except Exception as exc:
                log_fb_ai(f"[DAEMON-ERR] {exc}")
            time.sleep(max(15, args.interval_seconds))

    summary = run_facebook_ai_cycle(
        channel=args.channel,
        mode=args.mode,
        dry_run=args.dry_run,
        max_replies=args.max_replies,
        hide_spam=args.hide_spam,
    )
    print(json.dumps(summary, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
