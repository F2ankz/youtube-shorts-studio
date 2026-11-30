"""
EP.19 — The 1688 Siege of Bangkok Fortress (`ep19_ayutthaya_1688_siege`)
100% TRUE EP.06 AUDIO ARCHITECTURE:
  - Exact EP.06 Voice ID (`voice_sej8utdhif7n`) in 1 single-take request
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
TEMP_DIR = PROJ_DIR / "episodes" / "ep19_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep19_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_louis_xiv_bangkok_paradox",
        "clauses": [
            {"text": "รู้ไหมว่าเมื่อ 330 ปีก่อน ทัพฝรั่งเศสเคยบุกมายึด ป้อมบางกอก กลางเจ้าพระยา!", "tts": "รู้ไหมครับว่าเมื่อสามร้อยสามสิบปีก่อน... กองทัพฝรั่งเศสเคยบุกมายึดป้อมบางกอก กลางแม่น้ำเจ้าพระยา"},
            {"text": "พระเจ้าหลุยส์ที่ 14 ส่งเรือรบและทหารมาตั้งฐาน หวังฮุบกรุงศรีอยุธยาจากข้างใน!", "tts": "พระเจ้าหลุยส์ที่สิบสี่ ส่งเรือรบและทหารฝรั่งเศสมาตั้งฐานทัพ... หวังฮุบกรุงศรีอยุธยาจากข้างใน"},
            {"text": "จนเกิดศึกปิดล้อมป้อมบางกอกนานถึง 4 เดือน ที่ชี้ชะตาเอกราชแผ่นดินไทย!", "tts": "จนเกิดมหาศึกปิดล้อมป้อมบางกอกนานถึงสี่เดือน... ที่ชี้ชะตาเอกราชของแผ่นดินไทยครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_trojan_horse_hook",
        "clauses": [
            {"text": "จากมิตรประเทศที่เข้ามาค้าขาย กลายเป็นแผนยึดครองแผ่นดินได้ยังไง?!", "tts": "<breath> จากมิตรประเทศที่เข้ามาเจริญไมตรี... กลายเป็นแผนยึดครองแผ่นดินได้ยังไง"},
            {"text": "และกองทัพอยุธยาใช้วิธีไหน ขับไล่มหาอำนาจยุโรปออกไปได้สำเร็จ?!", "tts": "และกองทัพอยุธยาใช้วิธีไหน... ขับไล่มหาอำนาจยุโรปออกไปได้สำเร็จ ไปดูกันครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_narai_france_diplomacy",
        "clauses": [
            {"text": "ในยุคสมเด็จพระนารายณ์มหาราช กรุงศรีอยุธยารุ่งเรืองเป็นศูนย์กลางการค้าโลก", "tts": "<breath> ในยุคสมเด็จพระนารายณ์มหาราช... กรุงศรีอยุธยารุ่งเรืองเป็นศูนย์กลางการค้าระดับโลก"},
            {"text": "แต่เมื่อบริษัทดัตช์ส่งเรือรบมาคุกคาม พระองค์จึงดึง ฝรั่งเศส เข้ามาคานอำนาจ", "tts": "แต่เมื่อบริษัทดัตช์เริ่มส่งเรือรบมาคุกคาม... พระองค์จึงดึงฝรั่งเศสเข้ามาคานอำนาจ"},
            {"text": "โดยมีขุนนางชาวกรีก ฟอลคอน เป็นตัวกลางเชื่อมสัมพันธ์!", "tts": "โดยมีขุนนางชาวกรีก ฟอลคอน หรือออกญาวิไชเยนทร์... เป็นตัวกลางเชื่อมสัมพันธ์ครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_1687_french_fleet_arrives",
        "clauses": [
            {"text": "ตุลาคม 1687 พระเจ้าหลุยส์ที่ 14 ส่งเรือรบ 6 ลำ พร้อมทหารกว่า 600 นายมาถึงสยาม!", "tts": "<breath> แต่ตุลาคม ปี พันหกร้อยแปดสิบเจ็ด พระเจ้าหลุยส์ที่สิบสี่... กลับส่งเรือรบหกลำ พร้อมทหารฝรั่งเศสกว่าหกร้อยนายมาถึงสยาม"},
            {"text": "บีบขอเข้ายึดคุม 2 จุดยุทธศาสตร์ คือ เมืองมะริด และ ป้อมบางกอก!", "tts": "บีบขอเข้าคุมจุดยุทธศาสตร์สำคัญที่สุดสองแห่ง... คือเมืองท่ามะริด และป้อมบางกอก"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_bangkok_star_fort_chokehold",
        "clauses": [
            {"text": "ป้อมบางกอกถูกสร้างเป็น ป้อมดาวแบบยุโรป คุมปากทางแม่น้ำเจ้าพระยา!", "tts": "<breath> ป้อมบางกอกถูกสร้างเป็นป้อมดาวแบบยุโรป... คุมปากทางแม่น้ำเจ้าพระยาก่อนถึงอยุธยา"},
            {"text": "เท่ากับนายพลเดฟาร์จของฝรั่งเศส กำลังเอามีดจ่อคอหอยเส้นเลือดใหญ่ของสยาม!", "tts": "เท่ากับว่านายพลเดฟาร์จของฝรั่งเศส... กำลังเอามีดจ่อคอหอยเส้นเลือดใหญ่ของอาณาจักร"},
            {"text": "ซ้ำร้าย ฟอลคอนยังแอบวางแผนดึงทหารฝรั่งเศส ขึ้นไปแทรกแซงราชบัลลังก์ที่ลพบุรี!", "tts": "ซ้ำร้าย ฟอลคอนยังแอบวางแผนดึงทหารฝรั่งเศส... ขึ้นไปแทรกแซงราชบัลลังก์ที่เมืองลพบุรีครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_narai_illness_phetracha_moves",
        "clauses": [
            {"text": "พฤษภาคม 1688 เมื่อพระนารายณ์ประชวรหนัก แผนลับของฟอลคอนก็ถูกเปิดโปง!", "tts": "<breath> พฤษภาคม ปี พันหกร้อยแปดสิบแปด เมื่อสมเด็จพระนารายณ์ประชวรหนัก... แผนลับของฟอลคอนก็ถูกเปิดโปง"},
            {"text": "ออกพระเพทราชา ผู้นำขุนนางไทย จึงตัดสินใจชิงลงมือสกัดกั้นที่ลพบุรีทันที!", "tts": "ออกพระเพทราชา ผู้นำขุนนางไทย... จึงตัดสินใจชิงลงมือสกัดกั้นที่เมืองลพบุรีทันที"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_desfarges_retreats_to_fort",
        "clauses": [
            {"text": "ฟอลคอนถูกจับกุม ส่วนนายพลเดฟาร์จถอยกลับไปตั้งมั่นใน ป้อมบางกอก!", "tts": "<breath> ฟอลคอนถูกจับกุม ส่วนนายพลเดฟาร์จไม่กล้าบุกขึ้นลพบุรี... จึงถอยกลับไปตั้งมั่นในป้อมบางกอก"},
            {"text": "ทหารฝรั่งเศสระดมยิงปืนใหญ่ใส่เรือไทย และเผาป้อมฝั่งธนบุรีเพื่อรวมกำลังสู้!", "tts": "ทหารฝรั่งเศสระดมยิงปืนใหญ่ใส่เรือไทย... และเผาป้อมฝั่งตะวันตกทิ้งเพื่อรวมกำลังไว้จุดเดียว"},
            {"text": "กองทัพอยุธยากว่า 40,000 นาย จึงเคลื่อนพลลงมาปิดล้อมป้อมบางกอกทุกทิศทาง!", "tts": "กองทัพอยุธยากว่าสี่หมื่นนาย... จึงเคลื่อนพลลงมาปิดล้อมป้อมบางกอกไว้ทุกทิศทางครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_four_month_siege_1688",
        "clauses": [
            {"text": "ทหารไทยขุดสนามเพลาะ ตั้งค่ายไม้ซุง และระดมยิงปืนใหญ่กดดันนานถึง 4 เดือน!", "tts": "<breath> ทหารไทยขุดสนามเพลาะ ตั้งค่ายไม้ซุง... และหล่อปืนใหญ่ระดมยิงกดดันป้อมดาวนานถึงสี่เดือนเต็ม"},
            {"text": "พร้อมขึงโซ่และตอกเสาขวางแม่น้ำเจ้าพระยา ตัดเส้นทางเสบียงฝรั่งเศสจนสิ้นเชิง!", "tts": "พร้อมขึงโซ่และตอกเสาขวางแม่น้ำเจ้าพระยา... ตัดเส้นทางเสบียงและเรือรบฝรั่งเศสจนสิ้นเชิง"},
            {"text": "จนทหารฝรั่งเศสขาดอาหารหนัก หมดทางสู้ ต้องขอเจรจาถอนทัพ!", "tts": "จนทหารฝรั่งเศสในป้อมขาดแคลนอาหารอย่างหนัก... หมดทางสู้ และต้องขอยอมเจรจาถอนทัพครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_french_expelled_sovereignty",
        "clauses": [
            {"text": "พฤศจิกายน 1688 ทัพฝรั่งเศสยอมถอนกำลังออกจากป้อมบางกอก พ้นสยามไปตลอดกาล!", "tts": "<breath> พฤศจิกายน ปี พันหกร้อยแปดสิบแปด กองทัพฝรั่งเศสยอมถอนกำลังออกจากป้อมบางกอก... พ้นแผ่นดินสยามไปตลอดกาล"},
            {"text": "ทำให้กรุงศรีฯ ไม่ตกเป็นฐานอาณานิคม เหมือนเมืองท่าอื่นในเอเชีย!", "tts": "ทำให้กรุงศรีอยุธยาไม่ตกเป็นฐานอาณานิคมตะวันตก... เหมือนหลายเมืองท่าในเอเชียครับ"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_1688_lesson_payoff",
        "clauses": [
            {"text": "วิกฤตการณ์ป้อมบางกอก พ.ศ. 2231 จึงเป็นบทเรียนประวัติศาสตร์ที่เตือนใจว่า...", "tts": "<breath> วิกฤตการณ์ป้อมบางกอก พุทธศักราช สองพันสองร้อยสามสิบเอ็ด... จึงเป็นบทเรียนสำคัญที่เตือนใจว่า"},
            {"text": "การคบมหาอำนาจต้องรู้เท่าทัน และห้ามยกกุญแจบ้านเมืองให้ใครถือเด็ดขาดครับ!", "tts": "การคบหามหาอำนาจต้องรู้เท่าทัน... และห้ามยกกุญแจบ้านเมืองให้ใครถือเด็ดขาดครับ"},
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

    all_beat_results = synth_full_safe(BEATS, "ep19_full")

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
    mix_at(sfx_track, sfx_pop(380, 780), sm["shot_01_louis_xiv_bangkok_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_trojan_horse_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_narai_france_diplomacy"]["start"] - 0.04))
    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_1687_french_fleet_arrives"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_alert_ping(), sm["shot_05_bangkok_star_fort_chokehold"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_06_narai_illness_phetracha_moves"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(0.22, 0.15), sm["shot_07_desfarges_retreats_to_fort"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(0.20, 0.15), sm["shot_08_four_month_siege_1688"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(440, 880), sm["shot_09_french_expelled_sovereignty"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_1688_lesson_payoff"]["subs"][1]["start"])

    bgm_track = build_tense_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep19_ayutthaya_1688_siege_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    timeline_payload = {
        "episodeId": "ep19_ayutthaya_1688_siege",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP19 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
