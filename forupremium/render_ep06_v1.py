import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep06_foldable_cart")
OV_DIR = EP_DIR / "overlays"
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Verified 0-credit Veo 3.1 Lite clips (EP06: Foldable Box Cart CART-0004)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep06-s1-struggle-2026-11-20T12-31-40-991Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep06-s2-cart-hero-v2-2026-11-20T12-43-54-983Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep06-s3-cart-payoff-2026-11-20T12-47-12-301Z-1.mp4"

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB1_PNG = str(OV_DIR / "ep06_sub1.png")
SUB2_PNG = str(OV_DIR / "ep06_sub2.png")
SUB3_PNG = str(OV_DIR / "ep06_sub3.png")
ENDFRAME_PNG = str(OV_DIR / "ep06_endframe.png")

OUT_MP4 = OUT_DIR / "ep06_cart_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep06_cart_final.mp4"


def render_ep06():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # 1.07x clean crop removes bottom-right Veo watermark completely
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 14.35s, exact 0ms A/V sync):
    # - Shot 1 (S1_MP4 0.00..3.20s = 3.20s) -> [0.00..3.20s]  "ว้าย... หนักจังเลย จะร่วงแล้ว!"
    # - Shot 2 (S2_MP4 0.00..4.65s = 4.65s) -> [3.20..7.85s]  "ใส่คันนี้ดีกว่าครับ พับเก็บได้ ลากลื่นเลย" + Min loads boxes into open cart
    # - Shot 3+4 (S3_MP4 0.00..6.50s = 6.50s) -> [7.85..14.35s]
    #     Dialogue [7.88..10.55s]: "เบาขึ้นเยอะเลยค่ะ สะดวกจัง!"
    #     Live B2B End-Frame [11.35..14.35s] (3.00s) cleanly below FORU cart + warm acoustic guitar resolve

    total_dur = "14.35"

    filter_complex = ";".join([
        f"[0:v]trim=start=0.00:end=3.20,setpts=PTS-STARTPTS,{clean_scale}[v0]",
        f"[1:v]trim=start=0.00:end=4.65,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0.00:end=6.50,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        "[v0][v1][v2]concat=n=3:v=1:a=0[vbase]",

        # Thai Subtitles (IBM Plex Sans Thai via Chromium HarfBuzz, QA verified)
        "[4:v]format=rgba,fade=t=in:st=0.08:d=0.08:alpha=1,fade=t=out:st=2.95:d=0.15:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,0.08,3.10)'[vs1]",

        "[5:v]format=rgba,fade=t=in:st=3.28:d=0.10:alpha=1,fade=t=out:st=6.95:d=0.15:alpha=1[sub2]",
        "[vs1][sub2]overlay=0:0:enable='between(t,3.28,7.10)'[vs2]",

        "[6:v]format=rgba,fade=t=in:st=7.90:d=0.08:alpha=1,fade=t=out:st=10.45:d=0.15:alpha=1[sub3]",
        "[vs2][sub3]overlay=0:0:enable='between(t,7.90,10.60)'[vs3]",

        # Live B2B End-Frame smoothly fading in at 11.35..14.35s (3.00s)
        "[7:v]format=rgba,fade=t=in:st=11.35:d=0.35:alpha=1[endf]",
        "[vs3][endf]overlay=0:0:enable='gte(t,11.35)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad)
        "[3:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Balanced broadcast audio streams (0ms sync, smooth cross-cut edge fades, acoustic resolve tail)
        "[0:a]atrim=start=0.00:end=3.20,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.18,afade=t=in:st=0:d=0.03,afade=t=out:st=3.12:d=0.08[a0]",
        "[1:a]atrim=start=0.00:end=4.65,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=0.88,afade=t=in:st=0:d=0.04,afade=t=out:st=4.55:d=0.10[a1]",
        "[2:a]atrim=start=0.00:end=6.50,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=0.95,afade=t=in:st=0:d=0.04,afade=t=out:st=5.85:d=0.65[a2]",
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
    print("Rendering EP06 v1 master (14.35s, Foldable Cart CART-0004)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_ep06()
