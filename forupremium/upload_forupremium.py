import datetime
import json
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

FORU_DIR = Path(r"d:\youtube short\forupremium")
CLIENT_SECRET_FILE = Path(r"d:\youtube short\client_secret.json")
TOKEN_FILE = Path(r"d:\youtube short\token.json")
HISTORY_FILE = FORU_DIR / "posted_history.json"
TARGET_CHANNEL_ID = "UCRQcOvgkIWOpFlWuDjQinZg"
OAUTH_PORT = 8085

SCOPES = [
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/youtube.upload",
]


def get_authenticated_service():
    creds = None
    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET_FILE), SCOPES)
            creds = flow.run_local_server(
                host="localhost",
                port=OAUTH_PORT,
                open_browser=True,
                authorization_prompt_message="Please visit this URL to authorize ForuPremium: {url}",
            )
        with open(TOKEN_FILE, "w", encoding="utf-8") as token_out:
            token_out.write(creds.to_json())
        print(f"[INFO] Saved ForuPremium OAuth credentials to {TOKEN_FILE}", flush=True)

    return build("youtube", "v3", credentials=creds)


def fix_channel_language(youtube):
    """Set channel defaultLanguage to Thai ('th') and clean duplicate keywords without altering description."""
    resp = youtube.channels().list(part="snippet,brandingSettings", mine=True).execute()
    items = resp.get("items", [])
    if not items or items[0]["id"] != TARGET_CHANNEL_ID:
        raise RuntimeError(f"Channel mismatch! Expected ForuPremium ({TARGET_CHANNEL_ID}).")
    ch = items[0]
    branding = ch.get("brandingSettings", {})
    ch_settings = branding.get("channel", {})
    ch_settings["country"] = "TH"
    ch_settings["defaultLanguage"] = "th"
    ch_settings["keywords"] = (
        '"Gift Set พรีเมี่ยม" ForuPremium ของพรีเมี่ยม รับผลิตของพรีเมี่ยม ของขวัญองค์กร '
        'ของพรีเมี่ยมสกรีนโลโก้ ร่มสกรีนโลโก้ กระบอกน้ำสกรีนโลโก้ ของขวัญปีใหม่บริษัท ของแจกลูกค้า'
    )
    branding["channel"] = ch_settings
    youtube.channels().update(
        part="brandingSettings",
        body={"id": TARGET_CHANNEL_ID, "brandingSettings": branding},
    ).execute()
    print("[SUCCESS] Updated ForuPremium channel language to 'th' and cleaned keywords.", flush=True)


def upload_foru_short(
    episode_json_path: Path,
    video_path: Path = None,
    privacy: str = "public",
    publish_at: str = None,
):
    with open(episode_json_path, "r", encoding="utf-8") as f:
        ep = json.load(f)

    episode_id = ep["episode_id"]
    if video_path is None:
        video_path = Path(ep["video_path"])
    if not video_path.exists():
        raise FileNotFoundError(f"Video file not found: {video_path}")

    if HISTORY_FILE.exists():
        with open(HISTORY_FILE, "r", encoding="utf-8") as hf:
            history = json.load(hf)
    else:
        history = {"channel_name": "ForuPremium", "channel_id": TARGET_CHANNEL_ID, "posted_episodes": []}

    for item in history.get("posted_episodes", []):
        if item.get("episode_id") == episode_id:
            print(f"[SKIP] '{episode_id}' is already recorded in posted_history.json (Video ID: {item.get('video_id')}).", flush=True)
            return

    youtube = get_authenticated_service()
    channels_resp = youtube.channels().list(part="snippet", mine=True).execute()
    items = channels_resp.get("items", [])
    if not items or items[0]["id"] != TARGET_CHANNEL_ID:
        raise RuntimeError(f"Channel mismatch! Expected ForuPremium ({TARGET_CHANNEL_ID}).")
    print(f"[INFO] Authenticated as: {items[0]['snippet']['title']} ({items[0]['id']})", flush=True)

    status_obj = {
        "privacyStatus": "private" if publish_at else privacy,
        "selfDeclaredMadeForKids": False,
    }
    if publish_at:
        status_obj["publishAt"] = publish_at

    body = {
        "snippet": {
            "title": ep["youtube_title"][:100],
            "description": ep["youtube_description"],
            "tags": ep.get("tags", ["ForuPremium", "ของพรีเมี่ยม", "ร่มสกรีนโลโก้", "shorts"]),
            "categoryId": ep.get("category_id", "22"),
            "defaultLanguage": "th",
            "defaultAudioLanguage": "th",
        },
        "status": status_obj,
    }

    media = MediaFileUpload(str(video_path), chunksize=-1, resumable=True, mimetype="video/mp4")
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"[UPLOAD] {int(status.progress() * 100)}%", flush=True)

    video_id = response["id"]
    resp_status = response.get("status", {})
    confirmed_publish_at = resp_status.get("publishAt")
    confirmed_privacy = resp_status.get("privacyStatus")
    print(
        f"[SUCCESS] Uploaded Short to ForuPremium! URL: https://youtube.com/shorts/{video_id} "
        f"| privacy={confirmed_privacy} | publishAt={confirmed_publish_at}",
        flush=True,
    )

    comment_posted = False
    comment_text = ep.get("pinned_comment")
    if comment_text:
        try:
            youtube.commentThreads().insert(
                part="snippet",
                body={
                    "snippet": {
                        "videoId": video_id,
                        "topLevelComment": {"snippet": {"textOriginal": comment_text}},
                    }
                },
            ).execute()
            comment_posted = True
            print(f"[INFO] Posted engagement comment on {video_id}: {comment_text}", flush=True)
        except Exception as e:
            print(f"[WARN] Could not post engagement comment now ({e})", flush=True)

    record = {
        "episode_id": episode_id,
        "title": ep["episode_title"],
        "youtube_title": ep["youtube_title"],
        "product": ep.get("product", ""),
        "video_id": video_id,
        "url": f"https://youtube.com/shorts/{video_id}",
        "privacy": "scheduled" if confirmed_publish_at else (confirmed_privacy or privacy),
        "comment_posted": comment_posted,
        "posted_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    if confirmed_publish_at:
        record["publish_at"] = confirmed_publish_at

    history["posted_episodes"].append(record)
    with open(HISTORY_FILE, "w", encoding="utf-8") as hf:
        json.dump(history, hf, indent=2, ensure_ascii=False)


if __name__ == "__main__":
    if "--fix-channel-lang" in sys.argv:
        yt = get_authenticated_service()
        fix_channel_language(yt)
        sys.exit(0)

    privacy_status = "unlisted" if "--unlisted" in sys.argv else "public"
    publish_at_arg = None
    args = []
    i = 1
    while i < len(sys.argv):
        a = sys.argv[i]
        if a == "--publish-at" and i + 1 < len(sys.argv):
            publish_at_arg = sys.argv[i + 1]
            i += 2
        elif a.startswith("--"):
            i += 1
        else:
            args.append(a)
            i += 1

    if not args:
        print("Usage: python upload_forupremium.py <episode_meta.json> [video.mp4] [--unlisted] [--publish-at ISO8601]")
        sys.exit(1)
    ep_json = Path(args[0])
    vid = Path(args[1]) if len(args) > 1 else None
    upload_foru_short(ep_json, vid, privacy=privacy_status, publish_at=publish_at_arg)
