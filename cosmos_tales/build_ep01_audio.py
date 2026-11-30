"""
Cosmos Tales EP.01 — From Earth to the 4 Levels of the Multiverse (`ep01_multiverse_cosmic_zoom`)
100% TRUE EP.06 AUDIO ARCHITECTURE (Same API Key & Voice Profile as Frank Channel Continuation Status):
  - Uses `world_tales/.env` (`GEMINI_API_KEY`) & `world_tales/gemini_voice_profile.json` (`voice_sej8utdhif7n`)
  - Synthesized via two 5-beat continuous takes (`synthesize_episode_single_take` — ONLY 2 API calls total!)
  - ZERO `atempo` speedup (100% untouched 1.000x raw waveform, strictly < 180s Shorts limit!)
  - ZERO `tighten_dead_air` pause chopping!
  - Deep Space Ambient C-Minor Pulse BGM (~ -34 dB) + Sci-Fi/Documentary Micro-SFX!
"""

import json
import math
import os
import sys
import wave
from pathlib import Path

import numpy as np

os.environ["GEMINI_STRICT_SINGLE_MODEL"] = "0"

PROJ_DIR = Path(__file__).resolve().parent
WORLD_TALES_DIR = PROJ_DIR.parent / "world_tales"
sys.path.insert(0, str(WORLD_TALES_DIR))

from thai_tts_articulator import (  # noqa: E402
    SR,
    detect_engine,
    load_gemini_voice_profile,
    synthesize_episode_single_take,
)

