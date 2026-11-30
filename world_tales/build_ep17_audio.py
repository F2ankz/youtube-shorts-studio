"""
EP.17 — Tham Luang: 18 Days That Stopped the World (`ep17_tham_luang_18days`)
100% TRUE EP.06 AUDIO ARCHITECTURE:
  - Exact EP.06 Voice ID (`voice_sej8utdhif7n`) in 1 single-take request (100% quota-efficient!)
  - 25 crisp clauses -> naturally ~160-168s (< 180.0s Shorts ceiling at 1.000x untouched speed!)
  - ZERO `atempo` speedup, ZERO `tighten_dead_air` pause chopping!
"""

import json
import math
import os
import wave
from pathlib import Path

import numpy as np

os.environ["GEMINI_STRICT_SINGLE_MODEL"] = "0"

from thai_tts_articulator import (
    SR,
    detect_engine,
    load_gemini_voice_profile,
    synthesize_episode_single_take,
    synthesize_natural_beat,
)

PROJ_DIR = Path(__file__).resolve().parent
AUDIO_DIR = PROJ_DIR / "public" / "audio"
TEMP_DIR = PROJ_DIR / "episodes" / "ep17_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep17_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_impossible_odds_paradox",
        "clauses": [
            {"text": "รู้ไหมว่าในภารกิจถ้ำหลวงปี 2018... โอกาสรอดครบทุกคนเคยถูกประเมินว่า แทบเป็นศูนย์!", "tts": "รู้ไหมครับว่าในภารกิจถ้ำหลวง ปี สองพันสิบแปด... โอกาสรอดครบทุกคน เคยถูกประเมินว่าแทบเป็นศูนย์"},
            {"text": "เพราะทีมหมูป่า 13 ชีวิต ติดอยู่ลึกในภูเขา 4 กิโลเมตร ท่ามกลางน้ำป่ามืดสนิท!", "tts": "เพราะทีมหมูป่าสิบสามชีวิต... ติดอยู่ลึกในภูเขาถึงสี่กิโลเมตร ท่ามกลางน้ำป่ามืดสนิท"},
            {"text": "แต่โลกกลับได้เห็นปาฏิหาริย์ 18 วัน ที่เปลี่ยนภารกิจที่เป็นไปไม่ได้ ให้สำเร็จครบทุกคน!", "tts": "แต่โลกกลับได้เห็นปาฏิหาริย์สิบแปดวัน... ที่เปลี่ยนภารกิจที่เป็นไปไม่ได้ ให้รอดครบทุกคนครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_cave_trap_hook",
        "clauses": [
            {"text": "โจทย์ที่บีบหัวใจที่สุดคือ เด็กหลายคนว่ายน้ำไม่เป็น และไม่เคยดำน้ำมาก่อน!", "tts": "<breath> โจทย์ที่บีบหัวใจที่สุดคือ... เด็กหลายคนว่ายน้ำไม่เป็น และไม่เคยดำน้ำมาก่อนในชีวิต"},
            {"text": "ทีมกู้ภัยใช้วิธีไหน พาพวกเขาฝ่าน้ำเชี่ยวมืดมิดออกมาได้ทันก่อนพายุเข้า?!", "tts": "ทีมกู้ภัยใช้วิธีไหน... พาพวกเขาฝ่าน้ำเชี่ยวมืดมิดออกมาได้ทัน ไปดูกันครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_june23_monsoon_flood",
        "clauses": [
            {"text": "23 มิ.ย. 2018 หลังซ้อมบอลเสร็จ ทีมหมูป่า 13 คน เข้าสำรวจถ้ำหลวง จ.เชียงราย", "tts": "<breath> ยี่สิบสาม มิถุนายน ปี สองพันสิบแปด... หลังซ้อมฟุตบอลเสร็จ ทีมหมูป่าสิบสามคน เข้าไปในถ้ำหลวง จังหวัดเชียงราย"},
            {"text": "แต่จู่ๆ พายุฝนถล่มหนัก น้ำป่าทะลักท่วมโถงถ้ำอย่างรวดเร็ว จนปิดทางออกทั้งหมด!", "tts": "แต่จู่ๆ พายุฝนถล่มหนัก... น้ำป่าทะลักท่วมโถงถ้ำอย่างรวดเร็ว จนปิดทางออกทั้งหมด"},
            {"text": "ทั้ง 13 ชีวิต ต้องหนีน้ำลึกเข้าไปถึง เนินนมสาว ห่างจากปากถ้ำถึง 4 กิโลเมตร!", "tts": "ทั้งสิบสามชีวิต ต้องหนีน้ำลึกเข้าไปจนถึง เนินนมสาว... ห่างจากปากถ้ำถึงสี่กิโลเมตรครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_world_converges_chiangrai",
        "clauses": [
            {"text": "นักดำน้ำถ้ำมือหนึ่งจากอังกฤษ ออสเตรเลีย สหรัฐฯ ญี่ปุ่น และจีน รีบบินมาช่วยไทยทันที!", "tts": "<breath> ทันทีที่ข่าวออกไปทั่วโลก นักดำน้ำถ้ำมือหนึ่งจากอังกฤษ ออสเตรเลีย สหรัฐ ญี่ปุ่น และจีน... รีบบินมาช่วยไทยทันที"},
            {"text": "ผนึกกำลังหน่วยซีลไทยและจิตอาสา สูบน้ำออกกว่าพันล้านลิตร!", "tts": "ผนึกกำลังกับหน่วยซีลไทยและจิตอาสานับหมื่นคน... เร่งสูบน้ำออกจากถ้ำกว่าพันล้านลิตร"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_day10_british_divers_find",
        "clauses": [
            {"text": "คืนวันที่ 2 ก.ค. หลังค้นหาท่ามกลางน้ำขุ่นคลั่กนานเกือบ 10 วันเต็ม...", "tts": "<breath> จนคืนวันที่สอง กรกฎาคม... หลังค้นหาท่ามกลางน้ำขุ่นเชี่ยวนานเกือบสิบวันเต็ม"},
            {"text": "สองนักดำน้ำอังกฤษ จอห์น โวลันเธน และ ริก สแตนตัน ก็โผล่พ้นน้ำขึ้นที่เนินนมสาว!", "tts": "สองนักดำน้ำชาวอังกฤษ จอห์น โวลันเธน และ ริก สแตนตัน... ก็โผล่พ้นน้ำขึ้นที่เนินนมสาว"},
            {"text": "วินาทีที่ไฟฉายส่องเห็นทั้ง 13 ชีวิตยังปลอดภัย เสียงไชโยก็ดังกึกก้องไปทั่วโลก!", "tts": "วินาทีที่ไฟฉายส่องไปเห็นทั้งสิบสามชีวิตยังปลอดภัย... คนทั้งโลกก็เฮลั่นด้วยความดีใจครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_oxygen_drop_saman_sacrifice",
        "clauses": [
            {"text": "แต่วิกฤตยังไม่จบ! ออกซิเจนในโถงถ้ำลดต่ำเหลือ 15% และพายุลูกใหม่กำลังจ่อถล่ม!", "tts": "<breath> แต่วิกฤตยังไม่จบ ออกซิเจนในถ้ำลดต่ำเหลือสิบห้าเปอร์เซ็นต์... และพายุลูกใหม่กำลังจ่อถล่ม"},
            {"text": "จ่าเอกสมาน กุนัน อดีตหน่วยซีลไทย ต้องสละชีวิตขณะลำเลียงถังอากาศเข้าไปวางใต้น้ำ!", "tts": "จ่าเอกสมาน กุนัน อดีตหน่วยซีลไทย... ต้องสละชีวิตขณะลำเลียงถังอากาศเข้าไปวางใต้น้ำครับ"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_38cm_squeeze_dilemma",
        "clauses": [
            {"text": "ทางรอดเดียวคือต้องดำน้ำฝ่าช่องแคบมืดสนิท ที่กว้างเพียง 38 เซนติเมตร!", "tts": "<breath> ทางรอดเดียวที่เหลืออยู่ คือต้องดำน้ำมุดช่องแคบมืดสนิท... ที่กว้างเพียง สามสิบแปดเซนติเมตร"},
            {"text": "ขนาดนักดำน้ำระดับโลกยังต้องถอดถังอากาศดันลอดทีละคืบ นานถึง 3 ชั่วโมง!", "tts": "ขนาดนักดำน้ำระดับโลก ยังต้องถอดถังอากาศดันลอดทีละคืบ... นานถึงสามชั่วโมง"},
            {"text": "ถ้าเด็กตื่นตระหนกกลางทางเพียงเสี้ยววินาที อาจหมายถึงชีวิตของทั้งคู่ทันที!", "tts": "ถ้าเด็กตื่นตกใจกลางทางเพียงเสี้ยววินาที... อาจหมายถึงชีวิตของทั้งเด็กและนักดำน้ำทันที"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_anesthesia_secret_plan",
        "clauses": [
            {"text": "หมอริชาร์ด แฮร์ริส แพทย์นักดำน้ำออสเตรเลีย จึงตัดสินใจเดิมพันครั้งประวัติศาสตร์!", "tts": "<breath> คุณหมอริชาร์ด แฮร์ริส แพทย์นักดำน้ำชาวออสเตรเลีย... จึงตัดสินใจเดิมพันครั้งประวัติศาสตร์"},
            {"text": "ด้วยการวางยาสลบให้เด็กหลับสนิท สวมหน้ากากเต็มหน้า แล้วมัดลงเปลกู้ภัยพิเศษ!", "tts": "ด้วยการวางยาสลบให้เด็กแต่ละคนหลับสนิท... สวมหน้ากากเต็มหน้า แล้วมัดลงเปลกู้ภัยพิเศษ"},
            {"text": "ให้นักดำน้ำประคองลอดใต้น้ำและไต่เชือก ส่งต่อกันเป็นทอดๆ ตลอด 4 กิโลเมตร!", "tts": "ให้นักดำน้ำประคองลอดใต้น้ำและไต่เชือก... ส่งต่อกันเป็นทอดๆ ตลอดสี่กิโลเมตรครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_18days_all_13_saved",
        "clauses": [
            {"text": "ตลอด 3 วันระทึก 8 ถึง 10 ก.ค. ทีมหมูป่าถูกพาออกมาได้สำเร็จ จนครบทั้ง 13 ชีวิต!", "tts": "<breath> ตลอดสามวันระทึก แปดถึงสิบกรกฎาคม... ทีมหมูป่าถูกพาออกมาได้สำเร็จ จนครบทั้งสิบสามชีวิต"},
            {"text": "และไม่กี่ชั่วโมงหลังหน่วยซีลคนสุดท้ายออกจากถ้ำ เครื่องสูบน้ำก็พัง น้ำท่วมถ้ำทันที!", "tts": "และไม่กี่ชั่วโมงหลังหน่วยซีลคนสุดท้ายออกจากถ้ำ... เครื่องสูบน้ำหลักก็พัง น้ำทะลักท่วมถ้ำทันทีครับ"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_humanity_united_payoff",
        "clauses": [
            {"text": "ปฏิบัติการถ้ำหลวง 18 วัน จึงกลายเป็นตำนานที่พิสูจน์ให้โลกเห็นว่า...", "tts": "<breath> ปฏิบัติการถ้ำหลวงสิบแปดวัน... จึงกลายเป็นตำนานที่พิสูจน์ให้โลกเห็นว่า"},
            {"text": "เมื่อมนุษยชาติรวมใจเป็นหนึ่งเดียว แม้ภารกิจที่เป็นไปไม่ได้ ก็กลายเป็นจริงได้ครับ!", "tts": "เมื่อมนุษยชาติไร้พรมแดนรวมใจเป็นหนึ่งเดียว... แม้ภารกิจที่เป็นไปไม่ได้ ก็กลายเป็นจริงได้ครับ"},
        ],
        "gap_after": 0.24,
    },
]


def sfx_pop(freq0=340.0, freq1=720.0, dur=0.085, vol=0.11) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    phase = 2 * np.pi * (freq0 * t + 0.5 * (freq1 - freq0) * (t ** 2) / dur)
    return (np.sin(phase) * np.sin(np.pi * t / dur) * np.exp(-14 * t) * vol).astype(np.float32)


def sfx_whoosh(dur=0.28, vol=0.09) -> np.ndarray:
    rng = np.random.default_rng(42)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    smooth = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(18) / 18, mode="same")
    sweep = np.sin(2 * np.pi * (140 + 240 * (t / dur)) * t) * 0.35
    return ((smooth * 2.2 + sweep) * (np.sin(np.pi * (t / dur)) ** 1.6) * vol).astype(np.float32)


def sfx_rewind(dur=0.48, vol=0.13) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    chirp = np.sin(2 * np.pi * (950 * t - 620 * (t ** 2) / dur + 90 * np.sin(55 * t)))
    return (chirp * (0.55 + 0.45 * np.sin(2 * np.pi * 28 * t)) * (np.sin(np.pi * (t / dur)) ** 0.7) * vol).astype(np.float32)


def sfx_alert_ping(dur=0.42, vol=0.11) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ping = np.sin(2 * np.pi * 1046.5 * t) * np.exp(-7.0 * t)
    return (ping * vol).astype(np.float32)


def sfx_stamp(dur=0.18, vol=0.13) -> np.ndarray:
    rng = np.random.default_rng(99)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (110 * np.exp(-13 * t)) * t) * np.exp(-14 * t)
    snap = rng.standard_normal(n).astype(np.float32) * np.exp(-42 * t) * 0.28
    return ((thud + snap) * vol).astype(np.float32)


def build_tense_pulse_bgm(n: int) -> np.ndarray:
    total_sec = n / SR
    bgm = np.zeros(n, dtype=np.float32)
    bpm = 118.0
    step_sec = (60.0 / bpm) / 2.0
    pattern_hz = [
        261.63, 311.13, 392.00, 523.25, 392.00, 311.13, 392.00, 261.63,
        207.65, 261.63, 311.13, 415.30, 311.13, 261.63, 311.13, 207.65,
        311.13, 392.00, 466.16, 622.25, 466.16, 392.00, 466.16, 311.13,
        246.94, 293.66, 392.00, 493.88, 392.00, 293.66, 246.94, 196.00,
    ]
    bass_hz = [130.81] * 8 + [103.83] * 8 + [155.56] * 8 + [98.00] * 8

    step_idx = 0
    cur_t = 0.0
    note_len = int(0.20 * SR)
    nt = np.linspace(0, 0.20, note_len, endpoint=False)
    while cur_t < total_sec - 0.25:
        pos = int(cur_t * SR)
        f = pattern_hz[step_idx % len(pattern_hz)]
        pluck = (
            0.65 * np.sin(2 * np.pi * f * nt)
            + 0.20 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-18 * nt)
        ) * np.exp(-13.0 * nt)
        end = min(n, pos + note_len)
        bgm[pos:end] += pluck[: end - pos] * 0.016
        if step_idx % 4 == 0:
            bf = bass_hz[step_idx % len(bass_hz)]
            bgm[pos:end] += (np.sin(2 * np.pi * bf * nt) * np.exp(-9.0 * nt))[: end - pos] * 0.021
        cur_t += step_sec
        step_idx += 1

    bgm[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))
    bgm[-int(0.8 * SR) :] *= np.linspace(1, 0, int(0.8 * SR))
    return bgm


def mix_at(buf: np.ndarray, clip: np.ndarray, t_sec: float):
    s = max(0, int(t_sec * SR))
    if s >= len(buf):
        return
    e = min(len(buf), s + len(clip))
    buf[s:e] += clip[: e - s]


def synth_full_safe(beats: list[dict], chunk_name: str) -> list[tuple[np.ndarray, list[float]]]:
    res = synthesize_episode_single_take(beats, TEMP_DIR, chunk_name)
    out = []
    for b, (arr, bounds) in zip(beats, res):
        dur = len(arr) / SR
        max_expected = 8.5 * len(b["clauses"]) + 2.0
        if dur > max_expected or dur < 5.5:
            print(f"    [Guard] {b['id']} duration {dur:.2f}s (max={max_expected:.1f}s) -> re-synthesizing standalone!", flush=True)
            arr, bounds = synthesize_natural_beat([c["tts"] for c in b["clauses"]], TEMP_DIR, b["id"])
        out.append((arr, bounds))
    return out


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    prof = load_gemini_voice_profile()
    print(f"Using TTS Engine: {detect_engine()} | Voice Profile: {prof.get('voice')} ({prof.get('display_name')})")

    all_beat_results = synth_full_safe(BEATS, "ep17_full")

    cur_sec = 0.28
    scenes_out = []
    all_subs = []
    vo_segments = []

    for b, (beat_samples, rel_bounds) in zip(BEATS, all_beat_results):
        scene_start = cur_sec
        vo_segments.append((scene_start, beat_samples))

        beat_qa_wav = TEMP_DIR / f"{b['id']}_qa.wav"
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
            sub_end = c_end + (0.05 if c_idx == len(b["clauses"]) - 1 else 0.0)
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
        print(f"  Aligned {b['id']} (1.000x EP06 voice): {len(beat_samples)/SR:.2f}s | bounds={rel_bounds}", flush=True)

    for i in range(len(scenes_out)):
        scenes_out[i]["startFrame"] = 0 if i == 0 else scenes_out[i - 1]["endFrame"]
        scenes_out[i]["durationInFrames"] = scenes_out[i]["endFrame"] - scenes_out[i]["startFrame"]

    total_frames = scenes_out[-1]["endFrame"]
    total_sec = total_frames / FPS + 0.12
    total_samples = int(math.ceil(total_sec * SR))

    vo_track = np.zeros(total_samples, dtype=np.float32)
    for start_sec, samples in vo_segments:
        mix_at(vo_track, samples * 1.25, start_sec)

    sfx_track = np.zeros(total_samples, dtype=np.float32)
    sm = {s["scene"]: s for s in scenes_out}

    mix_at(sfx_track, sfx_alert_ping(), 0.25)
    mix_at(sfx_track, sfx_pop(380, 780), sm["shot_01_impossible_odds_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_cave_trap_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_june23_monsoon_flood"]["start"] - 0.04))
    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_world_converges_chiangrai"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(420, 860), sm["shot_05_day10_british_divers_find"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_alert_ping(), sm["shot_06_oxygen_drop_saman_sacrifice"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_07_38cm_squeeze_dilemma"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(400, 820), sm["shot_08_anesthesia_secret_plan"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(440, 880), sm["shot_09_18days_all_13_saved"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_humanity_united_payoff"]["subs"][1]["start"])

    bgm_track = build_tense_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep17_tham_luang_18days_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    timeline_payload = {
        "episodeId": "ep17_tham_luang_18days",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP17 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
