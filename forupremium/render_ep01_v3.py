import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
V3_DIR = Path(r"D:\youtube short\forupremium\episodes\ep01_rain_umbrella\v3")
BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")
FONTS_DIR = BRAND_DIR / "fonts"

S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v2-s1-snap-2026-11-19T09-40-05-682Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v3-s2-approach-2026-11-19T12-36-34-085Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v2-rain-s1-2026-11-19T09-34-54-434Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep01v2-s3-snappy-2026-11-19T09-43-46-370Z-1.mp4"

BADGE_PNG = str(BRAND_DIR / "foru_overlay_badge.png")
SUB_PNG = str(V3_DIR / "overlays" / "ep01_sub1.png")
ENDFRAME_PNG = str(V3_DIR / "overlays" / "ep01_endframe.png")

OUT_MP4 = OUT_DIR / "ep01_rain_umbrella_v3.mp4"
FINAL_MP4 = OUT_DIR / "ep01_rain_umbrella_final.mp4"
THUMB_JPG = OUT_DIR / "ep01_rain_umbrella_v3_thumb.jpg"


def render_v3():
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    # Clean 1.07x scale & top-left/center-safe crop to 1080x1920 eliminates the tiny bottom-right 'Veo' watermark
    # completely with zero blur patches and zero distortion, while preserving heads, hands, and umbrella logos!
    # 720*1.07 = 770 -> crop 720x1280 at x=16, y=20 -> scale 1080x1920 (equivalently scale=1156:2054, crop=1080:1920:24:32)
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 12.50s):
    # - Shot 1 (S1): 0.00 -> 1.75s (1.75s) — cheap clear umbrella snaps in two & flies off
    # - Shot 2 (S2): 0.00 -> 1.70s (1.70s) -> [1.75..3.45s] — Min checks watch + Non pops compact cream umbrella (match-on-action!)
    # - Shot 3 (S3): 0.00 -> 2.55s (2.55s) -> [3.45..6.00s] — wide FORU umbrella open dry over Min, crisp logo reveal
    # - Shot 4 (S4): 0.00 -> 3.90s (3.90s) -> [6.00..9.90s] — straight handle handoff + "เอาไปใช้ก่อน ร่มอันนี้เอาอยู่" (ZERO AI laugh!)
    # - Shot 5 (End-Frame): smooth 2.60s hold of Shot 4's clean 3.90s warm smile frame -> [9.90..12.50s] with smooth fade-in B2B CTA overlay
    #
    # Audio precision for Shot 4 + Shot 5 (6.50s total from 6.00..12.50s):
    # - Speech segment: S4 audio 0.00 -> 2.48s ("เอาไปใช้ก่อน ร่มอันนี้เอาอยู่", stops cleanly BEFORE 2.55s AI laugh!)
    # - Clean ambient tail: S4 audio 3.55 -> 7.67s (4.12s of pure warm guitar + soothing rain with ZERO laugh!)
    # - Crossfade speech (2.48s) + clean tail (4.12s) with d=0.10s -> exact 6.50s (matching 3.90s Shot 4 + 2.60s Shot 5!)

    filter_complex = ";".join([
        # Video streams trimmed & cleanly cropped watermark-free
        f"[0:v]trim=start=0:end=1.75,setpts=PTS-STARTPTS,{clean_scale}[v0]",
        f"[1:v]trim=start=0:end=1.70,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0:end=2.55,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        f"[3:v]trim=start=0:end=3.90,setpts=PTS-STARTPTS,{clean_scale},tpad=stop_mode=clone:stop_duration=2.60[v34]",
        "[v0][v1][v2][v34]concat=n=4:v=1:a=0[vbase]",

        # Subtitle overlay active strictly during Non's dialogue (6.08s .. 8.55s) with crisp 0.12s fade in/out
        "[5:v]format=rgba,fade=t=in:st=6.05:d=0.12:alpha=1,fade=t=out:st=8.45:d=0.18:alpha=1[sub]",
        "[vbase][sub]overlay=0:0:enable='between(t,6.05,8.65)'[vsub]",

        # B2B End-Frame overlay rising smoothly at 9.85s..12.50s
        "[6:v]format=rgba,fade=t=in:st=9.85:d=0.35:alpha=1[endf]",
        "[vsub][endf]overlay=0:0:enable='gte(t,9.85)'[vend]",

        # Official FORU Brand Overlay locked top-left at visual x=80, y=180 (badge image has 14px shadow padding -> 66,166)
        # Active from frame 0 to the final frame (0.00 .. 12.50s)
        "[4:v]format=rgba[badge]",
        "[vend][badge]overlay=66:166[vout]",

        # Audio streams (exact millisecond sync, zero AI laugh!)
        "[0:a]atrim=start=0:end=1.75,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.05,afade=t=out:st=1.68:d=0.07[a0]",
        "[1:a]atrim=start=0:end=1.70,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.05,afade=t=out:st=1.63:d=0.07[a1]",
        "[2:a]atrim=start=0:end=2.55,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.06,afade=t=out:st=2.47:d=0.08[a2]",
        # Shot 4 dialogue (0.00..2.48s) + clean guitar/rain bed from 3.55..7.67s -> acrossfade 0.10s -> 6.50s exact!
        "[3:a]asplit=2[a3_src1][a3_src2]",
        "[a3_src1]atrim=start=0:end=2.48,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:st=0:d=0.05[a3_speech]",
        "[a3_src2]atrim=start=3.55:end=7.67,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[a3_tail]",
        "[a3_speech][a3_tail]acrossfade=d=0.10:c1=tri:c2=tri,afade=t=out:st=6.00:d=0.50[a34]",
        "[a0][a1][a2][a34]concat=n=4:v=0:a=1[aout]",
    ])

    cmd = [
        FFMPEG, "-y",
        "-i", S1_MP4,
        "-i", S2_MP4,
        "-i", S3_MP4,
        "-i", S4_MP4,
        "-loop", "1", "-t", "12.50", "-i", BADGE_PNG,
        "-loop", "1", "-t", "12.50", "-i", SUB_PNG,
        "-loop", "1", "-t", "12.50", "-i", ENDFRAME_PNG,
        "-filter_complex", filter_complex,
        "-map", "[vout]",
        "-map", "[aout]",
        "-t", "12.50",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        "-loglevel", "error",
        str(OUT_MP4),
    ]
    print("Rendering EP01 v3 master (12.50s, 1080x1920, watermark-free, full branding)...", flush=True)
    subprocess.run(cmd, check=True)
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)

    # Copy to final master slot
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())

    # Build clean honest Thumbnail per Section 10 #13 ("ฝนเทหนัก... ร่มเดียวที่รอด" + top-left FORU badge)
    base = Image.open(r"D:\youtube short\forupremium\episodes\ep01_rain_umbrella\v2\forupremium_ep01v2_s2_1630.jpg").convert("RGBA")
    base = base.resize((1080, 1920), Image.Resampling.LANCZOS)
    badge = Image.open(BADGE_PNG).convert("RGBA")
    base.alpha_composite(badge, (66, 166))

    # Smooth translucent forest-green bottom gradient via separate RGBA layer + clean punchy title inside Safe Zone
    grad_layer = Image.new("RGBA", (1080, 1920), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(grad_layer)
    for y in range(1180, 1920):
        a = int(225 * ((y - 1180) / 740.0) ** 1.25)
        gdraw.line([(0, y), (1080, y)], fill=(18, 36, 25, a))
    base.alpha_composite(grad_layer)
    draw = ImageDraw.Draw(base)

    f_big = ImageFont.truetype(str(FONTS_DIR / "Prompt-Bold.ttf"), 74)
    f_sub = ImageFont.truetype(str(FONTS_DIR / "Prompt-SemiBold.ttf"), 40)
    t1 = "ฝนเทหนัก..."
    t2 = "ร่มเดียวที่รอด"
    for text, font, y, color in [
        (t1, f_big, 1385, (255, 253, 248, 255)),
        (t2, f_big, 1472, (245, 224, 175, 255)),
        ("เปลี่ยนเป็นโลโก้บริษัทคุณได้", f_sub, 1585, (235, 242, 236, 245)),
    ]:
        bb = draw.textbbox((0, 0), text, font=font)
        tw = bb[2] - bb[0]
        x = (1080 - tw) // 2 - bb[0]
        draw.text((x, y + 4), text, font=font, fill=(0, 0, 0, 175))
        draw.text((x, y), text, font=font, fill=color)

    base.convert("RGB").save(THUMB_JPG, quality=94)
    print(f"Saved thumbnail: {THUMB_JPG}", flush=True)


if __name__ == "__main__":
    render_v3()
