import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep11_pilot_interview")
OV_DIR = EP_DIR / "overlays"

# Verified 0-credit Photorealistic Live-Action Veo 3.1 Lite clips (EP11 Pilot — Bangkok Asoke Dusk Street Interview!)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep11-s1-interview-2026-11-24T05-15-27-543Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep11-s2-answer1-v2-2026-11-24T05-33-38-420Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep11-s3-interviewer-2026-11-24T05-36-09-178Z-1.mp4"
S4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep11-s4-punchline-2026-11-24T05-31-30-841Z-1.mp4"

SUB1_PNG = str(OV_DIR / "ep11_sub1.png")
SUB2_PNG = str(OV_DIR / "ep11_sub2.png")
SUB3_PNG = str(OV_DIR / "ep11_sub3.png")
SUB4_PNG = str(OV_DIR / "ep11_sub4.png")
ENDCARD_PNG = str(OV_DIR / "ep11_endcard.png")

OUT_MP4 = OUT_DIR / "ep11_pilot_interview_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep11_pilot_interview_final.mp4"


def render_ep11():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # 1.07x clean crop removes bottom-right Veo watermark completely
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"
    # Slight 1.11x punch-in crop for Shot 1b (subtle TikTok street-interview jump-cut energy!)
    punch_scale = "scale=1200:2134:flags=lanczos,crop=1080:1920:54:56,fps=24,setsar=1"

    # Timeline (Total = 24.15s, exact 0ms A/V sync, authentic Bangkok street audio, zero stock music):
    # - Shot 1a (S1 video 5.45..7.90s = 2.45s, sealed mouth listening) -> [ 0.00.. 2.45s]
    # - Shot 1b (S4 video 6.00..7.90s = 1.90s, sealed mouth punch-in)  -> [ 2.45.. 4.35s]
    #     Shot 1 Audio: S1 audio 1.35..5.70s (4.35s) "พี่ครับ... เห็นทำโอทีทุกวัน ทำไมไม่ลาออกครับ?"
    # - Shot 2  (S2 0.10..6.95s = 6.85s) -> [ 4.35..11.20s] "จริง ๆ พิมพ์ใบลาออกไว้แล้วครับ... แต่บริษัทเพิ่งแจกแก้วนี้มา น้ำแข็งไม่ละลายสักที เกรงใจเขา"
    # - Shot 3  (S3 0.00..3.10s = 3.10s) -> [11.20..14.30s] Reverse-shot baffled interviewer: "ห๊ะ?! แค่แก้วใบเดียวเนี่ยนะครับ?!"
    # - Shot 4  (S4 0.00..7.55s = 7.55s) -> [14.30..21.85s] "เปล่าครับ... เห็นบริษัทบอกเดือนหน้าจะแจกพาวเวอร์แบงค์ด้วย กะรอรับของให้ครบก่อนค่อยออก" + deadpan stare
    # - EndCard (21.85..24.15s  = 2.30s) -> Hard-cut dark minimalist agency slate (FORU logo reveal + B2B CTA + subtle warm minimalist chime)

    total_dur = "24.15"

    filter_complex = ";".join([
        # Split S1 and S2 so Shot 1 uses 100% verified sealed-mouth listening segments (0.00..4.35s = 4.35s)
        "[0:v]split=2[s1_a][s1_b]",
        "[1:v]split=2[s2_for_1c][s2_for_2]",

        # Video segments (Shot 1 = 0.95 + 2.45 + 0.95 = 4.35s, 100% sealed mouth, unclipped FORU logo!)
        f"[s1_a]trim=start=0.05:end=1.00,setpts=PTS-STARTPTS,{clean_scale}[v0a]",
        f"[s1_b]trim=start=5.45:end=7.90,setpts=PTS-STARTPTS,{clean_scale}[v0b]",
        f"[s2_for_1c]trim=start=6.95:end=7.90,setpts=PTS-STARTPTS,{clean_scale}[v0c]",
        f"[s2_for_2]trim=start=0.10:end=6.95,setpts=PTS-STARTPTS,{clean_scale}[v1]",
        f"[2:v]trim=start=0.00:end=3.10,setpts=PTS-STARTPTS,{clean_scale}[v2]",
        f"[3:v]trim=start=0.00:end=7.55,setpts=PTS-STARTPTS,{clean_scale}[v3]",
        "[8:v]trim=start=0:end=2.30,setpts=PTS-STARTPTS,fps=24,setsar=1,format=yuv420p[vendcard]",

        "[v0a][v0b][v0c][v1][v2][v3][vendcard]concat=n=7:v=1:a=0[vbase]",

        # Modern borderless TikTok/Reels Thai subtitles (IBM Plex Sans Thai via Chromium HarfBuzz, QA verified)
        # No top-left brand box during street interview (0..21.85s) for 100% authentic viral street-interview realism!
        "[4:v]format=rgba,fade=t=in:st=0.08:d=0.06:alpha=1,fade=t=out:st=4.15:d=0.10:alpha=1[sub1]",
        "[vbase][sub1]overlay=0:0:enable='between(t,0.08,4.25)'[vs1]",

        "[5:v]format=rgba,fade=t=in:st=4.43:d=0.06:alpha=1,fade=t=out:st=10.98:d=0.10:alpha=1[sub2]",
        "[vs1][sub2]overlay=0:0:enable='between(t,4.43,11.08)'[vs2]",

        "[6:v]format=rgba,fade=t=in:st=11.24:d=0.05:alpha=1,fade=t=out:st=14.12:d=0.08:alpha=1[sub3]",
        "[vs2][sub3]overlay=0:0:enable='between(t,11.24,14.20)'[vs3]",

        "[7:v]format=rgba,fade=t=in:st=14.38:d=0.06:alpha=1,fade=t=out:st=21.42:d=0.10:alpha=1[sub4]",
        "[vs3][sub4]overlay=0:0:enable='between(t,14.38,21.52)'[vout]",

        # Balanced realistic street-interview audio (NO stock music, clean cross-cuts, subtle dark agency chime on End-Card)
        "[0:a]atrim=start=1.35:end=5.70,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.65,afade=t=in:st=0:d=0.03,afade=t=out:st=4.28:d=0.07[a0]",
        "[1:a]atrim=start=0.10:end=6.95,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.72,afade=t=in:st=0:d=0.04,afade=t=out:st=6.78:d=0.07[a1]",
        "[2:a]atrim=start=0.00:end=3.10,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.40,afade=t=in:st=0:d=0.03,afade=t=out:st=3.03:d=0.07[a2]",
        "[3:a]atrim=start=0.00:end=7.55,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.55,afade=t=in:st=0:d=0.04,afade=t=out:st=7.47:d=0.08[a3]",
        # Subtle warm minimalist agency resonant chord (D4 293.66Hz + A4 440Hz + F#5 739.99Hz soft decay) for End-Card (2.30s)
        "aevalsrc=exprs='(0.065*sin(2*PI*293.66*t)+0.045*sin(2*PI*440.00*t)+0.025*sin(2*PI*587.33*t))*exp(-1.55*t)':s=48000:d=2.30:c=stereo,afade=t=in:st=0:d=0.03,afade=t=out:st=1.65:d=0.65[aend]",

        "[a0][a1][a2][a3][aend]concat=n=5:v=0:a=1,alimiter=limit=0.95[aout]",
    ])

    cmd = [
        FFMPEG, "-y",
        "-i", S1_MP4,             # 0
        "-i", S2_MP4,             # 1
        "-i", S3_MP4,             # 2
        "-i", S4_MP4,             # 3
        "-loop", "1", "-t", total_dur, "-i", SUB1_PNG,     # 4
        "-loop", "1", "-t", total_dur, "-i", SUB2_PNG,     # 5
        "-loop", "1", "-t", total_dur, "-i", SUB3_PNG,     # 6
        "-loop", "1", "-t", total_dur, "-i", SUB4_PNG,     # 7
        "-loop", "1", "-t", "2.50", "-i", ENDCARD_PNG,     # 8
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
    print("Rendering EP11 Pilot master (24.15s, Live-Action Bangkok Dusk Street Interview)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_ep11()
