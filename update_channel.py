import json
import sys
import urllib.parse
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

WORKSPACE_DIR = Path(r"d:\youtube short")
CLIENT_SECRET_FILE = WORKSPACE_DIR / "client_secret.json"
TOKEN_FILE = WORKSPACE_DIR / "token.json"
TARGET_CHANNEL_ID = "UCRQcOvgkIWOpFlWuDjQinZg"
OAUTH_PORT = 8085

SCOPES = [
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/youtube.upload",
]

CHANNEL_DESCRIPTION = (
    "Welcome to Brainlessnaire — where we uncover the world's strangest unsolved mysteries, "
    "bizarre cold cases, and true crime twists that defy explanation.\n\n"
    "From impossible locked-room puzzles and vanished flights to the single fatal mistake "
    "that brought down 30-year fugitives, we break down history's most gripping investigations "
    "in under 60 seconds.\n\n"
    "🔔 Subscribe for 2 new mystery Shorts every single day!"
)

# Space-separated keywords (multi-word tags wrapped in quotes per YouTube API spec)
CHANNEL_KEYWORDS = (
    '"true crime" "unsolved mysteries" "mystery shorts" "cold cases" '
    '"detective stories" "crime documentary" "bizarre history" '
    '"locked room mystery" "true crime stories" "creepy mysteries" '
    '"forensic files" "unexplained mysteries" "investigation" "shorts"'
)


def get_youtube_client():
    creds = None
    if TOKEN_FILE.exists():
        try:
            with open(TOKEN_FILE, "r", encoding="utf-8") as tf:
                token_data = json.load(tf)
            granted_scopes = set(token_data.get("scopes", []))
            if "https://www.googleapis.com/auth/youtube" in granted_scopes:
                creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)
        except Exception:
            creds = None

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET_FILE), SCOPES)
            creds = flow.run_local_server(
                host="localhost",
                port=OAUTH_PORT,
                open_browser=False,
                authorization_prompt_message="Please visit this URL to authorize full channel customization: {url}",
            )
        with open(TOKEN_FILE, "w", encoding="utf-8") as token_out:
            token_out.write(creds.to_json())
        print(f"[INFO] Saved updated full-scope OAuth credentials to {TOKEN_FILE}", flush=True)

    return build("youtube", "v3", credentials=creds)


def customize_channel():
    youtube = get_youtube_client()

    resp = youtube.channels().list(part="snippet,brandingSettings", mine=True).execute()
    items = resp.get("items", [])
    if not items:
        raise RuntimeError("No channel found for authenticated account.")

    ch = items[0]
    ch_id = ch["id"]
    ch_title = ch["snippet"]["title"]
    print(f"[INFO] Customizing channel: {ch_title} ({ch_id})", flush=True)
    if ch_id != TARGET_CHANNEL_ID:
        raise RuntimeError(f"Channel ID mismatch: expected {TARGET_CHANNEL_ID}, got {ch_id}")

    branding = ch.get("brandingSettings", {})
    channel_settings = branding.get("channel", {})

    channel_settings["title"] = ch_title
    channel_settings["description"] = CHANNEL_DESCRIPTION
    channel_settings["keywords"] = CHANNEL_KEYWORDS
    channel_settings["country"] = "US"
    channel_settings["defaultLanguage"] = "en"
    branding["channel"] = channel_settings

    # Optional: Upload channel banner if available
    banner_path = WORKSPACE_DIR / "branding" / "banner_1_noir_detective.jpg"
    if banner_path.exists():
        try:
            print(f"[INFO] Uploading channel banner from {banner_path}...", flush=True)
            media = MediaFileUpload(str(banner_path), mimetype="image/jpeg", resumable=True)
            banner_resp = youtube.channelBanners().insert(media_body=media).execute()
            banner_url = banner_resp.get("url")
            if banner_url:
                if "image" not in branding:
                    branding["image"] = {}
                branding["image"]["bannerExternalUrl"] = banner_url
                print("[INFO] Channel banner uploaded and linked!", flush=True)
        except Exception as e:
            print(f"[WARN] Banner upload skipped or failed ({e}), continuing with channel settings...", flush=True)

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

    updated_ch = update_resp.get("brandingSettings", {}).get("channel", {})
    print("[SUCCESS] Channel updated successfully!", flush=True)
    print(f"  - Country: {updated_ch.get('country')}", flush=True)
    print(f"  - Default Language: {updated_ch.get('defaultLanguage')}", flush=True)
    print(f"  - Keywords: {updated_ch.get('keywords')}", flush=True)
    print(f"  - Description:\n{updated_ch.get('description')}", flush=True)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    customize_channel()
