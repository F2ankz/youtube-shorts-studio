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
TEMP_DIR = PROJ_DIR / "episodes" / "ep04_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep04_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_mansion_paradox",
        "clauses": [
            {"text": "เชื่อไหมครับว่า ครั้งหนึ่งในประวัติศาสตร์โลก", "tts": "เชื่อไหมครับว่า... ครั้งหนึ่งในประวัติศาสตร์โลก"},
            {"text": "ดอกไม้แค่ 1 หัว มีราคาแพงกว่า", "tts": "ดอกไม้แค่เพียงหัวเดียว กลับมีราคาแพงกว่า"},
            {"text": "คฤหาสน์หรูใจกลางเมืองทั้งหลัง!", "tts": "คฤหาสน์หรูใจกลางเมืองทั้งหลังเลยครับ!"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_bubble_hook",
        "clauses": [
            {"text": "นี่คือเรื่องจริงของ วิกฤตฟองสบู่ทิวลิป", "tts": "<breath> นี่คือเรื่องจริงของ วิกฤตฟองสบู่ทิวลิป"},
            {"text": "ค.ศ. 1637 • ฟองสบู่การเงินลูกแรกของโลก", "tts": "ในปี พันหกร้อยสามสิบเจ็ด วิกฤตฟองสบู่การเงินลูกแรกของโลก"},
            {"text": "ที่เปลี่ยนดอกไม้ ให้เป็นความบ้าคลั่งระดับชาติ!", "tts": "ที่เปลี่ยนดอกไม้ธรรมดา ให้กลายเป็นความบ้าคลั่งระดับชาติ!"},
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_ottoman_origin",
        "clauses": [
            {"text": "จุดเริ่มต้นต้องย้อนไปช่วงปี ค.ศ. 1593", "tts": "<breath> จุดเริ่มต้นต้องย้อนกลับไปช่วงปี พันห้าร้อยเก้าสิบสาม"},
            {"text": "เมื่อพ่อค้านำหัวดอกทิวลิป จากจักรวรรดิออตโตมัน", "tts": "เมื่อพ่อค้า นำหัวดอกทิวลิปจากจักรวรรดิออตโตมัน"},
            {"text": "เข้ามาปลูกในประเทศเนเธอร์แลนด์เป็นครั้งแรก", "tts": "เข้ามาปลูกที่เมืองไลเดน ในเนเธอร์แลนด์เป็นครั้งแรกครับ"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_voc_golden_age",
        "clauses": [
            {"text": "ยุคนั้น เนเธอร์แลนด์ร่ำรวยมหาศาลจากการค้าทางทะเล", "tts": "<breath> ยุคนั้น เนเธอร์แลนด์ร่ำรวยมหาศาล จากกองเรือค้าเครื่องเทศ วีโอซี"},
            {"text": "บรรดาเศรษฐีใหม่ จึงมองหาของหายากไว้อวดฐานะ", "tts": "บรรดาเศรษฐีใหม่ในอัมสเตอร์ดัม เลยอยากได้ของหายากเอาไว้อวดฐานะกัน"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_mosaic_virus_augustus",
        "clauses": [
            {"text": "จนกระทั่งเกิดเหตุบังเอิญสุดประหลาดขึ้น!", "tts": "จนกระทั่งเกิดเหตุบังเอิญสุดประหลาดขึ้น!"},
            {"text": "เมื่อไวรัสพืช ทำให้กลีบทิวลิปแตกเป็นลายเปลวไฟสีแดงขาว", "tts": "<breath> เมื่อไวรัสโมเสก ทำให้กลีบทิวลิปสีพื้น แตกออกเป็นลายเปลวไฟสีแดงสลับขาว"},
            {"text": "โดยเฉพาะพันธุ์ เซมเปอร์ ออกัสตัส ที่เพาะยากสุดๆ!", "tts": "โดยเฉพาะสายพันธุ์ เซมเปอร์ ออกัสตัส ที่มีไม่กี่หัว และเพาะพันธุ์ยากสุดๆ!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_tavern_futures_frenzy",
        "clauses": [
            {"text": "ค.ศ. 1634 • ความคลั่งไคล้ลามไปถึงชาวบ้านทั่วไป", "tts": "<breath> พอถึงปี พันหกร้อยสามสิบสี่ ความคลั่งไคล้ก็ลามไปถึงชาวบ้านทั่วไป"},
            {"text": "เนื่องจากหัวทิวลิปต้องฝังดินข้ามฤดูหนาว", "tts": "และเพราะหัวทิวลิปต้องฝังอยู่ในดินข้ามฤดูหนาว"},
            {"text": "ผู้คนจึงแห่เข้าโรงเตี๊ยม ปั่นราคาใบสัญญาซื้อขายล่วงหน้า!", "tts": "ผู้คนเลยแห่เข้าโรงเตี๊ยม ปั่นราคาใบสัญญาซื้อขายล่วงหน้า ทั้งที่ยังไม่เคยเห็นดอกจริงด้วยซ้ำ!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_mansion_and_onion_gag",
        "clauses": [
            {"text": "ต้นปี ค.ศ. 1637 • ราคาพุ่งทะลุฟ้าจนหลุดโลก!", "tts": "จนต้นปี พันหกร้อยสามสิบเจ็ด ราคาทิวลิปก็พุ่งทะลุฟ้าจนหลุดโลก!"},
            {"text": "ทิวลิปหายากแค่ 1 หัว ซื้อคฤหาสน์ริมคลองได้ทั้งหลัง!", "tts": "หัวทิวลิปหายากแค่หัวเดียว ซื้อคฤหาสน์หรูริมคลองอัมสเตอร์ดัมได้ทั้งหลัง!"},
            {"text": "แถมมีกะลาสีเรือ เผลอหยิบหัวทิวลิปมากินเพราะนึกว่าเป็นหัวหอม!", "tts": "<chuckle> แถมยังมีกะลาสีเรือ เผลอหยิบหัวทิวลิปเศรษฐีมากินกับปลาเค็ม เพราะนึกว่าเป็นหัวหอมซะอย่างนั้น!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_haarlem_auction_silence",
        "clauses": [
            {"text": "แต่วันที่ 3 กุมภาพันธ์ ค.ศ. 1637 ณ เมืองฮาร์เลม", "tts": "<breath> แต่วันที่สาม กุมภาพันธ์ ปี พันหกร้อยสามสิบเจ็ด ที่เมืองฮาร์เลม"},
            {"text": "เมื่อโฆษกเปิดประมูลหัวทิวลิปตามปกติ...", "tts": "พอโฆษกยกหัวทิวลิปขึ้นมาเปิดประมูลตามปกติ..."},
            {"text": "ทั้งห้องกลับเงียบกริบ ไม่มีใครกล้าสู้ราคาอีกต่อไป!", "tts": "ทั้งห้องกลับเงียบกริบ ไม่มีใครกล้าจ่ายเงินซื้อบ้านเพื่อแลกกับดอกไม้อีกต่อไป!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_crash_95_percent",
        "clauses": [
            {"text": "ความตื่นตระหนกลามไปทั่วเนเธอร์แลนด์ในพริบตา!", "tts": "ความตื่นตระหนกลามไปทั่วเนเธอร์แลนด์ในพริบตา!"},
            {"text": "ทุกคนแห่เทขาย จนราคาร่วงดิ่งเหวกว่า 95% ชั่วข้ามคืน!", "tts": "ทุกคนแห่เทขาย จนราคาร่วงดิ่งเหวกว่า เก้าสิบห้าเปอร์เซ็นต์ ชั่วข้ามคืน!"},
            {"text": "ใบสัญญาที่เคยมีค่าดั่งทองคำ กลายเป็นเศษกระดาษไร้ค่า!", "tts": "<sigh> ใบสัญญาที่เคยมีค่าดั่งทองคำ กลายเป็นแค่เศษกระดาษไร้ค่าทันที"},
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_modern_holland_payoff",
        "clauses": [
            {"text": "ปัจจุบัน เนเธอร์แลนด์ยังเป็นผู้ส่งออกทิวลิปอันดับ 1 ของโลก", "tts": "<breath> แม้ทุกวันนี้ เนเธอร์แลนด์จะยังเป็นผู้ส่งออกทิวลิปอันดับหนึ่งของโลก"},
            {"text": "แต่วิกฤตปี 1637 ก็ทิ้งบทเรียนอมตะไว้เตือนใจว่า...", "tts": "แต่วิกฤตปี พันหกร้อยสามสิบเจ็ด ก็ทิ้งบทเรียนอมตะไว้เตือนใจเราว่า..."},
            {"text": "เมื่อไหร่ที่คนแห่ซื้อของแพง เพื่อหวังขายต่อให้คนหน้ามืดกว่า... ฟองสบู่พร้อมแตกเสมอ!", "tts": "เมื่อไหร่ที่คนแห่ซื้อของแพง เพียงเพื่อหวังขายต่อให้คนที่หน้ามืดกว่า... ฟองสบู่ลูกนั้น พร้อมแตกเสมอครับ!"},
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


def sfx_crash(dur=0.52, vol=0.16) -> np.ndarray:
    rng = np.random.default_rng(99)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    drop = np.sin(2 * np.pi * (520 * np.exp(-5.0 * t) + 55) * t) * np.exp(-4.5 * t)
    shatter = rng.standard_normal(n).astype(np.float32) * np.exp(-11 * t) * 0.45
    return ((drop + shatter) * vol).astype(np.float32)


def sfx_stamp(dur=0.26, vol=0.14) -> np.ndarray:
    rng = np.random.default_rng(13)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-12 * t) + 38) * t) * np.exp(-10 * t)
    click = rng.standard_normal(n) * np.exp(-45 * t) * 0.4
    return ((thud + click) * vol).astype(np.float32)


def build_harpsichord_pizzicato_bgm(n: int) -> np.ndarray:
    total_sec = n / SR
    bgm = np.zeros(n, dtype=np.float32)
    bpm = 120.0
    step_sec = (60.0 / bpm) / 2.0
    pattern_hz = [
        220.00, 261.63, 329.63, 440.00, 329.63, 261.63, 329.63, 246.94,
        293.66, 349.23, 440.00, 587.33, 440.00, 349.23, 329.63, 293.66,
        329.63, 415.30, 493.88, 659.25, 493.88, 415.30, 440.00, 329.63,
        220.00, 261.63, 329.63, 440.00, 329.63, 261.63, 246.94, 220.00,
    ]
    bass_hz = [110.00] * 8 + [146.83] * 8 + [164.81] * 8 + [110.00] * 8

    step_idx = 0
    cur_t = 0.0
    note_len = int(0.20 * SR)
    nt = np.linspace(0, 0.20, note_len, endpoint=False)
    while cur_t < total_sec - 0.25:
        pos = int(cur_t * SR)
        f = pattern_hz[step_idx % len(pattern_hz)]
        pluck = (
            0.62 * np.sin(2 * np.pi * f * nt)
            + 0.24 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-16 * nt)
            + 0.08 * np.sin(2 * np.pi * 3 * f * nt) * np.exp(-24 * nt)
        ) * np.exp(-13.0 * nt)
        end = min(n, pos + note_len)
        bgm[pos:end] += pluck[: end - pos] * 0.017
        if step_idx % 4 == 0:
            bf = bass_hz[step_idx % len(bass_hz)]
            bgm[pos:end] += (np.sin(2 * np.pi * bf * nt) * np.exp(-9.0 * nt))[: end - pos] * 0.022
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
        print(f"  Synthesized {b['id']}: {len(beat_samples)/SR:.2f}s | bounds={rel_bounds}")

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
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_01_mansion_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_02_bubble_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_crash(), sm["shot_02_bubble_hook"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_ottoman_origin"]["start"] - 0.04))
    mix_at(sfx_track, sfx_pop(380, 740), sm["shot_03_ottoman_origin"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_coin_chime(), sm["shot_04_voc_golden_age"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(420, 820), sm["shot_04_voc_golden_age"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_pop(360, 760), sm["shot_05_mosaic_virus_augustus"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_05_mosaic_virus_augustus"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_06_tavern_futures_frenzy"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_06_tavern_futures_frenzy"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_coin_chime(), sm["shot_07_mansion_and_onion_gag"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_07_mansion_and_onion_gag"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_08_haarlem_auction_silence"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_08_haarlem_auction_silence"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_crash(), sm["shot_09_crash_95_percent"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_09_crash_95_percent"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_10_modern_holland_payoff"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_modern_holland_payoff"]["subs"][2]["start"])

    bgm_track = build_harpsichord_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep04_tulip_mania_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    # Save audit clip covering Shot 7 (Onion gag) -> Shot 9 (Crash) for mandatory ear-check!
    s7_start = int(sm["shot_07_mansion_and_onion_gag"]["start"] * SR)
    s9_end = min(len(stereo), int(sm["shot_09_crash_95_percent"]["end"] * SR))
    audit_wav = TEMP_DIR / "audit_s7_s9_human.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s7_start:s9_end].tobytes())

    timeline = {
        "episodeId": "ep04_tulip_mania",
        "title": "วิกฤตฟองสบู่ทิวลิป ค.ศ. 1637 — วันที่ดอกไม้ 1 หัว แพงกว่าคฤหาสน์ทั้งหลัง!",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"HUMAN EP04 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
