import subprocess
from pathlib import Path

FFMPEG = r"C:\Users\Unite\flow-mcp\bin\ffmpeg.exe"
OUT_DIR = Path(r"D:\youtube short\forupremium\output")
EP_DIR = Path(r"D:\youtube short\forupremium\episodes\ep12_cctv_powerbank")
OV_DIR = EP_DIR / "overlays"

# Verified 0-credit Live-Action CCTV + Night Security Guard Veo 3.1 Lite clips (EP12 Comedy!)
S1_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep12a-s1-burglar-2026-11-24T06-58-16-186Z-1.mp4"
S2_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep12a-s2-steal-2026-11-24T07-04-06-423Z-1.mp4"
S3_MP4 = r"C:\Users\Unite\flow-mcp\outputs\forupremium\ep12a-s3-guard-2026-11-24T07-07-13-681Z-1.mp4"

CCTV_HUD_PNG = str(OV_DIR / "ep12_cctv_hud.png")
HOOK_PNG = str(OV_DIR / "ep12_hook.png")
GUARD_SUB_PNG = str(OV_DIR / "ep12_guard.png")
ENDCARD_PNG = str(OV_DIR / "ep12_cctv_endcard.png")

OUT_MP4 = OUT_DIR / "ep12_cctv_powerbank_v1.mp4"
FINAL_MP4 = OUT_DIR / "ep12_cctv_powerbank_final.mp4"


def render_ep12_cctv():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    # 1.15x clean crop on Shots 1 & 2 strips BOTH the tiny garbled AI CCTV corner text AND the Veo watermark,
    # letting our razor-sharp custom ep12_cctv_hud.png frame the footage cleanly!
    cctv_scale = "scale=1242:2208:flags=lanczos,crop=1080:1920:81:156,fps=24,setsar=1"
    # 1.07x clean crop on Shot 3 (Security Guard Booth) removes Veo watermark cleanly
    guard_scale = "scale=1156:2054:flags=lanczos,crop=1080:1920:24:32,fps=24,setsar=1"

    # Timeline (Total = 23.60s, exact 0ms A/V sync, zero dead air, zero stock music):
    # - Shot 1 (S1 0.00..7.55s = 7.55s) -> [ 0.00.. 7.55s] Night CCTV: creeps up, shoves silver laptop aside, freezes gasping at glowing white FORU power bank!
    # - Shot 2 (S2 0.35..7.45s = 7.10s) -> [ 7.55..14.65s] Night CCTV: lifts FORU power bank into flashlight, stuffs ONLY power bank in hoodie pocket, sprints away leaving laptop untouched!
    # - Shot 3 (S3 0.15..6.75s = 6.60s) -> [14.65..21.25s] Guard Booth: bewildered Thai guard scratches head: "เดี๋ยวนะ... โน้ตบุ๊กสามหมื่นมันไม่เอา มันเอาแต่พาวเวอร์แบงค์บริษัท?!" + stunned stare!
    # - EndCard (21.25..23.60s = 2.35s) -> Hard cut to Dark Minimalist FORU Agency Slate + subtle deep agency chime!

    total_dur = "23.60"

    filter_complex = ";".join([
        # CCTV Shots 1 & 2 (uniform clean CCTV crop + our authentic REC ● CAM-04 HUD overlay)
        f"[0:v]trim=start=0.00:end=7.55,setpts=PTS-STARTPTS,{cctv_scale}[v0]",
        f"[1:v]trim=start=0.35:end=7.45,setpts=PTS-STARTPTS,{cctv_scale}[v1]",
        "[v0][v1]concat=n=2:v=1:a=0[vcctv_raw]",
        "[3:v]format=rgba[hud]",
        "[vcctv_raw][hud]overlay=0:0[vcctv]",

        # Shot 3 (Live Guard Booth) + Dark Agency End-Card
        f"[2:v]trim=start=0.15:end=6.75,setpts=PTS-STARTPTS,{guard_scale}[v2]",
        "[6:v]trim=start=0:end=2.35,setpts=PTS-STARTPTS,fps=24,setsar=1,format=yuv420p[vendcard]",

        "[vcctv][v2][vendcard]concat=n=3:v=1:a=0[vbase]",

        # Opening CCTV Hook caption (0.15..3.60s) + Guard Punchline subtitle (14.75..20.85s)
        "[4:v]format=rgba,fade=t=in:st=0.15:d=0.12:alpha=1,fade=t=out:st=3.35:d=0.25:alpha=1[hook]",
        "[vbase][hook]overlay=0:0:enable='between(t,0.15,3.60)'[vh1]",

        "[5:v]format=rgba,fade=t=in:st=14.75:d=0.08:alpha=1,fade=t=out:st=20.70:d=0.15:alpha=1[gsub]",
        "[vh1][gsub]overlay=0:0:enable='between(t,14.75,20.85)'[vout]",

        # Crisp authentic sound design (boosted footsteps/scrape/gasp/sprint + balanced guard dialogue + subtle dark agency chord)
        "[0:a]atrim=start=0.00:end=7.55,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=3.10,afade=t=in:st=0:d=0.04,afade=t=out:st=7.47:d=0.08[a0]",
        "[1:a]atrim=start=0.35:end=7.45,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=2.95,afade=t=in:st=0:d=0.04,afade=t=out:st=7.02:d=0.08[a1]",
        "[2:a]atrim=start=0.15:end=6.75,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,volume=1.18,afade=t=in:st=0:d=0.04,afade=t=out:st=6.52:d=0.08[a2]",
        "aevalsrc=exprs='(0.065*sin(2*PI*293.66*t)+0.045*sin(2*PI*440.00*t)+0.025*sin(2*PI*587.33*t))*exp(-1.55*t)':s=48000:d=2.35:c=stereo,afade=t=in:st=0:d=0.03,afade=t=out:st=1.65:d=0.70[aend]",

        "[a0][a1][a2][aend]concat=n=4:v=0:a=1,alimiter=limit=0.95[aout]",
    ])

    cmd = [
        FFMPEG, "-y",
        "-i", S1_MP4,                                      # 0
        "-i", S2_MP4,                                      # 1
        "-i", S3_MP4,                                      # 2
        "-loop", "1", "-t", "15.00", "-i", CCTV_HUD_PNG,   # 3
        "-loop", "1", "-t", total_dur, "-i", HOOK_PNG,     # 4
        "-loop", "1", "-t", total_dur, "-i", GUARD_SUB_PNG,# 5
        "-loop", "1", "-t", "2.50", "-i", ENDCARD_PNG,     # 6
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
    print("Rendering EP12 CCTV Comedy master (23.60s, Night CCTV Burglar + Guard Reaction)...", flush=True)
    subprocess.run(cmd, check=True)
    FINAL_MP4.write_bytes(OUT_MP4.read_bytes())
    print(f"Rendered: {OUT_MP4} ({OUT_MP4.stat().st_size:,} bytes)", flush=True)


if __name__ == "__main__":
    render_ep12_cctv()
