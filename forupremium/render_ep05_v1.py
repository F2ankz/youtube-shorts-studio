import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep05_gift_set")
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Verified 0-credit Veo 3.1 Lite clips (all frames & WAV audio inspected)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05-s1-boxdrop-v2-2026-11-20T03-37-30-746Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05-s2-unboxing-2026-11-20T03-24-21-115Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05-s3-vip-v3-2026-11-20T03-51-02-491Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep05-s4-payoff-clean-2026-11-20T03-33-25-939Z-1.mp4"

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB1_PNG = str(EP_DIR / "overlays" / "ep05_sub1.png")
SUB2_PNG = str(EP_DIR / "overlays" / "ep05_sub2.png")
ENDFRAME_PNG = str(EP_DIR / "overlays" / "ep05_endframe.png")

OUT_MP4 = OUT_DIR / "ep05_giftset_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep05_giftset_final.mp4"


def render_v1():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 16.20s, exact 0ms A/V sync):
    # - Shot 1 (S1_MP4 0.00..2.45s = 2.45s) -> [0.00..2.45s]  Box drop on Day-1 desk + Non walks away (zero ghosting)
    # - Shot 2 (S2_MP4 0.85..4.25s = 3.40s) -> [2.45..5.85s]  Unboxing ASMR + 3-piece FORU Gift Set Hero + amazed gasp
    # - Shot 3 (S3_MP4 0.00..3.00s = 3.00s) -> [5.85..8.85s]  Twist: "เอ่อ... กล่องนั้นของลูกค้า VIP—" + melting smile
    # - Shot 4+5 (S4_MP4 0.00..7.35s = 7.35s) -> [8.85..16.20s]
    #     Payoff dialogue [9.25..11.95s]: "ไม่เป็นไร... ยินดีต้อนรับเข้าทีมนะ"
    #     Live End-Frame [13.40..16.20s] (2.80s): Min's Thai wai + open FORU Gift Set above B2B CTA + warm acoustic guitar

    total_dur = "16.20"

    filter_complex = ";".join([
        # Video streams (watermark-free clean crop to 1080x1920 @ 24fps)
        f"[0:v]trim=start=0.00:end=2.45,setpts=PTS-STARTPTS,{clean_scale}[v0]",
        f"[1:v]trim=start=0.85:end=4.25,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0.00:end=3.00,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        f"[3:v]trim=start=0.00:end=7.35,setpts=PTS-STARTPTS,{clean_scale}[v3]",
        "[v0][v1][v2][v3]concat=n=4:v=1:a=0[vbase]",

        # Thai Subtitle 1 (Shot 3: 5.88..8.52s)
        "[5:v]format=rgba,fade=t=in:st=5.88:d=0.10:alpha=1,fade=t=out:st=8.36:d=0.16:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,5.88,8.52)'[vsub1]",

        # Thai Subtitle 2 (Shot 4: 9.25..11.98s)
        "[6:v]format=rgba,fade=t=in:st=9.25:d=0.10:alpha=1,fade=t=out:st=11.82:d=0.16:alpha=1[sub2]",
        "[vsub1][sub2]overlay=0:0:enable='between(t,9.25,11.98)'[vsub2]",

        # B2B End-Frame smoothly fading in at 13.40..16.20s (2.80s) below open Gift Set
        "[7:v]format=rgba,fade=t=in:st=13.40:d=0.35:alpha=1[endf]",
        "[vsub2][endf]overlay=0:0:enable='gte(t,13.40)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad) from frame 0 to 16.20s
        "[4:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Audio streams (exact millisecond sync, balanced levels, soft cut edge fades)
        "[0:a]atrim=start=0.00:end=2.45,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.65,afade=t=in:st=0:d=0.04,afade=t=out:st=2.38:d=0.07[a0]",
        "[1:a]atrim=start=0.85:end=4.25,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.10,afade=t=in:st=0:d=0.05,afade=t=out:st=3.32:d=0.08[a1]",
        "[2:a]atrim=start=0.00:end=3.00,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.00,afade=t=in:st=0:d=0.04,afade=t=out:st=2.92:d=0.08[a2]",
        "[3:a]atrim=start=0.00:end=7.35,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.00,afade=t=in:st=0:d=0.05,afade=t=out:st=6.80:d=0.55[a3]",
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
    print("Rendering EP05 v1 master (16.20s, Corporate Gift Set, HarfBuzz Thai overlays, full branding)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_v1()
