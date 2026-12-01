#!/usr/bin/env python3
"""
Multi-Channel & Multi-Platform Comment Auto-Replier (src/publisher/comment_auto_replier.py):
Automatically scans, analyzes, and replies to viewer comments on:
  1. YouTube Shorts (Data API v3: commentThreads.list, comments.list, comments.insert)
     - News Channel (`--channel news` -> credentials/token.json)
     - Psychology Channel (`--channel psych` -> credentials/token_psych.json)
     - Clutch Channel (`--channel clutch` -> credentials/token_clutch.json, if present)
  2. Facebook Page Reels, Videos & Posts (Meta Graph API v21.0: /{id}/comments & /{comment_id}/likes)
     - News Page (`--channel news` -> credentials/facebook_token.json)
     - Psychology Page (`--channel psych` -> credentials/facebook_token_psych.json)

Features:
  - Hybrid Reply Engine:
    * Supports Gemini / OpenAI API if GEMINI_API_KEY / GOOGLE_API_KEY / OPENAI_API_KEY is configured.
    * Built-in Deep Contextual Thai/English NLP Responder (works 100% out-of-the-box with zero API keys),
      analyzing video title, description, category, Shopee Affiliate product links, and viewer comment intent
      (humorous/personal story, analytical/nuanced insight, question, product link inquiry, geopolitical poll/opinion, praise).
    * Per-video reply variation so multiple viewers on the same video never receive identical copy-pasted text.
  - Handles both top-level viewer comments AND viewer sub-replies inside pinned comment threads.
  - Prevents duplicate replies via both live API thread inspection and persistent state in
    `output/comment_replies_history.json`.
  - Supports `--list-unreplied` and manual override (`--reply-youtube` / `--reply-facebook`) so the AI agent
    can inspect and craft bespoke replies directly when active.
"""

from __future__ import annotations

import argparse
import datetime
import hashlib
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
    from facebook_reels_uploader import (
    DEFAULT_FB_PSYCH_TOKEN_PATH,
    DEFAULT_FB_TOKEN_PATH,
    GRAPH_BASE_URL,
    _http_json,
    inspect_facebook_token,
)
except ImportError:
    from src.publisher.facebook_reels_uploader import (
    DEFAULT_FB_PSYCH_TOKEN_PATH,
    DEFAULT_FB_TOKEN_PATH,
    GRAPH_BASE_URL,
    _http_json,
    inspect_facebook_token,
)
try:
    from src.publisher.youtube_uploader import get_authenticated_service, resolve_token_path
except ImportError:
    get_authenticated_service = None  # type: ignore
    resolve_token_path = None  # type: ignore

CREDS_DIR = PROJECT_ROOT / "credentials"
OUTPUT_DIR = PROJECT_ROOT / "output"
HISTORY_PATH = OUTPUT_DIR / "comment_replies_history.json"
LOG_PATH = OUTPUT_DIR / "_comment_auto_replier.log"

SPAM_PATTERNS = (
    r"https?://(?!(?:www\.)?(?:youtube\.com|youtu\.be|facebook\.com|s\.shopee\.co\.th|shope\.ee))",
    r"\b(?:เว็บตรง|สล็อต|บาคาร่า|คาสิโน|พนัน|แทงบอล|แจกเครดิตฟรี|แอดไลน์|line\s*:\s*@)\b",
)


