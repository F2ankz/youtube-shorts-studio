import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep12_english_powerbank")
OV_DIR = EP_DIR / "overlays"

# Verified 0-credit Photorealistic Veo 3.1 Lite clips (EP12: Viral English with FORU Power Banks!)
C1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep12-c1-this-that-2026-11-24T06-28-30-364Z-1.mp4"
C2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep12-c2-these-those-2026-11-24T06-34-36-070Z-1.mp4"
C3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep12-c3-one-both-2026-11-24T06-38-13-979Z-1.mp4"
C4_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep12-c4-all-none-2026-11-24T06-40-49-030Z-1.mp4"

ENDCARD_PNG = str(OV_DIR / "ep12_endcard.png")
OUT_MP4 = OUT_DIR / "ep12_english_powerbank_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep12_english_powerbank_final.mp4"


def render_ep12():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    clean_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"
    total_dur = "22.50"

    # Exact 12-beat viral timing (22.50s total, 0ms A/V sync, zero dead air):
    #  1. [ 0.00.. 1.75s] This          (C1 0.00..1.75s = 1.75s)
    #  2. [ 1.75.. 3.95s] That          (C1 3.70..5.90s = 2.20s)
    #  3. [ 3.95.. 7.05s] These         (C2 0.45..3.55s = 3.10s)
    #  4. [ 7.05.. 9.05s] Those         (C2 5.15..7.15s = 2.00s)
    #  5. [ 9.05..10.50s] This one      (C3 0.00..1.45s = 1.45s)
    #  6. [10.50..12.25s] The other one (C3 2.65..4.40s = 1.75s)
    #  7. [12.25..13.50s] Both          (C3 4.40..5.65s = 1.25s)
    #  8. [13.50..15.30s] Either one    (C3 5.85..7.65s = 1.80s)
    #  9. [15.30..16.50s] All of them   (C4 V=1.40..2.60s / A=0.00..1.20s = 1.20s)
    # 10. [16.50..17.50s] The others    (C4 V=2.85..3.85s / A=1.20..2.20s = 1.00s)
    # 11. [17.50..18.60s] None of them  (C4 V=4.45..5.55s / A=2.20..3.30s = 1.10s)
    # 12. [18.60..20.25s] See you next! (C4 V=6.00..7.65s / A=3.30..4.95s = 1.65s)
    # 13. [20.25..22.50s] Dark Agency End-Card (2.25s + C4 upbeat outro A=5.10..7.35s)

    filters = [
        # Split source video streams
        "[0:v]split=2[c1v1][c1v2]",
        "[1:v]split=2[c2v1][c2v2]",
        "[2:v]split=4[c3v1][c3v2][c3v3][c3v4]",
        "[3:v]split=4[c4v1][c4v2][c4v3][c4v4]",

        f"[c1v1]trim=start=0.00:end=1.75,setpts=PTS-STARTPTS,{clean_scale}[v01]",
        f"[c1v2]trim=start=3.70:end=5.90,setpts=PTS-STARTPTS,{clean_scale}[v02]",
        f"[c2v1]trim=start=0.45:end=3.55,setpts=PTS-STARTPTS,{clean_scale}[v03]",
        f"[c2v2]trim=start=5.15:end=7.15,setpts=PTS-STARTPTS,{clean_scale}[v04]",
        f"[c3v1]trim=start=0.00:end=1.45,setpts=PTS-STARTPTS,{clean_scale}[v05]",
        f"[c3v2]trim=start=2.65:end=4.40,setpts=PTS-STARTPTS,{clean_scale}[v06]",
        f"[c3v3]trim=start=4.40:end=5.65,setpts=PTS-STARTPTS,{clean_scale}[v07]",
        f"[c3v4]trim=start=5.85:end=7.65,setpts=PTS-STARTPTS,{clean_scale}[v08]",
        f"[c4v1]trim=start=1.40:end=2.60,setpts=PTS-STARTPTS,{clean_scale}[v09]",
        f"[c4v2]trim=start=2.85:end=3.85,setpts=PTS-STARTPTS,{clean_scale}[v10]",
        f"[c4v3]trim=start=4.45:end=5.55,setpts=PTS-STARTPTS,{clean_scale}[v11]",
        f"[c4v4]trim=start=6.00:end=7.65,setpts=PTS-STARTPTS,{clean_scale}[v12]",
        "[16:v]trim=start=0:end=2.25,setpts=PTS-STARTPTS,fps=24,setsar=1,format=yuv420p[vend]",

        "[v01][v02][v03][v04][v05][v06][v07][v08][v09][v10][v11][v12][vend]concat=n=13:v=1:a=0[vbase]",
    ]

    # Overlay 12 dual-language pop-up word PNGs (inputs 4..15)
    windows = [
        (4,  0.02,  1.72),  # This
        (5,  2.30,  3.92),  # That
        (6,  4.10,  7.00),  # These
        (7,  7.30,  9.00),  # Those
        (8,  9.08, 10.46),  # This one
        (9, 10.54, 12.20),  # The other one
        (10, 12.28, 13.46), # Both
        (11, 13.54, 15.24), # Either one
        (12, 15.32, 16.46), # All of them
        (13, 16.52, 17.46), # The others
        (14, 17.52, 18.56), # None of them
        (15, 18.62, 20.20), # See you next time!
    ]
    prev = "[vbase]"
    for idx, (inp, t0, t1) in enumerate(windows, start=1):
        out_lbl = "[vout]" if idx == len(windows) else f"[vw{idx:02d}]"
        filters.append(f"[{inp}:v]format=rgba[w{idx:02d}]")
        filters.append(f"{prev}[w{idx:02d}]overlay=0:0:enable='between(t,{t0:.2f},{t1:.2f})'{out_lbl}")
        prev = out_lbl

    # Audio splits & balanced loudness
    filters.extend([
        "[0:a]asplit=2[c1a1][c1a2]",
        "[1:a]asplit=2[c2a1][c2a2]",
        "[2:a]asplit=4[c3a1][c3a2][c3a3][c3a4]",
        "[3:a]asplit=5[c4a1][c4a2][c4a3][c4a4][c4a5]",

        "[c1a1]atrim=start=0.00:end=1.75,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=2.25,afade=t=in:st=0:d=0.02,afade=t=out:st=1.70:d=0.05[a01]",
        "[c1a2]atrim=start=3.70:end=5.90,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=2.25,afade=t=in:st=0:d=0.03,afade=t=out:st=2.15:d=0.05[a02]",
        "[c2a1]atrim=start=0.45:end=3.55,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=2.15,afade=t=in:st=0:d=0.03,afade=t=out:st=3.05:d=0.05[a03]",
        "[c2a2]atrim=start=5.15:end=7.15,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=2.15,afade=t=in:st=0:d=0.03,afade=t=out:st=1.95:d=0.05[a04]",
        "[c3a1]atrim=start=0.00:end=1.45,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.90,afade=t=in:st=0:d=0.02,afade=t=out:st=1.40:d=0.05[a05]",
        "[c3a2]atrim=start=2.65:end=4.40,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.90,afade=t=in:st=0:d=0.03,afade=t=out:st=1.70:d=0.05[a06]",
        "[c3a3]atrim=start=4.40:end=5.65,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.90,afade=t=in:st=0:d=0.03,afade=t=out:st=1.20:d=0.05[a07]",
        "[c3a4]atrim=start=5.85:end=7.65,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.90,afade=t=in:st=0:d=0.03,afade=t=out:st=1.75:d=0.05[a08]",
        "[c4a1]atrim=start=0.00:end=1.20,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.95,afade=t=in:st=0:d=0.02,afade=t=out:st=1.16:d=0.04[a09]",
        "[c4a2]atrim=start=1.20:end=2.20,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.95,afade=t=in:st=0:d=0.02,afade=t=out:st=0.96:d=0.04[a10]",
        "[c4a3]atrim=start=2.20:end=3.30,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.95,afade=t=in:st=0:d=0.02,afade=t=out:st=1.06:d=0.04[a11]",
        "[c4a4]atrim=start=3.30:end=4.95,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.95,afade=t=in:st=0:d=0.02,afade=t=out:st=1.60:d=0.05[a12]",
        "[c4a5]atrim=start=5.10:end=7.35,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=2.60,afade=t=in:st=0:d=0.06,afade=t=out:st=1.45:d=0.80[aend]",

        "[a01][a02][a03][a04][a05][a06][a07][a08][a09][a10][a11][a12][aend]concat=n=13:v=0:a=1,alimiter=limit=0.95[aout]",
    ])

    cmd = [FFMPEG, "-y", "-i", C1_MP4, "-i", C2_MP4, "-i", C3_MP4, "-i", C4_MP4]
    for i in range(1, 13):
        cmd.extend(["-loop", "1", "-t", total_dur, "-i", str(OV_DIR / f"ep12_w{i:02d}.png")])
    cmd.extend(["-loop", "1", "-t", "2.50", "-i", ENDCARD_PNG])

    cmd.extend([
        "-filter_complex", ";".join(filters),
        "-map", "[vout]",
        "-map", "[aout]",
        "-t", total_dur,
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart",
        "-loglevel", "error",
        str(OUT_MP4),
    ])

    print("Rendering EP12 master (22.50s, 12-Beat Viral English with FORU Power Banks)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_ep12()
