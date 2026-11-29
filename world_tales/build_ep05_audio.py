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
TEMP_DIR = PROJ_DIR / "episodes" / "ep05_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep05_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_alaska_map_mystery",
        "clauses": [
            {"text": "เคยสงสัยไหมครับว่า ทำไมดินแดนยักษ์อย่าง อะแลสกา", "tts": "เคยสงสัยไหมครับว่า... ทำไมดินแดนยักษ์ใหญ่อย่าง อะแลสกา"},
            {"text": "ทั้งที่ติดกับแคนาดา และห่างรัสเซียแค่ 85 กิโลเมตร", "tts": "ทั้งที่มีพรมแดนติดกับแคนาดา และอยู่ห่างจากรัสเซียแค่ แปดสิบห้ากิโลเมตร"},
            {"text": "แต่ทำไมถึงกลายเป็นของ สหรัฐอเมริกา ไปได้?!", "tts": "แต่ทำไม ถึงกลายมาเป็นของ สหรัฐอเมริกา ไปได้ครับ?!"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_bargain_hook",
        "clauses": [
            {"text": "เพราะรัสเซียเคยยอมขายดินแดนนี้ให้อเมริกา", "tts": "<breath> คำตอบก็คือ รัสเซียเคยยอมขายดินแดนแห่งนี้ ให้กับอเมริกา"},
            {"text": "ในราคาถูกเหมือนแจกฟรี ตกไร่ละไม่ถึง 2 บาท!", "tts": "ในราคาถูกเหมือนแจกฟรี เฉลี่ยตกไร่ละไม่ถึง สองบาท เท่านั้น!"},
            {"text": "ก่อนจะมารู้ทีหลังว่า ข้างใต้เต็มไปด้วยทองคำและน้ำมัน!", "tts": "ก่อนจะมารู้ความจริงสุดช็อกทีหลังว่า ข้างใต้น้ำแข็งนั้น เต็มไปด้วยทองคำและน้ำมันมหาศาล!"},
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_fur_trade",
        "clauses": [
            {"text": "ย้อนกลับไปช่วงศตวรรษที่ 18 นักสำรวจชาวรัสเซีย", "tts": "<breath> เรื่องราวต้องย้อนกลับไปช่วงศตวรรษที่สิบแปด เมื่อนักสำรวจชาวรัสเซีย"},
            {"text": "ล่องเรือข้ามช่องแคบแบริง มายึดครองอะแลสกา", "tts": "ล่องเรือข้ามช่องแคบแบริง เข้ามายึดครองดินแดนอะแลสกา"},
            {"text": "เพื่อล่า ขนตัวนากทะเล ส่งไปขายทำกำไรมหาศาล!", "tts": "เพื่อล่า ขนตัวนากทะเล เอาไปขายทำกำไรอย่างงาม"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_crimean_war_broke",
        "clauses": [
            {"text": "แต่พอถึงปี ค.ศ. 1856 รัสเซียแพ้สงครามไครเมียยับเยิน!", "tts": "<breath> แต่จุดเปลี่ยนสำคัญ เกิดขึ้นในปี พันแปดร้อยห้าสิบหก เมื่อรัสเซียแพ้สงครามไครเมียอย่างยับเยิน!"},
            {"text": "พระเจ้าซาร์อเล็กซานเดอร์ที่ 2 ต้องเผชิญวิกฤตถังแตก", "tts": "พระเจ้าซาร์อเล็กซานเดอร์ที่สอง ต้องเจอกับวิกฤตคลังหลวงถังแตกอย่างหนัก"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_british_canada_threat",
        "clauses": [
            {"text": "ซ้ำร้าย อังกฤษคู่อริตัวฉกาจ ยังยึดครองแคนาดาอยู่ข้างๆ!", "tts": "<breath> ซ้ำร้ายกว่านั้น อังกฤษที่เป็นคู่อริตัวฉกาจ ยังปกครองแคนาดาอยู่ติดกับอะแลสกาเลยครับ!"},
            {"text": "รัสเซียรู้ดีว่า ถ้าเกิดสงครามอีกครั้ง อะแลสกาถูกยึดฟรีแน่", "tts": "รัสเซียมองออกทันทีว่า ถ้าเกิดสงครามขึ้นอีกรอบ อังกฤษเดินทัพมายึดอะแลสกาไปฟรีๆ แน่นอน"},
            {"text": "สู้รีบขายให้อเมริกา เพื่อเอาเงินสดมาใช้หนี้ดีกว่า!", "tts": "สู้รีบเอาไปขายให้อเมริกา เพื่อเปลี่ยนเป็นเงินสดมาใช้หนี้ดีกว่า!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_treaty_1867_deal",
        "clauses": [
            {"text": "30 มีนาคม ค.ศ. 1867 เวลาตี 4 • กรุงวอชิงตัน", "tts": "<breath> จนเช้ามืดตีสี่ ของวันที่สามสิบ มีนาคม ปี พันแปดร้อยหกสิบเจ็ด"},
            {"text": "วิลเลียม ซูเวิร์ด เซ็นสัญญาซื้ออะแลสกาจากทูตรัสเซีย", "tts": "วิลเลียม ซู-เวิร์ด รัฐมนตรีของสหรัฐอเมริกา ก็จรดปากกาเซ็นสัญญาซื้ออะแลสกาจากทูตรัสเซีย"},
            {"text": "ด้วยเงินเพียง 7.2 ล้านดอลลาร์ ได้แผ่นดินใหญ่กว่าไทย 3 เท่า!", "tts": "ด้วยเงินเพียง เจ็ดจุดสองล้านดอลลาร์ แลกกับแผ่นดินที่ใหญ่กว่าประเทศไทยถึงสามเท่าตัว!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_sewards_folly_polar_bear",
        "clauses": [
            {"text": "แต่ตอนนั้น สื่ออเมริกันกลับรุมด่าซูเวิร์ดว่าเสียสติ!", "tts": "แต่เชื่อไหมครับว่า ตอนนั้นสื่ออเมริกันกลับรุมด่าซูเวิร์ดว่าเสียสติ!"},
            {"text": "ล้อเลียนว่าเป็น ตู้แช่แข็งของซูเวิร์ด ที่ไร้ประโยชน์", "tts": "<chuckle> พากันตั้งฉายาล้อเลียนว่า ตู้แช่แข็งของซูเวิร์ด"},
            {"text": "จ่ายเงินตั้งหลายล้าน ไปซื้อก้อนน้ำแข็งกับหมีขั้วโลกเนี่ยนะ?!", "tts": "เพราะคิดว่าเอาเงินภาษีหลายล้าน ไปซื้อก้อนน้ำแข็งกับหมีขั้วโลกมาทำไมเนี่ย?!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_gold_and_oil_jackpot",
        "clauses": [
            {"text": "แต่เพียง 30 ปีต่อมา ค.ศ. 1896 เสียงหัวเราะก็เงียบกริบ!", "tts": "<breath> แต่หลังจากนั้นเพียงสามสิบปี ในปี พันแปดร้อยเก้าสิบหก เสียงหัวเราะเยาะก็เงียบกริบทันที!"},
            {"text": "เมื่อมีการขุดพบสายแร่ ทองคำมหาศาล ในอะแลสกา!", "tts": "เมื่อนักขุดแร่ ค้นพบสายแร่ทองคำมหาศาล ซ่อนอยู่เต็มแผ่นดินอะแลสกา!"},
            {"text": "ตามด้วยแหล่ง น้ำมันดิบและก๊าซ มูลค่าหลายแสนล้านดอลลาร์!", "tts": "แถมต่อมายังขุดเจอแหล่งน้ำมันดิบขนาดยักษ์ สร้างรายได้คืนทุนเกินหมื่นเท่า คิดเป็นมูลค่าหลายแสนล้านดอลลาร์!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_cold_war_radar_doorstep",
        "clauses": [
            {"text": "และที่เจ็บแสบที่สุดสำหรับรัสเซีย ในยุคสงครามเย็น...", "tts": "<breath> และที่เจ็บจี๊ดที่สุดสำหรับรัสเซีย ก็คือในยุคสงครามเย็นครับ..."},
            {"text": "แผ่นดินที่ตัวเองเคยขายทิ้ง กลับกลายเป็นฐานทัพเรดาร์สหรัฐฯ", "tts": "<sigh> เพราะแผ่นดินที่ตัวเองเคยขายทิ้งไป กลับกลายเป็นฐานทัพและเรดาร์ตรวจจับขีปนาวุธของอเมริกา"},
            {"text": "ที่จ่อประชิดหน้าบ้านโซเวียต ห่างกันแค่ช่องแคบกั้น!", "tts": "ที่ตั้งจ่อประชิดหน้าบ้านสหภาพโซเวียต ห่างกันแค่ช่องแคบแบริงกั้นไว้เท่านั้น!"},
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_greatest_bargain_payoff",
        "clauses": [
            {"text": "จากดินแดนน้ำแข็งที่เคยถูกตราหน้าว่าเป็นดีลโง่เขลา", "tts": "<breath> จากดินแดนน้ำแข็งรกร้าง ที่เคยถูกตราหน้าว่าเป็นดีลสุดโง่เขลา"},
            {"text": "อะแลสกา จึงกลายเป็นหนึ่งในการซื้อขายที่คุ้มค่าที่สุด", "tts": "ดีลซื้ออะแลสกา จึงพลิกกลับมาเป็นหนึ่งในการซื้อขายที่คุ้มค่าที่สุด"},
            {"text": "ในประวัติศาสตร์โลกยุคใหม่ไปตลอดกาล!", "tts": "ในประวัติศาสตร์โลกยุคใหม่ ไปตลอดกาลเลยครับ!"},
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
    total_sec = n / SR
    bgm = np.zeros(n, dtype=np.float32)
    bpm = 118.0
    step_sec = (60.0 / bpm) / 2.0
    # Adventurous E-minor progression (Em -> C -> G -> B7) kept subtle (~ -35 dB) under natural human speech
    pattern_hz = [
        329.63, 392.00, 493.88, 659.25, 493.88, 392.00, 493.88, 329.63,
        261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 392.00, 261.63,
        392.00, 493.88, 587.33, 783.99, 587.33, 493.88, 587.33, 392.00,
        246.94, 369.99, 493.88, 587.33, 493.88, 369.99, 493.88, 246.94,
    ]
    bass_hz = [164.81] * 8 + [130.81] * 8 + [196.00] * 8 + [123.47] * 8

    step_idx = 0
    cur_t = 0.0
    note_len = int(0.20 * SR)
    nt = np.linspace(0, 0.20, note_len, endpoint=False)
    while cur_t < total_sec - 0.25:
        pos = int(cur_t * SR)
        f = pattern_hz[step_idx % len(pattern_hz)]
        pluck = (
            0.62 * np.sin(2 * np.pi * f * nt)
            + 0.22 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-17 * nt)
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
    mix_at(sfx_track, sfx_pop(420, 820), sm["shot_01_alaska_map_mystery"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_02_bargain_hook"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_02_bargain_hook"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_fur_trade"]["start"] - 0.04))
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_03_rewind_fur_trade"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_04_crimean_war_broke"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_04_crimean_war_broke"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_05_british_canada_threat"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(380, 760), sm["shot_05_british_canada_threat"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_06_treaty_1867_deal"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_coin_chime(), sm["shot_06_treaty_1867_deal"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_boing(), sm["shot_07_sewards_folly_polar_bear"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(350, 710), sm["shot_07_sewards_folly_polar_bear"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_coin_chime(), sm["shot_08_gold_and_oil_jackpot"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_08_gold_and_oil_jackpot"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_09_cold_war_radar_doorstep"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(440, 860), sm["shot_09_cold_war_radar_doorstep"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_coin_chime(), sm["shot_10_greatest_bargain_payoff"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_greatest_bargain_payoff"]["subs"][2]["start"])

    bgm_track = build_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep05_alaska_purchase_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    s6_start = int(sm["shot_06_treaty_1867_deal"]["start"] * SR)
    s8_end = min(len(stereo), int(sm["shot_08_gold_and_oil_jackpot"]["end"] * SR))
    audit_wav = TEMP_DIR / "audit_s6_s8_human.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s6_start:s8_end].tobytes())

    timeline = {
        "episodeId": "ep05_alaska_purchase",
        "title": "ดีลซื้ออะแลสกา 7.2 ล้านดอลลาร์ ค.ศ. 1867 — ทำไมรัสเซียยอมขายถูกเหมือนแจกฟรี?!",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"HUMAN EP05 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
