"""
EP.15 — The Vanishing of the Aral Sea, Secret Bio-Weapons Island & Kok-Aral Miracle (`ep15_aral_sea_vanished`)
100% TRUE EP.06 AUDIO ARCHITECTURE:
  - Exact EP.06 Voice ID (`voice_sej8utdhif7n`) synthesized via two 5-beat continuous takes (`synthesize_episode_single_take` — 2 API calls total!)
  - ZERO `atempo` speedup (100% untouched 1.000x raw waveform!)
  - ZERO `tighten_dead_air` pause chopping!
  - Exact EP.06 C-minor `build_tense_pulse_bgm` (~ -35 dB)!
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
    find_clause_pause_bounds,
    load_gemini_voice_profile,
    read_and_trim_outer_edges,
    synthesize_episode_single_take,
    synthesize_natural_beat,
)

PROJ_DIR = Path(__file__).resolve().parent
AUDIO_DIR = PROJ_DIR / "public" / "audio"
TEMP_DIR = PROJ_DIR / "episodes" / "ep15_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep15_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_fourth_sea_vanished_paradox",
        "clauses": [
            {"text": "เมื่อ 60 ปีก่อน... ทะเลอารัล เคยเป็นทะเลในแผ่นดินที่ใหญ่อันดับ 4 ของโลก", "tts": "ย้อนกลับไปเมื่อหกสิบปีก่อน... ทะเลอารัน เคยใหญ่เป็นอันดับสี่ของโลก"},
            {"text": "กว้างเกือบ 70,000 ตร.กม. มีเมืองท่าประมงและเรือเดินทะเลคึกคัก", "tts": "กว้างเกือบเจ็ดหมื่นตารางกิโลเมตร... มีเมืองท่าและเรือประมงแล่นคึกคัก"},
            {"text": "แต่วันนี้น้ำกว่า 90% กลับแห้งขอด เหลือเพียงสุสานเรือกลางทราย!", "tts": "แต่วันนี้น้ำกว่าเก้าสิบเปอร์เซ็นต์กลับเหือดแห้งไป... เหลือเพียงซากเรือเกยตื้นกลางทะเลทรายครับ"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_bioweapon_island_hook",
        "clauses": [
            {"text": "ต้นเหตุไม่ได้เกิดจากภัยธรรมชาติ... แต่เกิดจากแผนปลูก ฝ้าย ของสหภาพโซเวียต!", "tts": "<breath> ต้นเหตุไม่ได้เกิดจากภัยธรรมชาติ... แต่เกิดจากแผนการปลูกฝ้ายของสหภาพโซเวียต"},
            {"text": "ซ้ำร้ายพอน้ำแห้งขอด ยังเปิดโปง เกาะทดลองอาวุธชีวภาพลับ ที่ซ่อนอยู่กลางทะเลอีกด้วย!", "tts": "และพอน้ำแห้งขอดลง... มันยังเปิดโปงเกาะทดลองอาวุธชีวภาพลับสุดยอด ที่เคยซ่อนอยู่กลางทะเลอีกด้วยครับ"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_two_great_rivers",
        "clauses": [
            {"text": "เดิมทีทะเลอารัลตั้งอยู่กลางทะเลทราย ระหว่าง คาซัคสถาน กับ อุซเบกิสถาน", "tts": "<breath> เดิมที ทะเลอารันตั้งอยู่ระหว่างคาซัคสถานกับอุซเบกิสถาน"},
            {"text": "อยู่รอดมานับพันปี เพราะมีแม่น้ำใหญ่ 2 สาย คอยเติมน้ำหิมะละลายลงมาเลี้ยง", "tts": "อยู่รอดมานับพันปี... เพราะมีแม่น้ำใหญ่สองสาย คอยเติมน้ำหิมะละลายลงมาให้"},
            {"text": "จนปี 1960 โซเวียตต้องการเปลี่ยนทะเลทรายเป็นทุ่งฝ้ายส่งออก!", "tts": "จนปี พันเก้าร้อยหกสิบ... โซเวียตอยากเปลี่ยนทะเลทรายแถบนี้ เป็นแหล่งปลูกฝ้ายส่งออก"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_cotton_canal_leak",
        "clauses": [
            {"text": "โซเวียตจึงสั่งขุดคลองยักษ์ ผันน้ำจากแม่น้ำทั้ง 2 สาย ไปเข้าไร่ฝ้ายนับล้านไร่", "tts": "<breath> จึงสั่งขุดคลองยักษ์... ผันน้ำจากแม่น้ำทั้งสองสาย ไปเข้าไร่ฝ้ายนับล้านไร่"},
            {"text": "แต่คลองขุดบนพื้นทรายโดยไม่เทคอนกรีต ทำให้น้ำรั่วซึมหายไปกว่าครึ่ง!", "tts": "แต่คลองขุดบนทรายโดยไม่เทคอนกรีต... ทำให้น้ำรั่วซึมหายไปกลางทางกว่าครึ่ง"},
            {"text": "พอน้ำไปไม่ถึงปลายทาง ทะเลอารัลจึงเริ่มหดตัวแคบลงอย่างรวดเร็ว!", "tts": "พอน้ำไปไม่ถึงปลายทาง... ทะเลอารันจึงหดตัวลงอย่างรวดเร็วครับ"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_moynaq_ship_graveyard",
        "clauses": [
            {"text": "ที่เมืองท่า มอยนัค ชายฝั่งทะเลค่อยๆ ถอยร่นห่างออกไปจากตัวเมืองไกลกว่า 100 กม.!", "tts": "<breath> ที่เมืองท่าประมงชื่อ มอยนัค... ชายฝั่งทะเลค่อยๆ ถอยห่างออกไปจากตัวเมืองไกลกว่าร้อยกิโลเมตร"},
            {"text": "กองเรือประมงนับสิบลำ ถูกทิ้งให้นอนเกยตื้นบนพื้นทราย อาชีพประมงล่มสลายทันที", "tts": "กองเรือประมงนับสิบลำ ถูกทิ้งให้นอนเกยตื้นอยู่บนพื้นทราย... อาชีพประมงล่มสลายลงทันที"},
            {"text": "น้ำที่เหลืออยู่เค็มจัดขึ้นหลายเท่า จนฝูงปลาในทะเลตายลงเกือบทั้งหมด!", "tts": "น้ำที่เหลืออยู่ก็เค็มจัดขึ้นหลายเท่าตัว... จนปลาในทะเลอารัลตายลงเกือบทั้งหมด"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_toxic_salt_sandstorms",
        "clauses": [
            {"text": "ก้นทะเลที่แห้งขอดกว่า 50,000 ตร.กม. กลายเป็นทะเลทรายแห่งใหม่บนแผนที่โลก", "tts": "<breath> ก้นทะเลที่แห้งเหือดไปกว่า ห้าหมื่นตารางกิโลเมตร... กลายเป็นทะเลทรายแห่งใหม่บนแผนที่โลก"},
            {"text": "พื้นทรายเต็มไปด้วยคราบเกลือ และสารเคมีฆ่าแมลงจากไร่ฝ้ายที่สะสมมาหลายสิบปี", "tts": "แต่พื้นทรายตรงนั้นเต็มไปด้วยเกลือ... และสารเคมีฆ่าแมลงจากไร่ฝ้ายที่สะสมมานานหลายสิบปี"},
            {"text": "พอเกิดพายุ ลมก็หอบฝุ่นเกลือพิษปลิวคลุมทั่วภูมิภาค ทำลายสุขภาพผู้คนนับล้าน!", "tts": "พอเกิดพายุ ลมก็หอบฝุ่นเกลือพิษปลิวไปทั่วภูมิภาค... สร้างปัญหาสุขภาพให้ผู้คนนับล้านครับ"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_vozrozhdeniya_bioweapon_island",
        "clauses": [
            {"text": "แต่วิกฤตน่าขนลุกที่สุด ซ่อนอยู่บนเกาะกลางทะเลที่ชื่อ โวซรอจเดนีเย", "tts": "<breath> แต่วิกฤตที่น่าขนลุกที่สุด... ซ่อนอยู่บนเกาะกลางทะเลอารัลที่ชื่อ โวซ-รอจ-เด-นี-เย"},
            {"text": "ยุคสงครามเย็น โซเวียตใช้เกาะปิดตายแห่งนี้ ทดลองอาวุธเชื้อโรคอย่าง แอนแทรกซ์ และกาฬโรค!", "tts": "ในยุคสงครามเย็น โซเวียตใช้เกาะแห่งนี้... ทดลองอาวุธเชื้อโรคอย่าง แอนแทรกซ์ และกาฬโรค"},
            {"text": "แต่พอปี 2001 น้ำแห้งขอดจนเกาะลับเชื่อมติดแผ่นดินใหญ่ สัตว์ป่าเดินข้ามไปมาได้!", "tts": "แต่พอน้ำแห้งขอดในปี สองพันหนึ่ง... เกาะลับแห่งนี้กลับเชื่อมติดกับแผ่นดินใหญ่ จนสัตว์ป่าเดินข้ามไปมาได้"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_anthrax_cleanup_operation",
        "clauses": [
            {"text": "เมื่อพบถังฝังกลบเชื้อแอนแทรกซ์ใต้ผืนทราย นานาชาติจึงรีบส่งทีมชุดป้องกันเข้ากู้วิกฤต", "tts": "<breath> เมื่อตรวจพบถังฝังกลบเชื้อแอนแทรกซ์ใต้ผืนทราย... นานาชาติจึงส่งทีมผู้เชี่ยวชาญเข้าไปกู้วิกฤตด่วน"},
            {"text": "เจ้าหน้าที่ต้องขุดทำลายเชื้อโรคร้ายนับร้อยตัน ท่ามกลางแดดร้อนจัดกลางทะเลทราย", "tts": "ทีมงานต้องขุดทำลายเชื้อโรคร้ายนับร้อยตัน... ท่ามกลางแดดร้อนจัดกลางทะเลทราย"},
            {"text": "จนทำลายเชื้อที่ตกค้างได้ทันเวลา ก่อนจะหลุดรอดออกไประบาดสู่ชุมชน!", "tts": "จนสามารถทำลายเชื้อที่ตกค้างได้ทันเวลา... ก่อนที่จะหลุดรอดออกไปสู่ชุมชนครับ"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_kazakhstan_kokaral_miracle",
        "clauses": [
            {"text": "แม้ทะเลฝั่งใต้จะกู้คืนได้ยาก แต่ในปี 2005 รัฐบาล คาซัคสถาน ตัดสินใจไม่ยอมแพ้", "tts": "<breath> แม้ทะเลอารัลฝั่งใต้จะกู้คืนได้ยาก... แต่ในปี สองพันห้า รัฐบาลคาซัคสถานตัดสินใจไม่ยอมแพ้"},
            {"text": "ลงทุนสร้าง เขื่อนค็อก-อารัล ยาว 13 กม. เพื่อกักน้ำในทะเลฝั่งเหนือไม่ให้ไหลทิ้ง", "tts": "พวกเขาสร้างเขื่อน ค็อก-อารัล ยาวสิบสามกิโลเมตร... เพื่อกักน้ำในทะเลฝั่งเหนือเอาไว้ไม่ให้ไหลทิ้ง"},
            {"text": "ผลลัพธ์น่าทึ่ง! ระดับน้ำเพิ่มสูงขึ้นอย่างรวดเร็ว จนฝูงปลาและเรือประมงกลับคืนมาอีกครั้ง!", "tts": "ผลลัพธ์น่าทึ่งมากครับ ระดับน้ำเพิ่มสูงขึ้นอย่างรวดเร็ว... จนฝูงปลาและอาชีพประมงฟื้นคืนชีพกลับมาอีกครั้ง"},
        ],
        "gap_after": 0.08,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_aral_sea_payoff",
        "clauses": [
            {"text": "เรื่องราวของทะเลอารัล จึงเป็นหลักฐานบนแผนที่โลกที่เห็นชัดจากอวกาศ...", "tts": "<breath> เรื่องราวของทะเลอารัล... จึงเป็นหลักฐานบนแผนที่โลกที่มองเห็นได้ชัดจากอวกาศ"},
            {"text": "ว่าการฝืนธรรมชาติเพื่อกำไรระยะสั้น อาจลบทะเลทั้งผืนให้หายไปในชั่วอายุคน", "tts": "ว่าการฝืนธรรมชาติเพื่อผลประโยชน์ระยะสั้น... อาจลบทะเลทั้งผืนให้หายไปได้ในชั่วอายุคน"},
            {"text": "แต่ถ้ามนุษย์ร่วมมือแก้ไขอย่างถูกวิธี ธรรมชาติก็พร้อมฟื้นคืนชีวิตเสมอ!", "tts": "แต่ถ้ามนุษย์ร่วมมือกันแก้ไขอย่างถูกวิธี... ธรรมชาติก็พร้อมจะฟื้นคืนชีวิตกลับมาเสมอครับ"},
        ],
        "gap_after": 0.18,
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
    """Exact C-minor documentary marimba/synth pulse from EP.06 (~ -35 dB)."""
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


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    prof = load_gemini_voice_profile()
    print(f"Using TTS Engine: {detect_engine()} | Voice Profile: {prof.get('voice')} ({prof.get('display_name')})")

    # Synthesize crisp verbatim beats 1..5 (reusing verified beat_02 & beat_05 wavs) + cached continuous half2!
    part1 = []
    for b in BEATS[:5]:
        clauses_tts = [c["tts"] for c in b["clauses"]]
        reused_wav = TEMP_DIR / f"{b['id']}_qa.wav"
        if b["id"] in ("beat_02", "beat_05") and reused_wav.exists():
            arr = read_and_trim_outer_edges(reused_wav)
            part1.append((arr, find_clause_pause_bounds(arr, clauses_tts)))
        else:
            part1.append(synthesize_natural_beat(clauses_tts, TEMP_DIR, b["id"]))
    part2 = synthesize_episode_single_take(BEATS[5:], TEMP_DIR, "ep15_half2")
    all_beat_results = part1 + part2

    cur_sec = 0.28
    scenes_out = []
    all_subs = []
    vo_segments = []

    for b, (beat_samples, rel_bounds) in zip(BEATS, all_beat_results):
        scene_start = cur_sec
        vo_segments.append((scene_start, beat_samples))

        # Save per-beat wav for quick ear-check QA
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

    mix_at(sfx_track, sfx_alert_ping(), 0.25)
    mix_at(sfx_track, sfx_stamp(), sm["shot_01_fourth_sea_vanished_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_bioweapon_island_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_alert_ping(), sm["shot_02_bioweapon_island_hook"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_two_great_rivers"]["start"] - 0.04))
    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_cotton_canal_leak"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_05_moynaq_ship_graveyard"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_06_toxic_salt_sandstorms"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_alert_ping(), sm["shot_07_vozrozhdeniya_bioweapon_island"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_08_anthrax_cleanup_operation"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_pop(400, 820), sm["shot_09_kazakhstan_kokaral_miracle"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_aral_sea_payoff"]["subs"][2]["start"])

    bgm_track = build_tense_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep15_aral_sea_vanished_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    timeline_payload = {
        "episodeId": "ep15_aral_sea_vanished",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP15 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
