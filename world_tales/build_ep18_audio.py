"""
EP.18 — King Taksin: Smashing the Rice Pots & Reconquering Siam in 7 Months (`ep18_taksin_7months_reconquest`)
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
TEMP_DIR = PROJ_DIR / "episodes" / "ep18_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep18_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_7months_impossible_paradox",
        "clauses": [
            {"text": "หลังกรุงศรีฯ แตกปี 1767 ต่างชาติคิดว่าไทยต้องใช้เวลานับสิบปีฟื้นตัว!", "tts": "รู้ไหมครับว่าหลังกรุงศรีอยุธยาแตกในปี พันเจ็ดร้อยหกสิบเจ็ด... ต่างชาติเคยประเมินว่าสยามต้องใช้เวลานับสิบปี กว่าจะฟื้นตัวได้"},
            {"text": "เพราะราชธานีถูกเผาพินาศ แผ่นดินแตกแยก และพม่ายังคุมจุดสำคัญไว้!", "tts": "เพราะราชธานีถูกเผาพินาศ แผ่นดินแตกออกเป็นเสี่ยงๆ... และกองทัพพม่ายังคุมจุดยุทธศาสตร์ไว้แน่นหนา"},
            {"text": "แต่พระเจ้าตากสิน กลับเริ่มจากทหาร 500 นาย กู้แผ่นดินคืนใน 7 เดือน!", "tts": "แต่สมเด็จพระเจ้าตากสิน กลับเริ่มจากทหารเพียงห้าร้อยนาย... กอบกู้เอกราชคืนได้ในเวลาแค่เจ็ดเดือนครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_500_warriors_hook",
        "clauses": [
            {"text": "จากกองกำลังเล็กๆ ที่ไร้เสบียง พระองค์พลิกเอาชนะทัพใหญ่ได้ยังไง?!", "tts": "<breath> จากกองกำลังเล็กๆ ที่ไร้เสบียงและฐานที่มั่น... พระองค์พลิกเกมเอาชนะกองทัพใหญ่ได้ยังไง"},
            {"text": "เบื้องหลังคือยุทธศาสตร์สายฟ้าแลบ ที่เด็ดขาดที่สุดในประวัติศาสตร์ไทย!", "tts": "เบื้องหลังคือยุทธศาสตร์สายฟ้าแลบ ที่เด็ดขาดที่สุดในประวัติศาสตร์ไทย... ไปดูกันครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_breakout_from_ayutthaya",
        "clauses": [
            {"text": "มกราคม 1767 ก่อนกรุงแตก 3 เดือน พระยาตากรู้ว่าขืนตั้งรับคงไม่รอด", "tts": "<breath> มกราคม ปี พันเจ็ดร้อยหกสิบเจ็ด ก่อนกรุงแตกสามเดือน... พระยาตากมองออกว่า ขืนตั้งรับในเมืองคงไม่รอด"},
            {"text": "จึงนำทหารกล้าเพียง 500 นาย ตีฝ่าวงล้อมพม่าออกทางทิศตะวันออกกลางดึก!", "tts": "จึงตัดสินใจนำทหารกล้าเพียงห้าร้อยนาย... ตีฝ่าวงล้อมกองทัพพม่าออกทางทิศตะวันออกกลางดึก"},
            {"text": "รบพุ่งฝ่าทัพที่ไล่ล่ามาตลอดทาง มุ่งสู่ชายฝั่งระยองและจันทบุรี!", "tts": "รบพุ่งฝ่าทัพที่ไล่ล่ามาตลอดทาง... มุ่งหน้าสู่ชายฝั่งตะวันออกแถบระยองและจันทบุรีครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_april1767_kingdom_shattered",
        "clauses": [
            {"text": "เมษายน 1767 กรุงศรีฯ แตก! แผ่นดินสยามแตกออกเป็นชุมนุมน้อยใหญ่", "tts": "<breath> เดือนเมษายน กรุงศรีอยุธยาแตก... แผ่นดินสยามแตกออกเป็นชุมนุมน้อยใหญ่ไร้ศูนย์กลาง"},
            {"text": "พระยาตากจึงต้องยึด เมืองจันทบุรี เพื่อใช้เป็นอู่ต่อเรือและคลังเสบียงกู้ชาติ!", "tts": "พระยาตากจึงต้องยึดเมืองจันทบุรีให้ได้... เพื่อใช้เป็นอู่ต่อเรือและคลังเสบียงกู้ชาติ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_smash_rice_pots_chanthaburi",
        "clauses": [
            {"text": "แต่เจ้าเมืองจันทบุรีปิดประตูเมืองแข็งขืน ส่วนทัพพม่าก็จี้ตามหลังมา!", "tts": "<breath> แต่เจ้าเมืองจันทบุรีปิดประตูเมืองแข็งขืน... ส่วนกองทัพพม่าก็กำลังไล่จี้ตามหลังมา"},
            {"text": "คืน 14 มิ.ย. 1767 ท่ามกลางพายุฝน พระยาตากสั่งทหารทุกคนกินข้าวให้อิ่ม...", "tts": "คืนวันที่สิบสี่ มิถุนายน ท่ามกลางพายุฝน... พระยาตากจึงสั่งให้ทหารทุกคนกินข้าวเย็นให้อิ่ม"},
            {"text": "แล้วทุบหม้อข้าวทิ้งทั้งหมด! ประกาศว่าพรุ่งนี้ต้องไปกินข้าวเช้าในเมืองเท่านั้น!", "tts": "แล้วสั่งทุบหม้อข้าวหม้อแกงทิ้งทั้งหมด... ประกาศก้องว่า พรุ่งนี้ต้องไปกินข้าวเช้าในเมืองจันทบุรีเท่านั้นครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_storm_fortress_100_ships",
        "clauses": [
            {"text": "พลังใจแบบหลังชนฝา ทำให้ทหารไทยบุกพังประตู ยึดจันทบุรีได้ในคืนเดียว!", "tts": "<breath> พลังใจแบบหลังชนฝา ทำให้ทหารไทยบุกพังประตูเมือง... ยึดจันทบุรีได้สำเร็จในคืนเดียว"},
            {"text": "พระองค์เร่งต่อเรือรบ 100 ลำ และรวมไพร่พลกว่า 5,000 นาย ในเวลาแค่ 3 เดือน!", "tts": "พระองค์เร่งต่อเรือรบถึงหนึ่งร้อยลำ... และรวบรวมไพร่พลได้กว่าห้าพันนาย ในเวลาเพียงสามเดือนครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_river_blitz_thonburi",
        "clauses": [
            {"text": "ตุลาคม 1767 ทันทีที่ลมมรสุมเปลี่ยนทิศ กองเรือรบ 100 ลำก็แล่นตัดอ่าวไทย!", "tts": "<breath> เดือนตุลาคม ทันทีที่ลมมรสุมเปลี่ยนทิศ... กองเรือรบหนึ่งร้อยลำก็แล่นออกจากจันทบุรีตัดอ่าวไทย"},
            {"text": "บุกย้อนขึ้นแม่น้ำเจ้าพระยา ตีป้อมวิไชยประสิทธิ์ที่ธนบุรีแตกในพริบตา!", "tts": "บุกย้อนขึ้นแม่น้ำเจ้าพระยาอย่างสายฟ้าแลบ... ตีป้อมที่เมืองธนบุรีแตกในพริบตา"},
            {"text": "ก่อนรุกคืบขึ้นเหนือทันที โดยไม่เปิดโอกาสให้ฝ่ายพม่าทันตั้งตัว!", "tts": "ก่อนเดินทัพน้ำรุกขึ้นเหนือทันที... โดยไม่เปิดโอกาสให้ฝ่ายพม่าทันตั้งตัว"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_pho_sam_ton_liberation",
        "clauses": [
            {"text": "7 พ.ย. 1767 กองทัพพระเจ้าตากบุกเข้าตี ค่ายโพธิ์สามต้น ฐานทัพใหญ่พม่า!", "tts": "<breath> วันที่เจ็ด พฤศจิกายน กองทัพพระเจ้าตากบุกเข้าตีค่ายโพธิ์สามต้น... ฐานทัพใหญ่ที่สุดของพม่า"},
            {"text": "พระองค์นำทัพทะลวงค่ายด้วยพระองค์เอง จนสุกี้พระนายกองสิ้นชีพกลางสมรภูมิ!", "tts": "พระองค์นำทหารบุกทะลวงค่ายด้วยพระองค์เอง... จนสุกี้พระนายกอง แม่ทัพพม่าสิ้นชีพกลางสมรภูมิ"},
            {"text": "กอบกู้แผ่นดินกลับคืนสำเร็จ ภายในเวลาเพียง 7 เดือน หลังเสียกรุงศรีฯ!", "tts": "กอบกู้เอกราชกลับคืนได้สำเร็จ... ภายในเวลาเพียงเจ็ดเดือน หลังเสียกรุงศรีอยุธยาครับ"},
        ],
        "gap_after": 0.10,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_thonburi_new_capital",
        "clauses": [
            {"text": "ทรงสถาปนา กรุงธนบุรี เป็นราชธานีใหม่ที่ติดทะเลและรับศึกได้ดีกว่าเดิม", "tts": "<breath> พระองค์ทรงสถาปนากรุงธนบุรีเป็นราชธานีใหม่... ที่ติดทะเลและป้องกันข้าศึกได้ดีกว่าเดิม"},
            {"text": "พร้อมปราบชุมนุมต่างๆ จนรวมแผ่นดินไทยกลับมาเป็นปึกแผ่นอีกครั้ง!", "tts": "พร้อมรวบรวมชุมนุมต่างๆ... จนแผ่นดินไทยกลับมาเป็นปึกแผ่นได้สำเร็จอีกครั้งครับ"},
        ],
        "gap_after": 0.12,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_taksin_spirit_payoff",
        "clauses": [
            {"text": "วีรกรรมทุบหม้อข้าวกู้แผ่นดินใน 7 เดือน จึงเป็นตำนานที่ย้ำเตือนว่า...", "tts": "<breath> วีรกรรมทุบหม้อข้าวกู้แผ่นดินในเจ็ดเดือน... จึงเป็นตำนานที่ย้ำเตือนเสมอว่า"},
            {"text": "แม้เริ่มจากวันที่สิ้นหวังที่สุด แต่หัวใจที่ไม่ยอมแพ้ ก็กู้ชาติได้เสมอครับ!", "tts": "ต่อให้เริ่มต้นจากวันที่สิ้นหวังที่สุด... แต่หัวใจที่ไม่ยอมแพ้ ก็สร้างปาฏิหาริย์กู้ชาติได้เสมอครับ"},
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

    all_beat_results = synth_full_safe(BEATS, "ep18_full")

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
    mix_at(sfx_track, sfx_pop(380, 780), sm["shot_01_7months_impossible_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_500_warriors_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_breakout_from_ayutthaya"]["start"] - 0.04))
    mix_at(sfx_track, sfx_alert_ping(), sm["shot_04_april1767_kingdom_shattered"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(0.22, 0.16), sm["shot_05_smash_rice_pots_chanthaburi"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_pop(420, 860), sm["shot_06_storm_fortress_100_ships"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_07_river_blitz_thonburi"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_08_pho_sam_ton_liberation"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(440, 880), sm["shot_09_thonburi_new_capital"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_taksin_spirit_payoff"]["subs"][1]["start"])

    bgm_track = build_tense_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    master_wav = AUDIO_DIR / "ep18_taksin_7months_reconquest_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    timeline_payload = {
        "episodeId": "ep18_taksin_7months_reconquest",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline_payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"HUMAN EP18 Master audio: {master_wav} ({total_frames/FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
