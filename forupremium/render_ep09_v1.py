import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep09_powerbank")
OV_DIR = EP_DIR / "overlays"
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Verified 0-credit Veo 3.1 Lite clips (EP09: Built-in Cable Power Bank PWRB-0005 — 6-Shot Sitcom Comedy!)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep09-s1-battery-2026-11-23T04-31-05-979Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep09-s2-pb-hero-2026-11-23T04-34-37-897Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep09-s3-nocable-2026-11-23T04-37-11-420Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep09-s4-builtin-2026-11-23T04-41-05-145Z-1.mp4"
S5_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep09-s5-relief-2026-11-23T04-44-37-122Z-1.mp4"
S6_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep09-s6-punchline-2026-11-23T04-50-46-408Z-1.mp4"

# Feathered clean oak tabletop patch (720x1280) removing duplicate front powerbank in Shot 6 seamlessly
S6_DESK_CLEAN_PNG = str(OV_DIR / "s6_desk_clean_720x1280.png")

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB1_PNG = str(OV_DIR / "ep09_sub1.png")
SUB2_PNG = str(OV_DIR / "ep09_sub2.png")
SUB3_PNG = str(OV_DIR / "ep09_sub3.png")
SUB4_PNG = str(OV_DIR / "ep09_sub4.png")
SUB5_PNG = str(OV_DIR / "ep09_sub5.png")
SUB6_PNG = str(OV_DIR / "ep09_sub6.png")
ENDFRAME_PNG = str(OV_DIR / "ep09_endframe.png")

OUT_MP4 = OUT_DIR / "ep09_powerbank_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep09_powerbank_final.mp4"


