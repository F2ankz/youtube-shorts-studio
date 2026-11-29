import datetime
import json
import os
import sys
import urllib.parse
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

WORKSPACE_DIR = Path(r"d:\youtube short")
CLIENT_SECRET_FILE = WORKSPACE_DIR / "client_secret.json"
TOKEN_FILE = WORKSPACE_DIR / "token.json"
OAUTH_URL_FILE = WORKSPACE_DIR / "oauth_url.txt"
HISTORY_FILE = WORKSPACE_DIR / "posted_history.json"
TARGET_CHANNEL_ID = "UCRQcOvgkIWOpFlWuDjQinZg"
OAUTH_PORT = 8085

SCOPES = [
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/youtube.upload",
]


def get_authenticated_service(manual_code: str = None):
    creds = None
    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)

    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not CLIENT_SECRET_FILE.exists():
                print("[ACTION REQUIRED] Missing client_secret.json", flush=True)
                return None
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET_FILE), SCOPES)
            if manual_code:
                # Allow passing either the full http://localhost:8085/?code=... URL or raw code
                if "code=" in manual_code:
                    parsed = urllib.parse.urlparse(manual_code)
                    qs = urllib.parse.parse_qs(parsed.query)
                    manual_code = qs["code"][0]
                flow.redirect_uri = f"http://localhost:{OAUTH_PORT}/"
                flow.fetch_token(code=manual_code)
                creds = flow.credentials
            else:
                creds = flow.run_local_server(
                    host="localhost",
                    port=OAUTH_PORT,
                    open_browser=False,
                    authorization_prompt_message="Please visit this URL to authorize: {url}",
                )
        with open(TOKEN_FILE, "w", encoding="utf-8") as token_out:
            token_out.write(creds.to_json())
        print(f"[INFO] Saved OAuth credentials to {TOKEN_FILE}", flush=True)

    return build("youtube", "v3", credentials=creds)


def upload_short(episode_json_path: Path, video_path: Path, manual_code: str = None):
    with open(episode_json_path, "r", encoding="utf-8") as f:
        ep = json.load(f)

    case_id = ep["case_id"]
    if HISTORY_FILE.exists():
        with open(HISTORY_FILE, "r", encoding="utf-8") as hf:
            history = json.load(hf)
    else:
        history = {"channel_name": "Brainlessnaire", "channel_id": TARGET_CHANNEL_ID, "posted_cases": []}

    for item in history.get("posted_cases", []):
        if item.get("case_id") == case_id:
            print(
                f"[SKIP] Case '{case_id}' is already recorded in posted_history.json (Video ID: {item.get('video_id')}).",
                flush=True,
            )
            return

    youtube = get_authenticated_service(manual_code=manual_code)
    if youtube is None:
        sys.exit(2)

    channels_resp = youtube.channels().list(part="snippet", mine=True).execute()
    items = channels_resp.get("items", [])
    if not items:
        raise RuntimeError("No YouTube channel found for the authenticated Google account.")

    auth_channel_id = items[0]["id"]
    auth_channel_title = items[0]["snippet"]["title"]
    print(f"[INFO] Authenticated as channel: {auth_channel_title} ({auth_channel_id})", flush=True)
    if auth_channel_id != TARGET_CHANNEL_ID:
        raise RuntimeError(
            f"Channel mismatch! Expected Brainlessnaire ({TARGET_CHANNEL_ID}), but authenticated as {auth_channel_title} ({auth_channel_id})."
        )

    body = {
        "snippet": {
            "title": ep["youtube_title"][:100],
            "description": ep["youtube_description"],
            "tags": ep.get("tags", ["shorts", "mystery", "truecrime"]),
            "categoryId": "24",
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en",
        },
        "status": {
            "privacyStatus": "public",
            "selfDeclaredMadeForKids": False,
        },
    }

    media = MediaFileUpload(str(video_path), chunksize=-1, resumable=True, mimetype="video/mp4")
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"[UPLOAD] {int(status.progress() * 100)}%", flush=True)

    video_id = response["id"]
    print(f"[SUCCESS] Uploaded Short to Brainlessnaire! URL: https://youtube.com/shorts/{video_id}", flush=True)

    thumb_path = video_path.parent / f"{case_id}_thumb.jpg"
    if thumb_path.exists():
        try:
            youtube.thumbnails().set(
                videoId=video_id,
                media_body=MediaFileUpload(str(thumb_path), mimetype="image/jpeg"),
            ).execute()
            print(f"[INFO] Custom bright high-CTR thumbnail set for {video_id}!", flush=True)
        except Exception as e:
            print(f"[WARN] Could not set custom API thumbnail ({e})", flush=True)

    comment_text = ep.get(
        "pinned_comment",
        "Is this the craziest plot twist you've ever heard, or did you see it coming? Drop your thoughts below! 👇",
    )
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
        print(f"[INFO] Posted engagement comment on {video_id}: {comment_text}", flush=True)
    except Exception as e:
        print(f"[WARN] Could not post engagement comment ({e})", flush=True)

    history["posted_cases"].append(
        {
            "case_id": case_id,
            "case_title": ep["case_title"],
            "youtube_title": ep["youtube_title"],
            "video_id": video_id,
            "url": f"https://youtube.com/shorts/{video_id}",
            "posted_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        }
    )
    with open(HISTORY_FILE, "w", encoding="utf-8") as hf:
        json.dump(history, hf, indent=2, ensure_ascii=False)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    ep_path = Path(sys.argv[1]) if len(sys.argv) > 1 else WORKSPACE_DIR / "episodes" / "ep001_room_1046.json"
    with open(ep_path, "r", encoding="utf-8") as f:
        ep_data = json.load(f)
    vid_path = Path(sys.argv[2]) if len(sys.argv) > 2 else WORKSPACE_DIR / "output" / f"{ep_data['case_id']}.mp4"
    code_arg = sys.argv[3] if len(sys.argv) > 3 else None
    upload_short(ep_path, vid_path, manual_code=code_arg)