AUDIO_DIR = PROJ_DIR / "public" / "audio"
TEMP_DIR = PROJ_DIR / "episodes" / "ep01_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep01_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_paradox_93bly",
        "clauses": [
            {
                "text": "จักรวาลเรามีอายุแค่ 13,800 ล้านปี... แต่กลับกว้างถึง 93,000 ล้านปีแสง!",
                "tts": "จักรวาลเรามีอายุแค่ หนึ่งหมื่นสามพันแปดร้อยล้านปี... แต่กลับกว้างถึง เก้าหมื่นสามพันล้านปีแสง",
            },
            {
                "text": "และนักฟิสิกส์ชี้ว่า นี่อาจเป็นแค่ฟองสบู่เดียวใน มัลติเวิร์ส!",
                "tts": "และนักฟิสิกส์ชี้ว่า... ทั้งหมดนี้อาจเป็นแค่ฟองสบู่เดียว ในมัลติเวิร์สครับ",
            },
        ],
        "gap_after": 0.16,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_cosmic_zoom_hook",
        "clauses": [
            {
                "text": "ลองซูมออกจากโลก ทะลุดาวเคราะห์และกาแล็กซีอื่นจนพ้นขอบฟ้าแสง",
                "tts": "<breath> ลองซูมออกจากโลก ทะลุดาวเคราะห์และกาแล็กซีอื่นจนพ้นขอบฟ้าแสง",
            },
            {
                "text": "แม็กซ์ เท็กมาร์ก แบ่งมัลติเวิร์สไว้ 4 ระดับ ที่ยิ่งลึกยิ่งหลุดโลก!",
                "tts": "นักฟิสิกส์ แม็กซ์ เท็กมาร์ก แบ่งมัลติเวิร์สไว้สี่ระดับ ที่ยิ่งลึกยิ่งหลุดโลกครับ",
            },
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_planets_exoplanets",
        "clauses": [
            {
                "text": "เริ่มจากระบบสุริยะ ที่ดวงอาทิตย์ครองมวลถึง 99.86% ทั้งระบบ",
                "tts": "<breath> เริ่มจากระบบสุริยะ ที่ดวงอาทิตย์ครองมวลเกือบทั้งหมด กว่าเก้าสิบเก้าจุดแปดหกเปอร์เซ็นต์",
            },
            {
                "text": "พอลอยพ้นออกไป นาซายืนยันดาวเคราะห์นอกระบบแล้วกว่า 6,400 ดวง!",
                "tts": "พอลอยพ้นออกไป นาซายืนยันดาวเคราะห์นอกระบบแล้วกว่า หกพันสี่ร้อยดวง",
            },
            {
                "text": "อย่าง HD 189733 b ดาวสีฟ้าสวยเหมือนโลก... แต่ฝนตกเป็นเศษแก้ว!",
                "tts": "อย่างดาว เอชดี หนึ่งแปดเก้า เจ็ดสามสาม บี สีฟ้าสวยเหมือนโลก... แต่ฝนตกเป็นเศษแก้วครับ",
            },
        ],
        "gap_after": 0.16,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_blackhole_andromeda",
        "clauses": [
            {
                "text": "ซูมออกอีกขั้น คือทางช้างเผือกที่มีดาวฤกษ์นับแสนล้านดวง",
                "tts": "<breath> ซูมออกอีกขั้น คือทางช้างเผือกที่มีดาวฤกษ์นับแสนล้านดวง",
            },
            {
                "text": "ไกลออกไปมีหลุมดำ ฟีนิกซ์ เอ สตาร์ ใหญ่กว่าระบบสุริยะ 100 เท่า!",
                "tts": "ไกลออกไปมีหลุมดำยักษ์ ฟีนิกซ์ เอ สตาร์ ที่ใหญ่กว่าระบบสุริยะถึงร้อยเท่า",
            },
            {
                "text": "ส่วน แอนโดรเมดา งานวิจัยใหม่ชี้ว่าโอกาสชนเราเหลือแค่ 50/50!",
                "tts": "ส่วนกาแล็กซีแอนโดรเมดา งานวิจัยใหม่พบว่าโอกาสชนทางช้างเผือก เหลือแค่ห้าสิบต่อห้าสิบครับ",
            },
        ],
        "gap_after": 0.16,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_cosmic_web_quipu",
        "clauses": [
            {
                "text": "ซูมระดับพันล้านปีแสง พบโครงสร้างยักษ์ กีปู และสุญญากาศ บูโอทีส วอยด์",
                "tts": "<breath> ซูมระดับพันล้านปีแสง จะพบโครงสร้างยักษ์ กีปู ยาวพันสี่ร้อยล้านปีแสง... คั่นด้วย บูโอทีส วอยด์ ที่ว่างเปล่า",
            },
            {
                "text": "กาแล็กซีนับล้านล้านแห่ง ร้อยเรียงเป็น เส้นใยจักรวาล คล้ายสมองมนุษย์!",
                "tts": "กาแล็กซีนับล้านล้านแห่ง ร้อยเรียงเป็นเส้นใยจักรวาล คล้ายโครงข่ายสมองมนุษย์เลยครับ",
            },
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_horizon_93bly_explained",
        "clauses": [
            {
                "text": "จนชนขอบฟ้าแสง 93,000 ล้านปีแสง เพราะอวกาศยืดตัวตลอดที่แสงวิ่งมา",
                "tts": "<breath> จนชนขอบฟ้าแสง เก้าหมื่นสามพันล้านปีแสง... ที่กว้างกว่าอายุจักรวาล เพราะอวกาศยืดตัวตลอดเวลาที่แสงวิ่งมา",
            },
            {
                "text": "คำถามสุดขนลุกคือ... แล้วเลยเส้นขอบฟ้านี้ไป มีอะไรซ่อนอยู่?",
                "tts": "คำถามสุดขนลุกคือ... แล้วเลยขอบฟ้าแสงนี้ไป มีอะไรซ่อนอยู่กันแน่ครับ",
            },
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_multiverse_level_1",
        "clauses": [
            {
                "text": "มัลติเวิร์สระดับ 1: พื้นที่เลยขอบฟ้าแสง ที่ยังคงใช้กฎฟิสิกส์เดิม",
                "tts": "<breath> มัลติเวิร์สระดับที่หนึ่ง... คือพื้นที่เลยขอบฟ้าแสง ที่ยังคงใช้กฎฟิสิกส์เดิมทุกประการ",
            },
            {
                "text": "หากอวกาศเป็นอนันต์ อะตอมจะซ้ำกันจนอาจมี ตัวคุณอีกคน ดูคลิปนี้อยู่!",
                "tts": "แต่หากอวกาศเป็นอนันต์ อะตอมต้องเรียงซ้ำกัน... จนอาจมีตัวคุณอีกคน กำลังดูคลิปนี้อยู่ก็ได้ครับ",
            },
        ],
        "gap_after": 0.16,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_multiverse_level_2",
        "clauses": [
            {
                "text": "มัลติเวิร์สระดับ 2: ทฤษฎีการพองตัวนิรันดร์ ผุด ฟองจักรวาล นับไม่ถ้วน!",
                "tts": "<breath> มัลติเวิร์สระดับที่สอง... ทฤษฎีการพองตัวนิรันดร์ มองว่าบิ๊กแบงไม่เคยหยุด แต่ผุดฟองจักรวาลนับไม่ถ้วน",
            },
            {
                "text": "แต่ละฟองอาจมีแรงโน้มถ่วงและค่าคงที่ฟิสิกส์ ต่างจากเราโดยสิ้นเชิง!",
                "tts": "และแต่ละฟองอาจมีแรงโน้มถ่วง หรือกฎฟิสิกส์ที่ต่างจากจักรวาลเราไปอย่างสิ้นเชิงครับ",
            },
        ],
        "gap_after": 0.16,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_multiverse_level_3_4",
        "clauses": [
            {
                "text": "มัลติเวิร์สระดับ 3: โลกคู่ขนานควอนตัม ไม่ได้อยู่ไกล แต่อยู่ตรงนี้!",
                "tts": "<breath> ระดับที่สาม หรือโลกคู่ขนานควอนตัม... ไม่ได้อยู่ไกลโพ้น แต่อยู่ซ้อนทับตรงนี้เลยครับ",
            },
            {
                "text": "ทุกเสี้ยววินาทีที่อนุภาคเปลี่ยนสถานะ จักรวาลอาจแยกสาขาออกไม่รู้จบ",
                "tts": "ทุกเสี้ยววินาทีที่อนุภาคควอนตัมเปลี่ยนสถานะ ความเป็นจริงอาจแยกสาขาออกไม่รู้จบ",
            },
            {
                "text": "และระดับ 4 คือจักรวาลที่แม้แต่โครงสร้างคณิตศาสตร์ ก็ต่างจากเรา!",
                "tts": "ส่วนระดับที่สี่... คือจักรวาลที่แม้แต่โครงสร้างคณิตศาสตร์พื้นฐาน ก็ต่างจากเราโดยสิ้นเชิง",
            },
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_payoff_pale_blue_dot",
        "clauses": [
            {
                "text": "แม้เรื่องมัลติเวิร์สจะยังเป็นสมการทฤษฎี ที่รอการพิสูจน์ในอนาคต",
                "tts": "<breath> แม้เรื่องมัลติเวิร์สจะยังเป็นเพียงสมการทฤษฎี ที่ยังรอการพิสูจน์ในอนาคต",
            },
            {
                "text": "ถ้ามีตัวคุณอีกคนในจักรวาลคู่ขนาน คุณคิดว่าชีวิตเขาต่างจากคุณยังไง?",
                "tts": "แต่ถ้ามีตัวคุณอีกคนในจักรวาลคู่ขนานตอนนี้... คุณคิดว่าชีวิตเขาต่างจากคุณยังไง คอมเมนต์คุยกันนะครับ",
            },
        ],
        "gap_after": 0.36,
    },
]


def sfx_sub_boom(dur=0.65, vol=0.14) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 92.0 * np.exp(-4.2 * t) + 34.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.03)) * np.exp(-4.5 * t)
    return (np.sin(phase) * env * vol).astype(np.float32)


