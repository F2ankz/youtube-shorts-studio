"""
Upgrades @hetoris (UCf4f77SL8mnp1Q5LGHzsjQw) channel structure & SEO via YouTube Data API v3:
  1. Updates Channel Description & Keywords to match the live @hetoris handle and top Thai Shorts search terms.
  2. Creates an official Series Playlist ("พลิกแผนที่โลก — จุดเปลี่ยนประวัติศาสตร์ที่ไม่มีใครบอกคุณ | Hetoris")
     and populates all 7 published episodes (ordered strongest-hook first: EP.06, EP.08, EP.03, EP.04, EP.05, EP.02, EP.01)
     so YouTube chains session watch-time across episodes!
  3. Sets EP.06 (3L8iuOs422I) as the Channel Trailer (`unsubscribedTrailer`) for new visitors.
  4. Populates Homepage Channel Sections (`shortVideos`, `singlePlaylist`, `recentUploads`) so @hetoris has a complete professional storefront!
  5. Upgrades existing video descriptions with next-episode playlist links & stronger Thai search keywords while keeping all video IDs/views intact.
"""

import json
import sys
from pathlib import Path
from upload_hetoris_short import TARGET_CHANNEL_ID, get_youtube_service

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

NEW_CHANNEL_DESC = (
    "ยินดีต้อนรับสู่ช่อง Hetoris (@hetoris) — พลิกแผนที่ ย้อนจุดเปลี่ยนโลก! 🌍🔥\n"
    "สารคดีสั้นเข้าใจง่าย พาเจาะลึกจุดเปลี่ยนประวัติศาสตร์โลก ภูมิรัฐศาสตร์ สงครามเย็น "
    "ดีลลับมหาอำนาจ และวิกฤตการณ์ระดับโลก ผ่านแผนที่ภูมิประเทศ 3 มิติ ดูเพลินจบในไม่กี่นาที!\n\n"
    "📌 เนื้อหาไฮไลต์ประจำช่อง:\n"
    "• เส้นแบ่งประเทศ & พรมแดนแปลกประหลาดของโลก\n"
    "• จุดชนวนสงครามโลก & ความลับยุคสงครามเย็น\n"
    "• ดีลซื้อขายแผ่นดิน & วิกฤตฟองสบู่เศรษฐกิจโลก\n"
    "• เหตุการณ์ประวัติศาสตร์ที่เปลี่ยนชีวิตคนทั้งโลก\n\n"
    "🔔 กดติดตาม (Subscribe) ช่อง @hetoris เพื่อไม่พลาดเรื่องเล่าแผนที่ตอนใหม่ครับ!\n\n"
    "#Hetoris #ประวัติศาสตร์โลก #เรื่องเล่าแผนที่ #ภูมิรัฐศาสตร์ #สารคดีสั้น #ความรู้รอบตัว #แผนที่โลก #สรุปประวัติศาสตร์"
)

NEW_CHANNEL_KEYWORDS = (
    '"Hetoris" "ประวัติศาสตร์โลก" "ประวัติศาสตร์" "เล่าเรื่องประวัติศาสตร์" "สรุปประวัติศาสตร์" '
    '"เรื่องเล่าแผนที่" "แผนที่โลก" "ภูมิรัฐศาสตร์" "สงครามโลก" "สงครามเย็น" '
    '"สารคดีสั้น" "ความรู้รอบตัว" "เรื่องน่ารู้" "จุดเปลี่ยนโลก"'
)

PLAYLIST_TITLE = "พลิกแผนที่โลก — จุดเปลี่ยนประวัติศาสตร์ที่เปลี่ยนโลกไปตลอดกาล | Hetoris"
PLAYLIST_DESC = (
    "รวมทุกตอนของช่อง Hetoris (@hetoris) เจาะลึกเบื้องหลังเส้นแบ่งประเทศ สงครามโลก "
    "ดีลลับมหาอำนาจ และเหตุการณ์เปลี่ยนโลกผ่านแผนที่ 3 มิติเข้าใจง่าย!"
)

# Best-performing / strongest hooks first so viewers binge from EP.06 -> EP.08 -> EP.03 -> ...
ORDERED_VIDEO_IDS = [
    "3L8iuOs422I",  # EP.06 Covid 90 Days
    "nRURKwdS6rk",  # EP.08 Panama Canal
    "WHqZawUTnVM",  # EP.03 Brazil / Tordesillas
    "DjdbtfcYbZk",  # EP.04 Tulip Mania
    "IyLraUb0Nnc",  # EP.05 Alaska Purchase
    "pKWbgs2ZWNk",  # EP.02 Louisiana Purchase
    "BkWwoFlztUE",  # EP.01 WW1 Wrong Turn
]


