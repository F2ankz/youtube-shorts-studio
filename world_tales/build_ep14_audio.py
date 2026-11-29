"""
EP.14 — 1986 Chernobyl Nuclear Disaster & The 3 Suicide Divers Who Saved Europe (`ep14_chernobyl_1986`)
100% TRUE EP.06 AUDIO ARCHITECTURE:
  - Exact EP.06 Voice ID (`voice_sej8utdhif7n`)
  - ZERO `atempo` speedup (100% untouched 1.000x raw waveform!)
  - ZERO `tighten_dead_air` pause chopping (100% natural human breaths & pauses!)
  - Short conversational `...` phrasing + exact EP.06 C-minor `build_tense_pulse_bgm`!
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
    synthesize_natural_beat,
)

PROJ_DIR = Path(__file__).resolve().parent
AUDIO_DIR = PROJ_DIR / "public" / "audio"
TEMP_DIR = PROJ_DIR / "episodes" / "ep14_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep14_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_40sec_hiroshima_paradox",
        "clauses": [
            {"text": "คืนวันที่ 26 เม.ย. 1986... การทดลองระบบไฟแค่ 40 วินาที ที่เชอร์โนบิล", "tts": "ย้อนกลับไปคืนวันที่ยี่สิบหก เมษายน ปี พันเก้าร้อยแปดสิบหก... ในโรงไฟฟ้าเชอร์โนบิล"},
            {"text": "กลับจุดชนวนหายนะนิวเคลียร์ครั้งใหญ่ที่สุด ในประวัติศาสตร์มนุษยชาติ", "tts": "การทดสอบระบบไฟที่ใช้เวลาแค่ สี่สิบวินาที... กลับจุดชนวนหายนะนิวเคลียร์ครั้งใหญ่ที่สุดในโลก"},
            {"text": "ปล่อยกัมมันตรังสีพุ่งขึ้นฟ้า... มากกว่าระเบิดที่ฮิโรชิม่าถึง 400 เท่า!", "tts": "ปล่อยกัมมันตรังสีพุ่งขึ้นสู่ท้องฟ้า... มากกว่าระเบิดปรมาณูที่ฮิโรชิม่าถึง สี่ร้อยเท่าครับ"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_second_explosion_diver_hook",
        "clauses": [
            {"text": "เมฆรังสีลอยคลุมยุโรป... และกำลังจะเกิด การระเบิดครั้งที่สอง ที่ร้ายแรงกว่าเดิม", "tts": "<breath> เมฆรังสีลอยคลุมทั่วยุโรป... และใต้เตาปฏิกรณ์กำลังจะเกิดการระเบิดครั้งที่สอง ที่รุนแรงกว่าเดิม"},
            {"text": "จนวิศวกรอาสา 3 คน ต้องดำลงไปในน้ำปนเปื้อนรังสีที่มืดสนิทเพื่อหยุดมัน!", "tts": "จนวิศวกรอาสาสมัครสามคน... ต้องยอมดำลงไปในน้ำปนเปื้อนรังสีที่มืดสนิท เพื่อเซฟทวีปยุโรปครับ"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_reactor4_test",
        "clauses": [
            {"text": "ต้นเหตุเกิดที่เตาหมายเลข 4 ใกล้เมือง พริเพียต ในสหภาพโซเวียต", "tts": "<breath> ต้นเหตุเกิดที่เตาหมายเลขสี่... ใกล้เมืองพริเพียต ในยุคโซเวียต"},
            {"text": "คืนนั้นทีมงานปิดระบบนิรภัย เพื่อจำลองไฟดับทดสอบกังหันสำรอง", "tts": "คืนนั้นทีมงานปิดระบบนิรภัย... เพื่อจำลองไฟดับทดสอบกังหัน"},
            {"text": "แต่เตารุ่นนี้มีจุดอ่อนร้ายแรง พอไฟตกต่ำ ปฏิกิริยากลับพุ่งทะลุเพดาน!", "tts": "แต่เตารุ่นนี้มีจุดอ่อน... พอกำลังไฟตกต่ำ ปฏิกิริยากลับพุ่งทะลุเพดาน"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_az5_lid_explosion",
        "clauses": [
            {"text": "ตีหนึ่ง 23 นาที วิศวกรรีบกดปุ่มฉุกเฉิน หย่อนแท่งควบคุมลงไปดับเตา", "tts": "<breath> ตีหนึ่งยี่สิบสามนาที... วิศวกรรีบกดปุ่มฉุกเฉิน หย่อนแท่งควบคุมลงไปดับเตา"},
            {"text": "แต่ปลายแท่งกราไฟต์ กลับยิ่งเร่งความร้อนจนเกิดไอน้ำแรงดันสูง!", "tts": "แต่ปลายแท่งกราไฟต์กลับเร่งความร้อน... จนเกิดไอน้ำแรงดันสูง"},
            {"text": "ระเบิดฝาคอนกรีตหนัก 1,000 ตัน เปิดออก เพลิงรังสีพุ่งสู่ชั้นบรรยากาศ!", "tts": "ระเบิดฝาคอนกรีตหนักพันตันเปิดออก... เพลิงรังสีจึงพวยพุ่งขึ้นฟ้าครับ"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_sweden_alarm_coverup",
        "clauses": [
            {"text": "ตอนแรกโซเวียตปิดข่าวเงียบสนิท ชาวเมืองยังออกมาใช้ชีวิตตามปกติ", "tts": "<breath> ช่วงแรกทางการโซเวียตปิดข่าวเงียบสนิท... ผู้คนในเมืองยังออกมาเดินเล่นตามปกติ"},
            {"text": "จน 2 วันต่อมา เครื่องวัดรังสีกลับร้องเตือนที่ สวีเดน ห่างออกไปกว่า 1,100 กม.!", "tts": "จนสองวันต่อมา... เครื่องตรวจจับรังสีกลับร้องเตือนที่ประเทศสวีเดน ซึ่งอยู่ห่างออกไปกว่า พันหนึ่งร้อยกิโลเมตร"},
            {"text": "เมื่อหลักฐานฟ้องตามทิศทางลม โซเวียตจึงจำใจต้องยอมรับความจริงต่อชาวโลก!", "tts": "เมื่อนักวิทยาศาสตร์ยุโรปเช็กทิศทางลมจนเจอต้นตอ... โซเวียตจึงต้องยอมรับความจริงต่อชาวโลก"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_pripyat_ghost_city",
        "clauses": [
            {"text": "36 ชั่วโมงต่อมา รถบัส 1,200 คัน เร่งอพยพชาวพริเพียตเกือบ 50,000 คน", "tts": "<breath> สามสิบหกชั่วโมงต่อมา... รถบัสพันสองร้อยคัน เร่งอพยพคนเกือบห้าหมื่นคน"},
            {"text": "ทุกคนได้รับแจ้งให้เก็บของแค่ 3 วัน... แต่ไม่มีใครได้กลับบ้านอีกเลย!", "tts": "โดยแจ้งให้เก็บของแค่พอใช้สามวัน... แต่ไม่มีใครได้กลับบ้านอีกเลยครับ"},
            {"text": "พื้นที่รัศมี 30 กม. ถูกขีดเป็นเขตหวงห้าม กลายเป็นเมืองร้างถึงทุกวันนี้", "tts": "พื้นที่รัศมีสามสิบกิโลเมตร... จึงกลายเป็นเมืองร้างมาจนถึงทุกวันนี้"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_corium_steam_bomb_threat",
        "clauses": [
            {"text": "แต่วิกฤตหนักสุดเพิ่งเริ่ม เมื่อแกนเตาละลายเป็นลาวารังสีร้อน 2,000 องศา!", "tts": "<breath> แต่วิกฤตหนักสุดเพิ่งเริ่ม... เมื่อแกนเตาหลอมละลายเป็นลาวาร้อนสองพันองศา"},
            {"text": "มวลลาวากำลังกัดทะลุพื้นคอนกรีต ลงสู่บ่อพักน้ำขนาดใหญ่ชั้นใต้ดิน", "tts": "กำลังกัดทะลุพื้นคอนกรีต... ลงสู่บ่อพักน้ำขนาดใหญ่ชั้นใต้ดิน"},
            {"text": "ถ้าร่วงโดนน้ำ จะเกิดระเบิดไอน้ำ พ่นพิษรังสีถล่มยุโรปไปนับร้อยปี!", "tts": "ถ้าร่วงโดนน้ำเมื่อไหร่... จะเกิดระเบิดไอน้ำ พ่นพิษรังสีถล่มยุโรปนับร้อยปี"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_three_divers_mission",
        "clauses": [
            {"text": "ทางรอดเดียวคือต้องลุยน้ำปนเปื้อนรังสี ไปหมุนเปิดวาล์วระบายน้ำด้วยมือเปล่า!", "tts": "<breath> ทางรอดเดียวคือต้องลุยน้ำรังสี... ไปหมุนเปิดวาล์วระบายน้ำด้วยมือเปล่า"},
            {"text": "วิศวกร 3 คนจึงสวมชุดประดาน้ำ ลุยความมืดแม้ไฟฉายจะดับลงกลางทาง", "tts": "วิศวกรสามคนจึงอาสาลุยความมืด... แม้ไฟฉายจะดับลงกลางทาง"},
            {"text": "สุดท้ายคลำท่อจนเปิดวาล์วทันเวลา หยุดการระเบิดครั้งที่สองได้สำเร็จ!", "tts": "สุดท้ายคลำท่อจนเปิดวาล์วได้ทันเวลา... หยุดระเบิดครั้งที่สองได้สำเร็จครับ"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_liquidators_and_miracle",
        "clauses": [
            {"text": "จากนั้นผู้กล้าอีกกว่า 600,000 คน ต้องเข้าไปเก็บกวาดรังสีและสร้างโลงคอนกรีตคลุมเตา", "tts": "<breath> หลังจากนั้น ผู้กล้าอีกกว่า หกแสนคน... ต้องเข้าไปช่วยกันเก็บกวาดรังสี และสร้างโลงคอนกรีตคลุมเตาไว้"},
            {"text": "และเรื่องน่าทึ่งที่สุดก็คือ 3 นักประดาน้ำที่สื่อเคยคาดว่าจะมีชีวิตอยู่ได้ไม่กี่วัน...", "tts": "และเรื่องที่น่าทึ่งที่สุดก็คือ... นักประดาน้ำทั้งสามคนที่สื่อเคยคาดว่าจะมีชีวิตอยู่ได้ไม่กี่วัน"},
            {"text": "กลับรอดชีวิตออกมาครบทั้ง 3 คน และใช้ชีวิตต่อมาได้อีกยาวนานหลายสิบปี!", "tts": "กลับรอดชีวิตออกมาได้ครบทั้งสามคน... และใช้ชีวิตต่อมาได้อีกยาวนานหลายสิบปีเลยครับ"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_sarcophagus_payoff",
        "clauses": [
            {"text": "ปัจจุบันมี โดมเหล็กยักษ์ หนักกว่า 36,000 ตัน เลื่อนครอบปิดตายเตาเชอร์โนบิลไว้อีกชั้น", "tts": "<breath> ปัจจุบันมีการสร้างโดมเหล็กยักษ์หนักกว่า สามหมื่นหกพันตัน... เลื่อนเข้าไปครอบเตาเชอร์โนบิลไว้อีกชั้น"},
            {"text": "ทิ้งเมืองร้างพริเพียตไว้เป็นอนุสรณ์เตือนใจมนุษยชาติว่า...", "tts": "ทิ้งเมืองร้างพริเพียตไว้เป็นอนุสรณ์เตือนใจมนุษยชาติว่า..."},
            {"text": "ความประมาทเพียง 40 วินาที อาจสร้างบาดแผลที่โลกต้องเยียวยานับพันปี!", "tts": "ความประมาทเพียงสี่สิบวินาที... อาจสร้างบาดแผลที่โลกต้องใช้เวลานับพันปีในการเยียวยาครับ"},
        ],
        "gap_after": 0.38,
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

    cur_sec = 0.28
    scenes_out = []
    all_subs = []
    vo_segments = []

    for b in BEATS:
        scene_start = cur_sec
        clauses_tts = [c["tts"] for c in b["clauses"]]
        beat_samples, rel_bounds = synthesize_natural_beat(clauses_tts, TEMP_DIR, b["id"])
        vo_segments.append((scene_start, beat_samples))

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
        print(f"  Synthesized {b['id']} (1.000x UNTOUCHED EP06 voice): {len(beat_samples)/SR:.2f}s | bounds={rel_bounds}", flush=True)

    # Safety check: if untouched 1.000x total ever slightly exceeds 179.4s, trim inter-scene gaps first!
    raw_total = scenes_out[-1]["end"]
    if raw_total > 179.4:
        trim_needed = raw_total - 178.8
        per_gap = trim_needed / len(scenes_out)
        shift = 0.0
        all_subs = []
        new_vo = []
        for idx, sc in enumerate(scenes_out):
            sc["start"] = round(sc["start"] - shift, 3)
            sc["voEnd"] = round(sc["voEnd"] - shift, 3)
            new_vo.append((sc["start"], vo_segments[idx][1]))
            for sb in sc["subs"]:
                sb["start"] = round(sb["start"] - shift, 3)
                sb["end"] = round(sb["end"] - shift, 3)
                sb["startFrame"] = int(round(sb["start"] * FPS))
                sb["endFrame"] = int(round(sb["end"] * FPS))
                all_subs.append(sb)
            cut = min(per_gap, max(0.0, (sc["end"] - shift - sc["voEnd"]) - 0.05))
            shift += cut
            sc["end"] = round(sc["end"] - shift, 3)
            sc["startFrame"] = int(round(sc["start"] * FPS))
            sc["endFrame"] = int(round(sc["end"] * FPS))
        vo_segments = new_vo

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
    mix_at(sfx_track, sfx_stamp(), sm["shot_01_40sec_hiroshima_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_second_explosion_diver_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(380, 780), sm["shot_02_second_explosion_diver_hook"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_reactor4_test"]["start"] - 0.04))
    mix_at(sfx_track, sfx_alert_ping(), sm["shot_04_az5_lid_explosion"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_04_az5_lid_explosion"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_alert_ping(), sm["shot_05_sweden_alarm_coverup"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_06_pripyat_ghost_city"]["subs"][0]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_07_corium_steam_bomb_threat"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_08_three_divers_mission"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_pop(400, 820), sm["shot_09_liquidators_and_miracle"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_sarcophagus_payoff"]["subs"][2]["start"])

    bgm_track = build_tense_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep14_chernobyl_1986_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    timeline_payload = {
        "episodeId": "ep14_chernobyl_1986",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP14 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
