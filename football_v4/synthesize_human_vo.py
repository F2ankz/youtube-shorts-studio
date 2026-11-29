"""
Synthesizes single-take human commentary for all 20 @Ferrywill1 Shorts using:
- Gemini 3.8 Flash TTS + custom Voice Design persona (voice_kts3uu188d7x)
- GEMINI_NATURAL_AF warm studio podcast EQ + outer-edge silence trim
- Gemini 3.5 Transcribe verbatim word-level timestamps synced to the mastered WAV
"""

import base64
import hashlib
import json
import os
import re
import subprocess
import time
import wave
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import requests

from ferrywill20_manifest import FERRYWILL_20_EPISODES

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
ROOT = Path(r"d:\youtube short\football_v4")
VO_DIR = ROOT / "human_vo"
VO_DIR.mkdir(parents=True, exist_ok=True)

GEMINI_NATURAL_AF = (
    "highpass=f=75,"
    "equalizer=f=240:t=q:w=1.2:g=-1.4,"
    "equalizer=f=3800:t=q:w=1.1:g=1.5,"
    "acompressor=threshold=-18dB:ratio=2.0:attack=12:release=120:makeup=1.6"
)

PROPER_FIXES = {
    "messi": "Messi",
    "messi's": "Messi's",
    "barcelona": "Barcelona",
    "barcelona's": "Barcelona's",
    "jordi": "Jordi",
    "alba": "Alba",
    "alba,": "Alba,",
    "luis": "Luis",
    "suarez": "Suárez",
    "coutinho": "Coutinho",
    "spurs'": "Spurs'",
    "spurs": "Spurs",
    "luiz": "Luiz",
    "felipe": "Felipe",
    "felipe's": "Felipe's",
    "joaquin": "Joaquín",
    "correa": "Correa",
    "correa's": "Correa's",
    "zlatan": "Zlatan",
    "dacourt": "Dacourt",
    "buffon": "Buffon",
    "juventus": "Juventus",
    "carvajal": "Carvajal",
    "cristiano": "Cristiano",
    "ronaldo": "Ronaldo",
    "ronaldo.": "Ronaldo.",
    "zidane": "Zidane",
    "erling": "Erling",
    "haaland": "Haaland",
    "bundesliga": "Bundesliga",
    "mario": "Mario",
    "balotelli": "Balotelli",
    "spain.": "Spain.",
    "spain": "Spain",
    "sergio": "Sergio",
    "ramos": "Ramos",
    "world": "World",
    "cup,": "Cup,",
    "cup": "Cup",
    "germany": "Germany",
    "toni": "Toni",
    "kroos": "Kroos",
    "marco": "Marco",
    "reus": "Reus",
    "champions": "Champions",
    "league": "League",
    "dimitri": "Dimitri",
    "oberlin": "Oberlin",
    "harry": "Harry",
    "kane's": "Kane's",
    "kane": "Kane",
    "inter": "Inter",
    "milan.": "Milan.",
    "milan": "Milan",
    "lionel": "Lionel",
    "ajax.": "Ajax.",
    "ajax": "Ajax",
    "tv": "TV",
    "lewandowski": "Lewandowski",
    "david": "David",
    "beckham": "Beckham",
    "roberto": "Roberto",
    "carlos": "Carlos",
}


def load_api_key() -> str:
    env_p = Path(r"d:\youtube short\world_tales\.env")
    for line in env_p.read_text(encoding="utf-8").splitlines():
        if "=" in line and not line.strip().startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
    return os.environ["GEMINI_API_KEY"]


def load_voice_id() -> str:
    prof = json.loads((ROOT / "english_voice_profile.json").read_text(encoding="utf-8"))
    return prof["voice"]


