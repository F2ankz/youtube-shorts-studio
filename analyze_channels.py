import datetime
import json
import sys
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

sys.path.insert(0, r"d:\youtube short")
from upload_youtube import get_authenticated_service as get_yt_brain
from clutch.upload_clutch import get_authenticated_service as get_yt_clutch


def analyze():
    now_utc = datetime.datetime.now(datetime.timezone.utc)
    channels = [
        ("Brainlessnaire", get_yt_brain, "UCRQcOvgkIWOpFlWuDjQinZg"),
        ("Clutch.", get_yt_clutch, "UCl1i0kKf1PZXWxo-LExF4GQ"),
    ]
    for label, get_fn, ch_id in channels:
        yt = get_fn()
        ch_resp = yt.channels().list(
            part="snippet,statistics,brandingSettings,contentDetails,status",
            id=ch_id,
        ).execute()
        ch = ch_resp["items"][0]
        stats = ch.get("statistics", {})
        snippet = ch.get("snippet", {})
        branding = ch.get("brandingSettings", {}).get("channel", {})

        print(f"============================================================")
        print(f"CHANNEL: {label} ({ch_id})")
        print(f"Custom URL: {snippet.get('customUrl')} | Country: {snippet.get('country')} | Created: {snippet.get('publishedAt')}")
        print(
            f"Subscribers: {stats.get('subscriberCount', 0)} | Total Views: {stats.get('viewCount', 0)} | Video Count: {stats.get('videoCount', 0)}"
        )
        print(f"Keywords: {branding.get('keywords', '')}")
        print(f"------------------------------------------------------------")

        uploads_playlist = ch["contentDetails"]["relatedPlaylists"]["uploads"]
        pl_items = (
            yt.playlistItems()
            .list(part="snippet,contentDetails", playlistId=uploads_playlist, maxResults=50)
            .execute()
            .get("items", [])
        )
        vid_ids = [it["contentDetails"]["videoId"] for it in pl_items]
        if not vid_ids:
            print("No videos found.")
            continue

        v_resp = (
            yt.videos()
            .list(part="snippet,statistics,contentDetails,status", id=",".join(vid_ids))
            .execute()
            .get("items", [])
        )

        for v in v_resp:
            st = v.get("statistics", {})
            sn = v.get("snippet", {})
            cd = v.get("contentDetails", {})
            pub_str = sn.get("publishedAt", "")
            hours_live = 0.0
            if pub_str:
                pub_dt = datetime.datetime.fromisoformat(pub_str.replace("Z", "+00:00"))
                hours_live = max(0.1, (now_utc - pub_dt).total_seconds() / 3600.0)
            views = int(st.get("viewCount", 0))
            likes = int(st.get("likeCount", 0))
            comments = int(st.get("commentCount", 0))
            vph = views / hours_live if hours_live > 0 else 0.0
            like_rate = (likes / views * 100.0) if views > 0 else 0.0
            print(
                f"[{v['id']}] Published: {pub_str} ({hours_live:.1f}h ago) | Duration: {cd.get('duration')}\n"
                f"   Title: {sn.get('title')}\n"
                f"   Views: {views:,} ({vph:.2f}/hr) | Likes: {likes:,} ({like_rate:.1f}%) | Comments: {comments:,} | Tags: {sn.get('tags', [])}"
            )
        print()


if __name__ == "__main__":
    analyze()
