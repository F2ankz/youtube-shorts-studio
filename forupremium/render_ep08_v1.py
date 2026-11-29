import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep08_turbo_fan")
OV_DIR = EP_DIR / "overlays"
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Verified 0-credit Veo 3.1 Lite clips (EP08: Ice-Cooling Turbo Handheld Fan FANP-0002 — 6-Shot Sitcom Comedy!)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep08-s1-hot-2026-11-23T01-34-41-612Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep08-s2-fan-hero-v2-2026-11-23T01-39-48-544Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep08-s3-skeptical-2026-11-23T01-43-08-741Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep08-s4-hurricane-2026-11-23T01-46-35-939Z-1.mp4"
# Real ep08-s5-solo 720p original with full audio (Non laughing warmly + tapping speed button)
S5_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep08-s6-payoff-v2-original-720p-2026-11-23T02-20-23-696Z-1.mp4"
# Shot 6: 100% clean v2 video (zero floating fan!) paired with verified v1 audio (perfect high-tone "นะคะ!" + guitar tail)
S6_VID_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep08-s6-payoff-v2-2026-11-23T02-15-27-876Z-1.mp4"
S6_AUD_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep08-s6-payoff-2026-11-23T02-04-35-643Z-1.mp4"

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB1_PNG = str(OV_DIR / "ep08_sub1.png")
SUB2_PNG = str(OV_DIR / "ep08_sub2.png")
SUB3_PNG = str(OV_DIR / "ep08_sub3.png")
SUB4_PNG = str(OV_DIR / "ep08_sub4.png")
SUB5_PNG = str(OV_DIR / "ep08_sub5.png")
SUB6_PNG = str(OV_DIR / "ep08_sub6.png")
ENDFRAME_PNG = str(OV_DIR / "ep08_endframe.png")

OUT_MP4 = OUT_DIR / "ep08_fan_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep08_fan_final.mp4"


