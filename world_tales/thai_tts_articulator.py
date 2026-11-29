"""
Thai Clear & Natural Human-Like Multi-Engine TTS Module (`thai-clear-tts` skill).
Supports:
  1. Gemini 3.8 Flash TTS (`gemini-3.8-flash-tts` / `gemini-3.8-flash-lite-tts`) + Custom Voice Design (`gemini_voice_profile.json`)
     with:
       - Single-Take Full-Episode Synthesis (`synthesize_episode_single_take` — 1 API call per entire episode, 10x quota savings!),
       - Hybrid `gemini-3.5-transcribe` word-timestamp + RMS pause-valley boundary alignment,
       - Automatic Voice Design provisioning when switching to a new Google AI Studio project API key,
       - Warm studio podcast mastering (`GEMINI_NATURAL_AF`).
  2. ElevenLabs Multilingual v2 (`eleven_multilingual_v2`) when ELEVENLABS_API_KEY is set.
  3. Edge Neural Studio Broadcast (`th-TH-NiwatNeural`) fallback when no API key is configured.
"""

import asyncio
import base64
import hashlib
import json
import os
import re
import subprocess
import time
import wave
from pathlib import Path
from typing import Literal, Optional

import shutil
import edge_tts
import numpy as np
import requests

PROJ_ROOT = Path(__file__).resolve().parent


def _resolve_ffmpeg() -> str:
    flow_ff = Path.home() / "flow-mcp" / "bin" / ("ffmpeg.exe" if os.name == "nt" else "ffmpeg")
    if flow_ff.exists():
        return str(flow_ff)
    sys_ff = shutil.which("ffmpeg")
    if sys_ff:
        return sys_ff
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        pass
    nm = PROJ_ROOT / "node_modules" / "@remotion"
    if nm.exists():
        for exe_name in ("ffmpeg.exe", "ffmpeg"):
            matches = list(nm.glob(f"compositor-*/{exe_name}"))
            if matches:
                return str(matches[0])
    return "ffmpeg"


FFMPEG = _resolve_ffmpeg()
ENV_FILE = PROJ_ROOT / ".env"
VOICE_PROFILE_FILE = PROJ_ROOT / "gemini_voice_profile.json"
SR = 48000

FRANK_VOICE_PROMPT = (
    "A charismatic 30-year-old native Thai male YouTuber and storyteller "
    "with a warm, relaxed baritone voice, speaking natural conversational Thai "
    "like telling an amazing story to a close friend, never stiff or robotic."
)

# Warm Studio Podcast Chain for Gemini 3.8 Flash TTS (preserves human chest warmth & micro-breaths!)
GEMINI_NATURAL_AF = (
    "highpass=f=75,"
    "equalizer=f=240:t=q:w=1.2:g=-1.4,"
    "equalizer=f=3800:t=q:w=1.1:g=1.5,"
    "acompressor=threshold=-18dB:ratio=2.0:attack=12:release=120:makeup=1.6"
)

# Studio Broadcast Vocal Clarity Filter Chain for Edge TTS fallback:
VOCAL_CLARITY_AF = (
    "highpass=f=90,"
    "equalizer=f=260:t=q:w=1.2:g=-2.8,"
    "equalizer=f=3500:t=q:w=1.0:g=3.8,"
    "equalizer=f=6500:t=q:w=1.2:g=2.2,"
    "acompressor=threshold=-19dB:ratio=2.6:attack=8:release=95:makeup=2.2"
)


def load_local_env(force_reload: bool = True):
    if ENV_FILE.exists():
        for raw_line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if k and v and (force_reload or not os.environ.get(k)):
                os.environ[k] = v


def _key_fingerprint(api_key: str) -> str:
    return hashlib.sha256(api_key.encode("utf-8")).hexdigest()[:12]


def load_gemini_voice_profile() -> dict:
    load_local_env()
    api_key = os.environ.get("GEMINI_API_KEY", "")
    if VOICE_PROFILE_FILE.exists():
        try:
            prof = json.loads(VOICE_PROFILE_FILE.read_text(encoding="utf-8"))
            if api_key:
                kfp = _key_fingerprint(api_key)
                by_key = prof.get("voices_by_key", {})
                if kfp in by_key:
                    prof["voice"] = by_key[kfp]
            return prof
        except Exception:
            pass
    return {
        "voice": "Puck",
        "baseline_style": "",
    }