def polish_wav_and_trim(raw_wav: Path, final_wav: Path) -> float:
    eq_tmp = final_wav.with_suffix(".eq_tmp.wav")
    subprocess.run(
        [
            FFMPEG, "-y", "-i", str(raw_wav),
            "-af", GEMINI_NATURAL_AF,
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le",
            str(eq_tmp),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    with wave.open(str(eq_tmp), "rb") as wf:
        raw_bytes = wf.readframes(wf.getnframes())
    eq_tmp.unlink(missing_ok=True)
    arr = np.frombuffer(raw_bytes, dtype=np.int16).astype(np.float32) / 32768.0
    if arr.size == 0:
        raise RuntimeError(f"Empty audio in {raw_wav}")

    # Trim outer leading/trailing silence while keeping natural breath attacks intact
    win = int(0.02 * SR)
    abs_a = np.abs(arr)
    env = np.convolve(abs_a, np.ones(win, dtype=np.float32) / win, mode="same")
    idx = np.where(env > 0.008)[0]
    if idx.size > 0:
        s0 = max(0, int(idx[0]) - int(0.05 * SR))
        s1 = min(arr.size, int(idx[-1]) + int(0.12 * SR))
        arr = arr[s0:s1]

    # Peak normalize gently to -1.5 dBFS (0.84) with 15ms micro-fades
    peak = float(np.max(np.abs(arr)))
    if peak > 1e-4:
        arr = arr * (0.84 / peak)
    fade = min(int(0.015 * SR), arr.size // 8)
    if fade > 4:
        arr[:fade] *= np.linspace(0.0, 1.0, fade, dtype=np.float32)
        arr[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)

    pcm16 = np.clip(arr * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(final_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())
    return round(arr.size / SR, 3)


def parse_offset_s(val: str) -> float:
    return float(str(val).rstrip("s"))


def fix_word_casing(words: list[dict]) -> list[dict]:
    cleaned = []
    cap_next = True
    for w in words:
        txt = w["text"].strip()
        if not txt:
            continue
        low = txt.lower()
        if low in PROPER_FIXES:
            txt = PROPER_FIXES[low]
        else:
            bare = re.sub(r"^[^a-z0-9']+|[^a-z0-9']+$", "", low)
            if bare in PROPER_FIXES:
                prefix = txt[: txt.lower().find(bare)]
                suffix = txt[txt.lower().find(bare) + len(bare) :]
                txt = prefix + PROPER_FIXES[bare] + suffix
            elif cap_next and txt[0].isalpha():
                txt = txt[0].upper() + txt[1:]
        if low == "i" or low.startswith("i'"):
            txt = "I" + txt[1:]
        cap_next = txt.endswith((".", "!", "?"))
        cleaned.append({
            "word": txt,
            "start": round(w["start"], 3),
            "end": round(max(w["start"] + 0.06, w["end"]), 3),
        })
    return cleaned


def synth_one(ep: dict, api_key: str, voice_id: str):
    ep_id = ep["ep_id"]
    script = ep["tts_script"]
    style = ep["tts_style"]
    sig = hashlib.sha256(f"{voice_id}|{style}|{script}".encode("utf-8")).hexdigest()[:16]

    raw_wav = VO_DIR / f"{ep_id}_raw.wav"
    master_wav = VO_DIR / f"{ep_id}.wav"
    meta_json = VO_DIR / f"{ep_id}_words.json"

    if master_wav.exists() and meta_json.exists():
        old = json.loads(meta_json.read_text(encoding="utf-8"))
        if old.get("sig") == sig and len(old.get("words", [])) >= 15:
            print(f"[SKIP CACHED] #{ep['num']:02d} {ep_id} ({old['duration']}s, {len(old['words'])} words)", flush=True)
            return

    headers = {"x-goog-api-key": api_key, "Content-Type": "application/json"}

    # 1. Single-take Gemini 3.8 TTS with custom Voice Design persona
    audio_b64 = None
    for attempt in range(5):
        model_name = "gemini-3.8-flash-lite-tts" if attempt < 4 else "gemini-3.8-flash-tts"
        try:
            r = requests.post(
                "https://generativelanguage.googleapis.com/v1beta/interactions",
                headers=headers,
                json={
                    "model": model_name,
                    "input": [{
                        "type": "user_input",
                        "content": [{
                            "type": "text",
                            "text": script,
                            "annotations": [{"type": "speech_metadata", "style": style}],
                        }],
                    }],
                    "response_format": {"type": "audio"},
                    "generation_config": {"speech_config": [{"voice": voice_id}]},
                },
                timeout=75,
            )
            if r.status_code == 429:
                wait_s = 7.0 * (attempt + 1)
                print(f"  [429 TTS] #{ep['num']:02d} waiting {wait_s:.0f}s...", flush=True)
                time.sleep(wait_s)
                continue
            r.raise_for_status()
            data = r.json()
            for st in data.get("steps", []):
                if st.get("type") == "model_output":
                    for c in st.get("content", []):
                        if c.get("type") == "audio" and c.get("data"):
                            audio_b64 = c["data"]
            if audio_b64:
                break
        except Exception as e:
            wait_s = 5.0 * (attempt + 1)
            print(f"  [RETRY TTS {attempt+1}] #{ep['num']:02d}: {e} -> {wait_s:.0f}s", flush=True)
            time.sleep(wait_s)

    if not audio_b64:
        raise RuntimeError(f"Failed TTS for {ep_id}")

    raw_wav.write_bytes(base64.b64decode(audio_b64))
    dur = polish_wav_and_trim(raw_wav, master_wav)

    # 2. Downsample mastered WAV to 16kHz mono for lightweight base64 verbatim word transcription
    tr_tmp = VO_DIR / f"{ep_id}_16k_tmp.wav"
    subprocess.run(
        [FFMPEG, "-y", "-i", str(master_wav), "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(tr_tmp)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    tr_b64 = base64.b64encode(tr_tmp.read_bytes()).decode("ascii")
    tr_tmp.unlink(missing_ok=True)

    words_raw = []
    transcript_txt = ""
    for attempt in range(4):
        try:
            r_tr = requests.post(
                "https://generativelanguage.googleapis.com/v1beta/interactions",
                headers=headers,
                json={
                    "model": "gemini-3.5-transcribe",
                    "input": [{
                        "type": "user_input",
                        "content": [{
                            "type": "audio",
                            "data": tr_b64,
                            "mime_type": "audio/wav",
                        }],
                    }],
                    "generation_config": {
                        "transcription_config": {
                            "mode": {
                                "type": "verbatim",
                                "timestamp_granularities": ["word"],
                            }
                        }
                    },
                },
                timeout=60,
            )
            if r_tr.status_code == 429:
                time.sleep(5.0 * (attempt + 1))
                continue
            r_tr.raise_for_status()
            tr_data = r_tr.json()
            for st in tr_data.get("steps", []):
                for c in st.get("content", []):
                    if "text" in c:
                        transcript_txt = c.get("text", "")
                        for ann in c.get("annotations", []):
                            if ann.get("type") == "word_info" and ann.get("text"):
                                words_raw.append({
                                    "text": ann["text"],
                                    "start": parse_offset_s(ann.get("start_offset", "0s")),
                                    "end": parse_offset_s(ann.get("end_offset", "0s")),
                                })
            if words_raw:
                break
        except Exception as e:
            print(f"  [RETRY TRANSCRIBE {attempt+1}] #{ep['num']:02d}: {e}", flush=True)
            time.sleep(4.0 * (attempt + 1))

    words = fix_word_casing(words_raw)
    meta_json.write_text(
        json.dumps(
            {
                "ep_id": ep_id,
                "sig": sig,
                "duration": dur,
                "transcript": transcript_txt,
                "words": words,
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    print(f"[DONE] #{ep['num']:02d} {ep_id} | {dur:.2f}s | {len(words)} words", flush=True)
    time.sleep(2.2)


def main():
    api_key = load_api_key()
    voice_id = load_voice_id()
    print(f"Synthesizing 20 human voiceovers with voice={voice_id}...", flush=True)
    for ep in FERRYWILL_20_EPISODES:
        synth_one(ep, api_key, voice_id)
    print("ALL 20 HUMAN VOICEOVERS SYNTHESIZED & WORD-SYNCED!", flush=True)


if __name__ == "__main__":
    main()