def main():
    yt = get_youtube_service()
    ch = yt.channels().list(part="snippet,brandingSettings,status", mine=True).execute()["items"][0]
    assert ch["id"] == TARGET_CHANNEL_ID, f"Wrong channel: {ch['id']}"

    # 1. Create or find Series Playlist
    pls = yt.playlists().list(part="snippet,status", mine=True, maxResults=25).execute().get("items", [])
    playlist_id = None
    for p in pls:
        if "พลิกแผนที่โลก" in p["snippet"]["title"]:
            playlist_id = p["id"]
            break

    if not playlist_id:
        pl_resp = yt.playlists().insert(
            part="snippet,status",
            body={
                "snippet": {
                    "title": PLAYLIST_TITLE,
                    "description": PLAYLIST_DESC,
                    "defaultLanguage": "th",
                },
                "status": {"privacyStatus": "public"},
            },
        ).execute()
        playlist_id = pl_resp["id"]
        print(f"[PLAYLIST CREATED] {playlist_id}: {PLAYLIST_TITLE}")
        import time
        time.sleep(3.5)
    else:
        print(f"[PLAYLIST EXISTS] {playlist_id}")

    try:
        existing_items = yt.playlistItems().list(part="snippet", playlistId=playlist_id, maxResults=50).execute().get("items", [])
    except Exception:
        existing_items = []
    existing_vids = {it["snippet"]["resourceId"]["videoId"] for it in existing_items}
    for vid in ORDERED_VIDEO_IDS:
        if vid not in existing_vids:
            yt.playlistItems().insert(
                part="snippet",
                body={
                    "snippet": {
                        "playlistId": playlist_id,
                        "resourceId": {"kind": "youtube#video", "videoId": vid},
                    }
                },
            ).execute()
            print(f"  + Added {vid} to series playlist")

    # 2. Update Channel Branding (Description, Keywords, Country=TH, Language=th, Trailer=EP.06)
    branding = ch.get("brandingSettings", {})
    ch_cfg = branding.get("channel", {})
    ch_cfg["description"] = NEW_CHANNEL_DESC
    ch_cfg["keywords"] = NEW_CHANNEL_KEYWORDS
    ch_cfg["country"] = "TH"
    ch_cfg["defaultLanguage"] = "th"
    ch_cfg["unsubscribedTrailer"] = "3L8iuOs422I"
    branding["channel"] = ch_cfg

    yt.channels().update(
        part="brandingSettings",
        body={"id": TARGET_CHANNEL_ID, "brandingSettings": branding},
    ).execute()
    print("[CHANNEL BRANDING] Updated @hetoris description, keywords, and unsubscribedTrailer=3L8iuOs422I!")

    # 3. Populate Channel Sections (`shortVideos`, `singlePlaylist`, `recentUploads`) if missing
    secs = yt.channelSections().list(part="snippet,contentDetails", mine=True).execute().get("items", [])
    sec_types = {s["snippet"]["type"] for s in secs}

    desired_sections = [
        {"snippet": {"type": "shortVideos", "position": 0}},
        {"snippet": {"type": "singlePlaylist", "position": 1}, "contentDetails": {"playlists": [playlist_id]}},
        {"snippet": {"type": "recentUploads", "position": 2}},
    ]
    for sec_body in desired_sections:
        st = sec_body["snippet"]["type"]
        if st not in sec_types:
            try:
                yt.channelSections().insert(
                    part="snippet,contentDetails" if "contentDetails" in sec_body else "snippet",
                    body=sec_body,
                ).execute()
                print(f"[CHANNEL SECTION ADDED] {st}")
            except Exception as e:
                print(f"[WARN] channelSections({st}): {e}")

    # 4. Enhance existing 7 videos with punchier mobile-first titles (<= 65 chars hook-first) & playlist cross-links!
    punched_titles = {
        "3L8iuOs422I": "แค่ 90 วันหยุดโลก! ทำไมโควิด-19 ล็อกดาวน์คน 4,000 ล้านคนพร้อมกัน?! 🌍😷",
        "nRURKwdS6rk": "สร้างประเทศใหม่ เพื่อขุดคลองเดียว?! ความลับลิฟต์น้ำ 'คลองปานามา' 🚢🤯",
        "WHqZawUTnVM": "ขีดเส้นผ่าครึ่งโลก! ทำไมบราซิลพูดโปรตุเกสชาติเดียวในอเมริกาใต้?! 🌍🇧🇷",
        "DjdbtfcYbZk": "ดอกไม้ 1 หัว แพงกว่าคฤหาสน์หรู?! วิกฤตฟองสบู่ทิวลิปที่คลั่งที่สุดในโลก 🌷🏠",
        "IyLraUb0Nnc": "ซื้อแผ่นดินยักษ์ไร่ละ 2 บาท?! ทำไมรัสเซียยอมขาย 'อะแลสกา' ให้อเมริกา 🇺🇸🇷🇺",
        "pKWbgs2ZWNk": "ขอซื้อแค่ 1 เมือง... แต่ได้ครึ่งทวีป! ดีลพลิกโลกของนโปเลียน 🇺🇸🇫🇷",
        "BkWwoFlztUE": "คนขับรถเลี้ยวผิดซอยครั้งเดียว... จุดชนวนสงครามโลกครั้งที่ 1 ได้ยังไง?! 🌍💥",
    }

    v_items = yt.videos().list(part="snippet", id=",".join(ORDERED_VIDEO_IDS)).execute().get("items", [])
    playlist_url = f"https://www.youtube.com/playlist?list={playlist_id}"
    for v in v_items:
        vid = v["id"]
        snip = v["snippet"]
        if vid in punched_titles:
            snip["title"] = punched_titles[vid]
        desc = snip.get("description", "")
        if playlist_id not in desc:
            desc = (
                desc.rstrip()
                + f"\n\n📺 ดูตอนอื่นๆ ต่อเนื่องในเพลย์ลิสต์ พลิกแผนที่โลก (@hetoris):\n{playlist_url}\n"
            )
        snip["description"] = desc
        snip["defaultLanguage"] = "th"
        snip["defaultAudioLanguage"] = "th"
        tags = list(snip.get("tags", []))
        for extra_tag in ["ประวัติศาสตร์", "สรุปประวัติศาสตร์", "เล่าเรื่อง", "เรื่องน่ารู้"]:
            if extra_tag not in tags and len(tags) < 18:
                tags.append(extra_tag)
        snip["tags"] = tags
        yt.videos().update(part="snippet", body={"id": vid, "snippet": snip}).execute()
        print(f"[VIDEO SEO UPDATED] {vid} -> {snip['title']}")

    print("\nALL @hetoris CHANNEL & VIDEO SEO UPGRADES COMPLETE!")


if __name__ == "__main__":
    main()
