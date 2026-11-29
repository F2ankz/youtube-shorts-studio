import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep10_tumbler")
OV_DIR = EP_DIR / "overlays"
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Verified 0-credit Veo 3.1 Lite clips (EP10: Matte Sage-Green Handle Tumbler WTBT-0010 — 6-Shot Comedy + 3-EP Callback!)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep10-s1-coffee-2026-11-24T02-22-57-345Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep10-s2-hero-2026-11-24T02-25-37-672Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep10-s3-shock-v2-2026-11-24T02-47-19-489Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep10-s4-dry-v2-2026-11-24T02-38-17-539Z-1.mp4"
S5_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep10-s5-hug-2026-11-24T02-41-23-948Z-1.mp4"
S6_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep10-s6-punchline-2026-11-24T02-44-04-554Z-1.mp4"

# Surgical unpremultiplied feathered left-edge clean-plate patch removing stray cup edge at S1 t=5.15..6.90s
S1_LEFT_CLEAN_PNG = str(OV_DIR / "s1_left_clean_720x1280.png")

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB1_PNG = str(OV_DIR / "ep10_sub1.png")
SUB2_PNG = str(OV_DIR / "ep10_sub2.png")
SUB3_PNG = str(OV_DIR / "ep10_sub3.png")
SUB4_PNG = str(OV_DIR / "ep10_sub4.png")
SUB5_PNG = str(OV_DIR / "ep10_sub5.png")
SUB6_PNG = str(OV_DIR / "ep10_sub6.png")
ENDFRAME_PNG = str(OV_DIR / "ep10_endframe.png")

OUT_MP4 = OUT_DIR / "ep10_tumbler_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep10_tumbler_final.mp4"


