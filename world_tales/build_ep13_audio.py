"""
EP.13 — 2011 Japan 9.1 Earthquake, 40m Tsunami, Fukushima & The 600-Year-Old Tsunami Stone (`ep13_japan_tsunami_2011`)
100% TRUE EP.06 AUDIO ARCHITECTURE:
  - Exact EP.06 Voice ID (`voice_sej8utdhif7n`) on Key 1
  - ZERO `atempo` speedup (100% untouched 1.000x raw waveform!)
  - ZERO `tighten_dead_air` pause chopping (100% natural human breaths & pauses!)
  - Intimate `...` conversational phrasing + exact EP.06 C-minor `build_tense_pulse_bgm`!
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
TEMP_DIR = PROJ_DIR / "episodes" / "ep13_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep13_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_axis_shift_paradox",
        "clauses": [
            {"text": "บ่ายวันที่ 11 มี.ค. 2011... เกิดแผ่นดินไหวใต้ทะเลขนาด 9.1 นอกชายฝั่งญี่ปุ่น", "tts": "ย้อนกลับไปบ่ายวันที่สิบเอ็ด มีนาคม ปี สองพันสิบเอ็ด... นอกชายฝั่งประเทศญี่ปุ่น"},
            {"text": "รุนแรงที่สุดในประวัติศาสตร์ญี่ปุ่น จนแผ่นดินสั่นไหวนานถึง 6 นาทีเต็ม", "tts": "เกิดแผ่นดินไหวใต้ทะเลขนาด เก้าจุดหนึ่ง... ที่รุนแรงที่สุดในประวัติศาสตร์ญี่ปุ่น"},
            {"text": "ขยับเกาะฮอนชูไปทางตะวันออก 2.4 เมตร... และทำให้แกนโลกเอียงในพริบตา!", "tts": "แรงสั่นสะเทือนขยับเกาะฮอนชูไปทางตะวันออกกว่า สองเมตร... และทำให้แกนโลกเอียงในพริบตาครับ"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_wave_and_stone_hook",
        "clauses": [
            {"text": "ไม่ถึง 30 นาทีต่อมา... คลื่นสึนามิสูงเท่าตึก 13 ชั้น ก็ซัดถล่มชายฝั่ง", "tts": "<breath> ไม่ถึงสามสิบนาทีต่อมา... คลื่นสึนามิสูงเทียบเท่าตึกสิบสามชั้น ก็ซัดถล่มชายฝั่ง"},
            {"text": "แต่กลับมีหมู่บ้านหนึ่งรอดชีวิตยกหมู่บ้าน... เพราะ แผ่นหินโบราณอายุ 600 ปี!", "tts": "แต่ท่ามกลางหายนะครั้งใหญ่ กลับมีหมู่บ้านหนึ่งรอดชีวิตยกหมู่บ้าน... เพราะแผ่นหินสลักอายุหกร้อยปีครับ"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_japan_trench",
        "clauses": [
            {"text": "ต้นเหตุเกิดใต้ก้นมหาสมุทรแปซิฟิก ลึกลงไปกว่า 24 กิโลเมตร", "tts": "<breath> ต้นเหตุเริ่มขึ้นใต้ก้นมหาสมุทรแปซิฟิก ลึกลงไปกว่ายี่สิบสี่กิโลเมตร"},
            {"text": "แนว ร่องลึกญี่ปุ่น ที่แผ่นเปลือกโลกแปซิฟิกมุดตัวสะสมพลังงานมานับร้อยปี", "tts": "บริเวณร่องลึกญี่ปุ่น... ที่แผ่นเปลือกโลกแปซิฟิก มุดตัวอัดสะสมพลังงานมานานนับร้อยปี"},
            {"text": "จนวันนั้น เปลือกโลกดีดตัวกลับเหมือนสปริงยักษ์ ดันมวลน้ำมหาศาลพุ่งขึ้นสู่ผิวน้ำ!", "tts": "จนวันนั้น เปลือกโลกดีดตัวกลับขึ้นมาอย่างรุนแรง... ดันมวลน้ำมหาศาลให้พุ่งขึ้นสู่ผิวน้ำ"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_jet_speed_40m_wave",
        "clauses": [
            {"text": "กลางทะเลลึก คลื่นสึนามิพุ่งเร็วถึง 800 กม./ชม. พอๆ กับเครื่องบินโดยสาร!", "tts": "<breath> กลางทะเลลึก คลื่นสึนามิเคลื่อนที่เร็วถึง แปดร้อยกิโลเมตรต่อชั่วโมง... พอๆ กับเครื่องบินโดยสาร"},
            {"text": "พอเข้าสู่ชายฝั่งน้ำตื้นแถบ โทโฮคุ กำแพงน้ำสีดำก็ยกตัวสูงขึ้นเรื่อยๆ", "tts": "พอวิ่งเข้าสู่ชายฝั่งน้ำตื้นแถบภูมิภาคโทโฮคุ... กำแพงน้ำสีดำก็ยกตัวสูงขึ้นเรื่อยๆ"},
            {"text": "บางจุดพุ่งสูงถึง 40.5 เมตร และซัดทะลวงลึกเข้าไปในแผ่นดินกว่า 10 กม.!", "tts": "บางจุดพุ่งสูงถึง สี่สิบเมตร... และซัดทะลวงลึกเข้าไปในแผ่นดินไกลกว่าสิบกิโลเมตรครับ"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_seawall_overtopped",
        "clauses": [
            {"text": "แม้ญี่ปุ่นจะเป็นชาติที่เตรียมรับมือสึนามิดีที่สุดในโลก", "tts": "<breath> แม้ญี่ปุ่นจะเป็นประเทศที่เตรียมรับมือสึนามิดีที่สุดในโลก"},
            {"text": "และสร้างกำแพงกันคลื่นยักษ์ที่เมือง คามาอิชิ จนกินเนสส์บุ๊กบันทึกสถิติโลกไว้", "tts": "และสร้างกำแพงกันคลื่นยักษ์ที่เมืองคามาอิชิ ลึกและแข็งแกร่งจนกินเนสส์บุ๊กบันทึกไว้"},
            {"text": "แต่วันนั้น มวลน้ำมหาศาลกลับทะลักท่วมข้ามกำแพงคอนกรีตในเวลาไม่กี่นาที!", "tts": "แต่วันนั้น... มวลน้ำมหาศาลกลับทะลักข้ามกำแพงคอนกรีต เข้ากลืนกินเมืองในเวลาไม่กี่นาที"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_fukushima_crisis",
        "clauses": [
            {"text": "วิกฤตซ้อนวิกฤต เมื่อคลื่นสูง 14 เมตร ซัดเข้าโรงไฟฟ้านิวเคลียร์ ฟุกุชิมะ ไดอิจิ!", "tts": "<breath> วิกฤตซ้อนวิกฤตเกิดขึ้นเมื่อคลื่นสูง สิบสี่เมตร... ซัดเข้าใส่โรงไฟฟ้านิวเคลียร์ ฟุกุชิมะ ไดอิจิ"},
            {"text": "น้ำทะเลท่วมเครื่องปั่นไฟสำรองจนดับสนิท ทำให้ระบบหล่อเย็นหยุดทำงาน", "tts": "น้ำทะเลท่วมระบบปั่นไฟสำรองจนดับสนิท... ทำให้ระบบหล่อเย็นหยุดทำงาน"},
            {"text": "เตาปฏิกรณ์หลอมละลาย ต้องสั่งอพยพผู้คนกว่า 150,000 คน ออกจากรัศมีอันตราย!", "tts": "ความร้อนพุ่งสูงจนเตาปฏิกรณ์หลอมละลาย... ต้องสั่งอพยพผู้คนกว่า แสนห้าหมื่นคน ออกจากพื้นที่อันตราย"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_pacific_ocean_reach",
        "clauses": [
            {"text": "พลังของสึนามิลูกนี้ ไม่ได้หยุดอยู่แค่ในประเทศญี่ปุ่น", "tts": "<breath> พลังของสึนามิลูกนี้ ไม่ได้หยุดอยู่แค่ในญี่ปุ่นครับ"},
            {"text": "คลื่นเดินทางข้ามมหาสมุทรแปซิฟิกไกลนับหมื่นกิโลเมตร ไปถึงฮาวาย อเมริกา และชิลี!", "tts": "คลื่นยังเดินทางข้ามมหาสมุทรแปซิฟิกกว้างนับหมื่นกิโลเมตร... ไปถึงฮาวาย แคลิฟอร์เนีย และประเทศชิลี"},
            {"text": "ไกลถึงขั้นไปกระแทกหิ้งน้ำแข็งที่ทวีป แอนตาร์กติกา จนแตกออกเป็นภูเขาน้ำแข็งยักษ์!", "tts": "ไกลถึงขั้นไปกระแทกภูเขาน้ำแข็งที่ทวีปแอนตาร์กติกา จนแตกออกเป็นก้อนยักษ์"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_aneyoshi_600yr_stone",
        "clauses": [
            {"text": "แต่ที่หมู่บ้านชายฝั่ง อาเนโยชิ ชาวบ้านทุกคนกลับรอดชีวิตครบ 100%!", "tts": "<breath> แต่ที่หมู่บ้านชายฝั่งเล็กๆ ชื่อ อาเนโยชิ... ชาวบ้านทุกคนกลับรอดชีวิตครบทุกคน"},
            {"text": "เพราะบนเนินเขามี หินสลักอายุกว่า 600 ปี เตือนไว้ว่า ห้ามสร้างบ้านต่ำกว่าจุดนี้เด็ดขาด!", "tts": "เพราะบนเนินเขามีแผ่นหินสลักอายุกว่า หกร้อยปี ที่บรรพบุรุษปักเตือนไว้ว่า... ห้ามสร้างบ้านต่ำกว่าหินก้อนนี้เด็ดขาด"},
            {"text": "และคลื่นสึนามิปี 2011 ก็ซัดขึ้นมาหยุดห่างจากหินก้อนนั้นไปไม่ถึง 90 เมตร!", "tts": "และคลื่นยักษ์ในปี สองพันสิบเอ็ด... ก็ซัดขึ้นมาหยุดห่างจากแผ่นหินก้อนนั้นไปไม่ถึงเก้าสิบเมตรครับ"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_discipline_and_warning",
        "clauses": [
            {"text": "มหาภัยพิบัติครั้งนี้พรากชีวิตผู้คนไปเกือบ 20,000 คน", "tts": "<breath> เหตุการณ์ครั้งนี้พรากชีวิตผู้คนไปเกือบ สองหมื่นคน... สร้างความสูญเสียครั้งใหญ่หลวง"},
            {"text": "แต่ความสงบและมีวินัยของชาวญี่ปุ่น ที่ต่อแถวแบ่งปันอาหารท่ามกลางความมืด ทำให้ทั่วโลกทึ่ง!", "tts": "แต่ความสงบและมีวินัยของชาวญี่ปุ่น ที่ยืนต่อแถวแบ่งปันอาหารกันท่ามกลางความมืดมิด... ทำให้คนทั้งโลกต้องทึ่ง"},
            {"text": "พร้อมผลักดันระบบทุ่นเตือนภัยใต้ทะเลลึก และเส้นทางอพยพยุคใหม่ตลอดชายฝั่ง", "tts": "พร้อมผลักดันให้ญี่ปุ่น ยกระดับทุ่นเตือนภัยใต้ทะเลลึก และแผนอพยพยุคใหม่ตลอดแนวชายฝั่ง"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_nature_memory_payoff",
        "clauses": [
            {"text": "โศกนาฏกรรมสึนามิปี 2011 จึงเป็นบทเรียนสำคัญที่ย้ำเตือนมนุษยชาติว่า...", "tts": "<breath> โศกนาฏกรรมปี สองพันสิบเอ็ด... จึงเป็นบทเรียนสำคัญที่ย้ำเตือนมนุษยชาติว่า"},
            {"text": "ไม่มีกำแพงคอนกรีตใด เอาชนะพลังของธรรมชาติได้ตลอดไป", "tts": "ไม่มีกำแพงคอนกรีตใด เอาชนะพลังของธรรมชาติได้ตลอดไป..."},
            {"text": "แต่ความไม่ประมาท และคำเตือนจากอดีต คือเกราะช่วยชีวิตที่แท้จริง!", "tts": "แต่ความไม่ประมาท และคำเตือนจากอดีต... คือเกราะช่วยชีวิตที่แท้จริงครับ"},
        ],
        "gap_after": 0.42,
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
    assert prof.get("voice") == "voice_sej8utdhif7n", f"Expected EP.06 voice_sej8utdhif7n, got {prof.get('voice')}"

    # Identical to build_ep06_audio.py: 100% UNTOUCHED 1.000x raw waveform, ZERO atempo, ZERO pause chopping!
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
    mix_at(sfx_track, sfx_stamp(), sm["shot_01_axis_shift_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_wave_and_stone_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(380, 780), sm["shot_02_wave_and_stone_hook"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_japan_trench"]["start"] - 0.04))
    mix_at(sfx_track, sfx_stamp(), sm["shot_03_rewind_japan_trench"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_jet_speed_40m_wave"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_04_jet_speed_40m_wave"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_05_seawall_overtopped"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_alert_ping(), sm["shot_06_fukushima_crisis"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_06_fukushima_crisis"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_07_pacific_ocean_reach"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_08_aneyoshi_600yr_stone"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_alert_ping(), sm["shot_09_discipline_and_warning"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_nature_memory_payoff"]["subs"][2]["start"])

    bgm_track = build_tense_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep13_japan_tsunami_2011_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    s1 = int(sm["shot_01_axis_shift_paradox"]["start"] * SR)
    e2 = int(sm["shot_02_wave_and_stone_hook"]["end"] * SR)
    audit_wav = TEMP_DIR / "audit_s1_s2_untouched_ep06.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s1:e2].tobytes())

    timeline_payload = {
        "episodeId": "ep13_japan_tsunami_2011",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP13 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