def _provision_custom_voice_for_current_key(api_key: str) -> str:
    """Creates the matching Frank Thai World Storyteller Voice Design persona on a new Google AI Studio project."""
    from google import genai

    print("    [Voice Design] Creating matching Frank Thai World Storyteller persona for this API key...", flush=True)
    client = genai.Client(api_key=api_key, http_options={"api_version": "v1beta"})
    created = client.voices.create(
        store=True,
        voice={
            "model": "gemini-3.8-flash-tts",
            "type": "prompted",
            "display_name": "Frank Thai World Storyteller",
            "gender": "male",
            "language_code": "th-TH",
            "prompted": {"input": FRANK_VOICE_PROMPT},
        },
    )
    new_voice_id = created.id
    prof = {}
    if VOICE_PROFILE_FILE.exists():
        try:
            prof = json.loads(VOICE_PROFILE_FILE.read_text(encoding="utf-8"))
        except Exception:
            prof = {}
    by_key = prof.get("voices_by_key", {})
    by_key[_key_fingerprint(api_key)] = new_voice_id
    prof["voice"] = new_voice_id
    prof["display_name"] = "Frank Thai World Storyteller (Voice Design)"
    prof.setdefault("baseline_style", "")
    prof["voices_by_key"] = by_key
    VOICE_PROFILE_FILE.write_text(json.dumps(prof, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"    [Voice Design] Saved voice={new_voice_id} to gemini_voice_profile.json!", flush=True)
    time.sleep(2.5)
    return new_voice_id


def detect_engine() -> Literal["gemini", "elevenlabs", "edge_studio"]:
    load_local_env()
    if os.environ.get("GEMINI_API_KEY"):
        return "gemini"
    if os.environ.get("ELEVENLABS_API_KEY"):
        return "elevenlabs"
    return "edge_studio"


def apply_audio_chain_to_wav(in_audio: Path, out_wav: Path, af_chain: str):
    """Converts raw TTS output to 48kHz mono WAV without mid-sentence silence chopping."""
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-i",
            str(in_audio),
            "-af",
            af_chain,
            "-ar",
            str(SR),
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )


def trim_array_outer_edges(arr: np.ndarray) -> np.ndarray:
    """Trims ONLY outer leading/trailing dead air on a float32 array while keeping internal breaths & finals."""
    if len(arr) == 0:
        return arr
    idx = np.where(np.abs(arr) > 0.0030)[0]
    if len(idx) > 0:
        lead = max(0, int(idx[0]) - int(0.030 * SR))
        tail = min(len(arr), int(idx[-1]) + int(0.115 * SR))
        arr = arr[lead:tail].copy()
    fade_n = min(len(arr) // 4, int(0.008 * SR))
    if fade_n > 2:
        arr[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
        arr[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    return arr


def read_and_trim_outer_edges(wav_path: Path) -> np.ndarray:
    """Reads a 48kHz mono WAV and trims ONLY outer leading/trailing dead air."""
    with wave.open(str(wav_path), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    return trim_array_outer_edges(arr)


_STICKY_GEMINI_MODEL = "gemini-3.8-flash-tts"


def _synth_gemini_tts(
    text: str,
    raw_out: Path,
    voice: Optional[str] = None,
    style: Optional[str] = None,
    read_timeout_s: int = 160,
):
    global _STICKY_GEMINI_MODEL
    load_local_env()
    api_key = os.environ["GEMINI_API_KEY"]
    prof = load_gemini_voice_profile()
    chosen_voice = voice or prof.get("voice", "Puck")
    chosen_style = style if style is not None else prof.get("baseline_style", "")

    content_block: dict = {
        "type": "text",
        "text": text,
    }
    if chosen_style:
        content_block["annotations"] = [
            {
                "type": "speech_metadata",
                "style": chosen_style,
            }
        ]

    provisioned_once = False
    daily_exhausted_models: set[str] = set()
    last_err = None

    for attempt in range(10):
        payload = {
            "model": _STICKY_GEMINI_MODEL,
            "input": [{"type": "user_input", "content": [content_block]}],
            "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": chosen_voice}]},
        }
        try:
            resp = requests.post(
                "https://generativelanguage.googleapis.com/v1beta/interactions",
                headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                json=payload,
                timeout=(12, read_timeout_s),
            )
            if resp.status_code in (400, 403, 404) and chosen_voice.startswith("voice_") and not provisioned_once:
                err_body = resp.text[:400]
                if any(tok in err_body.lower() for tok in ("voice", "not found", "permission", "invalid")):
                    provisioned_once = True
                    chosen_voice = _provision_custom_voice_for_current_key(api_key)
                    continue

            if resp.status_code == 429:
                err_txt = resp.text[:450]
                is_daily = "per day" in err_txt.lower() or "perday" in err_txt.lower()
                strict_single = os.environ.get("GEMINI_STRICT_SINGLE_MODEL") == "1"
                if is_daily:
                    if strict_single:
                        raise RuntimeError(f"Strict single-model daily quota reached on {_STICKY_GEMINI_MODEL}: {err_txt}")
                    daily_exhausted_models.add(_STICKY_GEMINI_MODEL)
                    if _STICKY_GEMINI_MODEL == "gemini-3.8-flash-tts" and "gemini-3.8-flash-lite-tts" not in daily_exhausted_models:
                        print("    [Daily 10 RPD reached on gemini-3.8-flash-tts] Switching to gemini-3.8-flash-lite-tts!", flush=True)
                        _STICKY_GEMINI_MODEL = "gemini-3.8-flash-lite-tts"
                        continue
                    if len(daily_exhausted_models) >= 2 or _STICKY_GEMINI_MODEL == "gemini-3.8-flash-lite-tts":
                        raise RuntimeError(f"Daily Free Tier TTS quota exhausted on both Gemini 3.8 TTS models: {err_txt}")
                wait_s = 21.0
                print(f"    [429 RPM on {_STICKY_GEMINI_MODEL}] waiting {wait_s:.0f}s for per-minute window...", flush=True)
                time.sleep(wait_s)
                continue

            if not resp.ok:
                raise RuntimeError(f"HTTP {resp.status_code}: {resp.text[:400]}")

            data = resp.json()
            audio_b64 = None
            for step in data.get("steps", []):
                if step.get("type") == "model_output":
                    for item in step.get("content", []):
                        if item.get("type") == "audio" and item.get("data"):
                            audio_b64 = item["data"]
            if audio_b64:
                raw_out.write_bytes(base64.b64decode(audio_b64))
                time.sleep(2.5)
                return
            raise RuntimeError(f"No audio block in Gemini response: {str(data)[:240]}")
        except Exception as e:
            last_err = e
            if "Daily Free Tier TTS quota exhausted" in str(e):
                raise
            wait_s = 4.0 * (attempt + 1)
            print(f"    [retry {attempt+1}] {e} — sleeping {wait_s:.0f}s...", flush=True)
            time.sleep(wait_s)
    raise RuntimeError(f"gemini-3.8-tts failed after retries: {last_err}")


def _synth_elevenlabs_tts(text: str, raw_out: Path, voice_id: str = "JBFqnCBsd6RMkjVDRZzb"):
    load_local_env()
    api_key = os.environ["ELEVENLABS_API_KEY"]
    resp = requests.post(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}",
        headers={"xi-api-key": api_key, "Content-Type": "application/json"},
        json={
            "text": text,
            "model_id": "eleven_multilingual_v2",
            "voice_settings": {"stability": 0.58, "similarity_boost": 0.82, "style": 0.22, "use_speaker_boost": True},
        },
        timeout=45,
    )
    resp.raise_for_status()
    raw_out.write_bytes(resp.content)


async def _synth_edge_clause(text: str, raw_mp3: Path, voice: str, rate: str):
    clean_txt = re.sub(r"<[^>]+>", "", text).strip()
    last_err = None
    for attempt in range(4):
        try:
            comm = edge_tts.Communicate(clean_txt, voice, rate=rate)
            await comm.save(str(raw_mp3))
            if raw_mp3.exists() and raw_mp3.stat().st_size > 200:
                return
        except Exception as e:
            last_err = e
            await asyncio.sleep(0.6 * (attempt + 1))
    raise RuntimeError(f"edge_tts failed after retries for '{clean_txt}': {last_err}")


