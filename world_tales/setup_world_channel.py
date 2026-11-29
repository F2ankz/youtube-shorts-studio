"""
Official YouTube Channel Configurator for the Thai World Explainer / Map Stories Channel (`world_tales`).
Applies:
  1. Channel Description (คำบรรยายช่องภาษาไทย SEO ครบทั้ง 6 แกนเนื้อหาหลัก)
  2. Channel Keywords (คีย์เวิร์ดช่องสำหรับ YouTube Shorts & Search)
  3. Country = TH & Default Language = th
  4. Audience = Not Made for Kids (`selfDeclaredMadeForKids = False`)
  5. Uploads & sets the 2560x1440 Channel Banner (`world_tales_banner_dark_atlas.jpg`)

Safety:
  - Uses a dedicated token file (`d:\\youtube short\\world_tales\\youtube_channel_token.json`) so existing channels are untouched.
  - Forces `prompt="select_account"` during OAuth so you can select the newly created Brand Account / Channel.
  - Refuses to overwrite the old English mystery channel (`UCRQcOvgkIWOpFlWuDjQinZg`).
"""

import argparse
import json
import sys
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

WORKSPACE_DIR = Path(r"d:\youtube short")
WORLD_DIR = WORKSPACE_DIR / "world_tales"
CLIENT_SECRET_FILE = WORKSPACE_DIR / "client_secret.json"
TOKEN_FILE = WORLD_DIR / "youtube_channel_token.json"
DEFAULT_BANNER = WORLD_DIR / "branding" / "world_tales_banner_dark_atlas.jpg"

PROTECTED_OLD_CHANNEL_IDS = {
    "UCRQcOvgkIWOpFlWuDjQinZg",  # Brainlessnaire (do not overwrite!)
}

OAUTH_PORT = 8085

SCOPES = [
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/youtube.upload",
]

CHANNEL_DESCRIPTION = (
    "ยินดีต้อนรับสู่ช่อง Hetoris (@hetoris-frank) — พลิกแผนที่ ย้อนจุดเปลี่ยนโลก! 🌍✨\n"
    "ช่องสารคดีสั้นที่จะพาคุณเจาะลึกเหตุการณ์สำคัญที่เปลี่ยนโฉมหน้าโลกใบนี้ไปตลอดกาล "
    "ถ่ายทอดผ่านแผนที่ภูมิประเทศ 3 มิติ และงานภาพแอนิเมชันเข้าใจง่าย ดูสนุกจบในคลิปเดียว!\n\n"
    "📌 เรื่องราวที่คุณจะได้พบในช่องนี้:\n"
    "• สงครามโลกครั้งที่ 1 & 2 และจุดชนวนที่ไม่มีใครคาดคิด\n"
    "• สนธิสัญญาเปลี่ยนทวีป & ดีลซื้อขายแผ่นดินระดับประวัติศาสตร์\n"
    "• วิกฤตฟองสบู่การเงิน & จุดเปลี่ยนเศรษฐกิจโลก\n"
    "• โรคระบาดครั้งใหญ่ที่หยุดโลกทั้งใบ\n"
    "• วิวัฒนการของคอมพิวเตอร์ ยานพาหนะ และเทคโนโลยีเปลี่ยนอนาคต\n\n"
    "🔔 กดติดตาม (Subscribe) ช่อง Hetoris เพื่อไม่พลาดเรื่องเล่าแผนที่และเกร็ดประวัติศาสตร์โลกตอนใหม่ทุกสัปดาห์ครับ!\n\n"
    "#Hetoris #ประวัติศาสตร์โลก #เรื่องเล่าแผนที่ #สารคดีสั้น #ภูมิรัฐศาสตร์ #ความรู้รอบตัว #แผนที่โลก"
)

# Space-separated keywords (multi-word tags wrapped in quotes per YouTube Data API v3 spec; < 500 chars total)
CHANNEL_KEYWORDS = (
    '"Hetoris" "ประวัติศาสตร์โลก" "เรื่องเล่าแผนที่" "แผนที่โลก" "ภูมิรัฐศาสตร์" '
    '"สารคดีสั้น" "ความรู้รอบตัว" "สงครามโลก" "สนธิสัญญา" '
    '"วิกฤตเศรษฐกิจ" "ฟองสบู่การเงิน" "วิวัฒนการคอมพิวเตอร์" '
    '"วิวัฒนการเทคโนโลยี" "สรุปประวัติศาสตร์" "เล่าเรื่องประวัติศาสตร์"'
)


