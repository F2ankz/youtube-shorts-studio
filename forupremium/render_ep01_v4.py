import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
V3_DIR = Path(r"D:\youtube short\forupremium\episodes\ep01_rain_umbrella\v3")
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")

# Visual inputs
S1_VID = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v4-s1-min-snap-2026-11-19T12-56-57-214Z-1.mp4"
S1_CLEAN_AUDIO = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v2-s1-snap-2026-11-19T09-40-05-682Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v3-s2-approach-2026-11-19T12-36-34-085Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v2-rain-s1-2026-11-19T09-34-54-434Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v2-s3-snappy-2026-11-19T09-43-46-370Z-1.mp4"

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB_PNG = str(V3_DIR / "overlays" / "ep01_sub1.png")
ENDFRAME_PNG = str(V3_DIR / "overlays" / "ep01_endframe.png")

OUT_MP4 = OUT_DIR / "ep01_rain_umbrella_v4.mp4"
FINAL_MP4 = OUT_DIR / "ep01_rain_umbrella_final.mp4"


def render_v4():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 13.20s):
    # - Shot 1 (S1_VID 0.00..2.45s, audio from S1_CLEAN_AUDIO 0.00..2.45s = pure storm+snap, zero cartoonish scream!)
    # - Shot 2 (S2_MP4 0.00..1.70s) -> [2.45..4.15s]
    # - Shot 3 (S3_MP4 0.00..2.55s) -> [4.15..6.70s]
    # - Shot 4 (S4_MP4 0.00..3.90s) -> [6.70..10.60s] (Dialogue 6.75..9.25s + clean tail, zero AI laugh!)
    # - Shot 5 (End-Frame hold 2.60s) -> [10.60..13.20s]

    filter_complex = ";".join([
        # Video streams (watermark-free clean crop to 1080x1920 @ 24fps)
        f"[0:v]trim=start=0:end=2.45,setpts=PTS-STARTPTS,{clean_scale}[v0]",
        f"[2:v]trim=start=0:end=1.70,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[3:v]trim=start=0:end=2.55,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        f"[4:v]trim=start=0:end=3.90,setpts=PTS-STARTPTS,{clean_scale},tpad=stop_mode=clone:stop_duration=2.60[v34]",
        "[v0][v1][v2][v34]concat=n=4:v=1:a=0[vbase]",

        # Thai Subtitle strictly during Non's dialogue (6.75..9.25s)
        "[6:v]format=rgba,fade=t=in:st=6.75:d=0.12:alpha=1,fade=t=out:st=9.12:d=0.18:alpha=1[sub]",
        "[vbase][sub]overlay=0:0:enable='between(t,6.75,9.32)'[vsub]",

        # B2B End-Frame smoothly fading in at 10.55..13.20s
        "[7:v]format=rgba,fade=t=in:st=10.55:d=0.35:alpha=1[endf]",
        "[vsub][endf]overlay=0:0:enable='gte(t,10.55)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (66,166 with shadow pad) from frame 0 to 13.20s
        "[5:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Audio streams (exact millisecond sync, pure cinematic SFX + clean natural Thai speech!)
        "[1:a]atrim=start=0:end=2.45,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.05,afade=t=out:st=2.38:d=0.07[a0]",
        "[2:a]atrim=start=0:end=1.70,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.05,afade=t=out:st=1.63:d=0.07[a1]",
        "[3:a]atrim=start=0:end=2.55,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.06,afade=t=out:st=2.47:d=0.08[a2]",
        "[4:a]asplit=2[a4_src1][a4_src2]",
        "[a4_src1]atrim=start=0:end=2.48,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.05[a4_speech]",
        "[a4_src2]atrim=start=3.55:end=7.67,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[a4_tail]",
        "[a4_speech][a4_tail]acrossfade=d=0.10:c1=tri:c2=tri,afade=t=out:st=6.00:d=0.50[a34]",
        "[a0][a1][a2][a34]concat=n=4:v=0:a=1[aout]",
    ])

    cmd = [
        FFMPEG, "-y",
        "-i", S1_VID,
        "-i", S1_CLEAN_AUDIO,
        "-i", S2_MP4,
        "-i", S3_MP4,
        "-i", S4_MP4,
        "-loop", "1", "-t", "13.20", "-i", BADGE_PNG,
        "-loop", "1", "-t", "13.20", "-i", SUB_PNG,
        "-loop", "1", "-t", "13.20", "-i", ENDFRAME_PNG,
        "-filter_complex", filter_complex,
        "-map", "[vout]",
        "-map", "[aout]",
        "-t", "13.20",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        "-loglevel", "error",
        str(OUT_MP4),
    ]
    print("Rendering EP01 v4 master (13.20s, Min's own umbrella breaks, clean audio, full branding)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_v4()
