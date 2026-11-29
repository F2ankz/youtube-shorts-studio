"""
EP.10 — Why West Berlin Was an Island Deep Inside Enemy Territory & How One Slip of the Tongue Toppled the Berlin Wall (`ep10_berlin_wall`)
Uses the locked Hetoris Masterclass Formula:
  1. Warm deep baritone Voice Design (`voice_wzxs5bopyiak`) synthesized beat-by-beat (`synthesize_natural_beat`)
  2. Automatic pitch-preserving Shorts tempo guard (`< 175s` so 100% YouTube Shorts Feed eligible!)
  3. Warm documentary pizzicato strings (`build_pizzicato_bgm`) + subtle organic Micro-SFX
  4. Real German state boundaries (`germany_states.json`) for 100% accurate West Germany, East Germany (DDR), and West Berlin enclave coloring!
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
TEMP_DIR = PROJ_DIR / "episodes" / "ep10_berlin_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep10_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_west_berlin_island_paradox",
        "clauses": [
            {"text": "เคยสงสัยไหมครับว่า ทำไมยุคสงครามเย็น เมือง เบอร์ลินตะวันตก...", "tts": "เคยสงสัยไหมครับว่า... ทำไมในยุคสงครามเย็น เมือง เบอร์ลินตะวันตก"},
            {"text": "ถึงกลายเป็นเหมือน เกาะโลกเสรี ที่ตั้งอยู่ลึกเข้าไปถึง 160 กม.", "tts": "ถึงกลายเป็นเหมือนเกาะของโลกเสรี ที่ตั้งอยู่ลึกเข้าไปถึง ร้อยหกสิบกิโลเมตร"},
            {"text": "ใจกลางแผ่นดิน เยอรมนีตะวันออก ที่เป็นคอมมิวนิสต์?!", "tts": "ใจกลางแผ่นดินของ เยอรมนีตะวันออก ที่เป็นคอมมิวนิสต์ทั้งประเทศครับ?!"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_wall_and_oops_hook",
        "clauses": [
            {"text": "แถมยังมี กำแพงคอนกรีต ล้อมขังคนไว้เป็นวงกลมถึง 28 ปีเต็ม!", "tts": "<breath> แถมรอบเมืองยังถูกสร้างกำแพงคอนกรีต ล้อมรอบทิศทางไว้นานถึง ยี่สิบแปดปีเต็ม!"},
            {"text": "ก่อนที่กำแพงสุดแกร่งนี้ จะพังทลายลงในคืนเดียว...", "tts": "ก่อนที่กำแพงที่แน่นหนาที่สุดในโลกแห่งนี้ จะพังทลายลงภายในคืนเดียว..."},
            {"text": "เพียงเพราะโฆษกรัฐบาล พูดผิดออกทีวีสด แค่ประโยคเดียว!", "tts": "เพียงเพราะโฆษกรัฐบาล ดันพูดผิดกลางรายการถ่ายทอดสด แค่ประโยคเดียวเท่านั้น! เรื่องนี้เกิดขึ้นได้ยังไง ไปดูกันครับ"},
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_1945_four_zones",
        "clauses": [
            {"text": "ย้อนไปพฤษภาคม 1945 • หลังเยอรมนีแพ้สงครามโลกครั้งที่ 2", "tts": "<breath> ย้อนไปพฤษภาคม พันเก้าร้อยสี่สิบห้า หลังเยอรมนีแพ้สงครามโลกครั้งที่สอง"},
            {"text": "4 ชาติผู้ชนะ สหรัฐฯ อังกฤษ ฝรั่งเศส และ โซเวียต แบ่งเยอรมนีเป็น 4 ส่วน!", "tts": "สี่ชาติผู้ชนะ สหรัฐฯ อังกฤษ ฝรั่งเศส และโซเวียต แบ่งเยอรมนีเป็นสี่เขต"},
            {"text": "และแม้ กรุงเบอร์ลิน จะอยู่ในเขตโซเวียต แต่ก็ถูกจับแบ่งเค้กเป็น 4 ส่วนด้วย!", "tts": "และแม้ กรุงเบอร์ลิน จะอยู่ในเขตโซเวียต แต่ก็ถูกจับแบ่งเค้กออกเป็นสี่ส่วนย่อยด้วย!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_1948_stalin_blockade",
        "clauses": [
            {"text": "แต่เมื่อความสัมพันธ์แตกหัก ในเดือนมิถุนายน ค.ศ. 1948!", "tts": "<breath> แต่ไม่นานอุดมการณ์ก็แตกหักครับ! ในเดือนมิถุนายน ปีหนึ่งพันเก้าร้อยสี่สิบแปด"},
            {"text": "สตาลิน สั่งปิดตายถนน รถไฟ และทางน้ำทุกสายที่เข้าสู่เบอร์ลินตะวันตก!", "tts": "โจเซฟ สตาลิน ผู้นำโซเวียต ตัดสินใจสั่งปิดตายทั้งถนน ทางรถไฟ และคลองทุกสายที่เชื่อมเข้าสู่เบอร์ลินตะวันตก!"},
            {"text": "หวังตัดน้ำตัดอาหาร บีบให้ชาวเมืองกว่า 2 ล้านคนยอมจำนน!", "tts": "หวังตัดเสบียงอาหารและถ่านหิน เพื่อบีบให้ชาวเบอร์ลินตะวันตกกว่าสองล้านคน ต้องยอมจำนนยกเมืองให้โซเวียต!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_berlin_airlift_miracle",
        "clauses": [
            {"text": "แทนที่จะยอมแพ้ สหรัฐฯ และอังกฤษ เปิดปฏิบัติการขนส่งทางอากาศครั้งประวัติศาสตร์!", "tts": "<breath> แทนที่จะถอย สหรัฐฯ และอังกฤษ เปิดปฏิบัติการขนส่งทางอากาศครั้งประวัติศาสตร์!"},
            {"text": "ส่งเครื่องบินลำเลียงอาหารและถ่านหิน ร่อนลงจอดทุกๆ 45 วินาที ตลอด 11 เดือน!", "tts": "ส่งเครื่องบินขนอาหารร่อนลงจอดทุกๆ สี่สิบห้าวินาที ตลอดสิบเอ็ดเดือน พร้อมโปรยช็อกโกแลตร่มชูชีพ!"},
            {"text": "จนโซเวียตต้องยอมเปิดทาง และแยกประเทศเป็น เยอรมนีตะวันตก และ ตะวันออก ในปี 1949!", "tts": "จนโซเวียตยอมถอย และเยอรมนีก็แยกเป็นสองประเทศในปี พันเก้าร้อยสี่สิบเก้า!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_brain_drain_escape_hatch",
        "clauses": [
            {"text": "เวลาผ่านไป เยอรมนีตะวันตกเศรษฐกิจรุ่งเรืองสวนทางฝั่งตะวันออก!", "tts": "<breath> พอเวลาผ่านไป เศรษฐกิจของเยอรมนีตะวันตกกลับเฟื่องฟูขึ้นอย่างก้าวกระโดด สวนทางกับฝั่งตะวันออกที่ฝืดเคืองและเข้มงวด"},
            {"text": "คนเยอรมันตะวันออกกว่า 3.5 ล้านคน จึงแห่หนีข้ามพรมแดน!", "tts": "ทำให้ชาวเยอรมันตะวันออก ทั้งหมอ วิศวกร และคนหนุ่มสาวกว่า สามจุดห้าล้านคน พากันหลบหนีออกจากประเทศ!"},
            {"text": "โดยใช้ เบอร์ลินตะวันตก เป็นช่องทางเดินข้ามถนนไปขึ้นเครื่องบินหนีได้อย่างง่ายดาย!", "tts": "โดยอาศัยช่องโหว่เพียงแค่เดินข้ามถนนเข้าสู่เขตเบอร์ลินตะวันตก แล้วขึ้นเครื่องบินออกไปสู่โลกเสรีได้อย่างง่ายดาย!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_1961_wall_overnight",
        "clauses": [
            {"text": "คืนวันที่ 13 ส.ค. 1961 • รัฐบาลตะวันออกจึงสั่งปิดตายพรมแดนชั่วข้ามคืน!", "tts": "<breath> คืนวันที่สิบสาม สิงหาคม พันเก้าร้อยหกสิบเอ็ด รัฐบาลตะวันออกจึงสั่งปิดเมืองชั่วข้ามคืน!"},
            {"text": "ก่อสร้าง กำแพงเบอร์ลิน ยาว 155 กม. ล้อมรอบเบอร์ลินตะวันตกไว้ทุกทิศ!", "tts": "สร้าง กำแพงเบอร์ลิน ยาวร้อยห้าสิบห้ากิโลเมตร ล้อมเบอร์ลินตะวันตกทุกทิศ"},
            {"text": "พร้อมป้อมปืนและลานทรายสังหาร เพื่อขังประชาชนฝั่งตัวเองไม่ให้หนีออก!", "tts": "พร้อมป้อมยามและลานทรายสังหาร เพื่อขังประชาชนฝั่งตัวเองไม่ให้หนีออก!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_1989_schabowski_slip",
        "clauses": [
            {"text": "จุดจบสุดพีคมาถึงคืนวันที่ 9 พ.ย. 1989 ท่ามกลางกระแสประท้วงใหญ่!", "tts": "<chuckle> จุดจบมาถึงค่ำวันที่เก้า พฤศจิกายน พันเก้าร้อยแปดสิบเก้า!"},
            {"text": "ชาบอฟสกี โฆษกรัฐบาล แถลงข่าวโดยยังไม่ได้อ่านโพยให้จบ!", "tts": "กุนเทอร์ ชาบอฟสกี โฆษกรัฐบาล แถลงผ่อนปรนกฎเดินทาง โดยยังไม่ได้อ่านโพยให้จบ"},
            {"text": "พอนักข่าวถามว่ามีผลเมื่อไหร่? เขาพลิกกระดาษตอบสดๆ ว่า... ทันที เดี๋ยวนี้เลย!", "tts": "พอนักข่าวถามว่ามีผลเมื่อไหร่? เขาพลิกดูโพยแล้วเผลอตอบสดๆ ว่า... มีผลทันที เดี๋ยวนี้เลยครับ!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_fall_of_wall_reunification",
        "clauses": [
            {"text": "คืนนั้นชาวเบอร์ลินนับแสนแห่ไปหน้าด่าน จนทหารยอมเปิดทาง!", "tts": "<breath> คืนนั้นเอง ชาวเบอร์ลินตะวันออกนับแสนคน จึงแห่กันไปที่ด่านตรวจ ทหารยามที่ไม่ได้รับคำสั่งเห็นฝูงชนมหาศาล จึงตัดสินใจยกไม้กั้นเปิดประตูกำแพงให้ผ่าน!"},
            {"text": "ผู้คนสองฝั่งกอดคอร้องไห้ และช่วยกันทุบกำแพงเบอร์ลินลง!", "tts": "ผู้คนทั้งสองฝั่งปีนขึ้นไปกอดคอร้องไห้ และช่วยกันเอาค้อนทุบทำลายกำแพงแห่งความแตกแยกลงในคืนประวัติศาสตร์!"},
            {"text": "ก่อนที่ 3 ต.ค. 1990 เยอรมนีจะกลับมารวมชาติเป็นหนึ่งเดียว!", "tts": "และในวันที่สาม ตุลาคม ปีหนึ่งพันเก้าร้อยเก้าสิบ เยอรมนีตะวันออกและตะวันตก ก็กลับมารวมชาติเป็นประเทศเยอรมนีหนึ่งเดียวอีกครั้ง!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_berlin_payoff",
        "clauses": [
            {"text": "ปิดฉากกำแพง 28 ปี และเป็นสัญลักษณ์สิ้นสุดสงครามเย็น!", "tts": "<breath> ปิดฉากกำแพงคอนกรีตยี่สิบแปดปี และกลายเป็นสัญลักษณ์ของการสิ้นสุดยุคสงครามเย็นไปทั่วโลก"},
            {"text": "เรื่องราวของกำแพงเบอร์ลิน จึงเป็นข้อพิสูจน์ครั้งประวัติศาสตร์ว่า...", "tts": "เรื่องราวของกำแพงเบอร์ลิน จึงเป็นข้อพิสูจน์ครั้งสำคัญในประวัติศาสตร์ว่า..."},
            {"text": "ต่อให้สร้างกำแพงสูงหนาแค่ไหน ก็ไม่อาจขังอิสรภาพของมนุษย์ได้ตลอดไป!", "tts": "ต่อให้สร้างกำแพงคอนกรีตสูงและแข็งแกร่งเพียงใด ก็ไม่อาจขังความโหยหาอิสรภาพของมนุษย์เอาไว้ได้ตลอดไปครับ!"},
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
    mix_at(sfx_track, sfx_whoosh(), sm["shot_01_west_berlin_island_paradox"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_02_wall_and_oops_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_02_wall_and_oops_hook"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_1945_four_zones"]["start"] - 0.04))
    mix_at(sfx_track, sfx_stamp(), sm["shot_03_rewind_1945_four_zones"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_04_1948_stalin_blockade"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_05_berlin_airlift_miracle"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_05_berlin_airlift_miracle"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_06_brain_drain_escape_hatch"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_07_1961_wall_overnight"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_boing(), sm["shot_08_1989_schabowski_slip"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_09_fall_of_wall_reunification"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_berlin_payoff"]["subs"][2]["start"])

    bgm_track = build_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep10_berlin_wall_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    s5_start = int(sm["shot_05_berlin_airlift_miracle"]["start"] * SR)
    s8_end = min(len(stereo), int(sm["shot_08_1989_schabowski_slip"]["end"] * SR))
    audit_wav = TEMP_DIR / "audit_s5_s8_human.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s5_start:s8_end].tobytes())

    timeline = {
        "episodeId": "ep10_berlin_wall",
        "title": "พูดผิดประโยคเดียว ทำลาย 'กำแพงเบอร์ลิน'?! ทำไมเมืองหลวงเยอรมนีถึงกลายเป็นเกาะกลางแผ่นดินศัตรู!",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"HUMAN EP10 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
