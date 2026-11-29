import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep05_gift_set")
OV_DIR = EP_DIR / "overlays_v3"
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Verified 0-credit Veo 3.1 Lite clips (Option 3: "นึกว่าของลูกค้า... ที่แท้เตรียมไว้ให้พนักงานใหม่!")
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05v2-s1-newhire-2026-11-20T04-24-37-952Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05v3-s2-clientq-2026-11-20T06-21-40-155Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05v3-s3-welcome-2026-11-20T06-25-04-714Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05v2-s4-jingro-2026-11-20T04-41-01-211Z-1.mp4"

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB1_PNG = str(OV_DIR / "ep05v3_sub1.png")
SUB2_PNG = str(OV_DIR / "ep05v3_sub2.png")
SUB3_PNG = str(OV_DIR / "ep05v3_sub3.png")
SUB4_PNG = str(OV_DIR / "ep05v3_sub4.png")
ENDFRAME_PNG = str(OV_DIR / "ep05v3_endframe.png")

OUT_MP4 = OUT_DIR / "ep05_giftset_v3.mp4"
FINAL_MP4 = OUT_DIR / "ep05_giftset_final.mp4"


def render_v3():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 18.60s, exact 0ms A/V sync):
    # - Shot 1 (S1_MP4 0.55..3.95s = 3.40s) -> [0.00..3.40s]  "สวัสดีค่ะ หนูเป็นพนักงานใหม่ค่ะ"
    # - Shot 2 (S2_MP4 1.00..4.50s = 3.50s) -> [3.40..6.90s]  "สวยจังเลยค่ะ... ของลูกค้าเหรอคะ?"
    # - Shot 3 (S3_MP4 0.00..5.50s = 5.50s) -> [6.90..12.40s] "เปล่าครับ กล่องนี้บริษัทเตรียมไว้ให้น้องโดยเฉพาะ ยินดีต้อนรับเข้าทีมนะ"
    # - Shot 4+5 (S4_MP4 0.75..6.95s = 6.20s) -> [12.40..18.60s]
    #     Dialogue [12.62..15.35s]: "จริงเหรอ ขอบคุณค่ะ" (Cute Thai wai + beaming joy)
    #     Live B2B End-Frame [15.75..18.60s] (2.85s) below open Gift Set + warm acoustic guitar finish

    total_dur = "18.60"

    filter_complex = ";".join([
        # Video streams (watermark-free clean crop to 1080x1920 @ 24fps)
        f"[0:v]trim=start=0.55:end=3.95,setpts=PTS-STARTPTS,{clean_scale}[v0]",
        f"[1:v]trim=start=1.00:end=4.50,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0.00:end=5.50,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        f"[3:v]trim=start=0.75:end=6.95,setpts=PTS-STARTPTS,{clean_scale}[v3]",
        "[v0][v1][v2][v3]concat=n=4:v=1:a=0[vbase]",

        # Thai Subtitles (IBM Plex Sans Thai via Chromium HarfBuzz, zero typos)
        "[5:v]format=rgba,fade=t=in:st=0.12:d=0.10:alpha=1,fade=t=out:st=3.15:d=0.15:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,0.12,3.30)'[vs1]",

        "[6:v]format=rgba,fade=t=in:st=3.55:d=0.10:alpha=1,fade=t=out:st=6.60:d=0.15:alpha=1[sub2]",
        "[vs1][sub2]overlay=0:0:enable='between(t,3.55,6.75)'[vs2]",

        "[7:v]format=rgba,fade=t=in:st=6.92:d=0.10:alpha=1,fade=t=out:st=12.10:d=0.15:alpha=1[sub3]",
        "[vs2][sub3]overlay=0:0:enable='between(t,6.92,12.25)'[vs3]",

        "[8:v]format=rgba,fade=t=in:st=12.62:d=0.10:alpha=1,fade=t=out:st=15.20:d=0.15:alpha=1[sub4]",
        "[vs3][sub4]overlay=0:0:enable='between(t,12.62,15.35)'[vs4]",

        # Live B2B End-Frame smoothly fading in at 15.75..18.60s (2.85s) cleanly below open Gift Set
        "[9:v]format=rgba,fade=t=in:st=15.75:d=0.35:alpha=1[endf]",
        "[vs4][endf]overlay=0:0:enable='gte(t,15.75)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad)
        "[4:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Audio streams (exact millisecond sync, balanced broadcast loudness, smooth edge fades)
        "[0:a]atrim=start=0.55:end=3.95,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.10,afade=t=in:st=0:d=0.04,afade=t=out:st=3.32:d=0.08[a0]",
        "[1:a]atrim=start=1.00:end=4.50,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.05,afade=t=in:st=0:d=0.05,afade=t=out:st=3.42:d=0.08[a1]",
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
    print("Rendering EP05 v3 master (18.60s, Option 3: Thought-It-Was-Client's -> Employee Welcome Kit)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_v3()