def synthesize_clause(
    tts_text: str,
    work_dir: Path,
    clause_id: str,
    edge_voice: str = "th-TH-NiwatNeural",
    edge_rate: str = "+0%",
    gemini_voice: Optional[str] = None,
    gemini_style: Optional[str] = None,
) -> np.ndarray:
    """Synthesizes a single Thai clause and returns trimmed 48kHz mono float32 audio."""
    work_dir.mkdir(parents=True, exist_ok=True)
    engine = detect_engine()
    eq_wav = work_dir / f"{clause_id}_eq.wav"

    if engine == "gemini":
        raw_p = work_dir / f"{clause_id}_gemini_raw.wav"
        _synth_gemini_tts(tts_text, raw_p, voice=gemini_voice, style=gemini_style)
        apply_audio_chain_to_wav(raw_p, eq_wav, GEMINI_NATURAL_AF)
    elif engine == "elevenlabs":
        raw_p = work_dir / f"{clause_id}_11labs_raw.mp3"
        _synth_elevenlabs_tts(tts_text, raw_p)
        apply_audio_chain_to_wav(raw_p, eq_wav, GEMINI_NATURAL_AF)
    else:
        raw_p = work_dir / f"{clause_id}_edge_raw.mp3"
        asyncio.run(_synth_edge_clause(tts_text, raw_p, voice=edge_voice, rate=edge_rate))
        apply_audio_chain_to_wav(raw_p, eq_wav, VOCAL_CLARITY_AF)

    return read_and_trim_outer_edges(eq_wav)


def _strip_tags_for_weight(s: str) -> str:
    return re.sub(r"<[^>]+>|[\s\.\,\!\?\-\—\–…\"\'“”‘’\(\)]+", "", s)


def find_clause_pause_bounds(samples: np.ndarray, clauses_tts: list[str]) -> list[float]:
    """Finds exact natural pause valleys (<short pause>) inside a continuous multi-clause human recording."""
    k = len(clauses_tts)
    dur = len(samples) / SR
    if k <= 1:
        return [0.0, round(dur, 3)]

    weights = [max(4, len(_strip_tags_for_weight(c))) for c in clauses_tts]
    total_w = float(sum(weights))

    hop = int(0.010 * SR)
    win = int(0.040 * SR)
    sq = samples ** 2
    kernel = np.ones(win, dtype=np.float32) / win
    mean_sq = np.convolve(sq, kernel, mode="same")[::hop]
    rms = np.sqrt(np.maximum(mean_sq, 1e-12))
    env_times = np.arange(len(rms)) * 0.010

    bounds = [0.0]
    cum_w = 0.0
    for m in range(1, k):
        cum_w += weights[m - 1]
        t_exp = (cum_w / total_w) * dur
        min_t = max(bounds[-1] + 0.65, t_exp - 1.25)
        max_t = min(dur - 0.65 * (k - m), t_exp + 1.25)
        if max_t <= min_t + 0.05:
            bounds.append(round(max(bounds[-1] + 0.4, min(dur - 0.4, t_exp)), 3))
            continue

        mask = (env_times >= min_t) & (env_times <= max_t)
        cand_t = env_times[mask]
        cand_rms = rms[mask]
        norm_rms = cand_rms / (np.percentile(rms, 85) + 1e-6)
        cost = norm_rms + 0.14 * np.abs(cand_t - t_exp)
        best_t = float(cand_t[int(np.argmin(cost))])
        bounds.append(round(best_t, 3))

    bounds.append(round(dur, 3))
    return bounds


