import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep05_gift_set")
OV3_DIR = EP_DIR / "overlays_v3"
OV4_DIR = EP_DIR / "overlays_v4"
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Verified 0-credit Veo 3.1 Lite clips (Option 3 + FIXED high-tone "คะ?" + 100% consistent clean solid green inner box lid!)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05v2-s1-newhire-2026-11-20T04-24-37-952Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05v4-s2-khahigh-2026-11-20T09-28-27-252Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05v3-s3-welcome-2026-11-20T06-25-04-714Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05v2-s4-jingro-2026-11-20T04-41-01-211Z-1.mp4"

# Clean-plate inner-lid patches (720x1280) guaranteeing 100% identical solid matte forest-green inner lid across Shot 1, Shot 2, Shot 4
LID_S1_PNG = str(OV4_DIR / "s1_lid_clean_720x1280.png")
LID_S2_PNG = str(OV4_DIR / "s2_lid_clean_720x1280.png")
LID_S4_PNG = str(OV4_DIR / "s4_lid_clean_720x1280.png")

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB1_PNG = str(OV3_DIR / "ep05v3_sub1.png")
SUB2_PNG = str(OV3_DIR / "ep05v3_sub2.png")
SUB3_PNG = str(OV3_DIR / "ep05v3_sub3.png")
SUB4_PNG = str(OV3_DIR / "ep05v3_sub4.png")
ENDFRAME_PNG = str(OV3_DIR / "ep05v3_endframe.png")

OUT_MP4 = OUT_DIR / "ep05_giftset_v4.mp4"
FINAL_MP4 = OUT_DIR / "ep05_giftset_final.mp4"


def render_v4():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 19.10s, exact 0ms A/V sync):
    # - Shot 1 (S1_MP4 0.55..3.95s = 3.40s) -> [0.00..3.40s]  "สวัสดีค่ะ หนูเป็นพนักงานใหม่ค่ะ"
    # - Shot 2 (S2_MP4 1.05..5.05s = 4.00s) -> [3.40..7.40s]  "สวยจังเลยค่ะ... ของลูกค้าเหรอคะ?" (HIGH TONE คะ?!)
    # - Shot 3 (S3_MP4 0.00..5.50s = 5.50s) -> [7.40..12.90s] "เปล่าครับ กล่องนี้บริษัทเตรียมไว้ให้น้องโดยเฉพาะ ยินดีต้อนรับเข้าทีมนะ"
    # - Shot 4+5 (S4_MP4 0.75..6.95s = 6.20s) -> [12.90..19.10s]
    #     Dialogue [13.12..15.85s]: "จริงเหรอ ขอบคุณค่ะ"
    #     Live B2B End-Frame [16.25..19.10s] (2.85s) below open Gift Set + warm acoustic guitar finish

    total_dur = "19.10"

    filter_complex = ";".join([
        # Shot 1: clean-plate inner lid -> clean scale/crop
        "[0:v]trim=start=0.55:end=3.95,setpts=PTS-STARTPTS[v0_raw]",
        "[10:v]format=rgba[lid1]",
        f"[v0_raw][lid1]overlay=0:0,{clean_scale}[v0]",

        # Shot 2: clean-plate inner lid -> clean scale/crop
        "[1:v]trim=start=1.05:end=5.05,setpts=PTS-STARTPTS[v1_raw]",
        "[11:v]format=rgba[lid2]",
        f"[v1_raw][lid2]overlay=0:0,{clean_scale}[v1]",

        # Shot 3: clean scale/crop
        f"[2:v]trim=start=0.00:end=5.50,setpts=PTS-STARTPTS,{clean_scale}[v2]",

        # Shot 4+5: clean-plate inner lid -> clean scale/crop
        "[3:v]trim=start=0.75:end=6.95,setpts=PTS-STARTPTS[v3_raw]",
        "[12:v]format=rgba[lid4]",
        f"[v3_raw][lid4]overlay=0:0,{clean_scale}[v3]",

        "[v0][v1][v2][v3]concat=n=4:v=1:a=0[vbase]",

        # Thai Subtitles (IBM Plex Sans Thai via Chromium HarfBuzz, zero typos)
        "[5:v]format=rgba,fade=t=in:st=0.12:d=0.10:alpha=1,fade=t=out:st=3.15:d=0.15:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,0.12,3.30)'[vs1]",

        "[6:v]format=rgba,fade=t=in:st=3.55:d=0.10:alpha=1,fade=t=out:st=7.15:d=0.15:alpha=1[sub2]",
        "[vs1][sub2]overlay=0:0:enable='between(t,3.55,7.30)'[vs2]",

        "[7:v]format=rgba,fade=t=in:st=7.42:d=0.10:alpha=1,fade=t=out:st=12.60:d=0.15:alpha=1[sub3]",
        "[vs2][sub3]overlay=0:0:enable='between(t,7.42,12.75)'[vs3]",

        "[8:v]format=rgba,fade=t=in:st=13.12:d=0.10:alpha=1,fade=t=out:st=15.70:d=0.15:alpha=1[sub4]",
        "[vs3][sub4]overlay=0:0:enable='between(t,13.12,15.85)'[vs4]",

        # Live B2B End-Frame smoothly fading in at 16.25..19.10s (2.85s) cleanly below open Gift Set
        "[9:v]format=rgba,fade=t=in:st=16.25:d=0.35:alpha=1[endf]",
        "[vs4][endf]overlay=0:0:enable='gte(t,16.25)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad)
        "[4:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Audio streams (exact millisecond sync, balanced broadcast loudness, smooth edge fades)
        "[0:a]atrim=start=0.55:end=3.95,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.10,afade=t=in:st=0:d=0.04,afade=t=out:st=3.32:d=0.08[a0]",
        "[1:a]atrim=start=1.05:end=5.05,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.08,afade=t=in:st=0:d=0.05,afade=t=out:st=3.92:d=0.08[a1]",
        "[2:a]atrim=start=0.00:end=5.50,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.05,afade=t=in:st=0:d=0.04,afade=t=out:st=5.42:d=0.08[a2]",
        "[3:a]atrim=start=0.75:end=6.95,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.12,afade=t=in:st=0:d=0.05,afade=t=out:st=5.65:d=0.55[a3]",
        "[a0][a1][a2][a3]concat=n=4:v=0:a=1,alimiter=limit=0.95[aout]",
    ])

    cmd = [
        FFMPEG, "-y",
        "-i", S1_MP4,
        "-i", S2_MP4,
        "-i", S3_MP4,
        "-i", S4_MP4,
        "-loop", "1", "-t", total_dur, "-i", BADGE_PNG,
        "-loop", "1", "-t", total_dur, "-i", SUB1_PNG,
        "-loop", "1", "-t", total_dur, "-i", SUB2_PNG,
        "-loop", "1", "-t", total_dur, "-i", SUB3_PNG,
        "-loop", "1", "-t", total_dur, "-i", SUB4_PNG,
        "-loop", "1", "-t", total_dur, "-i", ENDFRAME_PNG,
        "-loop", "1", "-t", "3.40", "-i", LID_S1_PNG,
        "-loop", "1", "-t", "4.00", "-i", LID_S2_PNG,
        "-loop", "1", "-t", "6.20", "-i", LID_S4_PNG,
        "-filter_complex", filter_complex,
        "-map", "[vout]",
        "-map", "[aout]",
        "-t", total_dur,
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        "-loglevel", "error",
        str(OUT_MP4),
    ]
    print("Rendering EP05 v4 master (19.10s, fixed high-tone คะ? + 100% consistent gift box lid)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_v4()
