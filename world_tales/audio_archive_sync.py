"""
Syncs master episode WAV files (`public/audio/*.wav`) <-> compact 320kbps 48kHz stereo MP3 (`public/audio_mp3/*.mp3`)
so the entire 13-episode audio master library fits cleanly in Git (~75 MB instead of 363 MB)
and restores automatically in seconds on any cloned machine (even with minimal Remotion FFmpeg)!

Usage:
  python audio_archive_sync.py --pack     # Encode public/audio/*.wav -> public/audio_mp3/*.mp3
  python audio_archive_sync.py --restore  # Decode public/audio_mp3/*.mp3 -> public/audio/*.wav (skips existing)
"""

import argparse
import subprocess
from pathlib import Path
from thai_tts_articulator import FFMPEG

PROJ = Path(__file__).resolve().parent
WAV_DIR = PROJ / "public" / "audio"
MP3_DIR = PROJ / "public" / "audio_mp3"


def pack_wavs():
    MP3_DIR.mkdir(parents=True, exist_ok=True)
    for wav in sorted(WAV_DIR.glob("*.wav")):
        mp3 = MP3_DIR / f"{wav.stem}.mp3"
        if mp3.exists() and mp3.stat().st_mtime >= wav.stat().st_mtime:
            print(f"[SKIP] Up-to-date: {mp3.name}")
            continue
        subprocess.run(
            [
                FFMPEG, "-y", "-i", str(wav),
                "-c:a", "libmp3lame", "-b:a", "320k", "-ar", "48000", "-ac", "2",
                str(mp3),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        print(f"[PACKED] {wav.name} -> {mp3.name} ({mp3.stat().st_size / 1048576:.2f} MB)")


def restore_wavs():
    WAV_DIR.mkdir(parents=True, exist_ok=True)
    for mp3 in sorted(MP3_DIR.glob("*.mp3")):
        wav = WAV_DIR / f"{mp3.stem}.wav"
        if wav.exists() and wav.stat().st_size > 100_000:
            continue
        subprocess.run(
            [
                FFMPEG, "-y", "-i", str(mp3),
                "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2",
                str(wav),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        print(f"[RESTORED] {mp3.name} -> {wav.name}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--pack", action="store_true")
    ap.add_argument("--restore", action="store_true")
    args = ap.parse_args()
    if args.pack:
        pack_wavs()
    else:
        restore_wavs()