def get_youtube_client(force_reauth: bool = False):
    creds = None
    if TOKEN_FILE.exists() and not force_reauth:
        try:
            token_data = json.loads(TOKEN_FILE.read_text(encoding="utf-8"))
            granted_scopes = set(token_data.get("scopes", []))
            if "https://www.googleapis.com/auth/youtube" in granted_scopes:
                creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)
        except Exception:
            creds = None

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token and not force_reauth:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET_FILE), SCOPES)
            creds = flow.run_local_server(
                host="localhost",
                port=OAUTH_PORT,
                open_browser=False,
                prompt="select_account",
                timeout_seconds=600,
                authorization_prompt_message=(
                    "\n======================================================================\n"
                    "OAUTH_URL: {url}\n"
                    "======================================================================\n"
                ),
            )
        TOKEN_FILE.write_text(creds.to_json(), encoding="utf-8")
        print(f"[INFO] บันทึกสิทธิ์ OAuth ของช่องใหม่ไว้ที่ {TOKEN_FILE}", flush=True)

    return build("youtube", "v3", credentials=creds)


def customize_new_channel(banner_path: Path, force_reauth: bool = False):
    youtube = get_youtube_client(force_reauth=force_reauth)

    resp = youtube.channels().list(part="snippet,brandingSettings,status", mine=True).execute()
    items = resp.get("items", [])
    if not items:
        raise RuntimeError("ไม่พบช่อง YouTube ในบัญชีที่เลือก กรุณาตรวจสอบว่าเลือกบัญชีช่องใหม่ถูกต้อง")

    ch = items[0]
    ch_id = ch["id"]
    ch_title = ch["snippet"]["title"]
    custom_url = ch["snippet"].get("customUrl", "")
    print(f"[INFO] ตรวจพบช่องเป้าหมาย: {ch_title} ({custom_url} | ID: {ch_id})", flush=True)

    if ch_id in PROTECTED_OLD_CHANNEL_IDS:
        TOKEN_FILE.unlink(missing_ok=True)
        raise RuntimeError(
            f"คุณเผลอเลือกช่องเดิม ({ch_title} / {ch_id})! ระบบยกเลิกอัตโนมัติเพื่อป้องกันการเขียนทับช่องเดิม "
            f"กรุณารันใหม่ด้วย --reauth แล้วคลิกเลือก 'ช่องใหม่' ในหน้าเลือกบัญชี Google ครับ"
        )

    branding = ch.get("brandingSettings", {})
    channel_settings = branding.get("channel", {})
    channel_settings["description"] = CHANNEL_DESCRIPTION
    channel_settings["keywords"] = CHANNEL_KEYWORDS
    channel_settings["country"] = "TH"
    channel_settings["defaultLanguage"] = "th"
    branding["channel"] = channel_settings

    # 1. Upload & attach 2560x1440 Channel Banner
    if banner_path.exists():
        print(f"[INFO] กำลังอัปโหลดภาพแบรนเนอร์ {banner_path.name} ...", flush=True)
        media = MediaFileUpload(str(banner_path), mimetype="image/jpeg", resumable=True)
        banner_resp = youtube.channelBanners().insert(media_body=media).execute()
        banner_url = banner_resp.get("url")
        if banner_url:
            branding.setdefault("image", {})["bannerExternalUrl"] = banner_url
            print("[INFO] อัปโหลดแบรนเนอร์สำเร็จ!", flush=True)

    # 2. Update brandingSettings (must be called alone per YouTube Data API v3 rule!)
    update_resp = (
        youtube.channels()
        .update(
            part="brandingSettings",
            body={
                "id": ch_id,
                "brandingSettings": branding,
            },
        )
        .execute()
    )

    # 3. Separately update status (Not Made for Kids)
    updated_st = {}
    try:
        st_resp = (
            youtube.channels()
            .update(
                part="status",
                body={
                    "id": ch_id,
                    "status": {"selfDeclaredMadeForKids": False},
                },
            )
            .execute()
        )
        updated_st = st_resp.get("status", {})
    except Exception as e:
        print(f"[WARN] การตั้งค่า status (MadeForKids) ข้ามหรือแจ้งเตือน: {e}", flush=True)

    updated_ch = update_resp.get("brandingSettings", {}).get("channel", {})
    print("\n[SUCCESS] ตั้งค่าช่อง YouTube ใหม่เรียบร้อยสมบูรณ์ 100%!", flush=True)
    print(f"  - ชื่อช่อง: {ch_title} ({custom_url})", flush=True)
    print(f"  - Channel ID: {ch_id}", flush=True)
    print(f"  - ประเทศ / ภาษาหลัก: {updated_ch.get('country')} / {updated_ch.get('defaultLanguage')}", flush=True)
    print(f"  - สร้างมาเพื่อเด็ก (Made for Kids): {updated_st.get('selfDeclaredMadeForKids')}", flush=True)
    print(f"  - คีย์เวิร์ดช่อง: {updated_ch.get('keywords')}", flush=True)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser()
    parser.add_argument("--banner", type=str, default=str(DEFAULT_BANNER))
    parser.add_argument("--reauth", action="store_true", help="บังคับเปิดหน้าเลือกบัญชีช่อง YouTube ใหม่")
    args = parser.parse_args()
    customize_new_channel(Path(args.banner), force_reauth=args.reauth)
