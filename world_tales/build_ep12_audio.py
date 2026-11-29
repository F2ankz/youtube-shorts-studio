"""
EP.12 — Why Siam (Thailand) Was the ONLY Nation in Southeast Asia Never Colonized (`ep12_siam_colonial_survival`)
Strictly uses the proven Hetoris Breakout Formula (EP.06 voice + EP.10/11 visual engine):
  1. 100% SINGLE CONSISTENT VOICE (`voice_sej8utdhif7n` — exact SHA256-verified EP.06 voice on Key 1!)
  2. Fresh daily quota on `gemini-3.8-flash-tts` (`10` beats = `10` requests on 1 single flagship model!)
  3. Natural ~1.00x human speaking tempo (`<= 176s` Shorts ceiling)
  4. Warm documentary pizzicato strings (`build_pizzicato_bgm`) + subtle historical micro-SFX!
"""

import json
import math
import os
import subprocess
import wave
from pathlib import Path

import numpy as np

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
TEMP_DIR = PROJ_DIR / "episodes" / "ep12_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep12_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_colonized_neighbors_paradox",
        "clauses": [
            {"text": "เคยสงสัยไหมครับว่า ยุคล่าอาณานิคมเมื่อ 100 กว่าปีก่อน...", "tts": "เคยสงสัยไหมครับว่า... ในยุคล่าอาณานิคมเมื่อร้อยกว่าปีก่อน"},
            {"text": "เพื่อนบ้านรอบตัวเรา ทั้งพม่า มาเลเซีย เวียดนาม ลาว กัมพูชา และอินโดนีเซีย", "tts": "ประเทศเพื่อนบ้านรอบตัวเรา ทั้งพม่า มาเลเซีย เวียดนาม ลาว กัมพูชา และอินโดนีเซีย"},
            {"text": "ต่างตกเป็นเมืองขึ้นของชาติตะวันตกทั้งหมด... ยกเว้น สยาม เพียงชาติเดียว!", "tts": "ต่างตกเป็นเมืองขึ้นของมหาอำนาจตะวันตกจนหมด... ยกเว้น สยาม หรือประเทศไทยของเรา เพียงชาติเดียวเท่านั้นครับ!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_paknam_gunboat_hook",
        "clauses": [
            {"text": "ทั้งที่ปี พ.ศ. 2436 เรือรบฝรั่งเศสบุกฝ่าปากแม่น้ำเจ้าพระยาเข้ามาจ่อถึงกรุงเทพฯ!", "tts": "<breath> ทั้งที่ในปี สองพันสี่ร้อยสามสิบหก เรือรบฝรั่งเศสเคยบุกฝ่าปากแม่น้ำเจ้าพระยา เข้ามาจอดหันปืนใหญ่ใส่พระนครแล้วแท้ๆ!"},
            {"text": "สยามเดินหมากการเมืองระดับโลกยังไง ถึงรอดพ้นเงื้อมมือสองมหาอำนาจมาได้?!", "tts": "สยามเดินหมากการเมืองระดับโลกยังไง ถึงเอาตัวรอดจากคีมเหล็กของอังกฤษและฝรั่งเศสมาได้ ไปดูกันครับ!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_pincer_1885",
        "clauses": [
            {"text": "ย้อนไปช่วงปี ค.ศ. 1885 • มหาอำนาจยุโรปกำลังรุกคืบกลืนกินเอเชีย!", "tts": "<breath> เรื่องราวต้องย้อนไปช่วงปี พันแปดร้อยแปดสิบห้า ที่สองมหาอำนาจยุโรปกำลังรุกคืบขนาบข้างสยาม!"},
            {"text": "ฝั่งตะวันตกและใต้ จักรวรรดิอังกฤษ ยึดครองอินเดีย พม่า และมลายูจนหมดสิ้น", "tts": "ทางทิศตะวันตกและทิศใต้ จักรวรรดิอังกฤษ บุกยึดครองทั้งอินเดีย พม่า และแหลมมลายู"},
            {"text": "ส่วนฝั่งตะวันออก ฝรั่งเศส ก็เข้ายึดเวียดนามและกัมพูชา บีบสยามไว้ตรงกลางเหมือนคีมเหล็ก!", "tts": "ส่วนทางทิศตะวันออก ฝรั่งเศส ก็ฮุบเวียดนามและกัมพูชา บีบแผ่นดินสยามไว้ตรงกลางเหมือนคีมเหล็ก!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_rs112_crisis_1893",
        "clauses": [
            {"text": "วิกฤตถึงขีดสุดในเหตุการณ์ ร.ศ. 112 หรือเดือนกรกฎาคม ค.ศ. 1893!", "tts": "<breath> วิกฤตการณ์พุ่งถึงขีดสุดในเหตุการณ์ รอศอ ร้อยสิบสอง หรือเดือนกรกฎาคม ปี พันแปดร้อยเก้าสิบสาม!"},
            {"text": "ฝรั่งเศสส่งเรือปืน 2 ลำ บุกฝ่าป้อมพระจุลจอมเกล้า เข้ามาปิดอ่าวและยื่นคำขาดใน 48 ชั่วโมง!", "tts": "เมื่อฝรั่งเศสส่งเรือปืนสองลำ บุกฝ่าแนวป้องกันปากแม่น้ำเจ้าพระยา เข้ามาปิดอ่าวไทยและยื่นคำขาดภายในสี่สิบแปดชั่วโมง!"},
            {"text": "บังคับให้สยามยกดินแดนฝั่งซ้ายแม่น้ำโขง พร้อมเรียกค่าเสียหายอีก 3 ล้านฟรังก์!", "tts": "บังคับให้สยามยกดินแดนฝั่งซ้ายแม่น้ำโขงทั้งหมด พร้อมจ่ายเงินค่าเสียหายเป็นเหรียญเงินอีก สามล้านฟรังก์!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_move1_surgical_concession",
        "clauses": [
            {"text": "หมากตัวที่ 1: ยอมเสียส่วนน้อย เพื่อรักษาหัวใจของแผ่นดิน!", "tts": "<breath> นี่คือก้าวสำคัญของ หมากตัวที่หนึ่งครับ... ยอมเสียส่วนน้อย เพื่อรักษาหัวใจของแผ่นดิน!"},
            {"text": "บทเรียนจากพม่าและเวียดนามพิสูจน์ว่า การเปิดศึกแตกหัก คือข้ออ้างให้ฝรั่งยึดทั้งประเทศ!", "tts": "เพราะบทเรียนจากพม่าและเวียดนามชี้ชัดว่า ถ้าเปิดศึกสู้รบแตกหัก จะกลายเป็นข้ออ้างให้ต่างชาติเข้ายึดครองทั้งประเทศทันที"},
            {"text": "รัชกาลที่ 5 จึงทรงยอมนำ เงินถุงแดง มาชำระค่าปรับ และสละหัวเมืองรอบนอกเพื่อรักษาเอกราชส่วนกลางไว้!", "tts": "สยามจึงเลือกเจรจา นำเงินถุงแดงที่สะสมไว้มาชำระค่าเสียหาย และยอมเฉือนหัวเมืองรอบนอก เพื่อรักษาเอกราชของแผ่นดินหลักเอาไว้!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_move2_modernization",
        "clauses": [
            {"text": "หมากตัวที่ 2: ปฏิรูปสยามสู่รัฐสมัยใหม่ ปิดข้ออ้างชาติตะวันตก!", "tts": "<breath> ต่อด้วย หมากตัวที่สอง... เร่งปฏิรูปประเทศครั้งใหญ่ เพื่อปิดข้ออ้างของชาติตะวันตก!"},
            {"text": "เพราะยุคล่าอาณานิคม มหาอำนาจมักอ้างว่าเข้ามาปกครองดินแดนที่ล้าหลังไร้ระเบียบ", "tts": "เพราะชาติตะวันตกมักใช้อ้างเสมอว่า ต้องเข้ามาจัดระเบียบดินแดนที่ยังล้าหลัง"},
            {"text": "สยามจึงเลิกทาส สร้างทางรถไฟ สายโทรเลข และปฏิรูปกฎหมายศาลให้ทัดเทียมสากล!", "tts": "สยามจึงประกาศเลิกทาส สร้างทางรถไฟเชื่อมภูมิภาค วางสายโทรเลข และปฏิรูประบบราชการและศาลยุติธรรมให้ทัดเทียมอารยประเทศ!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_move3_russia_europe_1897",
        "clauses": [
            {"text": "หมากตัวที่ 3 สุดเฉียบขาด: เสด็จประพาสยุโรป ปี ค.ศ. 1897!", "tts": "<breath> และหมากตัวที่สามที่เฉียบขาดระดับตำนาน... คือการเดินทางไปเยือนทวีปยุโรปในปี พันแปดร้อยเก้าสิบเจ็ด!"},
            {"text": "แทนที่จะเจรจาแค่กับเจ้าอาณานิคม สยามเดินเกมทูตจับมือกับ จักรวรรดิรัสเซีย!", "tts": "แทนที่จะตั้งรับอยู่แค่ในเอเชีย สยามเดินเกมการทูตระดับสูง เข้าผูกมิตรกับ พระเจ้าซาร์นิโคลัสที่สอง แห่งรัสเซีย!"},
            {"text": "ภาพถ่ายคู่พระเจ้าซาร์ พันธมิตรใหญ่ของฝรั่งเศสเอง ส่งสัญญาณก้องยุโรปว่า สยามคือรัฐเอกราช!", "tts": "ภาพถ่ายร่วมกับผู้นำรัสเซีย ซึ่งเป็นพันธมิตรใหญ่ของฝรั่งเศสในยุโรป กลายเป็นเกราะทางการทูตที่ทำให้ทั่วโลกยอมรับสยามในฐานะรัฐเอกราชทันที!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_buffer_state_1896",
        "clauses": [
            {"text": "ที่สำคัญ สยามอ่านขาดว่า อังกฤษ และ ฝรั่งเศส ต่างระแวงกันเอง!", "tts": "<breath> ยิ่งไปกว่านั้น สยามอ่านเกมขาดว่า อังกฤษและฝรั่งเศส ต่างก็ไม่ไว้ใจกันเองครับ!"},
            {"text": "หากพรมแดนอาณานิคมของทั้งคู่มาชนกันโดยตรง อาจปะทะลุกลามเป็นสงครามใหญ่!", "tts": "เพราะถ้าพรมแดนพม่าของอังกฤษ มาชนกับอินโดจีนของฝรั่งเศสโดยตรง ทั้งสองมหาอำนาจอาจปะทะกันเองได้ทุกเมื่อ"},
            {"text": "สองชาติจึงลงนามรับรองให้ ลุ่มแม่น้ำเจ้าพระยาของสยาม เป็น รัฐกันชน ตรงกลาง!", "tts": "ทั้งสองชาติจึงทำข้อตกลงรับรองให้สยาม ดำรงอยู่ตรงกลางในฐานะ รัฐกันชน เพื่อคั่นกลางระหว่างสองจักรวรรดิ!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_1907_1909_border_swap",
        "clauses": [
            {"text": "ค.ศ. 1907–1909 • สยามทำสนธิสัญญาปักปันเขตแดนครั้งสุดท้ายกับฝรั่งเศสและอังกฤษ", "tts": "<breath> จนช่วงปี พันเก้าร้อยเจ็ด ถึง พันเก้าร้อยเก้า สยามจึงทำสนธิสัญญาปักปันเขตแดนครั้งสำคัญ"},
            {"text": "ยอมแลกดินแดนพระตะบอง เสียมราฐ ศรีโสภณ และ 4 รัฐมลายู...", "tts": "ยอมแลกดินแดนเขมรส่วนในให้ฝรั่งเศส และสี่รัฐมลายูให้อังกฤษ..."},
            {"text": "เพื่อดึง อำนาจศาลและเอกราชทางกฎหมาย กลับคืนมาเป็นของคนไทยอย่างสมบูรณ์!", "tts": "เพื่อแลกกับการยกเลิกสิทธิสภาพนอกอาณาเขต ดึงอำนาจศาลและอธิปไตยตามเส้นเขตแดนสมัยใหม่ กลับคืนมาอย่างสมบูรณ์!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_sovereignty_payoff",
        "clauses": [
            {"text": "การถอยอย่างมียุทธศาสตร์ และการทูตที่มองการณ์ไกลในวันนั้น...", "tts": "<breath> การถอยอย่างมียุทธศาสตร์ และการทูตที่อ่านเกมโลกทะลุปรุโปร่งในวันนั้น"},
            {"text": "ช่วยให้ประเทศไทยรอดพ้นสงครามปลดแอกนองเลือด รักษาภาษาและแผ่นดินไว้ได้", "tts": "ช่วยให้ประเทศไทยรอดพ้นจากยุคอาณานิคม รักษาภาษา วัฒนธรรม และเอกราชไว้ได้อย่างต่อเนื่อง"},
            {"text": "กลายเป็นบทเรียนภูมิรัฐศาสตร์สุดคลาสสิก ที่ทั่วโลกยังต้องศึกษามาจนถึงทุกวันนี้!", "tts": "กลายเป็นหนึ่งในกรณีศึกษาด้านการทูตและภูมิรัฐศาสตร์ ที่คลาสสิกที่สุดในประวัติศาสตร์โลกมาจนถึงทุกวันนี้เลยครับ!"},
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


def sfx_coin_chime(dur=0.38, vol=0.11) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = 0.6 * np.sin(2 * np.pi * 1046.5 * t) + 0.4 * np.sin(2 * np.pi * 1568.0 * t)
    return (sig * np.exp(-8.5 * t) * vol).astype(np.float32)


def sfx_stamp(dur=0.17, vol=0.14) -> np.ndarray:
    rng = np.random.default_rng(99)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-13 * t)) * t) * np.exp(-15 * t)
    snap = rng.standard_normal(n).astype(np.float32) * np.exp(-42 * t) * 0.30
    return ((thud + snap) * vol).astype(np.float32)


def build_pizzicato_bgm(n: int) -> np.ndarray:
    """Warm documentary pizzicato strings in D-minor / F-major (~ -35 dB)."""
    total_sec = n / SR
    bgm = np.zeros(n, dtype=np.float32)
    bpm = 112.0
    step_sec = (60.0 / bpm) / 2.0
    pattern_hz = [
        293.66, 349.23, 440.00, 587.33, 440.00, 349.23, 440.00, 293.66,
        233.08, 293.66, 349.23, 466.16, 349.23, 293.66, 349.23, 233.08,
        261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 392.00, 261.63,
        220.00, 277.18, 329.63, 440.00, 329.63, 277.18, 220.00, 196.00,
    ]
    bass_hz = [146.83] * 8 + [116.54] * 8 + [130.81] * 8 + [110.00] * 8

    step_idx = 0
    cur_t = 0.0
    note_len = int(0.22 * SR)
    nt = np.linspace(0, 0.22, note_len, endpoint=False)
    while cur_t < total_sec - 0.25:
        pos = int(cur_t * SR)
        f = pattern_hz[step_idx % len(pattern_hz)]
        pluck = (
            0.68 * np.sin(2 * np.pi * f * nt)
            + 0.22 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-16 * nt)
        ) * np.exp(-12.0 * nt)
        end = min(n, pos + note_len)
        bgm[pos:end] += pluck[: end - pos] * 0.016
        if step_idx % 4 == 0:
            bf = bass_hz[step_idx % len(bass_hz)]
            bgm[pos:end] += (np.sin(2 * np.pi * bf * nt) * np.exp(-8.5 * nt))[: end - pos] * 0.021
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


def tighten_dead_air(samples: np.ndarray, max_pause_s: float = 0.30, thresh: float = 0.008) -> np.ndarray:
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
        beat_samples = tighten_dead_air(beat_samples, max_pause_s=0.30)
        raw_beats.append((beat_samples, find_clause_pause_bounds(beat_samples, clauses_tts)))

    total_gaps = 0.28 + sum(b["gap_after"] for b in BEATS) + 0.15
    raw_vo_sec = sum(len(s) / SR for s, _ in raw_beats)
    target_max_vo = 176.2 - total_gaps
    if raw_vo_sec > target_max_vo:
        tempo = min(1.12, max(1.01, raw_vo_sec / target_max_vo))
        print(f"  [Gentle Pacing Guard] {raw_vo_sec:.1f}s -> ~{raw_vo_sec/tempo:.1f}s (atempo={tempo:.3f})", flush=True)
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
        print(f"  Synthesized {b['id']} (EP06 voice): {len(beat_samples)/SR:.2f}s | bounds={rel_bounds}", flush=True)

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

    mix_at(sfx_track, sfx_pop(340, 700), 0.25)
    mix_at(sfx_track, sfx_stamp(), sm["shot_01_colonized_neighbors_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_paknam_gunboat_hook"]["subs"][0]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_pincer_1885"]["start"] - 0.04))
    mix_at(sfx_track, sfx_stamp(), sm["shot_03_rewind_pincer_1885"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_04_rs112_crisis_1893"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_05_move1_surgical_concession"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_06_move2_modernization"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_07_move3_russia_europe_1897"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_08_buffer_state_1896"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_09_1907_1909_border_swap"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_10_sovereignty_payoff"]["subs"][2]["start"])

    bgm_track = build_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep12_siam_colonial_survival_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    s7 = int(sm["shot_07_move3_russia_europe_1897"]["start"] * SR)
    e8 = int(sm["shot_08_buffer_state_1896"]["end"] * SR)
    audit_wav = TEMP_DIR / "audit_s7_s8_ep06_voice.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s7:e8].tobytes())

    timeline_payload = {
        "episodeId": "ep12_siam_colonial_survival",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP12 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