def _transcribe_word_timestamps(wav_path: Path, cache_json: Path, cur_sig: str) -> list[dict]:
    """Uses `gemini-3.5-transcribe` verbatim word timestamps on a 16kHz downsampled copy (cached on disk)."""
    if cache_json.exists():
        try:
            cached = json.loads(cache_json.read_text(encoding="utf-8"))
            if cached.get("sig") == cur_sig and cached.get("words"):
                return cached["words"]
        except Exception:
            pass

    load_local_env()
    api_key = os.environ.get("GEMINI_API_KEY", "")
    if not api_key:
        return []

    tmp_16k = wav_path.with_suffix(".16k_tr.wav")
    subprocess.run(
        [FFMPEG, "-y", "-i", str(wav_path), "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", str(tmp_16k)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    b64_audio = base64.b64encode(tmp_16k.read_bytes()).decode("ascii")
    tmp_16k.unlink(missing_ok=True)

    words_out: list[dict] = []
    for attempt in range(3):
        try:
            r = requests.post(
                "https://generativelanguage.googleapis.com/v1beta/interactions",
                headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                json={
                    "model": "gemini-3.5-transcribe",
                    "input": [
                        {
                            "type": "user_input",
                            "content": [{"type": "audio", "data": b64_audio, "mime_type": "audio/wav"}],
                        }
                    ],
                    "generation_config": {
                        "transcription_config": {
                            "mode": {
                                "type": "verbatim",
                                "timestamp_granularities": ["word"],
                            }
                        }
                    },
                },
                timeout=(12, 95),
            )
            if r.status_code in (429, 500, 502, 503, 504):
                wait_s = 5.0 * (attempt + 1)
                print(f"    [transcribe {r.status_code}] retrying in {wait_s:.0f}s...", flush=True)
                time.sleep(wait_s)
                continue
            if not r.ok:
                print(f"    [transcribe warning] HTTP {r.status_code}: {r.text[:200]}", flush=True)
                break
            tr_data = r.json()
            for st in tr_data.get("steps", []):
                for c in st.get("content", []):
                    for ann in c.get("annotations", []):
                        if ann.get("type") == "word_info" and ann.get("text"):
                            s_off = float(str(ann.get("start_offset", "0s")).rstrip("s"))
                            e_off = float(str(ann.get("end_offset", "0s")).rstrip("s"))
                            words_out.append({"text": ann["text"], "start": s_off, "end": e_off})
            if words_out:
                cache_json.write_text(
                    json.dumps({"sig": cur_sig, "words": words_out}, indent=2, ensure_ascii=False),
                    encoding="utf-8",
                )
                return words_out
        except Exception as e:
            print(f"    [transcribe retry {attempt+1}] {e}", flush=True)
            time.sleep(3.0 * (attempt + 1))
    return []


def _estimate_beat_split_times(
    full_samples: np.ndarray,
    beat_clauses_list: list[list[str]],
    words: list[dict],
) -> list[float]:
    """
    Finds the exact <long pause> split timestamps between beats in a single-take full-episode recording,
    using global `difflib.SequenceMatcher` alignment over `gemini-3.5-transcribe` word bounds +
    40ms-RMS silence-valley snapping strictly inside the inter-beat silence gap!
    """
    import difflib

    num_beats = len(beat_clauses_list)
    dur = len(full_samples) / SR
    if num_beats <= 1:
        return [0.0, dur]

    hop = int(0.005 * SR)
    win = int(0.045 * SR)
    sq = full_samples ** 2
    mean_sq = np.convolve(sq, np.ones(win, dtype=np.float32) / win, mode="same")[::hop]
    rms = np.sqrt(np.maximum(mean_sq, 1e-12))
    env_times = np.arange(len(rms)) * 0.005
    p85 = float(np.percentile(rms, 85)) + 1e-6

    beat_clean = ["".join(_strip_tags_for_weight(c) for c in cl) for cl in beat_clauses_list]
    beat_weights = [max(8, len(s)) for s in beat_clean]
    total_w = float(sum(beat_weights))
    full_clean = "".join(beat_clean)

    tr_chars = ""
    char_word_idx: list[int] = []
    valid_words: list[dict] = []
    for w in words:
        norm_w = _strip_tags_for_weight(w["text"])
        if not norm_w:
            continue
        w_i = len(valid_words)
        valid_words.append(w)
        for ch in norm_w:
            tr_chars += ch
            char_word_idx.append(w_i)

    use_tr = len(tr_chars) >= int(0.45 * total_w) and len(valid_words) >= num_beats * 2
    s2t_map: list[int] = []
    if use_tr:
        sm = difflib.SequenceMatcher(None, full_clean, tr_chars, autojunk=False)
        blocks = sm.get_matching_blocks()
        # Piecewise-linear monotonic mapping from script char index -> transcript char index
        anchors_s = [0]
        anchors_t = [0]
        for blk in blocks:
            if blk.size > 0:
                anchors_s.append(blk.a)
                anchors_t.append(blk.b)
                anchors_s.append(blk.a + blk.size - 1)
                anchors_t.append(blk.b + blk.size - 1)
        anchors_s.append(max(1, len(full_clean)))
        anchors_t.append(max(1, len(tr_chars) - 1))
        s2t_arr = np.interp(np.arange(len(full_clean) + 1), anchors_s, anchors_t)
        s2t_map = [max(0, min(len(tr_chars) - 1, int(round(v)))) for v in s2t_arr]

    splits = [0.0]
    cum_chars = 0
    cum_w = 0.0
    for b_idx in range(1, num_beats):
        cum_chars += len(beat_clean[b_idx - 1])
        cum_w += beat_weights[b_idx - 1]

        if use_tr:
            t_idx_prev = s2t_map[max(0, cum_chars - 1)]
            t_idx_next = s2t_map[min(len(full_clean), cum_chars)]
            w_prev = char_word_idx[t_idx_prev]
            w_next = char_word_idx[t_idx_next]
            if w_next <= w_prev:
                # Find widest inter-word pause within +-4 words around w_prev
                lo_w = max(0, w_prev - 4)
                hi_w = min(len(valid_words) - 2, w_prev + 4)
                best_w = max(range(lo_w, hi_w + 1), key=lambda k: valid_words[k + 1]["start"] - valid_words[k]["end"])
                w_prev, w_next = best_w, best_w + 1
            elif w_next > w_prev + 1:
                # Pick widest inter-word gap between w_prev and w_next
                best_w = max(range(w_prev, w_next), key=lambda k: valid_words[k + 1]["start"] - valid_words[k]["end"])
                w_prev, w_next = best_w, best_w + 1

            gap_lo = float(valid_words[w_prev]["end"])
            gap_hi = float(valid_words[w_next]["start"])
            if gap_hi > gap_lo + 0.04:
                min_t = max(splits[-1] + 1.5, gap_lo)
                max_t = min(dur - 1.5, gap_hi)
            else:
                mid_g = 0.5 * (gap_lo + gap_hi)
                min_t = max(splits[-1] + 1.5, mid_g - 0.45)
                max_t = min(dur - 1.5, mid_g + 0.45)
            t_est = 0.5 * (min_t + max_t)
        else:
            t_est = (cum_w / total_w) * dur
            min_t = max(splits[-1] + 2.0, t_est - 2.4)
            max_t = min(dur - 2.0 * (num_beats - b_idx), t_est + 2.4)

        if max_t <= min_t + 0.02:
            splits.append(round(max(splits[-1] + 1.2, min(dur - 1.2, t_est)), 3))
            continue

        mask = (env_times >= min_t) & (env_times <= max_t)
        cand_t = env_times[mask]
        cand_rms = rms[mask] / p85
        cost = cand_rms + 0.04 * np.abs(cand_t - t_est)
        best_t = float(cand_t[int(np.argmin(cost))])
        splits.append(round(best_t, 3))

    splits.append(round(dur, 3))
    return splits


def synthesize_episode_single_take(
    beats: list[dict],
    work_dir: Path,
    episode_id: str,
    gemini_voice: Optional[str] = None,
    gemini_style: Optional[str] = None,
) -> list[tuple[np.ndarray, list[float]]]:
    """
    Synthesizes ALL beats of an episode in ONE single Gemini 3.8 TTS request (10x quota savings +
    seamless single-take human storyteller cadence!), then splits at <long pause> valleys and aligns
    every clause subtitle boundary!
    Returns a list of `(beat_samples, rel_bounds)` matching `beats` 1-to-1.
    """
    engine = detect_engine()
    if engine != "gemini":
        return [
            synthesize_natural_beat([c["tts"] for c in b["clauses"]], work_dir, b["id"], gemini_voice, gemini_style)
            for b in beats
        ]

    work_dir.mkdir(parents=True, exist_ok=True)
    beat_clauses_list = [[c["tts"].strip() for c in b["clauses"]] for b in beats]
    beat_scripts = [" <short pause> ".join(cl) for cl in beat_clauses_list]
    full_script = " <long pause> ".join(beat_scripts)

    prof_v = gemini_voice or load_gemini_voice_profile().get("voice", "Puck")
    cur_sig = hashlib.sha256(f"{prof_v}|{gemini_style or ''}|{full_script}".encode("utf-8")).hexdigest()[:16]

    raw_p = work_dir / f"{episode_id}_singletake_raw.wav"
    eq_wav = work_dir / f"{episode_id}_singletake_eq.wav"
    sig_p = work_dir / f"{episode_id}_singletake_sig.txt"
    words_cache = work_dir / f"{episode_id}_singletake_words.json"

    if eq_wav.exists() and eq_wav.stat().st_size > 20000 and sig_p.exists() and sig_p.read_text(encoding="utf-8").strip() == cur_sig:
        print(f"  [Single-Take Cache Hit] {eq_wav.name}", flush=True)
    else:
        print(f"  [Single-Take Gemini TTS] Synthesizing all {len(beats)} beats in ONE API request...", flush=True)
        _synth_gemini_tts(full_script, raw_p, voice=gemini_voice, style=gemini_style, read_timeout_s=185)
        apply_audio_chain_to_wav(raw_p, eq_wav, GEMINI_NATURAL_AF)
        sig_p.write_text(cur_sig, encoding="utf-8")

    full_samples = read_and_trim_outer_edges(eq_wav)
    trimmed_wav = work_dir / f"{episode_id}_singletake_trimmed.wav"
    pcm_trim = np.clip(full_samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(trimmed_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm_trim.tobytes())

    words = _transcribe_word_timestamps(trimmed_wav, words_cache, cur_sig)
    split_times = _estimate_beat_split_times(full_samples, beat_clauses_list, words)

    results: list[tuple[np.ndarray, list[float]]] = []
    for b_idx, clauses_tts in enumerate(beat_clauses_list):
        s0 = max(0, int(round(split_times[b_idx] * SR)))
        s1 = min(len(full_samples), int(round(split_times[b_idx + 1] * SR)))
        beat_arr = trim_array_outer_edges(full_samples[s0:s1])
        rel_bounds = find_clause_pause_bounds(beat_arr, clauses_tts)
        results.append((beat_arr, rel_bounds))
    return results


def synthesize_natural_beat(
    clauses_tts: list[str],
    work_dir: Path,
    beat_id: str,
    gemini_voice: Optional[str] = None,
    gemini_style: Optional[str] = None,
) -> tuple[np.ndarray, list[float]]:
    """Synthesizes a single beat in one continuous human take."""
    engine = detect_engine()
    if engine == "gemini":
        joined_tts = " <short pause> ".join(c.strip() for c in clauses_tts)
        raw_p = work_dir / f"{beat_id}_gemini_beat_raw.wav"
        eq_wav = work_dir / f"{beat_id}_gemini_beat_eq.wav"
        sig_p = work_dir / f"{beat_id}_gemini_sig.txt"
        work_dir.mkdir(parents=True, exist_ok=True)
        prof_v = gemini_voice or load_gemini_voice_profile().get("voice", "Puck")
        cur_sig = hashlib.sha256(f"{prof_v}|{gemini_style or ''}|{joined_tts}".encode("utf-8")).hexdigest()[:16]

        if eq_wav.exists() and eq_wav.stat().st_size > 4000 and (not sig_p.exists() or sig_p.read_text(encoding="utf-8").strip() == cur_sig):
            sig_p.write_text(cur_sig, encoding="utf-8")
        else:
            _synth_gemini_tts(joined_tts, raw_p, voice=gemini_voice, style=gemini_style)
            apply_audio_chain_to_wav(raw_p, eq_wav, GEMINI_NATURAL_AF)
            sig_p.write_text(cur_sig, encoding="utf-8")
        samples = read_and_trim_outer_edges(eq_wav)
        bounds = find_clause_pause_bounds(samples, clauses_tts)
        return samples, bounds

    parts = []
    bounds = [0.0]
    cur = 0.0
    breath = np.zeros(int(0.13 * SR), dtype=np.float32)
    for idx, c_tts in enumerate(clauses_tts):
        s = synthesize_clause(c_tts, work_dir, f"{beat_id}_c{idx:02d}")
        parts.append(s)
        cur += len(s) / SR
        if idx < len(clauses_tts) - 1:
            parts.append(breath)
            cur += 0.13
        bounds.append(round(cur, 3))
    return np.concatenate(parts), bounds
