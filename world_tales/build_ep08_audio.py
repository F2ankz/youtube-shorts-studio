"""
EP.08 — The Panama Canal & How the US Helped Create a New Country (`ep08_panama_canal`)
Restored 100% to the praised EP.04 / EP.05 / EP.06 Studio Formula:
  1. Beat-by-beat human synthesis (`synthesize_natural_beat` — 12–16s per beat, ZERO `<long pause>` voice degradation!)
  2. Deep warm chest-resonant Thai baritone Voice Design persona (ear-verified against EP.05)
  3. Tight causal historical & geopolitical domino storytelling (specific dates, numbers, motives, engineering revelation)
  4. Warm documentary pizzicato strings (`build_pizzicato_bgm`) + subtle organic Micro-SFX (zero grating digital beeps!)
"""

import json
import math
import wave
from pathlib import Path

import numpy as np
from thai_tts_articulator import (
    SR,
    detect_engine,
    load_gemini_voice_profile,
    synthesize_natural_beat,
)

PROJ_DIR = Path(__file__).resolve().parent
AUDIO_DIR = PROJ_DIR / "public" / "audio"
TEMP_DIR = PROJ_DIR / "episodes" / "ep08_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep08_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_cape_horn_paradox",
        "clauses": [
            {"text": "รู้ไหมครับว่า ในอดีตถ้าเรือจากนิวยอร์ก จะไปซานฟรานซิสโก...", "tts": "รู้ไหมครับว่า... ในอดีต ถ้าเรือสินค้าจากนิวยอร์ก จะแล่นไปซานฟรานซิสโก"},
            {"text": "ต้องแล่นอ้อมแหลมฮอร์น ปลายสุดอเมริกาใต้ ไกลถึง 21,000 กม.!", "tts": "ต้องแล่นอ้อมแหลมฮอร์น ปลายสุดทวีปอเมริกาใต้ เป็นระยะทางไกลถึง สองหมื่นหนึ่งพันกิโลเมตร!"},
            {"text": "ทั้งที่ตรงคอคอดปานามา แผ่นดินคั่นสองมหาสมุทร กว้างแค่ 80 กม.!", "tts": "ทั้งที่ตรงคอคอดปานามา มีแผ่นดินคั่นสองมหาสมุทรอยู่กว้างแค่ แปดสิบกิโลเมตรเท่านั้นครับ!"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_create_country_hook",
        "clauses": [
            {"text": "แต่การจะผ่าแผ่นดินตรงนี้ ไม่ง่ายอย่างที่คิด!", "tts": "<breath> แต่การจะผ่าแผ่นดินตรงนี้เพื่อเชื่อมโลก ไม่ง่ายอย่างที่คิดเลยครับ"},
            {"text": "ถึงขั้นที่สหรัฐฯ ต้องหนุนการแยกเอกราช สร้างประเทศใหม่ขึ้นมา", "tts": "เพราะมันนำไปสู่การที่สหรัฐอเมริกา ต้องหนุนหลังการแยกเอกราช สร้างประเทศใหม่ขึ้นมาหนึ่งประเทศ"},
            {"text": "พร้อมคิดค้น ลิฟต์น้ำยกเรือ ข้ามภูเขาทั้งลูก!", "tts": "แถมยังต้องสร้าง ลิฟต์น้ำขนาดยักษ์ ยกเรือเดินสมุทรข้ามภูเขาทั้งลูก! เรื่องนี้เกิดขึ้นได้ยังไง ไปดูกันครับ"},
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_french_disaster",
        "clauses": [
            {"text": "ย้อนไปปี ค.ศ. 1881 • ฝรั่งเศสเริ่มเข้ามาขุดคลองเป็นชาติแรก", "tts": "<breath> เรื่องราวต้องย้อนกลับไปในปี พันแปดร้อยแปดสิบเอ็ด เมื่อทีมวิศวกรฝรั่งเศส ผู้เคยขุดคลองสุเอซสำเร็จ"},
            {"text": "โดยมั่นใจว่าจะขุดเป็น คลองระดับน้ำทะเล เหมือนคลองสุเอซได้", "tts": "เดินหน้าเข้ามาขุดปานามาเป็นชาติแรก เพราะมั่นใจว่าจะขุดเป็นคลองแนวราบ ระดับเดียวกับน้ำทะเลได้สบายๆ"},
            {"text": "แต่ปานามาคือภูเขาหินและป่าฝน! ดินถล่มและไข้เหลืองคร่าชีวิตกว่า 22,000 คน!", "tts": "แต่ปานามาไม่ใช่ทะเลทรายครับ! ทั้งพายุฝนดินถล่ม และยุงลายพาหะโรคไข้เหลือง คร่าชีวิตคนงานไปกว่า สองหมื่นสองพันคน จนฝรั่งเศสล้มละลาย!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_uss_oregon_1898",
        "clauses": [
            {"text": "จุดเปลี่ยนมาถึงในปี ค.ศ. 1898 ช่วงสงครามสเปน-อเมริกา!", "tts": "<breath> จุดเปลี่ยนสำคัญมาถึงในปี พันแปดร้อยเก้าสิบแปด ช่วงสงครามสเปนอเมริกา!"},
            {"text": "เรือรบสหรัฐฯ โอเรกอน ต้องซิ่งอ้อมทวีปอเมริกาใต้นานถึง 67 วัน!", "tts": "เมื่อเรือประจัญบาน โอเรกอน ของสหรัฐฯ ต้องแล่นอ้อมทวีปอเมริกาใต้ นานถึง หกสิบเจ็ดวัน กว่าจะมาถึงสมรภูมิ!"},
            {"text": "ประธานาธิบดี ธีโอดอร์ รูสเวลต์ จึงรู้ทันทีว่า อเมริกาต้องมีคลองปานามาให้ได้!", "tts": "ประธานาธิบดี ธีโอดอร์ รูสเวลต์ จึงตระหนักทันทีว่า เพื่อความมั่นคงทางทะเล อเมริกาต้องสร้างคลองปานามาให้สำเร็จ!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_colombia_rejects_1903",
        "clauses": [
            {"text": "ติดปัญหาเดียวคือ ตอนนั้น ปานามา ยังเป็นจังหวัดหนึ่งของ โคลอมเบีย!", "tts": "<breath> แต่ติดปัญหาใหญ่ข้อเดียวครับ คือในตอนนั้น ปานามา ยังไม่ได้เป็นประเทศ แต่เป็นเพียงจังหวัดหนึ่งของ โคลอมเบีย!"},
            {"text": "ปี 1903 สหรัฐฯ เสนอเงิน 10 ล้านดอลลาร์ เพื่อขอเช่าพื้นที่ขุดคลอง", "tts": "ต้นปี หนึ่งพันเก้าร้อยสาม สหรัฐฯ ยื่นข้อเสนอจ่ายเงิน สิบล้านดอลลาร์ เพื่อขอเช่าที่ดินขุดคลอง"},
            {"text": "แต่วุฒิสภาโคลอมเบีย ลงมติปฏิเสธเสียงแข็ง เพราะกลัวเสียอธิปไตย!", "tts": "แต่วุฒิสภาโคลอมเบีย กลับลงมติปฏิเสธเสียงแข็ง เพราะมองว่าราคาถูกเกินไป และกลัวเสียอธิปไตย!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_gunboat_new_country",
        "clauses": [
            {"text": "แทนที่จะยอมจ่ายเพิ่ม รูสเวลต์กลับเดินหมากการเมืองสุดแสบ!", "tts": "<chuckle> แทนที่จะยอมง้อจ่ายเงินเพิ่ม รูสเวลต์กลับเดินหมากการเมืองโลกสุดแสบครับ!"},
            {"text": "สหรัฐฯ ส่งเรือรบ แนชวิลล์ ไปจอดขวางหน้าอ่าว สกัดกองทัพโคลอมเบีย!", "tts": "เมื่อชาวปานามาต้องการแยกตัวอยู่แล้ว สหรัฐฯ จึงส่งเรือรบ แนชวิลล์ ไปจอดขวางชายฝั่ง สกัดไม่ให้ทหารโคลอมเบียเข้ามาปราบปราม!"},
            {"text": "3 พ.ย. 1903 ปานามาประกาศเอกราช และเซ็นยกเขตคลองให้สหรัฐฯ ทันที!", "tts": "วันที่สาม พฤศจิกายน ปีหนึ่งพันเก้าร้อยสาม ปานามาจึงประกาศเอกราชได้โดยแทบไม่เสียเลือดเนื้อ และรีบเซ็นสัญญายกเขตคลองให้อเมริกาคุมทันที!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_gorgas_mosquito_war",
        "clauses": [
            {"text": "แต่ก่อนจะเริ่มขุดดิน สหรัฐฯ เลือกเปิดศึกกับ ยุง เป็นอันดับแรก!", "tts": "<breath> แต่ก่อนจะเริ่มขุดดิน สหรัฐฯ ถอดบทเรียนความล้มเหลวของฝรั่งเศส ด้วยการเปิดศึกกับ ยุง เป็นอันดับแรก!"},
            {"text": "นายแพทย์ วิลเลียม กอร์กัส ระดมทีมสูบหนองน้ำและพ่นน้ำมันฆ่าลูกน้ำทั่วพื้นที่", "tts": "คุณหมอ วิลเลียม กอร์กัส ระดมทีมสูบหนองน้ำ และฉีดพ่นน้ำมันเคลือบผิวน้ำเพื่อตัดวงจรลูกน้ำทั่วทั้งปานามา"},
            {"text": "จนสามารถกวาดล้างโรคไข้เหลืองให้หมดไปได้ภายในเวลาไม่ถึง 2 ปี!", "tts": "จนสามารถปราบโรคไข้เหลืองมรณะ ให้หมดเกลี้ยงไปจากพื้นที่ก่อสร้าง ภายในเวลาไม่ถึงสองปี!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_water_locks_elevator",
        "clauses": [
            {"text": "ที่อัจฉริยะที่สุดคือ สหรัฐฯ เลิกคิดขุดภูเขาให้ต่ำเท่าน้ำทะเล!", "tts": "<breath> และจุดที่อัจฉริยะที่สุดทางวิศวกรรม ก็คือสหรัฐฯ เลิกคิดขุดผ่าภูเขาให้ลึกเท่าระดับน้ำทะเลครับ!"},
            {"text": "แต่สร้างเขื่อนกั้นแม่น้ำเป็น ทะเลสาบยักษ์ สูงกว่าระดับน้ำทะเล 26 เมตร!", "tts": "แต่เปลี่ยนไปสร้างเขื่อนกั้นแม่น้ำ จนเกิดทะเลสาบยักษ์บนยอดเขา ที่สูงกว่าระดับน้ำทะเลถึง ยี่สิบหกเมตร!"},
            {"text": "แล้วสร้าง ประตูกั้นน้ำ ทำงานเหมือน ลิฟต์น้ำ ยกเรือยักษ์ข้ามภูเขาไปอีกฝั่ง!", "tts": "แล้วสร้างประตูกั้นน้ำคอนกรีตเป็นขั้นบันได ปล่อยน้ำเข้ามายกเรือยักษ์ให้ลอยข้ามภูเขา แล้วค่อยหย่อนลงสู่มหาสมุทรอีกฝั่ง!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_1914_opening_shortcut",
        "clauses": [
            {"text": "สิงหาคม ค.ศ. 1914 • คลองปานามาเปิดใช้งานหลังสร้างนาน 10 ปีเต็ม!", "tts": "<breath> จนเดือนสิงหาคม ปี พันเก้าร้อยสิบสี่ หลังทุ่มเทสร้างนานสิบปีเต็ม คลองปานามาก็เปิดใช้งานอย่างเป็นทางการ!"},
            {"text": "ช่วยย่นระยะทางเดินเรือลงได้มากกว่า 13,000 กิโลเมตรในพริบตา!", "tts": "ช่วยย่นระยะทางเดินเรือข้ามทวีป ลงได้มากกว่า หมื่นสามพันกิโลเมตร เปลี่ยนโฉมหน้าการค้าโลกไปตลอดกาล"},
            {"text": "ก่อนที่สหรัฐฯ จะส่งมอบคลองคืนให้ประเทศปานามาดูแลเต็มตัวเมื่อสิ้นปี 1999!", "tts": "ก่อนที่สหรัฐฯ จะส่งมอบกรรมสิทธิ์คลองสายนี้ คืนให้ชาวปานามาดูแลเองเต็มร้อยเปอร์เซ็นต์ ในวันสิ้นปี พันเก้าร้อยเก้าสิบเก้าครับ"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_chokepoint_payoff",
        "clauses": [
            {"text": "ทุกวันนี้ มีเรือสินค้ากว่า 14,000 ลำต่อปี แล่นผ่านลิฟต์น้ำสายนี้!", "tts": "<breath> ทุกวันนี้ มีเรือสินค้ากว่า หมื่นสี่พันลำต่อปี แล่นผ่านลิฟต์น้ำสายประวัติศาสตร์แห่งนี้"},
            {"text": "แบกรับมูลค่าการค้าทางทะเลกว่า 5% ของโลกทั้งใบ!", "tts": "อุ้มชูการค้าทางทะเลกว่า ห้าเปอร์เซ็นต์ ของโลกทั้งใบ!"},
            {"text": "เปลี่ยนแผ่นดินแคบๆ กว้าง 80 กม. ให้กลายเป็นหัวใจยุทธศาสตร์โลกจนถึงวันนี้!", "tts": "เปลี่ยนคอคอดป่าดงดิบกว้างแปดสิบกิโลเมตร ให้กลายเป็นหนึ่งในจุดยุทธศาสตร์ที่ทรงอิทธิพลที่สุดของโลกมาจนถึงทุกวันนี้เลยครับ!"},
        ],
        "gap_after": 0.45,
    },
]


def sfx_pop(freq0=340.0, freq1=720.0, dur=0.085, vol=0.12) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    phase = 2 * np.pi * (freq0 * t + 0.5 * (freq1 - freq0) * (t ** 2) / dur)
    return (np.sin(phase) * np.sin(np.pi * t / dur) * np.exp(-14 * t) * vol).astype(np.float32)


def sfx_whoosh(dur=0.25, vol=0.09) -> np.ndarray:
    rng = np.random.default_rng(42)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    smooth = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(18) / 18, mode="same")
    sweep = np.sin(2 * np.pi * (150 + 270 * (t / dur)) * t) * 0.35
    return ((smooth * 2.2 + sweep) * (np.sin(np.pi * (t / dur)) ** 1.6) * vol).astype(np.float32)


def sfx_rewind(dur=0.48, vol=0.14) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    chirp = np.sin(2 * np.pi * (950 * t - 620 * (t ** 2) / dur + 90 * np.sin(55 * t)))
    return (chirp * (0.55 + 0.45 * np.sin(2 * np.pi * 28 * t)) * (np.sin(np.pi * (t / dur)) ** 0.7) * vol).astype(np.float32)


def sfx_boing(dur=0.34, vol=0.13) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 195 + 185 * (t / dur) + 35 * np.sin(2 * np.pi * 16 * t)
    return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-5.5 * t) * vol).astype(np.float32)


def sfx_coin_chime(dur=0.32, vol=0.13) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    c1 = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-12 * t)
    c2 = np.sin(2 * np.pi * 1975.5 * np.maximum(0, t - 0.055)) * np.exp(-10 * np.maximum(0, t - 0.055)) * (t >= 0.055)
    return ((c1 * 0.55 + c2 * 0.75) * vol).astype(np.float32)


def sfx_stamp(dur=0.26, vol=0.14) -> np.ndarray:
    rng = np.random.default_rng(13)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-12 * t) + 38) * t) * np.exp(-10 * t)
    click = rng.standard_normal(n) * np.exp(-45 * t) * 0.4
    return ((thud + click) * vol).astype(np.float32)


def build_pizzicato_bgm(n: int) -> np.ndarray:
    """Signature GeoGlobeTales warm documentary pizzicato strings (-32 dB under human voiceover, matching EP.04/EP.05!)."""
    total_sec = n / SR
    bgm = np.zeros(n, dtype=np.float32)
    bpm = 116.0
    step_sec = (60.0 / bpm) / 2.0
    pattern_hz = [
        220.00, 261.63, 329.63, 261.63, 220.00, 329.63, 293.66, 261.63,
        293.66, 349.23, 440.00, 349.23, 293.66, 440.00, 392.00, 349.23,
        329.63, 415.30, 493.88, 415.30, 329.63, 493.88, 440.00, 415.30,
        220.00, 261.63, 329.63, 440.00, 329.63, 261.63, 246.94, 220.00,
    ]
    bass_hz = [110.00] * 8 + [146.83] * 8 + [164.81] * 8 + [110.00] * 8

    step_idx = 0
    cur_t = 0.0
    note_len = int(0.21 * SR)
    nt = np.linspace(0, 0.21, note_len, endpoint=False)
    while cur_t < total_sec - 0.25:
        pos = int(cur_t * SR)
        f = pattern_hz[step_idx % len(pattern_hz)]
        pluck = (
            0.65 * np.sin(2 * np.pi * f * nt)
            + 0.22 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-18 * nt)
        ) * np.exp(-12.5 * nt)
        end = min(n, pos + note_len)
        bgm[pos:end] += pluck[: end - pos] * 0.022
        if step_idx % 4 == 0:
            bf = bass_hz[step_idx % len(bass_hz)]
            bgm[pos:end] += (np.sin(2 * np.pi * bf * nt) * np.exp(-9.0 * nt))[: end - pos] * 0.028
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

    cur_sec = 0.14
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
        print(f"  Synthesized {b['id']}: {len(beat_samples)/SR:.2f}s | bounds={rel_bounds}", flush=True)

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

    mix_at(sfx_track, sfx_pop(330, 680), 0.12)
    mix_at(sfx_track, sfx_whoosh(), sm["shot_01_cape_horn_paradox"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_01_cape_horn_paradox"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_02_create_country_hook"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_02_create_country_hook"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_french_disaster"]["start"] - 0.04))
    mix_at(sfx_track, sfx_boing(), sm["shot_03_rewind_french_disaster"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_uss_oregon_1898"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_04_uss_oregon_1898"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_coin_chime(), sm["shot_05_colombia_rejects_1903"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_05_colombia_rejects_1903"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_06_gunboat_new_country"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_06_gunboat_new_country"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_pop(380, 760), sm["shot_07_gorgas_mosquito_war"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_07_gorgas_mosquito_war"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_08_water_locks_elevator"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(440, 880), sm["shot_08_water_locks_elevator"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_coin_chime(), sm["shot_09_1914_opening_shortcut"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_chokepoint_payoff"]["subs"][2]["start"])

    bgm_track = build_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep08_panama_canal_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    s5_start = int(sm["shot_05_colombia_rejects_1903"]["start"] * SR)
    s8_end = min(len(stereo), int(sm["shot_08_water_locks_elevator"]["end"] * SR))
    audit_wav = TEMP_DIR / "audit_s5_s8_human.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s5_start:s8_end].tobytes())

    timeline = {
        "episodeId": "ep08_panama_canal",
        "title": "ทำไมสหรัฐฯ ถึงหนุนการสร้างประเทศใหม่... เพื่อผ่าทวีปขุด 'คลองปานามา'?!",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"HUMAN EP08 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