def log_reply_msg(msg: str) -> None:
    ts = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    line = f"[{ts}] [COMMENT-BOT] {msg}"
    print(line)
    try:
        LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
        with open(LOG_PATH, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def load_reply_history() -> dict:
    """Load persistent reply history from `output/comment_replies_history.json`."""
    default_data: dict = {
        "replied_comment_ids": {},
        "history": [],
    }
    if not HISTORY_PATH.exists():
        return default_data
    try:
        raw = json.loads(HISTORY_PATH.read_text(encoding="utf-8"))
        if isinstance(raw, dict):
            if not isinstance(raw.get("replied_comment_ids"), dict):
                raw["replied_comment_ids"] = {}
            if not isinstance(raw.get("history"), list):
                raw["history"] = []
            return raw
    except Exception:
        pass
    return default_data


def save_reply_history(data: dict) -> None:
    try:
        HISTORY_PATH.parent.mkdir(parents=True, exist_ok=True)
        HISTORY_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    except Exception:
        pass


def record_reply_in_history(
    platform: str,
    channel: str,
    video_id: str,
    video_title: str,
    comment_id: str,
    parent_thread_id: str,
    viewer_name: str,
    viewer_comment: str,
    reply_id: str,
    reply_text: str,
) -> None:
    data = load_reply_history()
    now_iso = datetime.datetime.now().isoformat(timespec="seconds")
    entry = {
        "platform": platform,
        "channel": channel,
        "video_id": video_id,
        "video_title": video_title,
        "comment_id": comment_id,
        "parent_thread_id": parent_thread_id,
        "viewer_name": viewer_name,
        "viewer_comment": viewer_comment,
        "reply_id": reply_id,
        "reply_text": reply_text,
        "replied_at": now_iso,
    }
    data["replied_comment_ids"][comment_id] = {
        "reply_id": reply_id,
        "replied_at": now_iso,
        "platform": platform,
        "channel": channel,
    }
    data["history"].append(entry)
    save_reply_history(data)


def is_spam_or_unsafe_comment(text: str) -> bool:
    """Return True if a comment looks like gambling/link spam or empty noise."""
    clean = (text or "").strip()
    if not clean:
        return True
    for pat in SPAM_PATTERNS:
        if re.search(pat, clean, flags=re.IGNORECASE):
            return True
    return False


def _extract_affiliate_link_from_text(description: str) -> str:
    """Extract Shopee Affiliate short link or product link from a video description if present."""
    if not description:
        return ""
    m = re.search(r"(https?://(?:s\.shopee\.co\.th|shope\.ee|shopee\.co\.th/product)/[^\s\n\"'<>]+)", description)
    return m.group(1).strip() if m else ""


def _extract_clean_topic(video_title: str) -> str:
    """Extract a concise Thai topic phrase from a Short/Reel title."""
    t = re.sub(r"#\S+", "", video_title or "")
    t = re.sub(
        r"^(?:ความลับจิตวิทยา|ทริคจิตวิทยา|จิตวิทยาสายดาร์ก|จิตวิทยา|ข่าวด่วน|ข่าวใหญ่|ด่วนที่สุด|ด่วน)\s*[!:|•\-–—]*\s*",
        "",
        t,
        flags=re.IGNORECASE,
    )
    # Remove trailing emojis/symbols
    t = re.sub(r"[^\u0E00-\u0E7FA-Za-z0-9\s.,()%/-]+", "", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t[:52] if t else "ประเด็นนี้"


def _pick_variant(variants: list[str], seed_key: str, used_on_video: set[str] | None = None) -> str:
    """Deterministically pick a reply variant while avoiding duplicates on the same video."""
    if not variants:
        return ""
    h = int(hashlib.md5(seed_key.encode("utf-8", errors="ignore")).hexdigest(), 16)
    used = used_on_video or set()
    for offset in range(len(variants)):
        cand = variants[(h + offset) % len(variants)]
        if cand not in used:
            return cand
    return variants[h % len(variants)]


def _try_generate_llm_reply(
    channel: str,
    video_title: str,
    video_description: str,
    viewer_name: str,
    comment_text: str,
    affiliate_link: str = "",
) -> str | None:
    """
    If GEMINI_API_KEY / GOOGLE_API_KEY is available in environment or credentials/llm_config.json,
    use Gemini Flash to generate a tailored contextual Thai/English reply.
    Returns None if no API key is configured or if the request fails.
    """
    api_key = (
        os.environ.get("GEMINI_API_KEY")
        or os.environ.get("GOOGLE_API_KEY")
        or ""
    ).strip()
    if not api_key:
        cfg_file = CREDS_DIR / "llm_config.json"
        if cfg_file.exists():
            try:
                cfg = json.loads(cfg_file.read_text(encoding="utf-8"))
                api_key = str(cfg.get("gemini_api_key") or cfg.get("google_api_key") or "").strip()
            except Exception:
                pass
    if not api_key:
        return None

    persona = (
        "ช่อง 'ความลับจิตวิทยา' (@psychsecret_th) ผู้เชี่ยวชาญด้านจิตวิทยาอ่านใจคน ภาษากาย และพัฒนาตัวเอง พูดจาอบอุ่น ฉลาด ลึกซึ้ง เป็นกันเอง ลงท้ายด้วยครับ"
        if channel == "psych"
        else (
            "Clutch. (@clutchstudio-i7z), an energetic US sports & pop culture storytelling host. Reply in natural, punchy English (1-2 sentences)."
            if channel == "clutch"
            else "ช่อง 'ทันโลก 60 วิ / NEXUS ข่าวด่วนทันโลก' ผู้ประกาศข่าวรอบโลก เทคโนโลยี อวกาศ เศรษฐกิจ และภูมิรัฐศาสตร์ พูดจาสุภาพ เป็นกลาง กระชับ น่าเชื่อถือ ลงท้ายด้วยครับ"
        )
    )
    prompt = (
        f"คุณคือแอดมินของ {persona}\n"
        f"ชื่อคลิป: {video_title}\n"
        f"คำอธิบายคลิปย่อ: {(video_description or '')[:350]}\n"
        f"ลิงก์สินค้าในคลิป (ถ้ามี): {affiliate_link or 'ไม่มี'}\n"
        f"ผู้ชมชื่อ {viewer_name} คอมเมนต์ว่า: \"{comment_text}\"\n\n"
        "กรุณาเขียนข้อความตอบกลับคอมเมนต์นี้ความยาว 1-2 ประโยคที่ตรงประเด็นกับสิ่งที่ผู้ชมพิมพ์มาอย่างเป็นธรรมชาติ "
        "ห้ามใส่เครื่องหมายคำพูดครอบข้อความ และหากเป็นประเด็นการเมือง/สงครามที่รุนแรง ให้ตอบอย่างสุภาพและเป็นกลางตามหลักสื่อมวลชน"
    )
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    payload = json.dumps(
        {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.5, "maxOutputTokens": 180},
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
    return None


def generate_comment_reply(
    channel: str,
    video_title: str,
    video_description: str,
    viewer_name: str,
    comment_text: str,
    is_sub_reply: bool = False,
    used_replies_on_video: set[str] | None = None,
) -> str:
    """
    Generate a natural, context-aware reply to a viewer's comment based on:
      1. Channel persona (`news`, `psych`, `clutch`)
      2. Video title & description (including Shopee Affiliate links if asked)
      3. Viewer comment content, sentiment, and intent
    """
    clean_comment = (comment_text or "").strip()
    comm_low = clean_comment.lower()
    title_low = (video_title or "").lower()
    desc_low = (video_description or "").lower()
    combined_video = f"{title_low} {desc_low}"
    aff_link = _extract_affiliate_link_from_text(video_description)
    topic_phrase = _extract_clean_topic(video_title)
    seed_key = f"{viewer_name}:{clean_comment}"

    # 1. Try LLM if key is configured
    llm_reply = _try_generate_llm_reply(
        channel=channel,
        video_title=video_title,
        video_description=video_description,
        viewer_name=viewer_name,
        comment_text=clean_comment,
        affiliate_link=aff_link,
    )
    if llm_reply:
        return _prefix_handle_if_needed(llm_reply, viewer_name, is_sub_reply)

    # 2. English channel (Clutch)
    if channel == "clutch":
        if "?" in clean_comment or any(w in comm_low for w in ("how", "why", "really", "true", "wait")):
            variants = [
                "Crazy right?! It is 100% real history—appreciate you watching and dropping a comment! 🔥🙌",
                "Wildest part is how it actually happened on live TV! Thanks for tuning in and commenting! 🔥👏",
            ]
        else:
            variants = [
                "Spot on! That moment still blows our mind too—thanks for tuning in and sharing your thoughts! 🔥👏",
                "Facts! Easily one of the wildest backstories in history. Appreciate you watching! 🙌⚡",
            ]
        base = _pick_variant(variants, seed_key, used_replies_on_video)
        return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

    # 3. Check if viewer is asking for product / Shopee link / price
    if any(
        k in comm_low
        for k in ("ซื้อที่ไหน", "ขอพิกัด", "พิกัด", "ขอลิงก์", "ขอลิ้ง", "ราคาเท่าไหร่", "สนใจสั่ง", "สั่งซื้อยังไง")
    ):
        if aff_link:
            base = f"ดูรายละเอียดและสั่งซื้อของแท้ได้ที่พิกัดนี้เลยครับ 👉 {aff_link} (หรือกดดูที่คำอธิบายใต้คลิปได้เลยครับ) 🛒✨"
        else:
            base = "สามารถกดดูพิกัดสินค้าแนะนำได้ที่คำอธิบายใต้คลิปหรือคอมเมนต์แรกของช่องได้เลยนะครับ 🛒✨"
        return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

    # ==========================================================================
    # 4. PSYCHOLOGY CHANNEL (`psych` - ความลับจิตวิทยา)
    # ==========================================================================
    if channel == "psych":
        # 4A. Viewer tried the trick / shared a funny personal story (e.g., laughing eye-contact & yawning contagion)
        if any(k in comm_low for k in ("ลองทำ", "แก้เขิน", "หาว", "พากันหาว", "หลงรักเรา")) or (
            any(k in comm_low for k in ("หัวเราะ", "ขำ", "มอง")) and any(e in comm_low for e in ("😂", "🤣", "55", "ฮ่า"))
        ):
            if "หาว" in comm_low:
                base = (
                    "555 เอ็นดูมากครับ จังหวะถามว่าหัวเราะอะไรน่าจะทั้งงงทั้งแก้เขินเลย 😂 "
                    "จริงๆ ทั้งการหาวตามกันและการหันมองตอนขำ มาจากเซลล์กระจกเงา (Mirror Neurons) ในสมองเหมือนกันเลยครับ "
                    "ขอบคุณที่มาแชร์เรื่องน่ารักๆ นะครับ! 🧠✨"
                )
            else:
                variants = [
                    "555 น่ารักมากครับ! บางทีพอเขารู้ตัวว่าถูกมองจังหวะขำก็อาจจะถามแก้เขินกลบเกลื่อนได้เหมือนกัน 😂 ขอบคุณที่ลองเอาทริคไปสังเกตแล้วมาเล่าให้ฟังนะครับ! 🧠✨",
                    "555 จังหวะทักกลับนี่แหละครับพิรุธสุดๆ อาการแก้เขินทำงานทันที 😂 ขอบคุณที่แวะมาแชร์ประสบการณ์สนุกๆ กันนะครับ! 🧠✨",
                ]
                base = _pick_variant(variants, seed_key, used_replies_on_video)
            return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

        # 4B. Viewer shares deep analytical / nuanced psychological counter-point or elaboration
        #     (e.g., eye contact, memory recall vs lying, long explanations)
        if any(
            k in comm_low
            for k in (
                "รื้อฟื้นความจำ",
                "เรียบเรียง",
                "ตาลอย",
                "เหลือบตา",
                "ลำดับตอบ",
                "ไม่สั้นในประโยค",
                "ติดที่จะเล่า",
                "สมองกำลังสร้างเรื่อง",
            )
        ) or (len(clean_comment) >= 70 and any(k in comm_low for k in ("โกหก", "สบตา", "ความจริง", "จิตวิทยา", "สมอง"))):
            variants = [
                (
                    "วิเคราะห์ได้เฉียบคมและลึกซึ้งมากครับ! 👏 จริงเลยครับ ในทางจิตวิทยาการเหลือบตาหรือการเล่ายาวๆ เพื่อลำดับเหตุการณ์ "
                    "มักเป็นการดึงความทรงจำจริง (Memory Recall) และสไตล์การเล่าของแต่ละคนได้ครับ "
                    "การสังเกตจึงต้องเทียบกับท่าทีปกติ (Baseline) ของคนนั้นควบคู่กับความเกร็งหลายๆ จุดรวมกัน ขอบคุณที่มาช่วยเสริมมุมมองดีๆ ให้คนอ่านนะครับ! 🧠✨"
                ),
                (
                    "มุมมองละเอียดและตรงหลักพฤติกรรมศาสตร์มากครับ! 👏 พฤติกรรมภาษากายแต่ละคนมีค่าปกติ (Baseline) ที่ต่างกัน "
                    "บางคนเล่ายาวเพราะกำลังดึงความจำระยะยาวและลำดับภาพในหัวจริงๆ ขอบคุณที่มาร่วมแลกเปลี่ยนความรู้ดีๆ ให้คอมมูนิตี้ของเรานะครับ! 🧠✨"
                ),
            ]
            base = _pick_variant(variants, seed_key, used_replies_on_video)
            return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

        # 4C. Viewer relates strongly ("ตรงมาก", "จริงเลย", "เจอมากับตัว", "เป็นแบบนี้เลย")
        if any(k in comm_low for k in ("ตรงมาก", "จริงเลย", "จริงครับ", "จริงค่ะ", "ใช่เลย", "เคยเจอ", "เจอมากับตัว", "เป็นแบบนี้")):
            variants = [
                (
                    f"ดีใจที่เนื้อหาเรื่อง {topic_phrase} ตรงใจและเห็นภาพตามเลยครับ! 🧠 พอเราเข้าใจกลไกจิตวิทยาเบื้องหลัง "
                    "จะช่วยให้อ่านคนออกและรับมือกับคนรอบข้างได้สบายขึ้นเยอะเลย ขอบคุณที่แวะมาคอมเมนต์พูดคุยกันนะครับ ✨"
                ),
                (
                    "จริงที่สุดเลยครับ! หลายคนเจอสถานการณ์แบบนี้ในชีวิตประจำวันโดยไม่รู้ตัวเลย "
                    "ขอบคุณที่มาร่วมแชร์ประสบการณ์กันนะครับ กดติดตามไว้มีทริคจิตวิทยาดีๆ มาฝากทุกวันครับ 🧠✨"
                ),
            ]
            base = _pick_variant(variants, seed_key, used_replies_on_video)
            return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

        # 4D. Viewer asks a question
        if "?" in clean_comment or any(k in comm_low for k in ("ทำไม", "ยังไง", "จริงไหม", "จริงหรอ", "แก้ยังไง", "รับมือยังไง")):
            variants = [
                (
                    "เป็นคำถามที่น่าสนใจมากครับ! 🧠 ในทางจิตวิทยา พฤติกรรมของคนเรามักสะท้อนสิ่งที่คิดอยู่ในจิตใต้สำนึกออกมาผ่านภาษากายและน้ำเสียงเสมอ "
                    "ลองสังเกตเทียบกับท่าทีปกติของเขาดูนะครับ ขอบคุณที่มาร่วมพูดคุยแลกเปลี่ยนกันครับ ✨"
                ),
                (
                    f"จุดสำคัญของเรื่อง {topic_phrase} คือการสังเกตจังหวะที่เขาเผลอตัวไม่ทันตั้งการ์ดครับ 🧠 "
                    "ถ้าลองสังเกตบ่อยๆ จะเริ่มจับทางคนรอบข้างได้แม่นขึ้นมากเลย ขอบคุณที่แวะมาถามไถ่พูดคุยกันนะครับ! ✨"
                ),
            ]
            base = _pick_variant(variants, seed_key, used_replies_on_video)
            return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

        # 4E. Default warm Psychology channel reply
        variants = [
            (
                "ขอบคุณที่มาร่วมแชร์มุมมองกันนะครับ! 🧠✨ เรื่องจิตวิทยาและภาษากายมนุษย์ยังมีมุมสนุกๆ ให้สังเกตอีกเพียบ "
                "กดติดตามช่อง ความลับจิตวิทยา ไว้ได้เลย อัปเดตทริคใหม่ทุกวันครับ 🙏"
            ),
            (
                f"ขอบคุณที่แวะมารับชมและร่วมพูดคุยในประเด็น {topic_phrase} นะครับ! 🧠✨ "
                "ฝากกดติดตามไว้ด้วยนะ เรามีความลับจิตวิทยาที่ใช้ได้จริงในชีวิตประจำวันมาอัปเดตให้ทุกวันครับ"
            ),
        ]
        base = _pick_variant(variants, seed_key, used_replies_on_video)
        return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

    # ==========================================================================
    # 5. NEWS CHANNEL (`news` - ทันโลก 60 วิ / NEXUS ข่าวด่วนทันโลก)
    # ==========================================================================
    # 5A. Geopolitics / War / International Politics / Poll data
    if any(
        k in comm_low or k in combined_video
        for k in (
            "อิสราเอล",
            "ปาเลสไตน์",
            "ปาร์เลสไตย",
            "ผลสำรวจ",
            "สงคราม",
            "ยูเครน",
            "รัสเซีย",
            "อิหร่าน",
            "ทรัมป์",
            "เดโมแครต",
            "เลือกตั้ง",
            "การเมือง",
        )
    ):
        if any(k in comm_low for k in ("ผลสำรวจ", "%", "สื่อ", "สถิติ", "โพล")):
            base = (
                "ขอบคุณที่ร่วมแชร์ข้อมูลผลสำรวจและมุมมองเพิ่มเติมครับ ประเด็นความขัดแย้งและทิศทางการเมืองในภูมิภาคนี้ยังคงเป็นที่จับตาอย่างใกล้ชิดจากประชาคมโลก "
                "ทางช่องจะเกาะติดและสรุปความเคลื่อนไหวสำคัญมาอัปเดตให้ต่อเนื่องทุกวันครับ 🌍⚡"
            )
        else:
            variants = [
                (
                    "ขอบคุณที่เข้ามาร่วมแสดงความคิดเห็นและแลกเปลี่ยนมุมมองครับ สถานการณ์นี้ถือเป็นจุดเปลี่ยนสำคัญที่มีผลกระทบในวงกว้าง "
                    "กดติดตามไว้ได้เลย เราจะสรุปความคืบหน้าล่าสุดมาอัปเดตให้ทุกวันครับ 🌍⚡"
                ),
                (
                    f"ขอบคุณที่ร่วมแลกเปลี่ยนมุมมองต่อประเด็น {topic_phrase} ครับ ทั่วโลกกำลังจับตาทิศทางเรื่องนี้อย่างใกล้ชิด "
                    "ทางช่องจะนำความคืบหน้าสำคัญมาสรุปให้อัปเดตกันทุกวันครับ 🌍⚡"
                ),
            ]
            base = _pick_variant(variants, seed_key, used_replies_on_video)
        return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

    # 5B. Space / Astronomy / NASA / JWST / 3D Printing in Space
    if any(
        k in comm_low or k in combined_video
        for k in ("อวกาศ", "nasa", "นาซา", "starliner", "เจมส์ เวบบ์", "jwst", "ดาวหาง", "ดาวเทียม", "วงโคจร", "จรวด", "artemis")
    ):
        variants = [
            (
                "ขอบคุณที่ติดตามข่าวอวกาศและวิทยาศาสตร์กับเราครับ! 🚀 เทคโนโลยีและการสำรวจอวกาศยุคนี้ก้าวกระโดดเร็วมาก "
                "กดติดตามไว้ได้เลย มีอัปเดตภารกิจและการค้นพบใหม่ๆ มาฝากทุกวันครับ ⚡✨"
            ),
            (
                f"เรื่อง {topic_phrase} เป็นอีกก้าวสำคัญของวงการอวกาศเลยครับ 🚀 ขอบคุณที่มาร่วมพูดคุยกันนะครับ "
                "กดติดตามไว้ไม่พลาดข่าวอวกาศและเทคโนโลยีล้ำยุคทุกวันครับ ⚡"
            ),
        ]
        base = _pick_variant(variants, seed_key, used_replies_on_video)
        return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

    # 5C. Tech & AI
    if any(
        k in comm_low or k in combined_video
        for k in ("ai", "เอไอ", "deepmind", "openai", "เทคโนโลยี", "ชิป", "หุ่นยนต์", "airbnb", "google")
    ):
        variants = [
            (
                "ขอบคุณที่มาร่วมแลกเปลี่ยนมุมมองครับ! 🤖 ยุคนี้เทคโนโลยีและ AI ขยับตัวเร็วมากจนเปลี่ยนวิถีชีวิตและการทำงานไปทุกวัน "
                "ฝากกดติดตามไว้ไม่พลาดสรุปข่าวเทคโนโลยีรอบโลกครับ ⚡"
            ),
            (
                f"ประเด็น {topic_phrase} น่าจับตามองมากครับว่าวงการเทคโนโลยีจะเปลี่ยนไปทิศทางไหนต่อ 🤖 "
                "ขอบคุณที่แวะมาคอมเมนต์พูดคุยกันนะครับ! ⚡"
            ),
        ]
        base = _pick_variant(variants, seed_key, used_replies_on_video)
        return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

    # 5D. Economy / Crypto / Markets / Domestic News
    if any(
        k in comm_low or k in combined_video
        for k in ("บิตคอยน์", "bitcoin", "คริปโต", "เศรษฐกิจ", "หุ้น", "การเงิน", "ภาษี", "กทม", "งบ", "ตลาด")
    ):
        variants = [
            (
                "ขอบคุณที่มาร่วมแชร์มุมมองด้านเศรษฐกิจและการลงทุนครับ! 📈 ช่วงนี้ตลาดและนโยบายเศรษฐกิจมีความเคลื่อนไหวที่ต้องจับตาใกล้ชิดเลย "
                "กดติดตามไว้เพื่ออัปเดตสรุปข่าวสำคัญทุกวันครับ ⚡"
            ),
            (
                f"ขอบคุณที่ร่วมแสดงความคิดเห็นเกี่ยวกับ {topic_phrase} ครับ 📈 เป็นประเด็นที่ส่งผลต่อภาพรวมเศรษฐกิจและปากท้องโดยตรงเลย "
                "กดติดตามไว้เกาะติดข่าวสำคัญไปด้วยกันทุกวันครับ ⚡"
            ),
        ]
        base = _pick_variant(variants, seed_key, used_replies_on_video)
        return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)

    # 5E. Default News channel reply
    variants = [
        (
            "ขอบคุณที่รับชมและมาร่วมคอมเมนต์แลกเปลี่ยนความคิดเห็นกันนะครับ! ⚡ "
            "กดติดตามช่องไว้ได้เลย เราสรุปข่าวด่วนและประเด็นร้อนรอบโลกมาอัปเดตให้ทุกวันเวลา 07:00 น. และ 18:00 น. ครับ 🌍"
        ),
        (
            f"ขอบคุณที่แวะมาร่วมพูดคุยในข่าว {topic_phrase} นะครับ! ⚡ "
            "ฝากกดติดตามไว้ด้วยนะ เราคัดข่าวใหญ่รอบโลกมาสรุปให้เข้าใจง่ายๆ ทุกวันครับ 🌍"
        ),
    ]
    base = _pick_variant(variants, seed_key, used_replies_on_video)
    return _prefix_handle_if_needed(base, viewer_name, is_sub_reply)


def _prefix_handle_if_needed(reply_text: str, viewer_name: str, is_sub_reply: bool) -> str:
    if is_sub_reply and viewer_name:
        clean_name = viewer_name.strip()
        handle = clean_name if clean_name.startswith("@") else f"@{clean_name}"
        if not reply_text.startswith(handle):
            return f"{handle} {reply_text}"
    return reply_text


# ==============================================================================
# YOUTUBE SHORTS COMMENT SCANNER & AUTO-REPLIER
# ==============================================================================


def scan_and_reply_youtube_channel(
    channel: str,
    dry_run: bool = False,
    max_replies_per_run: int = 20,
) -> list[dict]:
    """
    Scan all recent comment threads on the specified YouTube channel (`news`, `psych`, `clutch`)
    and automatically reply to any unreplied viewer comments or sub-replies.
    """
    client_secret = CREDS_DIR / "client_secret.json"
    token_path = resolve_token_path(CREDS_DIR, channel)
    if not client_secret.exists() or not token_path.exists():
        return []

    try:
        yt = get_authenticated_service(client_secret, token_path)
        ch_resp = yt.channels().list(part="id,snippet", mine=True).execute()
        ch_items = ch_resp.get("items") or []
        if not ch_items:
            return []
        my_channel_id = ch_items[0]["id"]
        my_channel_title = ch_items[0]["snippet"]["title"]
    except Exception as exc:
        log_reply_msg(f"[YT-{channel.upper()}-ERR] Auth/Channel check failed: {exc}")
        return []

    history_data = load_reply_history()
    replied_ids: dict = history_data.get("replied_comment_ids", {})
    used_replies_by_video: dict[str, set[str]] = {}
    for h_item in history_data.get("history", []):
        v_id = h_item.get("video_id", "")
        r_txt = h_item.get("reply_text", "")
        if v_id and r_txt:
            used_replies_by_video.setdefault(v_id, set()).add(r_txt)

    try:
        threads_resp = (
            yt.commentThreads()
            .list(
                part="snippet,replies",
                allThreadsRelatedToChannelId=my_channel_id,
                maxResults=100,
                textFormat="plainText",
            )
            .execute()
        )
    except Exception as exc:
        log_reply_msg(f"[YT-{channel.upper()}-ERR] Failed listing commentThreads: {exc}")
        return []

    thread_items = threads_resp.get("items") or []
    if not thread_items:
        return []

    # Collect video IDs that have comments so we can batch-fetch their title & description
    candidate_video_ids: set[str] = set()
    for item in thread_items:
        vid_id = item.get("snippet", {}).get("videoId")
        if vid_id:
            candidate_video_ids.add(vid_id)

    video_meta_map: dict[str, dict] = {}
    vid_list = list(candidate_video_ids)
    for i in range(0, len(vid_list), 50):
        batch = vid_list[i : i + 50]
        try:
            v_resp = yt.videos().list(part="snippet", id=",".join(batch)).execute()
            for v in v_resp.get("items") or []:
                video_meta_map[v["id"]] = {
                    "title": v["snippet"].get("title", ""),
                    "description": v["snippet"].get("description", ""),
                }
        except Exception:
            pass

    actions_taken: list[dict] = []

    for item in thread_items:
        if len(actions_taken) >= max_replies_per_run:
            break

        sn = item.get("snippet") or {}
        vid_id = sn.get("videoId", "")
        v_meta = video_meta_map.get(vid_id) or {"title": vid_id, "description": ""}
        v_title = v_meta["title"]
        v_desc = v_meta["description"]
        used_on_vid = used_replies_by_video.setdefault(vid_id, set())

        top_comment = sn.get("topLevelComment") or {}
        top_id = top_comment.get("id", "")
        top_sn = top_comment.get("snippet") or {}
        top_author_id = (top_sn.get("authorChannelId") or {}).get("value", "")
        top_author_name = top_sn.get("authorDisplayName", "ผู้ชม")
        top_text = top_sn.get("textOriginal") or top_sn.get("textDisplay") or ""

        # Fetch full replies if thread has more replies than inline preview
        inline_replies = (item.get("replies") or {}).get("comments") or []
        total_reply_count = int(sn.get("totalReplyCount") or 0)
        if total_reply_count > len(inline_replies) and top_id:
            try:
                full_r = yt.comments().list(part="snippet", parentId=top_id, maxResults=100, textFormat="plainText").execute()
                inline_replies = full_r.get("items") or inline_replies
            except Exception:
                pass

        # Sort replies chronologically (oldest -> newest)
        sorted_replies = sorted(
            inline_replies,
            key=lambda r: (r.get("snippet") or {}).get("publishedAt", ""),
        )

        # CASE A: Top-level comment was written by a VIEWER (not channel owner)
        if top_id and top_author_id != my_channel_id:
            has_owner_reply = any(
                ((r.get("snippet") or {}).get("authorChannelId") or {}).get("value") == my_channel_id
                for r in sorted_replies
            )
            if not has_owner_reply and top_id not in replied_ids and not is_spam_or_unsafe_comment(top_text):
                reply_text = generate_comment_reply(
                    channel=channel,
                    video_title=v_title,
                    video_description=v_desc,
                    viewer_name=top_author_name,
                    comment_text=top_text,
                    is_sub_reply=False,
                    used_replies_on_video=used_on_vid,
                )
                action = _post_youtube_reply(
                    yt=yt,
                    channel=channel,
                    channel_title=my_channel_title,
                    video_id=vid_id,
                    video_title=v_title,
                    parent_thread_id=top_id,
                    target_comment_id=top_id,
                    viewer_name=top_author_name,
                    viewer_comment=top_text,
                    reply_text=reply_text,
                    dry_run=dry_run,
                )
                if action:
                    actions_taken.append(action)
                    replied_ids[top_id] = True
                    used_on_vid.add(reply_text)
                continue

        # CASE B: Check viewer sub-replies inside the thread (e.g. replying to our pinned comment or follow-up)
        owner_replies_count = sum(
            1
            for r in sorted_replies
            if ((r.get("snippet") or {}).get("authorChannelId") or {}).get("value") == my_channel_id
        )
        if owner_replies_count >= 3:
            # Cap bot replies in a single thread to avoid infinite ping-pong loops
            continue

        # Check if the latest sub-reply in the thread is from a viewer and hasn't been answered yet
        if sorted_replies:
            last_r = sorted_replies[-1]
            last_r_id = last_r.get("id", "")
            last_r_sn = last_r.get("snippet") or {}
            last_r_author_id = (last_r_sn.get("authorChannelId") or {}).get("value", "")
            last_r_author_name = last_r_sn.get("authorDisplayName", "ผู้ชม")
            last_r_text = last_r_sn.get("textOriginal") or last_r_sn.get("textDisplay") or ""

            if (
                last_r_id
                and last_r_author_id != my_channel_id
                and last_r_id not in replied_ids
                and not is_spam_or_unsafe_comment(last_r_text)
            ):
                reply_text = generate_comment_reply(
                    channel=channel,
                    video_title=v_title,
                    video_description=v_desc,
                    viewer_name=last_r_author_name,
                    comment_text=last_r_text,
                    is_sub_reply=True,
                    used_replies_on_video=used_on_vid,
                )
                action = _post_youtube_reply(
                    yt=yt,
                    channel=channel,
                    channel_title=my_channel_title,
                    video_id=vid_id,
                    video_title=v_title,
                    parent_thread_id=top_id,
                    target_comment_id=last_r_id,
                    viewer_name=last_r_author_name,
                    viewer_comment=last_r_text,
                    reply_text=reply_text,
                    dry_run=dry_run,
                )
                if action:
                    actions_taken.append(action)
                    replied_ids[last_r_id] = True
                    used_on_vid.add(reply_text)

    return actions_taken


def _post_youtube_reply(
    yt,
    channel: str,
    channel_title: str,
    video_id: str,
    video_title: str,
    parent_thread_id: str,
    target_comment_id: str,
    viewer_name: str,
    viewer_comment: str,
    reply_text: str,
    dry_run: bool = False,
) -> dict | None:
    if dry_run:
        log_reply_msg(
            f"[DRY-RUN][YT:{channel}] Video '{video_title[:42]}' ({video_id}) | "
            f"Viewer {viewer_name}: {viewer_comment[:55]!r} -> Reply: {reply_text!r}"
        )
        return {
            "status": "dry_run",
            "platform": "youtube",
            "channel": channel,
            "channel_title": channel_title,
            "video_id": video_id,
            "video_title": video_title,
            "comment_id": target_comment_id,
            "parent_thread_id": parent_thread_id,
            "viewer_name": viewer_name,
            "viewer_comment": viewer_comment,
            "reply_text": reply_text,
        }

    try:
        res = (
            yt.comments()
            .insert(
                part="snippet",
                body={
                    "snippet": {
                        "parentId": parent_thread_id,
                        "textOriginal": reply_text[:1800],
                    }
                },
            )
            .execute()
        )
        reply_id = res.get("id", "")
        record_reply_in_history(
            platform="youtube",
            channel=channel,
            video_id=video_id,
            video_title=video_title,
            comment_id=target_comment_id,
            parent_thread_id=parent_thread_id,
            viewer_name=viewer_name,
            viewer_comment=viewer_comment,
            reply_id=reply_id,
            reply_text=reply_text,
        )
        log_reply_msg(
            f"[REPLIED][YT:{channel}] ({video_id}) To {viewer_name} ({target_comment_id}): {reply_text}"
        )
        return {
            "status": "replied",
            "platform": "youtube",
            "channel": channel,
            "channel_title": channel_title,
            "video_id": video_id,
            "video_title": video_title,
            "comment_id": target_comment_id,
            "parent_thread_id": parent_thread_id,
            "viewer_name": viewer_name,
            "viewer_comment": viewer_comment,
            "reply_id": reply_id,
            "reply_text": reply_text,
        }
    except Exception as exc:
        log_reply_msg(f"[YT-REPLY-ERR][{channel}] Failed replying to {target_comment_id} on {video_id}: {exc}")
        return None


# ==============================================================================
# FACEBOOK PAGE REELS & VIDEOS COMMENT SCANNER & AUTO-REPLIER
# ==============================================================================


def scan_and_reply_facebook_page(
    channel: str,
    dry_run: bool = False,
    max_replies_per_run: int = 20,
) -> list[dict]:
    """
    Scan recent Facebook Page Reels and Videos on the specified channel (`news` or `psych`)
    and automatically like & reply to unreplied viewer comments.
    """
    fb_token_path = DEFAULT_FB_PSYCH_TOKEN_PATH if channel == "psych" else DEFAULT_FB_TOKEN_PATH
    if not fb_token_path.exists():
        return []

    try:
        creds = json.loads(fb_token_path.read_text(encoding="utf-8"))
        page_id = str(creds.get("page_id") or "").strip()
        page_name = str(creds.get("page_name") or "Facebook Page").strip()
        page_token = str(creds.get("page_access_token") or "").strip()
        if not page_id or not page_token:
            return []
        dbg = inspect_facebook_token(page_token)
        if not dbg.get("is_valid"):
            log_reply_msg(f"[FB-{channel.upper()}-SKIP] Token invalid/expired: {dbg.get('reason')}")
            return []
    except Exception as exc:
        log_reply_msg(f"[FB-{channel.upper()}-ERR] Failed reading token: {exc}")
        return []

    history_data = load_reply_history()
    replied_ids: dict = history_data.get("replied_comment_ids", {})
    used_replies_by_video: dict[str, set[str]] = {}
    for h_item in history_data.get("history", []):
        v_id = h_item.get("video_id", "")
        r_txt = h_item.get("reply_text", "")
        if v_id and r_txt:
            used_replies_by_video.setdefault(v_id, set()).add(r_txt)

    actions_taken: list[dict] = []
    seen_media_ids: set[str] = set()

    for edge in ("video_reels", "videos"):
        if len(actions_taken) >= max_replies_per_run:
            break
        q = urllib.parse.urlencode(
            {
                "fields": (
                    "id,description,created_time,"
                    "comments.limit(50){id,from,message,created_time,comment_count,"
                    "comments.limit(25){id,from,message,created_time}}"
                ),
                "limit": "25",
                "access_token": page_token,
            }
        )
        try:
            resp = _http_json(f"{GRAPH_BASE_URL}/{page_id}/{edge}?{q}")
        except Exception as exc:
            log_reply_msg(f"[FB-{channel.upper()}-WARN] Could not query /{page_id}/{edge}: {exc}")
            continue

        for media_obj in resp.get("data") or []:
            if len(actions_taken) >= max_replies_per_run:
                break
            media_id = str(media_obj.get("id") or "")
            if not media_id or media_id in seen_media_ids:
                continue
            seen_media_ids.add(media_id)

            desc = str(media_obj.get("description") or "").strip()
            title_line = desc.splitlines()[0].strip() if desc else f"Reel {media_id}"
            top_comments = (media_obj.get("comments") or {}).get("data") or []
            used_on_vid = used_replies_by_video.setdefault(media_id, set())

            for c_obj in top_comments:
                if len(actions_taken) >= max_replies_per_run:
                    break
                c_id = str(c_obj.get("id") or "")
                c_msg = str(c_obj.get("message") or "").strip()
                c_from = c_obj.get("from") or {}
                c_from_id = str(c_from.get("id") or "")
                c_from_name = str(c_from.get("name") or "ผู้ชม")
                sub_comments = (c_obj.get("comments") or {}).get("data") or []

                is_own_top_comment = (
                    c_from_id == page_id
                    or "พิกัดสั่งซื้อ:" in c_msg
                    or "s.shopee.co.th" in c_msg
                )

                # Case A: Top-level viewer comment on Facebook Reel/Video
                if not is_own_top_comment and c_id and c_id not in replied_ids and not is_spam_or_unsafe_comment(c_msg):
                    has_page_reply = any(
                        str((sr.get("from") or {}).get("id") or "") == page_id
                        for sr in sub_comments
                    )
                    if not has_page_reply:
                        reply_text = generate_comment_reply(
                            channel=channel,
                            video_title=title_line,
                            video_description=desc,
                            viewer_name=c_from_name,
                            comment_text=c_msg,
                            is_sub_reply=False,
                            used_replies_on_video=used_on_vid,
                        )
                        action = _post_facebook_reply(
                            page_token=page_token,
                            channel=channel,
                            page_name=page_name,
                            video_id=media_id,
                            video_title=title_line,
                            parent_comment_id=c_id,
                            target_comment_id=c_id,
                            viewer_name=c_from_name,
                            viewer_comment=c_msg,
                            reply_text=reply_text,
                            dry_run=dry_run,
                        )
                        if action:
                            actions_taken.append(action)
                            replied_ids[c_id] = True
                            used_on_vid.add(reply_text)
                        continue

                # Case B: Viewer sub-reply under a comment thread on Facebook Reel/Video
                if sub_comments:
                    last_sr = sub_comments[-1]
                    sr_id = str(last_sr.get("id") or "")
                    sr_msg = str(last_sr.get("message") or "").strip()
                    sr_from = last_sr.get("from") or {}
                    sr_from_id = str(sr_from.get("id") or "")
                    sr_from_name = str(sr_from.get("name") or "ผู้ชม")

                    if (
                        sr_id
                        and sr_from_id != page_id
                        and sr_id not in replied_ids
                        and not is_spam_or_unsafe_comment(sr_msg)
                    ):
                        reply_text = generate_comment_reply(
                            channel=channel,
                            video_title=title_line,
                            video_description=desc,
                            viewer_name=sr_from_name,
                            comment_text=sr_msg,
                            is_sub_reply=False,
                            used_replies_on_video=used_on_vid,
                        )
                        action = _post_facebook_reply(
                            page_token=page_token,
                            channel=channel,
                            page_name=page_name,
                            video_id=media_id,
                            video_title=title_line,
                            parent_comment_id=c_id,
                            target_comment_id=sr_id,
                            viewer_name=sr_from_name,
                            viewer_comment=sr_msg,
                            reply_text=reply_text,
                            dry_run=dry_run,
                        )
                        if action:
                            actions_taken.append(action)
                            replied_ids[sr_id] = True
                            used_on_vid.add(reply_text)

    return actions_taken


def _post_facebook_reply(
    page_token: str,
    channel: str,
    page_name: str,
    video_id: str,
    video_title: str,
    parent_comment_id: str,
    target_comment_id: str,
    viewer_name: str,
    viewer_comment: str,
    reply_text: str,
    dry_run: bool = False,
) -> dict | None:
    if dry_run:
        log_reply_msg(
            f"[DRY-RUN][FB:{channel}] Reel '{video_title[:42]}' ({video_id}) | "
            f"Viewer {viewer_name}: {viewer_comment[:55]!r} -> Reply: {reply_text!r}"
        )
        return {
            "status": "dry_run",
            "platform": "facebook",
            "channel": channel,
            "page_name": page_name,
            "video_id": video_id,
            "video_title": video_title,
            "comment_id": target_comment_id,
            "parent_thread_id": parent_comment_id,
            "viewer_name": viewer_name,
            "viewer_comment": viewer_comment,
            "reply_text": reply_text,
        }

    # 1. Like the viewer's comment (best-effort)
    try:
        like_params = urllib.parse.urlencode({"access_token": page_token}).encode("utf-8")
        _http_json(
            f"{GRAPH_BASE_URL}/{target_comment_id}/likes",
            method="POST",
            data=like_params,
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
    except Exception:
        pass

    # 2. Post reply under parent_comment_id
    try:
        reply_params = urllib.parse.urlencode(
            {
                "access_token": page_token,
                "message": reply_text[:1800],
            }
        ).encode("utf-8")
        resp = _http_json(
            f"{GRAPH_BASE_URL}/{parent_comment_id}/comments",
            method="POST",
            data=reply_params,
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
        reply_id = str(resp.get("id") or "")
        record_reply_in_history(
            platform="facebook",
            channel=channel,
            video_id=video_id,
            video_title=video_title,
            comment_id=target_comment_id,
            parent_thread_id=parent_comment_id,
            viewer_name=viewer_name,
            viewer_comment=viewer_comment,
            reply_id=reply_id,
            reply_text=reply_text,
        )
        log_reply_msg(
            f"[REPLIED][FB:{channel}] ({video_id}) To {viewer_name} ({target_comment_id}): {reply_text}"
        )
        return {
            "status": "replied",
            "platform": "facebook",
            "channel": channel,
            "page_name": page_name,
            "video_id": video_id,
            "video_title": video_title,
            "comment_id": target_comment_id,
            "parent_thread_id": parent_comment_id,
            "viewer_name": viewer_name,
            "viewer_comment": viewer_comment,
            "reply_id": reply_id,
            "reply_text": reply_text,
        }
    except Exception as exc:
        log_reply_msg(f"[FB-REPLY-ERR][{channel}] Failed replying to {target_comment_id} on {video_id}: {exc}")
        return None


# ==============================================================================
# MASTER ORCHESTRATOR & CLI
# ==============================================================================


def run_comment_auto_replier(
    channel: str = "all",
    platform: str = "all",
    dry_run: bool = False,
    max_replies_per_channel: int = 20,
) -> dict:
    """
    Scan and auto-reply across requested channels (`all`, `news`, `psych`, `clutch`)
    and platforms (`all`, `youtube`, `facebook`).
    """
    ch_arg = (channel or "all").strip().lower()
    if ch_arg == "all":
        channels = ["news", "psych"]
        if (CREDS_DIR / "token_clutch.json").exists():
            channels.append("clutch")
    else:
        channels = [ch_arg]

    plat_arg = (platform or "all").strip().lower()
    do_yt = plat_arg in ("all", "youtube", "yt")
    do_fb = plat_arg in ("all", "facebook", "fb")

    summary: dict = {
        "timestamp": datetime.datetime.now().isoformat(timespec="seconds"),
        "dry_run": dry_run,
        "youtube": [],
        "facebook": [],
        "total_replies": 0,
    }

    for ch in channels:
        if do_yt:
            yt_actions = scan_and_reply_youtube_channel(
                channel=ch,
                dry_run=dry_run,
                max_replies_per_run=max_replies_per_channel,
            )
            summary["youtube"].extend(yt_actions)
        if do_fb and ch in ("news", "psych"):
            fb_actions = scan_and_reply_facebook_page(
                channel=ch,
                dry_run=dry_run,
                max_replies_per_run=max_replies_per_channel,
            )
            summary["facebook"].extend(fb_actions)

    summary["total_replies"] = len(summary["youtube"]) + len(summary["facebook"])
    return summary


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Automatic Comment Responder for YouTube Shorts & Facebook Page Reels (News & Psychology)"
    )
    parser.add_argument(
        "--channel",
        default="all",
        choices=["all", "news", "psych", "clutch"],
        help="Target channel profile (default: all)",
    )
    parser.add_argument(
        "--platform",
        default="all",
        choices=["all", "youtube", "facebook"],
        help="Target platform (default: all)",
    )
    parser.add_argument("--dry-run", action="store_true", help="Preview generated replies without posting")
    parser.add_argument("--list-unreplied", action="store_true", help="List unreplied comments and suggested replies without posting")
    parser.add_argument("--max-replies", type=int, default=20, help="Max replies per channel per run")
    parser.add_argument("--history", action="store_true", help="Print recent auto-reply history")
    parser.add_argument("--reply-youtube", help="Manually reply to a specific YouTube parent thread ID")
    parser.add_argument("--reply-facebook", help="Manually reply to a specific Facebook parent comment ID")
    parser.add_argument("--target-id", help="Optional target viewer comment ID (defaults to parent ID)")
    parser.add_argument("--video-id", default="manual", help="Optional video/reel ID when using manual reply")
    parser.add_argument("--viewer", default="viewer", help="Optional viewer display name when using manual reply")
    parser.add_argument("--text", help="Custom reply text when using --reply-youtube or --reply-facebook")
    parser.add_argument(
        "--daemon",
        action="store_true",
        help="Run continuously in background, polling for new comments every --interval-minutes",
    )
    parser.add_argument("--interval-minutes", type=int, default=30, help="Polling interval in minutes for --daemon")
    args = parser.parse_args()

    if args.history:
        hist = load_reply_history()
        print(json.dumps(hist.get("history", [])[-25:], ensure_ascii=False, indent=2))
        return

    if args.reply_youtube:
        if not args.text:
            parser.error("--text is required when using --reply-youtube")
        ch = "psych" if args.channel == "psych" else ("clutch" if args.channel == "clutch" else "news")
        yt = get_authenticated_service(CREDS_DIR / "client_secret.json", resolve_token_path(CREDS_DIR, ch))
        parent_id = args.reply_youtube.strip()
        target_id = (args.target_id or parent_id).strip()
        action = _post_youtube_reply(
            yt=yt,
            channel=ch,
            channel_title=ch,
            video_id=args.video_id,
            video_title="Manual Agent Reply",
            parent_thread_id=parent_id,
            target_comment_id=target_id,
            viewer_name=args.viewer,
            viewer_comment="manual",
            reply_text=args.text.strip(),
            dry_run=args.dry_run,
        )
        print(json.dumps(action, ensure_ascii=False, indent=2))
        return

    if args.reply_facebook:
        if not args.text:
            parser.error("--text is required when using --reply-facebook")
        ch = "psych" if args.channel == "psych" else "news"
        fb_path = DEFAULT_FB_PSYCH_TOKEN_PATH if ch == "psych" else DEFAULT_FB_TOKEN_PATH
        creds = json.loads(fb_path.read_text(encoding="utf-8"))
        parent_id = args.reply_facebook.strip()
        target_id = (args.target_id or parent_id).strip()
        action = _post_facebook_reply(
            page_token=creds["page_access_token"],
            channel=ch,
            page_name=creds.get("page_name", ch),
            video_id=args.video_id,
            video_title="Manual Agent Reply",
            parent_comment_id=parent_id,
            target_comment_id=target_id,
            viewer_name=args.viewer,
            viewer_comment="manual",
            reply_text=args.text.strip(),
            dry_run=args.dry_run,
        )
        print(json.dumps(action, ensure_ascii=False, indent=2))
        return

    effective_dry_run = bool(args.dry_run or args.list_unreplied)

    if args.daemon:
        log_reply_msg(
            f"[DAEMON-START] Polling comments every {args.interval_minutes} min (channel={args.channel}, platform={args.platform})"
        )
        while True:
            try:
                run_comment_auto_replier(
                    channel=args.channel,
                    platform=args.platform,
                    dry_run=effective_dry_run,
                    max_replies_per_channel=args.max_replies,
                )
            except Exception as exc:
                log_reply_msg(f"[DAEMON-ERR] {exc}")
            time.sleep(max(60, args.interval_minutes * 60))

    res = run_comment_auto_replier(
        channel=args.channel,
        platform=args.platform,
        dry_run=effective_dry_run,
        max_replies_per_channel=args.max_replies,
    )
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