def sfx_cosmic_whoosh(dur=0.40, vol=0.085) -> np.ndarray:
    rng = np.random.default_rng(77)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    smooth = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(28) / 28, mode="same")
    sweep = np.sin(2 * np.pi * (110 + 320 * (t / dur)) * t) * 0.40
    return ((smooth * 2.0 + sweep) * (np.sin(np.pi * (t / dur)) ** 1.5) * vol).astype(np.float32)


def sfx_warp_ping(freq=880.0, dur=0.52, vol=0.095) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    tone = 0.7 * np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * (freq * 1.5) * t)
    return (tone * np.exp(-5.5 * t) * vol).astype(np.float32)


def sfx_quantum_shimmer(dur=0.55, vol=0.08) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        np.sin(2 * np.pi * 523.25 * t)
        + 0.7 * np.sin(2 * np.pi * 622.25 * t)
        + 0.6 * np.sin(2 * np.pi * 783.99 * t)
        + 0.5 * np.sin(2 * np.pi * 1046.5 * t)
    ) * 0.25
    env = (np.sin(np.pi * t / dur) ** 1.2) * np.exp(-2.8 * t)
    return (sig * env * vol).astype(np.float32)


def build_cosmic_ambient_bgm(n: int) -> np.ndarray:
    """
    Deep Space C-Minor Ambient Pad + Subtle Interstellar-inspired Synth Pulse (~ -34 dB).
    Whisper-soft beneath Frank's baritone EP.06 voice, majestic and cinematic!
    """
    total_sec = n / SR
    bgm = np.zeros(n, dtype=np.float32)

    chords = [
        (65.41, 130.81, 196.00, 311.13),  # Cm
        (51.91, 103.83, 155.56, 261.63),  # Ab
        (77.78, 155.56, 233.08, 311.13),  # Eb
        (58.27, 116.54, 174.61, 293.66),  # Bb
    ]
    bar_sec = 6.0
    chord_samples = int(bar_sec * SR)
    for bar_idx in range(int(math.ceil(total_sec / bar_sec))):
        s = bar_idx * chord_samples
        e = min(n, s + chord_samples)
        if e <= s:
            break
        lt = np.linspace(0, (e - s) / SR, e - s, endpoint=False, dtype=np.float32)
        env = np.sin(np.pi * lt / ((e - s) / SR)) ** 0.55
        f0, f1, f2, f3 = chords[bar_idx % len(chords)]
        pad = (
            0.40 * np.sin(2 * np.pi * f0 * lt)
            + 0.30 * np.sin(2 * np.pi * f1 * lt)
            + 0.18 * np.sin(2 * np.pi * f2 * lt)
            + 0.12 * np.sin(2 * np.pi * f3 * lt)
        )
        bgm[s:e] += (pad * env * 0.015).astype(np.float32)

    bpm = 104.0
    step_sec = (60.0 / bpm) / 2.0
    arp_hz = [
        261.63, 392.00, 523.25, 392.00, 311.13, 392.00, 523.25, 392.00,
        207.65, 311.13, 415.30, 311.13, 261.63, 311.13, 415.30, 311.13,
        311.13, 392.00, 466.16, 622.25, 466.16, 392.00, 466.16, 311.13,
        233.08, 293.66, 349.23, 466.16, 349.23, 293.66, 349.23, 233.08,
    ]
    note_len = int(0.32 * SR)
    nt = np.linspace(0, 0.32, note_len, endpoint=False, dtype=np.float32)
    step_idx = 0
    cur_t = 0.25
    while cur_t < total_sec - 0.35:
        pos = int(cur_t * SR)
        f = arp_hz[step_idx % len(arp_hz)]
        pluck = (0.75 * np.sin(2 * np.pi * f * nt) + 0.18 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-14 * nt)) * np.exp(-8.5 * nt)
        end = min(n, pos + note_len)
        bgm[pos:end] += pluck[: end - pos] * 0.011
        cur_t += step_sec
        step_idx += 1

    fi = min(n, int(0.6 * SR))
    fo = min(n, int(1.2 * SR))
    bgm[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
    bgm[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32)
    return bgm


def mix_at(buf: np.ndarray, clip: np.ndarray, t_sec: float):
    s = max(0, int(t_sec * SR))
    if s >= len(buf):
        return
    e = min(len(buf), s + len(clip))
    buf[s:e] += clip[: e - s]


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    prof = load_gemini_voice_profile()
    print(f"Using TTS Engine: {detect_engine()} | Voice Profile: {prof.get('voice')} ({prof.get('display_name')})")

    # Synthesize in TWO 5-beat continuous takes (ONLY 2 API requests total on EP.06 voice_sej8utdhif7n!)
    part1 = synthesize_episode_single_take(BEATS[:5], TEMP_DIR, "cosmos_ep01_v2_half1")
    part2 = synthesize_episode_single_take(BEATS[5:], TEMP_DIR, "cosmos_ep01_v2_half2")
    all_beat_results = part1 + part2

    cur_sec = 0.28  # Frame 8 exact start after Frames 0..7 High-CTR Cover!
    scenes_out = []
    all_subs = []
    vo_segments = []

    for b, (beat_samples, rel_bounds) in zip(BEATS, all_beat_results):
        scene_start = cur_sec
        vo_segments.append((scene_start, beat_samples))

        beat_qa_wav = TEMP_DIR / f"{b['id']}_v2_qa.wav"
        pcm_b = np.clip(beat_samples * 32767.0, -32768, 32767).astype(np.int16)
        with wave.open(str(beat_qa_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm_b.tobytes())

        beat_subs = []
        for c_idx, clause in enumerate(b["clauses"]):
            c_start = scene_start + rel_bounds[c_idx]
            c_end = scene_start + rel_bounds[c_idx + 1]
            sub_end = c_end + (0.06 if c_idx == len(b["clauses"]) - 1 else 0.0)
            sub_item = {
                "text": clause["text"],
                "start": round(c_start, 3),
                "end": round(sub_end, 3),
                "startFrame": int(round(c_start * FPS)),
                "endFrame": int(round(sub_end * FPS)),
            }
            beat_subs.append(sub_item)
            all_subs.append(sub_item)

        vo_end = scene_start + len(beat_samples) / SR
        scene_end = vo_end + b["gap_after"]
        scenes_out.append(
            {
                "id": b["id"],
                "scene": b["scene"],
                "start": round(scene_start, 3),
                "voEnd": round(vo_end, 3),
                "end": round(scene_end, 3),
                "startFrame": int(round(scene_start * FPS)),
                "endFrame": int(round(scene_end * FPS)),
                "durationInFrames": 1,
                "subs": beat_subs,
            }
        )
        cur_sec = scene_end
        print(f"  Aligned {b['id']} (1.000x UNTOUCHED EP06 voice): {len(beat_samples)/SR:.2f}s | bounds={rel_bounds}", flush=True)

    for i in range(len(scenes_out)):
        scenes_out[i]["startFrame"] = 0 if i == 0 else scenes_out[i - 1]["endFrame"]
        scenes_out[i]["durationInFrames"] = scenes_out[i]["endFrame"] - scenes_out[i]["startFrame"]

    total_frames = scenes_out[-1]["endFrame"]
    total_sec = total_frames / FPS + 0.15
    total_samples = int(math.ceil(total_sec * SR))

    vo_track = np.zeros(total_samples, dtype=np.float32)
    for start_sec, samples in vo_segments:
        mix_at(vo_track, samples * 1.25, start_sec)

    sfx_track = np.zeros(total_samples, dtype=np.float32)
    sm = {s["scene"]: s for s in scenes_out}

    mix_at(sfx_track, sfx_sub_boom(), 0.26)
    mix_at(sfx_track, sfx_warp_ping(784.0), sm["shot_01_paradox_93bly"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_cosmic_whoosh(), sm["shot_02_cosmic_zoom_hook"]["start"])
    mix_at(sfx_track, sfx_quantum_shimmer(), sm["shot_02_cosmic_zoom_hook"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_cosmic_whoosh(), sm["shot_03_planets_exoplanets"]["start"])
    mix_at(sfx_track, sfx_warp_ping(987.77), sm["shot_03_planets_exoplanets"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_sub_boom(), sm["shot_04_blackhole_andromeda"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_cosmic_whoosh(), sm["shot_05_cosmic_web_quipu"]["start"])
    mix_at(sfx_track, sfx_quantum_shimmer(), sm["shot_05_cosmic_web_quipu"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_sub_boom(), sm["shot_06_horizon_93bly_explained"]["start"])
    mix_at(sfx_track, sfx_warp_ping(659.25), sm["shot_07_multiverse_level_1"]["start"])
    mix_at(sfx_track, sfx_quantum_shimmer(), sm["shot_08_multiverse_level_2"]["start"])
    mix_at(sfx_track, sfx_quantum_shimmer(), sm["shot_09_multiverse_level_3_4"]["start"])
    mix_at(sfx_track, sfx_warp_ping(1046.5), sm["shot_09_multiverse_level_3_4"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_sub_boom(dur=0.85, vol=0.11), sm["shot_10_payoff_pale_blue_dot"]["start"])

    bgm_track = build_cosmic_ambient_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 22) * 0.72 + np.roll(bgm_track, 48) * 0.96
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep01_multiverse_cosmic_zoom_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    timeline_payload = {
        "episodeId": "ep01_multiverse_cosmic_zoom",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"COSMOS EP01 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
