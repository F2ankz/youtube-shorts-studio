"""
EP.10 — Why North & South Korea Were Divided in Just 30 Minutes (`ep10_korea_38th_parallel`)
Uses the locked Hetoris Masterclass Formula:
  1. Warm deep baritone Voice Design (`voice_wzxs5bopyiak`) synthesized beat-by-beat (`synthesize_natural_beat`)
  2. Automatic pitch-preserving Shorts tempo guard (`< 176s` so 100% YouTube Shorts Feed eligible!)
  3. Warm documentary pizzicato strings (`build_pizzicato_bgm`) + subtle organic Micro-SFX
  4. Deep causal historical & geopolitical domino chain (1910 -> Aug 1945 30-min map line -> 1950 Pusan -> Incheon -> Yalu -> 1953 DMZ)
"""

import json
import math
import subprocess
import wave
from pathlib import Path

import numpy as np
from thai_tts_articulator import (
    FFMPEG,
    SR,
    detect_engine,
    find_clause_pause_bounds,
    load_gemini_voice_profile,
    read_and_trim_outer_edges,
    synthesize_natural_beat,
)

PROJ_DIR = Path(__file__).resolve().parent
AUDIO_DIR = PROJ_DIR / "public" / "audio"
TEMP_DIR = PROJ_DIR / "episodes" / "ep09_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep09_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_unified_to_divided_paradox",
        "clauses": [
            {"text": "เคยสงสัยไหมครับว่า ทั้งที่ชาวเกาหลี มีภาษาและสายเลือดเดียวกันมานับพันปี...", "tts": "เคยสงสัยไหมครับว่า... ทั้งที่คนเกาหลี พูดภาษาเดียวกัน และเป็นชนชาติเดียวกันมานานนับพันปี"},
            {"text": "แต่ทำไมคาบสมุทรแห่งนี้ ถึงถูกผ่าครึ่งกลายเป็น เกาหลีเหนือ และ เกาหลีใต้", "tts": "แต่ทำไมคาบสมุทรแห่งนี้ ถึงถูกผ่าครึ่ง กลายเป็น เกาหลีเหนือ และ เกาหลีใต้"},
            {"text": "ที่หันปากกระบอกปืนเข้าหากัน มานานกว่า 70 ปี?!", "tts": "ที่หันปากกระบอกปืนเข้าหากัน มานานกว่าเจ็ดสิบปีครับ?!"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_thirty_minute_map_hook",
        "clauses": [
            {"text": "ความจริงที่น่าตกใจคือ เส้นแบ่งประเทศนี้ใช้เวลาคิดแค่ 30 นาที!", "tts": "<breath> ความจริงที่น่าตกใจก็คือ เส้นแบ่งชะตากรรมคนนับสิบล้านนี้ ใช้เวลาคิดแค่เพียง สามสิบนาทีเท่านั้น!"},
            {"text": "จากนายทหารอเมริกัน 2 คน ที่กางแผนที่ขีดเส้นแบ่งครึ่ง...", "tts": "ด้วยฝีมือของนายพันเอกชาวอเมริกันสองคน ที่กางแผนที่นิตยสาร แล้วลากเส้นผ่าครึ่ง..."},
            {"text": "ทั้งที่ทั้งคู่ ไม่เคยเหยียบแผ่นดินเกาหลีเลยแม้แต่ก้าวเดียว!", "tts": "ทั้งที่ทั้งสองคน ไม่เคยเดินทางไปเหยียบแผ่นดินเกาหลีเลยแม้แต่ก้าวเดียว! เรื่องนี้เกิดขึ้นได้ยังไง ไปดูกันครับ"},
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_japan_soviet_entry",
        "clauses": [
            {"text": "ย้อนไปปี 1910–1945 • เกาหลีตกเป็นอาณานิคมของจักรวรรดิญี่ปุ่นนาน 35 ปี", "tts": "<breath> เรื่องราวต้องย้อนไปตั้งแต่ปี หนึ่งพันเก้าร้อยสิบ ที่เกาหลีตกอยู่ใต้การยึดครองของจักรวรรดิญี่ปุ่น นานถึงสามสิบห้าปี"},
            {"text": "จนเดือนสิงหาคม 1945 ช่วงสัปดาห์สุดท้ายของสงครามโลกครั้งที่ 2!", "tts": "จนกระทั่งเดือนสิงหาคม ปีหนึ่งพันเก้าร้อยสี่สิบห้า หลังสหรัฐฯ ทิ้งระเบิดปรมาณูใส่ญี่ปุ่นในสัปดาห์สุดท้ายของสงครามโลกครั้งที่สอง!"},
            {"text": "8 ส.ค. 1945 สหภาพโซเวียตประกาศสงคราม ส่งรถถังบุกลงมาทางเหนือของเกาหลีทันที!", "tts": "วันที่แปด สิงหาคม สหภาพโซเวียตก็ประกาศสงครามกับญี่ปุ่น แล้วส่งกองทัพรถถังบุกทะลวงจากแมนจูเรีย ลงมาทางเหนือของเกาหลีอย่างรวดเร็ว!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_midnight_38th_parallel",
        "clauses": [
            {"text": "สหรัฐฯ ตื่นตระหนก! เพราะทัพอเมริกันยังอยู่ไกลถึงเกาะโอกินาวา!", "tts": "<breath> สหรัฐฯ ตื่นตระหนกทันทีครับ เพราะทัพอเมริกันยังอยู่ไกลถึงเกาะโอกินาวา"},
            {"text": "ขืนปล่อยไว้ โซเวียตต้องฮุบคาบสมุทรเกาหลีไปทั้งหมดในไม่กี่วันแน่!", "tts": "ขืนช้า โซเวียตได้ฮุบเกาหลีทั้งแผ่นดินแน่!"},
            {"text": "คืนวันที่ 10 ส.ค. 1945 นายทหารสหรัฐฯ จึงขีด เส้นขนานที่ 38 เพื่อเก็บกรุงโซลไว้ฝั่งใต้!", "tts": "คืนวันที่สิบ สิงหาคม พันเอก ดีน รัสก์ และ โบนสตีล จึงมีเวลาสามสิบนาที ขีดเส้นขนานที่สามสิบแปด เพื่อเก็บกรุงโซลไว้ฝั่งใต้!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_stalin_accepts_two_koreas",
        "clauses": [
            {"text": "คาดไม่ถึงว่า สตาลิน ยอมตกลงหยุดทัพที่เส้นขนานที่ 38 ทันที!", "tts": "<chuckle> คาดไม่ถึงว่า สตาลิน ยอมตกลงหยุดทัพที่เส้นสามสิบแปดทันที!"},
            {"text": "แต่เส้นชั่วคราวที่ตัดผ่าหมู่บ้านและไร่นา กลับกลายเป็นกำแพงสงครามเย็น!", "tts": "แต่เส้นชั่วคราวที่ผ่ากลางหมู่บ้าน กลับกลายเป็นกำแพงสงครามเย็น"},
            {"text": "ปี 1948 เหนือตั้ง คิม อิล-ซุง ส่วนใต้ตั้ง อี ซึง-มัน กลายเป็น 2 ประเทศคู่แค้น!", "tts": "ปี พันเก้าร้อยสี่สิบแปด เหนือตั้ง คิม อิลซุง ใต้ตั้ง อี ซึงมัน กลายเป็นสองประเทศคู่แค้น!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_1950_pusan_perimeter",
        "clauses": [
            {"text": "รุ่งสาง 25 มิ.ย. 1950 • กองทัพเกาหลีเหนือเปิดฉากบุกสายฟ้าแลบข้ามเส้นที่ 38!", "tts": "<breath> จนรุ่งสางวันที่ยี่สิบห้า มิถุนายน ปีหนึ่งพันเก้าร้อยห้าสิบ กองทัพรถถังเกาหลีเหนือก็เปิดฉากบุกสายฟ้าแลบ ข้ามเส้นขนานที่สามสิบแปดลงมา!"},
            {"text": "ยึดกรุงโซลได้ใน 3 วัน และรุกไล่ลงใต้จนเกือบตกทะเล!", "tts": "บุกยึดกรุงโซลได้ภายในสามวัน และรุกไล่กองทัพฝ่ายใต้ลงไปจนเกือบตกทะเล!"},
            {"text": "บีบฝ่ายเกาหลีใต้และสหประชาชาติ เหลือพื้นที่ไม่ถึง 10% ที่ วงล้อมปูซาน!", "tts": "บีบให้เกาหลีใต้และกองกำลังสหประชาชาติ ถอยไปตั้งรับเหลือพื้นที่ติ่งสุดท้ายไม่ถึงสิบเปอร์เซ็นต์ รอบเมืองท่าปูซาน!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_incheon_and_china_wave",
        "clauses": [
            {"text": "ก.ย. 1950 • นายพลแมคอาเธอร์ เดิมพันยกพลขึ้นบกตลบหลังที่ อินชอน!", "tts": "<breath> เดือนกันยายน นายพล แมคอาเธอร์ เดิมพันยกพลขึ้นบกตลบหลังที่อินชอน!"},
            {"text": "พลิกเกมตีโต้กลับขึ้นไปยึดกรุงเปียงยาง จนเกือบประชิดพรมแดนจีน!", "tts": "ตีโต้กลับยึดกรุงเปียงยาง ไปจนเกือบถึงแม่น้ำยาลู พรมแดนจีน!"},
            {"text": "ก่อนที่ จีน จะส่งทหารอาสาสมัครนับแสนนาย ข้ามแม่น้ำลงมาผลักแนวรบกลับสู่จุดเดิม!", "tts": "ก่อนที่ จีน จะส่งทัพอาสาสมัครนับแสน ข้ามแม่น้ำลงมาผลักแนวรบกลับสู่จุดเดิม!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_1953_armistice_dmz",
        "clauses": [
            {"text": "27 ก.ค. 1953 • หลังรบนาน 3 ปี และมีผู้บาดเจ็บล้มตายกว่า 3 ล้านคน...", "tts": "<breath> หลังรบนานสามปี มีผู้บาดเจ็บล้มตายกว่า สามล้านคน..."},
            {"text": "ทั้งสองฝ่ายจึงเซ็น สัญญาสงบศึก สร้างเขตปลอดทหาร DMZ กว้าง 4 กม.!", "tts": "ยี่สิบเจ็ด กรกฎาคม ปีห้าสาม ทั้งสองฝ่ายจึงเซ็นสัญญาสงบศึก ตั้งเขตปลอดทหาร ดีเอ็มซี กว้างสี่กิโลเมตร!"},
            {"text": "จบลงแถวจุดเดิมที่เริ่มรบ แต่พรากครอบครัวนับล้านชั่วนิรันดร์!", "tts": "<sigh> จบลงแทบจะที่เดิม แต่พรากครอบครัวนับล้านจากกันชั่วนิรันดร์!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_never_ended_night_lights",
        "clauses": [
            {"text": "รู้ไหมครับว่า นั่นเป็นเพียงการ หยุดยิง ไม่ใช่สนธิสัญญาสันติภาพ!", "tts": "<breath> และรู้ไหมครับว่า เอกสารฉบับนั้นเป็นเพียงแค่ สัญญาหยุดยิง ไม่ใช่สนธิสัญญาสันติภาพ!"},
            {"text": "ทางเทคนิค สงครามเกาหลีจึง ยังไม่เคยจบลงอย่างเป็นทางการ จนถึงวันนี้!", "tts": "ทำให้ในทางกฎหมาย สงครามเกาหลีจึงยังไม่เคยสิ้นสุดลงอย่างเป็นทางการ มาจนถึงทุกวันนี้!"},
            {"text": "ขณะที่เกาหลีใต้ทะยานสู่ผู้นำเทคโนโลยีโลก แต่ฝั่งเหนือกลับมืดมิดยามค่ำคืน!", "tts": "ตลอดเจ็ดสิบปีต่อมา เกาหลีใต้พลิกฟื้นสู่ผู้นำเศรษฐกิจและเทคโนโลยีโลก สว่างไสวจากอวกาศ ขณะที่ฝั่งเหนือกลายเป็นดินแดนปิดตายที่มืดมิดในยามค่ำคืน!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_thirty_minutes_payoff",
        "clauses": [
            {"text": "ทั้งหมดนี้ เริ่มต้นจากเส้นดินสอเพียงเส้นเดียว ที่ขีดขึ้นในเวลา 30 นาที!", "tts": "<breath> ทั้งหมดนี้ เริ่มต้นจากเส้นดินสอเพียงเส้นเดียว ที่ขีดขึ้นในห้องประชุมด้วยเวลาเพียงสามสิบนาที"},
            {"text": "บทเรียนราคาแพงที่พิสูจน์ว่า เส้นบนแผนที่ของมหาอำนาจ...", "tts": "กลายเป็นบทเรียนประวัติศาสตร์ที่พิสูจน์ว่า เส้นแบ่งเพียงเส้นเดียวบนแผนที่ของมหาอำนาจ..."},
            {"text": "สามารถเปลี่ยนชะตาชีวิตผู้คนกว่า 80 ล้านคน ไปได้ตลอดกาล!", "tts": "สามารถเปลี่ยนชะตาชีวิตของผู้คนกว่า แปดสิบล้านคน ไปได้ตลอดกาลเลยครับ!"},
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


def sfx_stamp(dur=0.26, vol=0.15) -> np.ndarray:
    rng = np.random.default_rng(13)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-12 * t) + 38) * t) * np.exp(-10 * t)
    click = rng.standard_normal(n) * np.exp(-45 * t) * 0.4
    return ((thud + click) * vol).astype(np.float32)


def build_pizzicato_bgm(n: int) -> np.ndarray:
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


def tighten_internal_pauses(samples: np.ndarray, max_pause_s: float = 0.18, thresh: float = 0.008) -> np.ndarray:
    """Smoothly trims pure dead-air pauses > max_pause_s without touching breaths or consonant tails."""
    win = int(0.020 * SR)
    if len(samples) < win * 4:
        return samples
    rms = np.sqrt(np.convolve(samples ** 2, np.ones(win, dtype=np.float32) / win, mode="same"))
    quiet = rms < thresh
    max_len = int(max_pause_s * SR)
    half = max_len // 2
    xfade = int(0.015 * SR)
    out = []
    i = 0
    n = len(samples)
    while i < n:
        if not quiet[i]:
            j = i + 1
            while j < n and not quiet[j]:
                j += 1
            out.append(samples[i:j])
            i = j
        else:
            j = i + 1
            while j < n and quiet[j]:
                j += 1
            seg = samples[i:j]
            if len(seg) <= max_len:
                out.append(seg)
            else:
                head = seg[:half].copy()
                tail = seg[-half:].copy()
                if xfade > 0 and len(head) >= xfade and len(tail) >= xfade:
                    w = np.linspace(0.0, 1.0, xfade, dtype=np.float32)
                    blended = head[-xfade:] * (1.0 - w) + tail[:xfade] * w
                    out.append(np.concatenate([head[:-xfade], blended, tail[xfade:]]))
                else:
                    out.append(np.concatenate([head, tail]))
            i = j
    return np.concatenate(out) if out else samples


def time_scale_beat_if_needed(samples: np.ndarray, clauses_tts: list[str], tempo: float, tag: str) -> tuple[np.ndarray, list[float]]:
    in_w = TEMP_DIR / f"_tmp_{tag}_in.wav"
    out_w = TEMP_DIR / f"_tmp_{tag}_out.wav"
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(in_w), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    subprocess.run(
        [FFMPEG, "-y", "-i", str(in_w), "-af", f"atempo={tempo:.4f}", "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(out_w)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    scaled = read_and_trim_outer_edges(out_w)
    in_w.unlink(missing_ok=True)
    out_w.unlink(missing_ok=True)
    return scaled, find_clause_pause_bounds(scaled, clauses_tts)


def main():
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    prof = load_gemini_voice_profile()
    print(f"Using TTS Engine: {detect_engine()} | Voice Profile: {prof.get('voice')} ({prof.get('display_name')})")

    raw_beats: list[tuple[np.ndarray, list[float]]] = []
    for b in BEATS:
        clauses_tts = [c["tts"] for c in b["clauses"]]
        beat_samples, _ = synthesize_natural_beat(clauses_tts, TEMP_DIR, b["id"])
        beat_samples = tighten_internal_pauses(beat_samples, max_pause_s=0.38)
        rel_bounds = find_clause_pause_bounds(beat_samples, clauses_tts)
        raw_beats.append((beat_samples, rel_bounds))
        print(f"  [Raw Beat] {b['id']}: {len(beat_samples)/SR:.2f}s", flush=True)

    total_gaps = 0.14 + sum(b["gap_after"] for b in BEATS) + 0.15
    raw_vo_sec = sum(len(s) / SR for s, _ in raw_beats)
    # Keep total video <= 178.0s (< 180s YouTube Shorts limit) while keeping natural ~1.0x speaking pace!
    target_max_vo = 177.2 - total_gaps
    if raw_vo_sec > target_max_vo:
        tempo = min(1.12, max(1.01, raw_vo_sec / target_max_vo))
        print(f"  [Shorts Pacing Guard] Gentle scaling {raw_vo_sec:.1f}s -> ~{raw_vo_sec/tempo:.1f}s (atempo={tempo:.3f})...", flush=True)
        raw_beats = [
            time_scale_beat_if_needed(s, [c["tts"] for c in b["clauses"]], tempo, b["id"])
            for b, (s, _) in zip(BEATS, raw_beats)
        ]

    cur_sec = 0.14
    scenes_out = []
    all_subs = []
    vo_segments = []

    for b, (beat_samples, rel_bounds) in zip(BEATS, raw_beats):
        scene_start = cur_sec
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
        print(f"  Final {b['id']}: {len(beat_samples)/SR:.2f}s | bounds={rel_bounds}", flush=True)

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
    mix_at(sfx_track, sfx_stamp(), sm["shot_01_unified_to_divided_paradox"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_02_thirty_minute_map_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_02_thirty_minute_map_hook"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_japan_soviet_entry"]["start"] - 0.04))
    mix_at(sfx_track, sfx_whoosh(), sm["shot_03_rewind_japan_soviet_entry"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_04_midnight_38th_parallel"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_05_stalin_accepts_two_koreas"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_05_stalin_accepts_two_koreas"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_06_1950_pusan_perimeter"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_06_1950_pusan_perimeter"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_07_incheon_and_china_wave"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_07_incheon_and_china_wave"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_08_1953_armistice_dmz"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(400, 800), sm["shot_09_never_ended_night_lights"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_thirty_minutes_payoff"]["subs"][2]["start"])

    bgm_track = build_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep09_korea_38th_parallel_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    s4_start = int(sm["shot_04_midnight_38th_parallel"]["start"] * SR)
    s7_end = min(len(stereo), int(sm["shot_07_incheon_and_china_wave"]["end"] * SR))
    audit_wav = TEMP_DIR / "audit_s4_s7_human.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s4_start:s7_end].tobytes())

    timeline = {
        "episodeId": "ep09_korea_38th_parallel",
        "title": "ขีดเส้นแบ่งประเทศใน 30 นาที?! ทำไม 'เกาหลีเหนือ–เกาหลีใต้' ถึงถูกผ่าครึ่งด้วยเส้นขนานที่ 38!",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"HUMAN EP09 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
