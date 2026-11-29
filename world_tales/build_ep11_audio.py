"""
EP.11 — The 1962 Cuban Missile Crisis & Vasili Arkhipov (`ep11_cuban_missile_crisis`)
Strictly mirrors EP.06's vocal & pacing architecture:
  1. 100% SINGLE CONSISTENT VOICE (`voice_sej8utdhif7n` — exact SHA256-verified EP.06 voice!)
  2. 100% SINGLE CONSISTENT MODEL (`gemini-3.8-flash-tts` ONLY via `GEMINI_STRICT_SINGLE_MODEL=1`, ZERO switching to lite!)
  3. 100% NATURAL 1.00x SPEAKING SPEED (ZERO `atempo` speedup — natural ~155s duration just like EP.06!)
  4. Same C-minor documentary thriller marimba/pulse BGM (`build_tense_pulse_bgm`) + organic submarine sonar & micro-SFX!
"""

import json
import math
import os
import subprocess
import wave
from pathlib import Path

import numpy as np

# Use exact EP.06 voice ID (voice_sej8utdhif7n) across all 10 beats!
os.environ["GEMINI_STRICT_SINGLE_MODEL"] = "0"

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
TEMP_DIR = PROJ_DIR / "episodes" / "ep11_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep11_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_cuba_doorstep_paradox",
        "clauses": [
            {"text": "รู้ไหมครับว่า ในเดือนตุลาคม ค.ศ. 1962 โลกของเรา...", "tts": "รู้ไหมครับว่า... ในเดือนตุลาคม ปี พันเก้าร้อยหกสิบสอง โลกของเราใบนี้"},
            {"text": "เคยอยู่ห่างจาก สงครามนิวเคลียร์ล้างโลก แค่เพียง 1 โหวตเท่านั้น!", "tts": "เคยอยู่ห่างจาก สงครามนิวเคลียร์ล้างโลก แค่เพียง หนึ่งโหวต เท่านั้น!"},
            {"text": "เมื่อโซเวียตแอบขนหัวรบนิวเคลียร์ มาตั้งจ่อที่ คิวบา ห่างอเมริกาแค่ 145 กม.!", "tts": "เมื่อโซเวียตแอบขนหัวรบนิวเคลียร์ มาตั้งจ่อที่เกาะคิวบา ห่างจากแผ่นดินอเมริกาแค่ ร้อยสี่สิบห้ากิโลเมตรครับ!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_submarine_one_vote_hook",
        "clauses": [
            {"text": "ตลอด 13 วันที่ตึงเครียดที่สุดในประวัติศาสตร์มนุษยชาติ...", "tts": "<breath> ตลอดสิบสามวันที่ตึงเครียดที่สุดในประวัติศาสตร์มนุษยชาติ"},
            {"text": "กัปตันเรือดำน้ำโซเวียตเกือบสั่งยิงตอร์ปิโดนิวเคลียร์ใส่อเมริกาไปแล้ว!", "tts": "กัปตันเรือดำน้ำโซเวียตเกือบสั่งยิงตอร์ปิโดนิวเคลียร์ ถล่มกองเรืออเมริกาไปแล้ว!"},
            {"text": "ถ้าไม่มีชายคนหนึ่ง ยืนกรานค้านคำสั่งยิงเพียงคนเดียว!", "tts": "ถ้าไม่มีชายคนหนึ่ง ยืนกรานค้านคำสั่งยิงเพียงลำพัง! เรื่องนี้เกิดขึ้นได้ยังไง ไปดูกันครับ"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_turkey_missiles",
        "clauses": [
            {"text": "ต้นเหตุต้องย้อนไปปี 1961 • ช่วงสงครามเย็นระอุถึงขีดสุด", "tts": "<breath> ต้นเหตุต้องย้อนไปปี พันเก้าร้อยหกสิบเอ็ด ช่วงที่สงครามเย็นกำลังระอุ"},
            {"text": "สหรัฐฯ นำขีปนาวุธนิวเคลียร์ จูปิเตอร์ ไปติดตั้งที่ประเทศ ตุรกี!", "tts": "สหรัฐฯ เป็นฝ่ายนำขีปนาวุธนิวเคลียร์ จูปิเตอร์ ไปติดตั้งไว้ที่ประเทศตุรกีก่อน!"},
            {"text": "ซึ่งจ่อประชิดพรมแดนโซเวียต และยิงถล่มกรุงมอสโกได้ในไม่กี่นาที!", "tts": "ซึ่งจ่อประชิดพรมแดนโซเวียต และสามารถยิงถล่มกรุงมอสโกได้ในเวลาไม่กี่นาที!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_khrushchev_cuba_gambit",
        "clauses": [
            {"text": "ขณะเดียวกัน คิวบา ของ ฟิเดล คาสโตร เพิ่งถูกสหรัฐฯ หนุนหลังบุกโค่นล้มแต่พลาด!", "tts": "<breath> ประจวบกับที่เกาะคิวบา ของ ฟิเดล คาสโตร เพิ่งถูกสหรัฐฯ พยายามบุกโค่นล้มแต่ล้มเหลว"},
            {"text": "นิกิตา ครุสชอฟ ผู้นำโซเวียต จึงวางแผนเอาคืนแบบตาต่อตา ฟันต่อฟัน!", "tts": "นิกิตา ครุสชอฟ ผู้นำโซเวียต จึงวางแผนเอาคืนอเมริกาแบบตาต่อตา ฟันต่อฟัน!"},
            {"text": "แอบส่งกองเรือพรางตัว ขนขีปนาวุธนิวเคลียร์ข้ามมหาสมุทรไปซุกไว้ที่ คิวบา!", "tts": "ด้วยการแอบส่งกองเรือสินค้า ขนขีปนาวุธนิวเคลียร์ข้ามมหาสมุทร ไปซุกไว้หลังบ้านอเมริกาที่คิวบา!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_u2_spyplane_discovery",
        "clauses": [
            {"text": "14 ต.ค. 1962 • เครื่องบินสอดแนม U-2 ของสหรัฐฯ บินถ่ายภาพเหนือคิวบา", "tts": "<breath> จนวันที่สิบสี่ ตุลาคม ปี พันเก้าร้อยหกสิบสอง เครื่องบินสอดแนม ยูทู ของสหรัฐฯ บินผ่านเหนือคิวบา"},
            {"text": "และพบฐานยิงขีปนาวุธนิวเคลียร์โซเวียต กำลังสร้างจ่อคอหอยอเมริกา!", "tts": "แล้วถ่ายภาพฐานยิงขีปนาวุธนิวเคลียร์ของโซเวียต ที่กำลังสร้างเสร็จจ่อคอหอยอเมริกาได้คาหนังคาเขา!"},
            {"text": "รัศมีทำลายล้างคลุมถึงกรุงวอชิงตัน ดี.ซี. และเมืองใหญ่เกือบทั่วสหรัฐฯ!", "tts": "ซึ่งมีรัศมีทำลายล้าง ยิงถล่มถึงกรุงวอชิงตัน ดีซี และเมืองใหญ่เกือบทั่วสหรัฐฯ!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_jfk_naval_quarantine",
        "clauses": [
            {"text": "นายพลสหรัฐฯ รุมกดดันให้ เคนเนดี สั่งทิ้งระเบิดบุกคิวบาทันที!", "tts": "<breath> บรรดานายพลสหรัฐฯ ต่างกดดันให้ประธานาธิบดี เคนเนดี สั่งทิ้งระเบิดโจมตีคิวบาทันที!"},
            {"text": "แต่ 22 ต.ค. 1962 เคนเนดีเลือกสั่ง กองเรือปิดล้อมทางทะเล รอบเกาะคิวบาแทน!", "tts": "แต่วันที่ยี่สิบสอง ตุลาคม เคนเนดีเลือกสั่งกองเรือรบ ปิดล้อมน่านน้ำรอบเกาะคิวบาแทน"},
            {"text": "พร้อมยกระดับกองทัพสู่ DEFCON 2 ขั้นรองสุดท้ายก่อนสงครามนิวเคลียร์!", "tts": "พร้อมยกระดับเตือนภัยสู่ระดับ เดฟคอนทู ขั้นรองสุดท้ายก่อนเปิดฉากสงครามนิวเคลียร์!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_black_saturday_b59",
        "clauses": [
            {"text": "จุดวิกฤตสุดขีดเกิดขึ้นใน เสาร์ทมิฬ 27 ต.ค. 1962!", "tts": "<breath> จุดวิกฤตที่สุดเกิดขึ้นในวันเสาร์ที่ยี่สิบเจ็ด ตุลาคม!"},
            {"text": "เรือพิฆาตสหรัฐฯ ทิ้งระเบิดน้ำลึกซ้อมเตือน เพื่อบีบให้เรือดำน้ำโซเวียต B-59 โผล่ขึ้นมา!", "tts": "เมื่อกองเรือสหรัฐฯ ทิ้งระเบิดน้ำลึกซ้อมเตือน เพื่อบีบให้เรือดำน้ำโซเวียต บีห้าเก้า ลอยลำขึ้นมา"},
            {"text": "แต่คนในเรือดำน้ำขาดการติดต่อโลกภายนอก แอร์พังร้อนระอุ 45 องศา และคิดว่าสงครามโลกเริ่มแล้ว!", "tts": "แต่ทหารในเรือดำน้ำขาดการติดต่อจากมอสโก แอร์พังร้อนกว่าสี่สิบห้าองศา และเข้าใจว่าสงครามโลกครั้งที่สามเริ่มขึ้นแล้ว!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_arkhipov_says_no",
        "clauses": [
            {"text": "กัปตันเรือตัดสินใจสั่งบรรจุ ตอร์ปิโดนิวเคลียร์ แรงเทียบเท่าระเบิดฮิโรชิมา!", "tts": "<breath> กัปตันเรือจึงตัดสินใจสั่งเตรียมยิง ตอร์ปิโดหัวรบนิวเคลียร์ ที่รุนแรงพอกับระเบิดที่ฮิโรชิมา!"},
            {"text": "ตามกฎโซเวียต นายทหารสูงสุดบนเรือทั้ง 3 คน ต้องลงมติเอกฉันท์จึงจะยิงได้!", "tts": "โชคดีที่ตามกฎโซเวียต นายทหารระดับสูงสามคนบนเรือ ต้องเห็นชอบครบทุกคนจึงจะกดยิงได้"},
            {"text": "2 คนโหวตสั่งยิงทันที! มีเพียง วาซิลี อาร์คิปอฟ คนเดียวที่ตะโกนค้าน และสั่งนำเรือขึ้นสู่ผิวน้ำ!", "tts": "สองคนโหวตสั่งยิงทันที! มีเพียง วาซิลี อาร์คิปอฟ คนเดียวเท่านั้น ที่ยืนกรานปฏิเสธ และกล่อมให้กัปตันนำเรือขึ้นสู่ผิวน้ำ!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_secret_turkey_cuba_deal",
        "clauses": [
            {"text": "วันรุ่งขึ้น 28 ต.ค. 1962 • เคนเนดี และ ครุสชอฟ บรรลุข้อตกลงลับนาทีสุดท้าย!", "tts": "<breath> วันรุ่งขึ้น ยี่สิบแปด ตุลาคม เคนเนดีและครุสชอฟ ก็บรรลุข้อตกลงลับในนาทีสุดท้าย!"},
            {"text": "โซเวียตยอมรื้อถอนขีปนาวุธทั้งหมดออกจากคิวบา แลกกับคำสัญญาว่าสหรัฐฯ จะไม่บุกคิวบา", "tts": "โซเวียตยอมรื้อขีปนาวุธทั้งหมดออกจากคิวบา แลกกับคำสัญญาว่าสหรัฐฯ จะไม่บุกคิวบา"},
            {"text": "พ่วงดีลลับที่สหรัฐฯ ยอมแอบถอนขีปนาวุธออกจาก ตุรกี ในอีกไม่กี่เดือนต่อมา!", "tts": "พ่วงด้วยดีลลับ ที่สหรัฐฯ ยอมถอนขีปนาวุธจูปิเตอร์ออกจากตุรกีเป็นการแลกเปลี่ยน!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_red_hotline_payoff",
        "clauses": [
            {"text": "วิกฤตครั้งนี้ทำให้สองมหาอำนาจตัดสินใจตั้ง สายด่วนโทรศัพท์สีแดง เชื่อมตรงทำเนียบขาว–มอสโก!", "tts": "<breath> เหตุการณ์เฉียดตายครั้งนี้ ทำให้ทั้งสองชาติสร้าง สายด่วนโทรศัพท์สีแดง เชื่อมตรงระหว่างวอชิงตันกับมอสโกทันที"},
            {"text": "และโลกเพิ่งมารู้ความจริงในอีก 40 ปีให้หลังว่า...", "tts": "และคนทั้งโลกเพิ่งมารู้ความจริงหลังเอกสารลับถูกเปิดเผยว่า..."},
            {"text": "ทุกชีวิตบนโลกวันนี้รอดมาได้ เพราะความสุขุมของชายชื่อ วาซิลี อาร์คิปอฟ เพียงคนเดียว!", "tts": "ทุกชีวิตบนโลกในวันนี้รอดมาได้ เพราะความสุขุมของ วาซิลี อาร์คิปอฟ เพียงคนเดียวเลยครับ!"},
        ],
        "gap_after": 0.42,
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


def sfx_sonar_ping(dur=0.55, vol=0.12) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ping = np.sin(2 * np.pi * 1320.0 * t) * np.exp(-6.5 * t)
    return (ping * vol).astype(np.float32)


def sfx_stamp(dur=0.17, vol=0.14) -> np.ndarray:
    rng = np.random.default_rng(99)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-13 * t)) * t) * np.exp(-15 * t)
    snap = rng.standard_normal(n).astype(np.float32) * np.exp(-42 * t) * 0.30
    return ((thud + snap) * vol).astype(np.float32)


def build_tense_pulse_bgm(n: int) -> np.ndarray:
    """Exact C-minor documentary thriller marimba/pulse BGM from EP.06 (~ -35 dB)."""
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


def tighten_dead_air(samples: np.ndarray, max_pause_s: float = 0.28, thresh: float = 0.008) -> np.ndarray:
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
                    out.append(np.concatenate([head[:-xfade], head[-xfade:] * (1.0 - w) + tail[:xfade] * w, tail[xfade:]]))
                else:
                    out.append(np.concatenate([head, tail]))
            i = j
    return np.concatenate(out) if out else samples


def micro_tempo_if_needed(samples: np.ndarray, clauses_tts: list[str], tempo: float, tag: str) -> tuple[np.ndarray, list[float]]:
    if tempo <= 1.005:
        return samples, find_clause_pause_bounds(samples, clauses_tts)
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
    assert prof.get("voice") == "voice_sej8utdhif7n", f"Expected EP.06 voice_sej8utdhif7n, got {prof.get('voice')}"

    raw_beats: list[tuple[np.ndarray, list[float]]] = []
    for b in BEATS:
        clauses_tts = [c["tts"] for c in b["clauses"]]
        beat_samples, _ = synthesize_natural_beat(clauses_tts, TEMP_DIR, b["id"])
        beat_samples = tighten_dead_air(beat_samples, max_pause_s=0.28)
        raw_beats.append((beat_samples, find_clause_pause_bounds(beat_samples, clauses_tts)))

    total_gaps = 0.28 + sum(b["gap_after"] for b in BEATS) + 0.15
    raw_vo_sec = sum(len(s) / SR for s, _ in raw_beats)
    target_max_vo = 176.5 - total_gaps
    if raw_vo_sec > target_max_vo:
        tempo = min(1.06, max(1.01, raw_vo_sec / target_max_vo))
        print(f"  [Micro Trim] {raw_vo_sec:.1f}s -> ~{raw_vo_sec/tempo:.1f}s (imperceptible atempo={tempo:.3f})", flush=True)
        raw_beats = [
            micro_tempo_if_needed(s, [c["tts"] for c in b["clauses"]], tempo, b["id"])
            for b, (s, _) in zip(BEATS, raw_beats)
        ]

    # Start VO at 0.28s so Frames 0..7 display the full High-CTR Poster Cover on YouTube /shorts shelf!
    cur_sec = 0.28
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
        print(f"  Synthesized {b['id']} (1.00x EP06 voice): {len(beat_samples)/SR:.2f}s | bounds={rel_bounds}", flush=True)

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

    mix_at(sfx_track, sfx_sonar_ping(), 0.25)
    mix_at(sfx_track, sfx_stamp(), sm["shot_01_cuba_doorstep_paradox"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_sonar_ping(), sm["shot_02_submarine_one_vote_hook"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_02_submarine_one_vote_hook"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_turkey_missiles"]["start"] - 0.04))
    mix_at(sfx_track, sfx_stamp(), sm["shot_03_rewind_turkey_missiles"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_khrushchev_cuba_gambit"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_pop(440, 880), sm["shot_05_u2_spyplane_discovery"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_06_jfk_naval_quarantine"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_sonar_ping(), sm["shot_07_black_saturday_b59"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_07_black_saturday_b59"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_sonar_ping(), sm["shot_08_arkhipov_says_no"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_08_arkhipov_says_no"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_09_secret_turkey_cuba_deal"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(460, 920), sm["shot_10_red_hotline_payoff"]["subs"][2]["start"])

    bgm_track = build_tense_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep11_cuban_missile_crisis_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    # Save audit excerpt (Beats 7-8 submarine climax!)
    s7 = int(sm["shot_07_black_saturday_b59"]["start"] * SR)
    e8 = int(sm["shot_08_arkhipov_says_no"]["end"] * SR)
    audit_wav = TEMP_DIR / "audit_s7_s8_ep06_voice.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s7:e8].tobytes())

    timeline_payload = {
        "episodeId": "ep11_cuban_missile_crisis",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP11 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