def render_ep10():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # 1.07x clean crop removes bottom-right Veo watermark completely
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 42.25s, exact 0ms A/V sync, zero dead air):
    # - Shot 1 (S1 0.00..6.90s = 6.90s) -> [ 0.00.. 6.90s] "ว้าย!! น้ำแก้วกาแฟซึมเปียกเอกสารประชุมหมดแล้ว!! กาแฟก็ละลายจืดเป็นน้ำเปล่าเลย!"
    # - Shot 2 (S2 0.15..6.85s = 6.70s) -> [ 6.90..13.60s] "เอ้า เปลี่ยนมาใช้แก้วเก็บความเย็นใบนี้สิครับ... พี่ชงกาแฟใส่ไว้ตั้งแต่เก้าโมงเช้า"
    # - Shot 3 (S3 0.00..7.55s = 7.55s) -> [13.60..21.15s] "ห๊ะ?! นี่จะบ่ายสามแล้วนะพี่... เฮ้ย! น้ำแข็งยังเป็นก้อน! แล้วข้างนอกก็แห้งสนิทเลย!"
    # - Shot 4 (S4 0.00..5.80s = 5.80s) -> [21.15..26.95s] "เก็บความเย็นข้ามวัน ไม่มีไอน้ำเกาะเปียกโต๊ะเลยครับ วางข้างเอกสารได้สบาย!"
    # - Shot 5 (S5 0.55..6.95s = 6.40s) -> [26.95..33.35s] "โห ดีมากกก!! งั้นใบนี้หนูขอยึดไว้ชงกาแฟพรุ่งนี้เลยนะคะพี่!!"
    # - Shot 6a (S6 0.15..6.75s = 6.60s) -> [33.35..39.95s] "เดี๋ยวนะครับน้องมิน... พัดลมก็ยึด พาวเวอร์แบงค์ก็ยึด รอบนี้จะยึดแก้วพี่อีกเหรอครับ?!"
    # - Shot 6b (S6 6.75..7.92s gently slowed 1.8x -> 2.10s + 0.20s smooth hold = 2.30s) -> [39.95..42.25s]
    #     Live B2B End-Frame [39.95..42.25s] (2.30s) cleanly over sunlit oak tabletop below FORU sage-green tumbler + warm guitar sustain

    total_dur = "42.25"

    filter_complex = ";".join([
        # Shot 1: apply surgical left-edge clean-plate patch strictly during t=5.15..7.00s before scaling
        "[14:v]format=rgba[s1patch]",
        f"[0:v][s1patch]overlay=0:0:enable='between(t,5.15,7.00)',trim=start=0.00:end=6.90,setpts=PTS-STARTPTS,{clean_scale}[v0]",

        # Shots 2..5
        f"[1:v]trim=start=0.15:end=6.85,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0.00:end=7.55,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        f"[3:v]trim=start=0.00:end=5.80,setpts=PTS-STARTPTS,{clean_scale}[v3]",
        f"[4:v]trim=start=0.55:end=6.95,setpts=PTS-STARTPTS,{clean_scale}[v4]",

        # Shot 6: split into 6a (dialogue) and 6b (smooth End-Frame hold)
        "[5:v]split=2[s6_for_a][s6_for_b]",
        f"[s6_for_a]trim=start=0.15:end=6.75,setpts=PTS-STARTPTS,{clean_scale}[v5a]",
        f"[s6_for_b]trim=start=6.75:end=7.92,setpts=1.80*(PTS-STARTPTS),tpad=stop_mode=clone:stop_duration=0.30,trim=start=0:end=2.30,setpts=PTS-STARTPTS,{clean_scale}[v5b]",

        "[v0][v1][v2][v3][v4][v5a][v5b]concat=n=7:v=1:a=0[vbase]",

        # Thai Subtitles (IBM Plex Sans Thai via Chromium HarfBuzz, 2-line balanced QA verified)
        "[7:v]format=rgba,fade=t=in:st=0.05:d=0.08:alpha=1,fade=t=out:st=6.63:d=0.15:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,0.05,6.78)'[vs1]",

        "[8:v]format=rgba,fade=t=in:st=6.98:d=0.08:alpha=1,fade=t=out:st=13.33:d=0.15:alpha=1[sub2]",
        "[vs1][sub2]overlay=0:0:enable='between(t,6.98,13.48)'[vs2]",

        "[9:v]format=rgba,fade=t=in:st=13.68:d=0.08:alpha=1,fade=t=out:st=20.87:d=0.15:alpha=1[sub3]",
        "[vs2][sub3]overlay=0:0:enable='between(t,13.68,21.02)'[vs3]",

        "[10:v]format=rgba,fade=t=in:st=21.23:d=0.08:alpha=1,fade=t=out:st=26.67:d=0.15:alpha=1[sub4]",
        "[vs3][sub4]overlay=0:0:enable='between(t,21.23,26.82)'[vs4]",

        "[11:v]format=rgba,fade=t=in:st=27.03:d=0.08:alpha=1,fade=t=out:st=33.07:d=0.15:alpha=1[sub5]",
        "[vs4][sub5]overlay=0:0:enable='between(t,27.03,33.22)'[vs5]",

        "[12:v]format=rgba,fade=t=in:st=33.43:d=0.08:alpha=1,fade=t=out:st=39.65:d=0.15:alpha=1[sub6]",
        "[vs5][sub6]overlay=0:0:enable='between(t,33.43,39.80)'[vs6]",

        # Live B2B End-Frame fading cleanly at 39.95..42.25s (2.30s) below unobstructed FORU sage-green tumbler
        "[13:v]format=rgba,fade=t=in:st=39.95:d=0.30:alpha=1[endf]",
        "[vs6][endf]overlay=0:0:enable='gte(t,39.95)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad)
        "[6:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Balanced broadcast audio streams (0ms sync, smooth cross-cut fades, zero dead air guitar resolve tail)
        "[0:a]atrim=start=0.00:end=6.90,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.18,afade=t=in:st=0:d=0.03,afade=t=out:st=6.82:d=0.08[a0]",
        "[1:a]atrim=start=0.15:end=6.85,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.25,afade=t=in:st=0:d=0.04,afade=t=out:st=6.62:d=0.08[a1]",
        "[2:a]atrim=start=0.00:end=7.55,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.42,afade=t=in:st=0:d=0.04,afade=t=out:st=7.47:d=0.08[a2]",
        "[3:a]atrim=start=0.00:end=5.80,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.02,afade=t=in:st=0:d=0.04,afade=t=out:st=5.72:d=0.08[a3]",
        "[4:a]atrim=start=0.55:end=6.95,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.28,afade=t=in:st=0:d=0.04,afade=t=out:st=6.32:d=0.08[a4]",
        "[5:a]asplit=2[a5_src_a][a5_src_b]",
        "[a5_src_a]atrim=start=0.15:end=6.75,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.00,afade=t=in:st=0:d=0.04[a5a]",
        "[a5_src_b]atrim=start=6.75:end=7.92,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,atempo=0.50,atrim=0:2.30,volume=1.45,afade=t=out:st=1.55:d=0.75[a5b]",
        "[a0][a1][a2][a3][a4][a5a][a5b]concat=n=7:v=0:a=1,alimiter=limit=0.95[aout]",
    ])

    cmd = [
        FFMPEG, "-y",
        "-i", S1_MP4,             # 0
        "-i", S2_MP4,             # 1
        "-i", S3_MP4,             # 2
        "-i", S4_MP4,             # 3
        "-i", S5_MP4,             # 4
        "-i", S6_MP4,             # 5
        "-loop", "1", "-t", total_dur, "-i", BADGE_PNG,          # 6
        "-loop", "1", "-t", total_dur, "-i", SUB1_PNG,           # 7
        "-loop", "1", "-t", total_dur, "-i", SUB2_PNG,           # 8
        "-loop", "1", "-t", total_dur, "-i", SUB3_PNG,           # 9
        "-loop", "1", "-t", total_dur, "-i", SUB4_PNG,           # 10
        "-loop", "1", "-t", total_dur, "-i", SUB5_PNG,           # 11
        "-loop", "1", "-t", total_dur, "-i", SUB6_PNG,           # 12
        "-loop", "1", "-t", total_dur, "-i", ENDFRAME_PNG,       # 13
        "-loop", "1", "-t", "8.00", "-i", S1_LEFT_CLEAN_PNG,     # 14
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
    print("Rendering EP10 v1 master (42.25s, 6-Shot Insulated Handle Tumbler Comedy WTBT-0010)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_ep10()