def render_ep08():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # 1.07x clean crop removes bottom-right Veo watermark completely
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 32.20s, exact 0ms A/V sync):
    # - Shot 1 (S1 0.00..4.75s = 4.75s) -> [ 0.00.. 4.75s] "โอ๊ย... แดดเมืองไทยวันนี้ เหมือนอยู่หน้าเตาหมูกระทะเลย!"
    # - Shot 2 (S2 0.00..4.50s = 4.50s) -> [ 4.75.. 9.25s] "อะ ลองพัดลมจิ๋วเครื่องนี้สิ ลมเย็นถึงใจเลยนะ"
    # - Shot 3 (S3 0.60..3.65s = 3.05s) -> [ 9.25..12.30s] "อันเล็กแค่นี้... จะสู้แดดไหวเหรอคะ?" (HIGH TONE คะ?!)
    # - Shot 4 (S4 1.05..7.10s = 6.05s) -> [12.30..18.35s] *CLICK + WHOOSH + HAIR EXPLODES!* "ว้าย!! แรงเกินไปไหมคะพี่!! หน้าม้าหนูไปหมดแล้ว!!"
    # - Shot 5 (S5 0.00..7.05s = 7.05s) -> [18.35..25.40s] "ฮ่า ๆ โทษทีครับ เมื่อกี้น้องกดเบอร์เทอร์โบ! ปรับเบาได้นะ"
    # - Shot 6 (S6_VID + S6_AUD 0.00..6.80s = 6.80s) -> [25.40..32.20s]
    #     Dialogue [25.40..28.95s]: "เย็นฉ่ำเลยค่ะ... เครื่องนี้หนูยึดเลยนะคะ!" (HIGH TONE คะ! + clean visual)
    #     Live B2B End-Frame [29.20..32.20s] (3.00s) cleanly over sunlit ledge/bokeh + warm acoustic guitar resolve

    total_dur = "32.20"

    filter_complex = ";".join([
        # Video segments
        f"[0:v]trim=start=0.00:end=4.75,setpts=PTS-STARTPTS,{clean_scale}[v0]",
        f"[1:v]trim=start=0.00:end=4.50,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0.60:end=3.65,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        f"[3:v]trim=start=1.05:end=7.10,setpts=PTS-STARTPTS,{clean_scale}[v3]",
        f"[4:v]trim=start=0.00:end=7.05,setpts=PTS-STARTPTS,{clean_scale}[v4]",
        f"[5:v]trim=start=0.00:end=6.80,setpts=PTS-STARTPTS,{clean_scale}[v5]",
        "[v0][v1][v2][v3][v4][v5]concat=n=6:v=1:a=0[vbase]",

        # Thai Subtitles (IBM Plex Sans Thai via Chromium HarfBuzz, QA verified)
        "[8:v]format=rgba,fade=t=in:st=0.08:d=0.08:alpha=1,fade=t=out:st=4.45:d=0.15:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,0.08,4.60)'[vs1]",

        "[9:v]format=rgba,fade=t=in:st=4.82:d=0.08:alpha=1,fade=t=out:st=8.95:d=0.15:alpha=1[sub2]",
        "[vs1][sub2]overlay=0:0:enable='between(t,4.82,9.10)'[vs2]",

        "[10:v]format=rgba,fade=t=in:st=9.50:d=0.08:alpha=1,fade=t=out:st=12.07:d=0.15:alpha=1[sub3]",
        "[vs2][sub3]overlay=0:0:enable='between(t,9.50,12.22)'[vs3]",

        "[11:v]format=rgba,fade=t=in:st=12.90:d=0.08:alpha=1,fade=t=out:st=18.10:d=0.15:alpha=1[sub4]",
        "[vs3][sub4]overlay=0:0:enable='between(t,12.90,18.25)'[vs4]",

        "[12:v]format=rgba,fade=t=in:st=18.45:d=0.10:alpha=1,fade=t=out:st=25.15:d=0.15:alpha=1[sub5]",
        "[vs4][sub5]overlay=0:0:enable='between(t,18.45,25.30)'[vs5]",

        "[13:v]format=rgba,fade=t=in:st=25.45:d=0.08:alpha=1,fade=t=out:st=28.90:d=0.15:alpha=1[sub6]",
        "[vs5][sub6]overlay=0:0:enable='between(t,25.45,29.05)'[vs6]",

        # Live B2B End-Frame smoothly fading in at 29.20..32.20s (3.00s)
        "[14:v]format=rgba,fade=t=in:st=29.20:d=0.35:alpha=1[endf]",
        "[vs6][endf]overlay=0:0:enable='gte(t,29.20)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad)
        "[7:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Balanced broadcast audio streams (0ms sync, smooth cross-cut edge fades, acoustic resolve tail)
        "[0:a]atrim=start=0.00:end=4.75,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.32,afade=t=in:st=0:d=0.03,afade=t=out:st=4.67:d=0.08[a0]",
        "[1:a]atrim=start=0.00:end=4.50,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=0.82,afade=t=in:st=0:d=0.04,afade=t=out:st=4.42:d=0.08[a1]",
        "[2:a]atrim=start=0.60:end=3.65,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.15,afade=t=in:st=0:d=0.04,afade=t=out:st=2.97:d=0.08[a2]",
        "[3:a]atrim=start=1.05:end=7.10,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.60,afade=t=in:st=0:d=0.03,afade=t=out:st=5.97:d=0.08[a3]",
        "[4:a]atrim=start=0.00:end=7.05,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.12,afade=t=in:st=0:d=0.04,afade=t=out:st=6.95:d=0.10[a4]",
        "[6:a]atrim=start=0.00:end=6.80,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.22,afade=t=in:st=0:d=0.04,afade=t=out:st=6.15:d=0.65[a5]",
        "[a0][a1][a2][a3][a4][a5]concat=n=6:v=0:a=1,alimiter=limit=0.95[aout]",
    ])

    cmd = [
        FFMPEG, "-y",
        "-i", S1_MP4,       # 0
        "-i", S2_MP4,       # 1
        "-i", S3_MP4,       # 2
        "-i", S4_MP4,       # 3
        "-i", S5_MP4,       # 4
        "-i", S6_VID_MP4,   # 5
        "-i", S6_AUD_MP4,   # 6
        "-loop", "1", "-t", total_dur, "-i", BADGE_PNG,    # 7
        "-loop", "1", "-t", total_dur, "-i", SUB1_PNG,     # 8
        "-loop", "1", "-t", total_dur, "-i", SUB2_PNG,     # 9
        "-loop", "1", "-t", total_dur, "-i", SUB3_PNG,     # 10
        "-loop", "1", "-t", total_dur, "-i", SUB4_PNG,     # 11
        "-loop", "1", "-t", total_dur, "-i", SUB5_PNG,     # 12
        "-loop", "1", "-t", total_dur, "-i", SUB6_PNG,     # 13
        "-loop", "1", "-t", total_dur, "-i", ENDFRAME_PNG, # 14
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
    print("Rendering EP08 v1 master (32.20s, 6-Shot Turbo Fan Comedy FANP-0002)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_ep08()
