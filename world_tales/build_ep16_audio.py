"""
EP.16 — Seri Thai: Thailand's Thrilling WWII Secret Double Game (`ep16_seri_thai_ww2`)
100% TRUE EP.06 AUDIO ARCHITECTURE:
  - Exact EP.06 Voice ID (`voice_sej8utdhif7n`) in 3 crisp continuous takes (3 API calls -> 100% verbatim, zero ad-libbing!)
  - ZERO `atempo` speedup (1.000x untouched raw waveform!)
  - ZERO `tighten_dead_air` pause chopping!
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
TEMP_DIR = PROJ_DIR / "episodes" / "ep16_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep16_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_ww2_loser_paradox",
        "clauses": [
            {"text": "รู้ไหมว่าในสงครามโลกครั้งที่ 2... ไทยเคยประกาศสงครามกับสหรัฐฯ และอังกฤษ!", "tts": "รู้ไหมครับว่าในสงครามโลกครั้งที่สอง... ประเทศไทยเคยประกาศสงครามกับสหรัฐอเมริกาและอังกฤษ"},
            {"text": "ตามกฎแล้ว เมื่อญี่ปุ่นแพ้ ไทยต้องตกเป็น ผู้แพ้สงคราม และถูกยึดครองทันที!", "tts": "ตามกฎแล้ว เมื่อญี่ปุ่นพ่ายแพ้... ไทยจะต้องตกเป็นผู้แพ้สงคราม และถูกยึดครองประเทศทันที"},
            {"text": "แต่วันที่สงครามจบ ไทยกลับรอด เพราะ ซองจดหมายเดียว ในลิ้นชัก!", "tts": "แต่วันที่สงครามจบลง ไทยกลับรอดพ้นอย่างเหลือเชื่อ... เพียงเพราะซองจดหมายลับฉบับเดียวในลิ้นชักครับ"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_seri_thai_hook",
        "clauses": [
            {"text": "เบื้องหลังคือปฏิบัติการสายลับสองหน้าที่ระทึกที่สุด ที่ชื่อว่า เสรีไทย!", "tts": "<breath> เบื้องหลังคือปฏิบัติการสายลับสองหน้าที่ระทึกที่สุดในประวัติศาสตร์ไทย... ที่ชื่อว่า ขบวนการเสรีไทย"},
            {"text": "คนกลุ่มเล็กๆ เดิมพันด้วยชีวิต พลิกชะตาชาติจากผู้แพ้ให้รอดได้ยังไง?!", "tts": "คนกลุ่มเล็กๆ เดิมพันด้วยชีวิต... พลิกชะตาชาติจากผู้แพ้สงครามได้ยังไง ไปดูกันครับ"},
        ],
        "gap_after": 0.14,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_nine_landings_1941",
        "clauses": [
            {"text": "เช้ามืด 8 ธ.ค. 1941 กองทัพญี่ปุ่นบุกยกพลขึ้นบกไทยพร้อมกันถึง 9 จุด!", "tts": "<breath> เช้ามืดวันที่แปด ธันวาคม ปี พันเก้าร้อยสี่สิบเอ็ด... กองทัพญี่ปุ่นยกพลขึ้นบกบุกไทยพร้อมกันถึง เก้าจุด"},
            {"text": "ทหารและยุวชนไทยยืนหยัดสู้สุดใจ แต่ญี่ปุ่นมีกำลังอาวุธเหนือกว่ามหาศาล", "tts": "ทหารและยุวชนไทยยืนหยัดสู้สุดกำลัง... แต่กองทัพญี่ปุ่นมีอาวุธและกำลังพลเหนือกว่ามหาศาล"},
            {"text": "เพื่อไม่ให้บ้านเมืองพินาศ รัฐบาลไทยจึงจำใจเปิดทางให้ญี่ปุ่นเดินทัพผ่าน!", "tts": "เพื่อไม่ให้กรุงเทพต้องพินาศ... รัฐบาลไทยในตอนนั้น จึงจำใจต้องเปิดทางให้ญี่ปุ่นเดินทัพผ่าน"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_war_declaration_1942",
        "clauses": [
            {"text": "มกราคม 1942 รัฐบาลจอมพล ป. ลงนามเป็นพันธมิตรกับญี่ปุ่นอย่างเป็นทางการ", "tts": "<breath> ต่อมาในเดือนมกราคม ปี พันเก้าร้อยสี่สิบสอง... รัฐบาลไทยตัดสินใจจับมือกับญี่ปุ่นเต็มตัว"},
            {"text": "ส่งคำประกาศสงครามต่ออังกฤษและสหรัฐฯ ไปยังทูตไทยในวอชิงตัน!", "tts": "และส่งโทรเลขประกาศสงครามต่ออังกฤษและสหรัฐอเมริกา... ไปยังสถานทูตไทยในกรุงวอชิงตันทันที"},
            {"text": "วินาทีนั้น ชะตากรรมของประเทศไทย กำลังผูกติดกับระเบิดเวลาลูกใหญ่!", "tts": "วินาทีนั้น ชะตากรรมของประเทศไทย... กำลังผูกติดอยู่กับระเบิดเวลาลูกใหญ่ครับ"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_seni_pramoj_drawer",
        "clauses": [
            {"text": "แต่ที่วอชิงตัน ทูตไทย ม.ร.ว.เสนีย์ ปราโมช กล้าขัดคำสั่งรัฐบาลตัวเอง!", "tts": "<breath> แต่ที่กรุงวอชิงตัน ท่านทูตเสนีย์ ปราโมช... กลับตัดสินใจขัดคำสั่งรัฐบาลตัวเองอย่างกล้าหาญ"},
            {"text": "ท่านเข้าพบผู้แทนสหรัฐฯ แต่เก็บซองประกาศสงครามซ่อนไว้ ไม่ยอมยื่นให้!", "tts": "ท่านเดินเข้าพบผู้แทนสหรัฐอเมริกา... แต่เก็บซองประกาศสงครามซ่อนไว้ในกระเป๋า ไม่ยอมยื่นให้"},
            {"text": "พร้อมยืนยันเจตจำนงคนไทย จนสหรัฐฯ ไม่ถือว่าไทยเป็นศัตรู!", "tts": "พร้อมยืนยันว่านี่ไม่ใช่ความต้องการของคนไทย... จนสหรัฐยอมรับและไม่ถือว่าไทยเป็นศัตรูครับ"},
        ],
        "gap_after": 0.14,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_pridi_inside_bangkok",
        "clauses": [
            {"text": "ขณะเดียวกันในกรุงเทพฯ นายปรีดี พนมยงค์ ก็แอบตั้งเสรีไทยใต้จมูกทหารญี่ปุ่น!", "tts": "<breath> ขณะเดียวกันในกรุงเทพ นายปรีดี พนมยงค์... ก็แอบสร้างเครือข่ายสายลับใต้ดินอยู่ใต้จมูกกองทัพญี่ปุ่น"},
            {"text": "ฉากหน้าทำทีเป็นร่วมมือตามปกติ แต่ฉากหลังแอบส่งพิกัดฐานทัพให้สัมพันธมิตร!", "tts": "ฉากหน้าทำทีเป็นร่วมมือตามปกติ... แต่ฉากหลังคอยส่งพิกัดฐานทัพญี่ปุ่นให้ฝ่ายสัมพันธมิตรทุกฝีก้าว"},
            {"text": "หากความลับรั่วไหลแม้แต่นิดเดียว ทุกคนในขบวนการจะถูกประหารชีวิตทันที!", "tts": "ถ้าความลับรั่วไหลแม้แต่นิดเดียว... ทุกคนในขบวนการจะถูกจับประหารชีวิตทันที"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_parachute_jungle_spies",
        "clauses": [
            {"text": "นักเรียนไทยในอเมริกาและอังกฤษ ยอมสละอนาคตเข้าฝึกเป็นสายลับรบพิเศษ", "tts": "<breath> นักเรียนไทยในอเมริกาและอังกฤษ... ยอมทิ้งห้องเรียนมาฝึกเป็นสายลับหน่วยรบพิเศษ"},
            {"text": "แอบกระโดดลงป่าลึกในไทย ท่ามกลางการไล่ล่าของกองทัพญี่ปุ่น!", "tts": "แล้วแอบกระโดดร่มลงมากลางป่าลึกในเมืองไทย... ท่ามกลางการไล่ล่าของทหารญี่ปุ่น"},
            {"text": "ซุ่มฝึกอาวุธให้ชาวบ้านนับหมื่นคนในป่า เตรียมลุกฮือสู้พร้อมกันทั่วประเทศ!", "tts": "พวกเขาแอบฝึกอาวุธให้ชาวบ้านนับหมื่นคนในป่า... เพื่อเตรียมลุกฮือสู้พร้อมกันทั่วประเทศครับ"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_august_1945_crisis",
        "clauses": [
            {"text": "สิงหาคม 1945 ญี่ปุ่นแพ้! อังกฤษเตรียมยื่นข้อเสนอยึดคุมกองทัพและเศรษฐกิจไทย!", "tts": "<breath> จนเดือนสิงหาคม ปี พันเก้าร้อยสี่สิบห้า ญี่ปุ่นยอมแพ้... อังกฤษเตรียมยื่นข้อเสนอยึดคุมประเทศและเศรษฐกิจไทย"},
            {"text": "นายปรีดีจึงรีบออก ประกาศสันติภาพ ชี้ว่าคำประกาศสงครามในอดีตเป็นโมฆะ!", "tts": "นายปรีดีจึงรีบออกประกาศสันติภาพทันที... โดยชี้ว่าคำประกาศสงครามในอดีตเป็นโมฆะ"},
            {"text": "เพราะไม่ได้ลงนามครบถ้วน และทูตไทยก็ไม่เคยยื่นซองนั้นเลย!", "tts": "เพราะไม่ได้ทำตามขั้นตอนกฎหมาย... และทูตไทยในวอชิงตันก็ไม่เคยส่งมอบจดหมายฉบับนั้นเลยครับ"},
        ],
        "gap_after": 0.14,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_america_backs_thailand",
        "clauses": [
            {"text": "สหรัฐฯ จึงออกโรงปกป้องไทยเต็มตัว จากวีรกรรมสายลับเสรีไทยที่ช่วยรบมาตลอด!", "tts": "<breath> สหรัฐอเมริกาจึงออกโรงช่วยยืนยันเต็มตัว... จากผลงานของสายลับเสรีไทยที่เสี่ยงชีวิตช่วยรบมาตลอด"},
            {"text": "ทำให้อังกฤษต้องยอมถอย ไม่อาจยึดครองไทยในฐานะผู้แพ้สงครามได้!", "tts": "ทำให้อังกฤษต้องยอมถอย... ไม่สามารถยึดครองไทยในฐานะผู้แพ้สงครามได้"},
            {"text": "ไทยจึงรอดพ้นการเสียเอกราชหวุดหวิด และรักษาแผ่นดินไว้ได้อย่างสง่างาม!", "tts": "ประเทศไทยจึงรอดพ้นการถูกยึดครองอย่างหวุดหวิด... และรักษาเอกราชไว้ได้อย่างสง่างามครับ"},
        ],
        "gap_after": 0.14,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_seri_thai_payoff",
        "clauses": [
            {"text": "วีรกรรมของขบวนการเสรีไทย จึงเป็นบทพิสูจน์ที่โลกต้องจารึกไว้ว่า...", "tts": "<breath> เรื่องราวของขบวนการเสรีไทย... จึงเป็นบทพิสูจน์ที่โลกต้องจารึกไว้ว่า"},
            {"text": "แม้จะเป็นชาติเล็กๆ ที่ถูกมหาอำนาจบีบคั้นจากทุกทิศทาง", "tts": "แม้จะเป็นประเทศเล็กๆ ที่ถูกมหาอำนาจบีบคั้นจากทุกทิศทาง..."},
            {"text": "แต่ความเสียสละและไหวพริบที่เหนือชั้น ก็กอบกู้เอกราชของชาติไว้ได้เสมอ!", "tts": "แต่ความเสียสละและไหวพริบที่เหนือชั้น... ก็สามารถกอบกู้เอกราชของชาติไว้ได้เสมอครับ"},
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


def synth_chunk_safe(chunk_beats: list[dict], chunk_name: str) -> list[tuple[np.ndarray, list[float]]]:
    res = synthesize_episode_single_take(chunk_beats, TEMP_DIR, chunk_name)
    out = []
    for b, (arr, bounds) in zip(chunk_beats, res):
        dur = len(arr) / SR
        if dur > 23.5 or dur < 6.0:
            print(f"    [Guard] {b['id']} duration {dur:.2f}s out of normal range -> re-synthesizing standalone!", flush=True)
            arr, bounds = synthesize_natural_beat([c["tts"] for c in b["clauses"]], TEMP_DIR, b["id"])
        out.append((arr, bounds))
    return out


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    prof = load_gemini_voice_profile()
    print(f"Using TTS Engine: {detect_engine()} | Voice Profile: {prof.get('voice')} ({prof.get('display_name')})")

    c1 = synth_chunk_safe(BEATS[0:3], "ep16_chunk1")
    c2 = synth_chunk_safe(BEATS[3:7], "ep16_chunk2")
    c3 = synth_chunk_safe(BEATS[7:10], "ep16_chunk3")
    all_beat_results = c1 + c2 + c3

    # Cleanly trim 2 redundant clauses at exact silence valleys (ZERO atempo, ZERO extra API calls -> <177s!)
    # 1) beat_04 (index 3): keep clauses 0 & 1 [0 .. rel_bounds[2]]
    b4_arr, b4_bounds = all_beat_results[3]
    s_b4_end = int(round(b4_bounds[2] * SR))
    b4_trimmed = b4_arr[:s_b4_end].copy()
    if len(b4_trimmed) > 400:
        b4_trimmed[-384:] *= np.linspace(1.0, 0.0, 384, dtype=np.float32)
    all_beat_results[3] = (b4_trimmed, [b4_bounds[0], b4_bounds[1], round(len(b4_trimmed) / SR, 3)])
    BEATS[3]["clauses"] = BEATS[3]["clauses"][:2]

    # 2) beat_09 (index 8): keep clauses 0 & 1 cleanly up to exact RMS silence valley after "ผู้แพ้สงครามได้" (~11.9-12.5s)!
    b9_arr, _ = all_beat_results[8]
    # Find minimum RMS inside [11.80s .. 12.50s] (between "ได้" 34.1s and "ประเทศไทย" 34.8s in chunk3) and [6.95s .. 7.75s] (after "มาตลอด")
    def _valley_sec(arr: np.ndarray, lo_s: float, hi_s: float) -> float:
        i0, i1 = int(lo_s * SR), min(len(arr), int(hi_s * SR))
        win = int(0.035 * SR)
        hop = int(0.005 * SR)
        seg = arr[i0:i1] ** 2
        env = np.convolve(seg, np.ones(win, dtype=np.float32) / win, mode="same")[::hop]
        return round(lo_s + int(np.argmin(env)) * 0.005, 3)

    t_b9_c0 = _valley_sec(b9_arr, 6.95, 7.75)
    t_b9_end = _valley_sec(b9_arr, 11.80, 12.50)
    b9_trimmed = b9_arr[: int(round(t_b9_end * SR))].copy()
    if len(b9_trimmed) > 400:
        b9_trimmed[-384:] *= np.linspace(1.0, 0.0, 384, dtype=np.float32)
    all_beat_results[8] = (b9_trimmed, [0.0, t_b9_c0, round(len(b9_trimmed) / SR, 3)])
    BEATS[8]["clauses"] = BEATS[8]["clauses"][:2]

    for b in BEATS[:-1]:
        b["gap_after"] = 0.08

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
    mix_at(sfx_track, sfx_pop(380, 780), sm["shot_01_ww2_loser_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_seri_thai_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_nine_landings_1941"]["start"] - 0.04))
    mix_at(sfx_track, sfx_stamp(), sm["shot_04_war_declaration_1942"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_05_seni_pramoj_drawer"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_alert_ping(), sm["shot_06_pridi_inside_bangkok"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_07_parachute_jungle_spies"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_08_august_1945_crisis"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(400, 820), sm["shot_09_america_backs_thailand"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_seri_thai_payoff"]["subs"][2]["start"])

    bgm_track = build_tense_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep16_seri_thai_ww2_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    timeline_payload = {
        "episodeId": "ep16_seri_thai_ww2",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP16 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
