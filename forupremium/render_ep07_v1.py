import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep07_premium_blanket")
OV_DIR = EP_DIR / "overlays"
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Verified 0-credit Veo 3.1 Lite clips (EP07: Premium Emerald Blanket BLNK-0003)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep07-s1-cold-v3-2026-11-20T13-05-39-028Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep07-s2-blanket-hero-2026-11-20T12-54-22-984Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep07-s3-blanket-payoff-2026-11-20T13-08-29-851Z-1.mp4"

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB1_PNG = str(OV_DIR / "ep07_sub1.png")
SUB2_PNG = str(OV_DIR / "ep07_sub2.png")
SUB3_PNG = str(OV_DIR / "ep07_sub3.png")
ENDFRAME_PNG = str(OV_DIR / "ep07_endframe.png")

OUT_MP4 = OUT_DIR / "ep07_blanket_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep07_blanket_final.mp4"


def render_ep07():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # 1.07x clean crop removes bottom-right Veo watermark completely
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 15.45s, exact 0ms A/V sync):
    # - Shot 1 (S1_MP4 0.25..3.65s = 3.40s) -> [0.00..3.40s]  "โห... วันนี้แอร์ออฟฟิศหนาวจังเลย" (100% solo Min, cool AC blue)
    # - Shot 2 (S2_MP4 0.00..4.65s = 4.65s) -> [3.40..8.05s]  "เอาผ้าห่มนี้ไปห่มก่อนนะ นุ่มอุ่นเลย" (emerald plush blanket + crisp FORU card)
    # - Shot 3+4 (S3_MP4 0.22..7.62s = 7.40s) -> [8.05..15.45s]
    #     Dialogue [8.05..11.70s]: "อุ่นมากเลยค่ะ ขอบคุณนะคะ" (verified high-tone คะ!)
    #     Live B2B End-Frame [12.40..15.45s] (3.05s) cleanly across sunlit oak desk below FORU card + warm acoustic guitar resolve

    total_dur = "15.45"

    filter_complex = ";".join([
        f"[0:v]trim=start=0.25:end=3.65,setpts=PTS-STARTPTS,{clean_scale}[v0]",
        f"[1:v]trim=start=0.00:end=4.65,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0.22:end=7.62,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        "[v0][v1][v2]concat=n=3:v=1:a=0[vbase]",

        # Thai Subtitles (IBM Plex Sans Thai via Chromium HarfBuzz, QA verified)
        "[4:v]format=rgba,fade=t=in:st=0.18:d=0.10:alpha=1,fade=t=out:st=3.15:d=0.15:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,0.18,3.30)'[vs1]",

        "[5:v]format=rgba,fade=t=in:st=3.55:d=0.10:alpha=1,fade=t=out:st=7.75:d=0.15:alpha=1[sub2]",
        "[vs1][sub2]overlay=0:0:enable='between(t,3.55,7.90)'[vs2]",

        "[6:v]format=rgba,fade=t=in:st=8.08:d=0.08:alpha=1,fade=t=out:st=11.65:d=0.15:alpha=1[sub3]",
        "[vs2][sub3]overlay=0:0:enable='between(t,8.08,11.80)'[vs3]",

        # Live B2B End-Frame smoothly fading in at 12.40..15.45s (3.05s)
        "[7:v]format=rgba,fade=t=in:st=12.40:d=0.35:alpha=1[endf]",
        "[vs3][endf]overlay=0:0:enable='gte(t,12.40)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad)
        "[3:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Balanced broadcast audio streams (0ms sync, smooth cross-cut edge fades, acoustic guitar tail)
        "[0:a]atrim=start=0.25:end=3.65,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.35,afade=t=in:st=0:d=0.04,afade=t=out:st=3.32:d=0.08[a0]",
        "[1:a]atrim=start=0.00:end=4.65,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=0.92,afade=t=in:st=0:d=0.04,afade=t=out:st=4.55:d=0.10[a1]",
        "[2:a]atrim=start=0.22:end=7.62,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.18,afade=t=in:st=0:d=0.03,afade=t=out:st=6.75:d=0.65[a2]",
        "[a0][a1][a2]concat=n=3:v=0:a=1,alimiter=limit=0.95[aout]",
    ])

    cmd = [
        FFMPEG, "-y",
        "-i", S1_MP4,
        "-i", S2_MP4,
        "-i", S3_MP4,
        "-loop", "1", "-t", total_dur, "-i", BADGE_PNG,
        "-loop", "1", "-t", total_dur, "-i", SUB1_PNG,
        "-loop", "1", "-t", total_dur, "-i", SUB2_PNG,
        "-loop", "1", "-t", total_dur, "-i", SUB3_PNG,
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
    print("Rendering EP07 v1 master (15.45s, Premium Emerald Blanket BLNK-0003)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_ep07()
