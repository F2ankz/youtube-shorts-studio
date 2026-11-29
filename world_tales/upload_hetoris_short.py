"""
Dedicated YouTube Shorts Uploader for Hetoris (@hetoris-frank | UCf4f77SL8mnp1Q5LGHzsjQw).
NOTE: Never run automatically without explicit user approval!
"""

import argparse
import datetime
import json
import sys
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

WORLD_DIR = Path(__file__).resolve().parent
TOKEN_FILE = WORLD_DIR / "youtube_channel_token.json"
HISTORY_FILE = WORLD_DIR / "hetoris_posted_history.json"
TARGET_CHANNEL_ID = "UCf4f77SL8mnp1Q5LGHzsjQw"
SERIES_PLAYLIST_ID = "PLN8dj5AkQsRI"

SCOPES = [
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/youtube.upload",
]


def get_youtube_service():
    if not TOKEN_FILE.exists():
        raise RuntimeError(f"Missing {TOKEN_FILE}. Run setup_world_channel.py --reauth first.")
    creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)
    if creds.expired and creds.refresh_token:
        creds.refresh(Request())
        TOKEN_FILE.write_text(creds.to_json(), encoding="utf-8")
    return build("youtube", "v3", credentials=creds)


def upload_episode(episode_json_path: Path, privacy: str = "private", publish_at: str = ""):
    ep = json.loads(episode_json_path.read_text(encoding="utf-8"))
    ep_id = ep["episode_id"]
    video_path = Path(ep["video_path"])
    thumb_path = Path(ep.get("thumbnail_path", ""))

    if not video_path.exists():
        raise FileNotFoundError(f"Video not found: {video_path}")

    history = (
        json.loads(HISTORY_FILE.read_text(encoding="utf-8"))
        if HISTORY_FILE.exists()
        else {"channel_name": "Hetoris", "channel_id": TARGET_CHANNEL_ID, "posted_episodes": []}
    )
    for item in history.get("posted_episodes", []):
        if item.get("episode_id") == ep_id:
            print(f"[SKIP] {ep_id} already uploaded (https://youtube.com/shorts/{item.get('video_id')})")
            return

    youtube = get_youtube_service()
    ch_resp = youtube.channels().list(part="snippet", mine=True).execute()
    ch = ch_resp["items"][0]
    if ch["id"] != TARGET_CHANNEL_ID:
        raise RuntimeError(f"Channel mismatch: expected {TARGET_CHANNEL_ID}, got {ch['id']} ({ch['snippet']['title']})")

    desc = ep["youtube_description"]
    if SERIES_PLAYLIST_ID and SERIES_PLAYLIST_ID not in desc:
        desc = (
            desc.rstrip()
            + f"\n\n📺 ดูตอนอื่นๆ ต่อเนื่องในเพลย์ลิสต์ พลิกแผนที่โลก (@hetoris):\nhttps://www.youtube.com/playlist?list={SERIES_PLAYLIST_ID}\n"
        )
    if "#Hetoris" not in desc:
        desc = desc.rstrip() + " #Hetoris"
    tags = list(ep.get("tags", []))
    if "Hetoris" not in tags:
        tags.insert(0, "Hetoris")

    status_obj = {
        "privacyStatus": "private" if publish_at else privacy,
        "selfDeclaredMadeForKids": False,
    }
    if publish_at:
        status_obj["publishAt"] = publish_at

    body = {
        "snippet": {
            "title": ep["youtube_title"][:100],
            "description": desc,
            "tags": tags,
            "categoryId": ep.get("category_id", "27"),
            "defaultLanguage": "th",
            "defaultAudioLanguage": "th",
        },
        "status": status_obj,
    }

    media = MediaFileUpload(str(video_path), mimetype="video/mp4", chunksize=4 * 1024 * 1024, resumable=True)
    req = youtube.videos().insert(part="snippet,status", body=body, media_body=media)
    resp = None
    while resp is None:
        _, resp = req.next_chunk()

    vid_id = resp["id"]
    print(f"[UPLOADED] {ep_id} -> https://youtube.com/shorts/{vid_id} ({privacy})")

    if thumb_path.exists():
        try:
            youtube.thumbnails().set(
                videoId=vid_id,
                media_body=MediaFileUpload(str(thumb_path), mimetype="image/jpeg"),
            ).execute()
            print(f"[THUMBNAIL] Applied {thumb_path.name}")
        except Exception as e:
            print(f"[WARN] Thumbnail upload skipped ({e})")

    pinned_txt = ep.get("pinned_comment", "").strip()
    if pinned_txt and privacy == "public":
        try:
            youtube.commentThreads().insert(
                part="snippet",
                body={
                    "snippet": {
                        "videoId": vid_id,
                        "topLevelComment": {
                            "snippet": {
                                "textOriginal": pinned_txt,
                            }
                        },
                    }
                },
            ).execute()
            print(f"[COMMENT] Posted engagement comment on {vid_id}")
        except Exception as e:
            print(f"[WARN] Engagement comment skipped ({e})")

    if SERIES_PLAYLIST_ID and privacy == "public" and not publish_at:
        try:
            youtube.playlistItems().insert(
                part="snippet",
                body={
                    "snippet": {
                        "playlistId": SERIES_PLAYLIST_ID,
                        "resourceId": {"kind": "youtube#video", "videoId": vid_id},
                    }
                },
            ).execute()
            print(f"[PLAYLIST] Added {vid_id} to series playlist {SERIES_PLAYLIST_ID}")
        except Exception as e:
            print(f"[WARN] Playlist insert skipped ({e})")

    history.setdefault("posted_episodes", []).append(
        {
            "episode_id": ep_id,
            "video_id": vid_id,
            "title": ep["youtube_title"],
            "privacy": f"scheduled:{publish_at}" if publish_at else privacy,
            "uploaded_at": datetime.datetime.now().isoformat(),
        }
    )
    HISTORY_FILE.write_text(json.dumps(history, indent=2, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("episode_json", type=str)
    parser.add_argument("--privacy", choices=["private", "unlisted", "public"], default="private")
    parser.add_argument("--publish-at", type=str, default="", help="ISO-8601 UTC/offset schedule time, e.g. 2026-11-28T18:00:00+07:00")
    args = parser.parse_args()
    upload_episode(Path(args.episode_json), privacy=args.privacy, publish_at=args.publish_at)