def render_ep09():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # 1.07x clean crop removes bottom-right Veo watermark completely
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 36.00s, exact 0ms A/V sync, zero dead air):
    # - Shot 1 (S1 0.20..5.15s = 4.95s) -> [ 0.00.. 4.95s] "ว้าย!! แบตเหลือ 1%!! บอสกำลังทักมาตามงานพอดีเลย!"
    # - Shot 2 (S2 0.00..5.15s = 5.15s) -> [ 4.95..10.10s] "ใจเย็นครับ! อะ เอาพาวเวอร์แบงค์พี่ไปชาร์จก่อนเลย"
    # - Shot 3 (S3 0.15..7.15s = 7.00s) -> [10.10..17.10s] "ขอบคุณค่ะพี่... แต่หนูลืมเอาสายชาร์จมา!! จบแล้วชีวิตหนู!!"
    # - Shot 4 (S4 0.00..4.70s = 4.70s) -> [17.10..21.80s] "ฮ่า ๆ ไม่ต้องใช้สายแยกครับ... รุ่นนี้มันมีสายชาร์จในตัว!"
    # - Shot 5 (S5 0.00..5.05s = 5.05s) -> [21.80..26.85s] "โอ้โห!! เสียบปุ๊บเข้าปั๊บ!! รอดตายแล้วค่ะพี่!!"
    # - Shot 6a (S6 0.00..6.65s = 6.65s) -> [26.85..33.50s] "รีบตอบบอสเลยครับ... อ้อ แล้วรอบนี้ห้ามยึดพาวเวอร์แบงค์พี่นะ!"
    # - Shot 6b (S6 6.65..7.90s gently slowed 1.6x -> 2.00s + 0.50s smooth hold = 2.50s) -> [33.50..36.00s]
    #     Live B2B End-Frame [33.55..36.00s] (2.45s) cleanly over sunlit oak tabletop below FORU power bank + warm guitar sustain

    total_dur = "36.00"

    filter_complex = ";".join([
        # Video segments 1..5
        f"[0:v]trim=start=0.20:end=5.15,setpts=PTS-STARTPTS,{clean_scale}[v0]",
        f"[1:v]trim=start=0.00:end=5.15,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0.15:end=7.15,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        f"[3:v]trim=start=0.00:end=4.70,setpts=PTS-STARTPTS,{clean_scale}[v3]",
        f"[4:v]trim=start=0.00:end=5.05,setpts=PTS-STARTPTS,{clean_scale}[v4]",

        # Shot 6: apply feathered clean oak desk patch BEFORE scaling, then split into 6a (normal) & 6b (dreamy slow tail for End-Frame)
        "[14:v]format=rgba[deskpatch]",
        "[5:v][deskpatch]overlay=0:0,split=2[s6_for_a][s6_for_b]",
        f"[s6_for_a]trim=start=0.00:end=6.65,setpts=PTS-STARTPTS,{clean_scale}[v5a]",
        f"[s6_for_b]trim=start=6.65:end=7.90,setpts=1.60*(PTS-STARTPTS),tpad=stop_mode=clone:stop_duration=0.50,trim=start=0:end=2.50,setpts=PTS-STARTPTS,{clean_scale}[v5b]",

        "[v0][v1][v2][v3][v4][v5a][v5b]concat=n=7:v=1:a=0[vbase]",

        # Thai Subtitles (IBM Plex Sans Thai via Chromium HarfBuzz, QA verified)
        "[7:v]format=rgba,fade=t=in:st=0.08:d=0.08:alpha=1,fade=t=out:st=4.70:d=0.15:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,0.08,4.85)'[vs1]",

        "[8:v]format=rgba,fade=t=in:st=5.02:d=0.08:alpha=1,fade=t=out:st=9.70:d=0.15:alpha=1[sub2]",
        "[vs1][sub2]overlay=0:0:enable='between(t,5.02,9.85)'[vs2]",

        "[9:v]format=rgba,fade=t=in:st=10.18:d=0.08:alpha=1,fade=t=out:st=16.40:d=0.15:alpha=1[sub3]",
        "[vs2][sub3]overlay=0:0:enable='between(t,10.18,16.55)'[vs3]",

        "[10:v]format=rgba,fade=t=in:st=17.18:d=0.08:alpha=1,fade=t=out:st=21.47:d=0.15:alpha=1[sub4]",
        "[vs3][sub4]overlay=0:0:enable='between(t,17.18,21.62)'[vs4]",

        "[11:v]format=rgba,fade=t=in:st=21.88:d=0.08:alpha=1,fade=t=out:st=26.60:d=0.15:alpha=1[sub5]",
        "[vs4][sub5]overlay=0:0:enable='between(t,21.88,26.75)'[vs5]",

        "[12:v]format=rgba,fade=t=in:st=26.95:d=0.08:alpha=1,fade=t=out:st=33.25:d=0.15:alpha=1[sub6]",
        "[vs5][sub6]overlay=0:0:enable='between(t,26.95,33.40)'[vs6]",

        # Live B2B End-Frame smoothly fading in at 33.55..36.00s (2.45s) cleanly over sunlit oak desk
        "[13:v]format=rgba,fade=t=in:st=33.55:d=0.35:alpha=1[endf]",
        "[vs6][endf]overlay=0:0:enable='gte(t,33.55)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad)
        "[6:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Balanced broadcast audio streams (0ms sync, smooth cross-cut fades, dreamy guitar resolve tail with zero dead air)
        "[0:a]atrim=start=0.20:end=5.15,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.18,afade=t=in:st=0:d=0.03,afade=t=out:st=4.87:d=0.08[a0]",
        "[1:a]atrim=start=0.00:end=5.15,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.08,afade=t=in:st=0:d=0.04,afade=t=out:st=5.07:d=0.08[a1]",
        "[2:a]atrim=start=0.15:end=7.15,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.35,afade=t=in:st=0:d=0.04,afade=t=out:st=6.92:d=0.08[a2]",
        "[3:a]atrim=start=0.00:end=4.70,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=0.98,afade=t=in:st=0:d=0.04,afade=t=out:st=4.62:d=0.08[a3]",
        "[4:a]atrim=start=0.00:end=5.05,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.05,afade=t=in:st=0:d=0.04,afade=t=out:st=4.97:d=0.08[a4]",
        "[5:a]asplit=2[a5_src_a][a5_src_b]",
        "[a5_src_a]atrim=start=0.00:end=6.65,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.02,afade=t=in:st=0:d=0.04[a5a]",
        "[a5_src_b]atrim=start=6.65:end=7.90,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,atempo=0.50,atrim=0:2.50,volume=1.18,afade=t=out:st=1.75:d=0.75[a5b]",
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
        "-loop", "1", "-t", "8.00", "-i", S6_DESK_CLEAN_PNG,     # 14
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
    print("Rendering EP09 v1 master (36.00s, 6-Shot Built-in Cable Power Bank Comedy PWRB-0005)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_ep09()
