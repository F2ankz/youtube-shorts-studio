"""
EP.02 Human Voiceover Upgrade (`ep02_louisiana_purchase`):
- Upgraded from old clause-by-clause Edge TTS (`th-TH-NiwatNeural`) to
  Single-Take Human Thai Storyteller (`Gemini 3.8 Flash TTS` + Custom Voice Design `gemini_voice_profile.json`).
- Preserves exact 10 scenes and exact `subs` counts per scene so `relCue(sceneIdx, subIdx)` in `Ep02LouisianaShort.tsx` locks 100%.
"""

import json
import math
import re
import wave
from pathlib import Path

import numpy as np
from thai_tts_articulator import (
    SR,
    detect_engine,
    load_gemini_voice_profile,
    synthesize_episode_single_take,
)

PROJ_DIR = Path(__file__).resolve().parent
AUDIO_DIR = PROJ_DIR / "public" / "audio"
TEMP_DIR = PROJ_DIR / "episodes" / "ep02_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep02_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_voyage",
        "tts": "สหรัฐอเมริกาส่งนักการทูตสองคน ล่องเรือข้ามมหาสมุทรไปยังประเทศฝรั่งเศส เพื่อเข้าพบนโปเลียน...",
        "subs": [
            "สหรัฐอเมริกา ส่งนักการทูต 2 คน",
            "ล่องเรือข้ามไปยังฝรั่งเศส",
            "เพื่อเข้าพบนโปเลียน",
        ],
        "gap_after": 0.16,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_chalkboard_hook",
        "tts": (
            "และยื่นข้อเสนอขอซื้อแค่เมืองเดียว! <short pause> "
            "แต่ไปๆ มาๆ พวกเขากลับได้ดินแดนหลุยเซียนาทั้งหมดมาครอง ในราคาที่แทบไม่ต่างกันเลยครับ!"
        ),
        "subs": [
            "และยื่นข้อเสนอขอซื้อ แค่เมืองเดียว!",
            "แต่ไปๆ มาๆ กลับได้ดินแดน",
            "หลุยเซียนาทั้งหมดมาครอง",
            "ในราคาที่แทบไม่ต่างกัน!",
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_1802",
        "tts": (
            "<breath> แต่เรามาย้อนดูจุดเริ่มต้นกันก่อนครับ ในปี พันแปดร้อยสอง ฝรั่งเศสและอังกฤษตกลงสงบศึกหลังจากทำสงครามกันมานานหลายปี "
            "<short pause> แต่ทั้งคู่ต่างรู้ดีว่านี่เป็นแค่การพักรบสั้นๆ ก่อนที่สงครามรอบใหม่จะเริ่มต้นขึ้น!"
        ),
        "subs": [
            "แต่เรามาย้อนดูจุดเริ่มต้น",
            "ค.ศ. 1802 • อังกฤษและฝรั่งเศสสงบศึก",
            "หลังทำสงครามกันมาหลายปี",
            "แต่ทั้งคู่รู้ดีว่าเป็นแค่พักรบสั้นๆ",
            "ก่อนสงครามรอบใหม่จะเริ่มขึ้น!",
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_baguette_plan",
        "tts": (
            "<breath> ตอนนั้น นโปเลียนครอบครองดินแดนกว้างใหญ่ในทวีปอเมริกาเหนือ ที่ชื่อว่า หลุยเซียนา "
            "และเขามีแผนการใหญ่ที่จะฟื้นฟูจักรวรรดิฝรั่งเศสขึ้นในทวีปอเมริกา!"
        ),
        "subs": [
            "นโปเลียนครองดินแดนกว้างใหญ่",
            "ในอเมริกาเหนือ ที่ชื่อว่า หลุยเซียนา",
            "และมีแผนฟื้นฟูจักรวรรดิฝรั่งเศส",
            "ขึ้นในทวีปอเมริกา!",
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_haiti_money_machine",
        "tts": (
            "<breath> และกุญแจสำคัญของแผนการนี้ ก็คือเกาะ แซ็งโดแม็ง หรือประเทศเฮติในปัจจุบัน... "
            "เกาะแห่งนี้คือเครื่องปั๊มเงินชั้นดี จากไร่น้ำตาลและไร่กาแฟขนาดมหึมา ด้วยแรงงานหลายแสนคนที่ทำงานแบบฟรีๆ"
        ),
        "subs": [
            "และกุญแจสำคัญของแผนนี้",
            "คือเกาะ แซ็ง-โดแม็ง (เฮติปัจจุบัน)",
            "มันคือเครื่องปั๊มเงินชั้นดี!",
            "จากไร่น้ำตาลและกาแฟขนาดมหึมา",
            "ด้วยแรงงานหลายแสนคน... แบบฟรีๆ",
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_plantation_revolt",
        "tts": (
            "ใช่ครับ... ระบบทาส <short pause> "
            "แต่เมื่อถึงจุดหนึ่ง พวกเขาก็ทนไม่ไหว ลุกฮือก่อการปฏิวัติ จนฝรั่งเศสสูญเสียการควบคุมเกาะแห่งนี้ไป!"
        ),
        "subs": [
            "ใช่ครับ... ระบบทาส",
            "แต่พวกเขาทนไม่ไหว ลุกฮือปฏิวัติ!",
            "จนฝรั่งเศสเสียการควบคุมเกาะนี้ไป",
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_yellow_fever",
        "tts": (
            "<breath> นโปเลียนจึงส่งกองทัพเรือขนาดใหญ่ไปยึดเกาะคืน ช่วงแรกเหมือนจะทำสำเร็จ... "
            "แต่แล้ว โรคไข้เหลือง ก็ระบาดคร่าชีวิตทหารไปเกือบทั้งกองทัพ จนฝรั่งเศสเสียเฮติไปตลอดกาล "
            "ทำให้ดินแดนหลุยเซียนาไร้ประโยชน์ทันที!"
        ),
        "subs": [
            "นโปเลียนจึงส่งกองทัพเรือไปยึดเกาะคืน",
            "ช่วงแรกฝรั่งเศสเหมือนจะทำสำเร็จ",
            "แต่แล้ว โรคไข้เหลือง ก็ระบาดหนัก!",
            "จนฝรั่งเศสเสียเฮติไปตลอดกาล",
            "ทำให้หลุยเซียนาไร้ประโยชน์ทันที",
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_mississippi_jefferson",
        "tts": (
            "<breath> ในเวลาเดียวกัน พรมแดนสหรัฐอเมริกาทอดยาวตามแนวแม่น้ำมิสซิสซิปปี ซึ่งต้องขนส่งสินค้าผ่านเมืองนิวออร์ลีนส์ "
            "<short pause> ปี พันแปดร้อยสาม ประธานาธิบดี โทมัส เจฟเฟอร์สัน จึงส่งทูตไปขอซื้อเมืองนี้ในราคาสิบล้านดอลลาร์!"
        ),
        "subs": [
            "ในเวลาเดียวกัน พรมแดนสหรัฐฯ",
            "ทอดยาวตามแม่น้ำมิสซิสซิปปี",
            "เส้นทางขนสินค้าผ่านเมือง นิวออร์ลีนส์",
            "ปี 1803 ประธานาธิบดี โทมัส เจฟเฟอร์สัน",
            "จึงส่งทูตไปขอซื้อในราคา 10 ล้านดอลลาร์",
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_wallet_bat_15m",
        "tts": (
            "<chuckle> ประจวบเหมาะกับสงครามกับอังกฤษกำลังจะเริ่ม นโปเลียนกำลังร้อนเงินสุดๆ แถมหลุยเซียนาก็ไกลเกินจะปกป้องไหว "
            "<short pause> เขาเลยทำให้ทูตอ้าปากค้าง ด้วยการเสนอขายดินแดนหลุยเซียนาทั้งหมด ในราคาแค่สิบห้าล้านดอลลาร์!"
        ),
        "subs": [
            "สงครามกับอังกฤษกำลังจะเริ่ม นโปเลียนร้อนเงิน!",
            "แถมหลุยเซียนาก็ไกลเกินจะปกป้องไหว",
            "เขาจึงเสนอขายดินแดนทั้งหมด",
            "ในราคาแค่ 15 ล้านดอลลาร์!",
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_sold_4cents",
        "tts": (
            "<breath> แม้ทูตทั้งสองจะไม่มีอำนาจทำดีลใหญ่ขนาดนั้น แต่นี่คือโอกาสครั้งเดียวในชีวิต พวกเขาจึงตอบตกลงทันที! "
            "<short pause> ขยายขนาดสหรัฐอเมริกาเพิ่มขึ้นเกือบสองเท่าในวันเดียว เฉลี่ยตกเอเคอร์ละแค่สี่เซนต์เท่านั้นเองครับ!"
        ),
        "subs": [
            "แม้ทูตทั้งสองไม่มีอำนาจทำดีลใหญ่ขนาดนั้น",
            "แต่นี่คือโอกาสครั้งเดียวในชีวิต จึงตกลงทันที!",
            "ขยายขนาดสหรัฐฯ เกือบ 2 เท่าในวันเดียว",
            "ตกเอเคอร์ละแค่ 4 เซนต์เท่านั้น!",
        ],
        "gap_after": 0.45,
    },
]


def sfx_pop(freq0=330.0, freq1=700.0, dur=0.085, vol=0.14) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    phase = 2 * np.pi * (freq0 * t + 0.5 * (freq1 - freq0) * (t ** 2) / dur)
    return (np.sin(phase) * np.sin(np.pi * t / dur) * np.exp(-14 * t) * vol).astype(np.float32)


def sfx_whoosh(dur=0.25, vol=0.11) -> np.ndarray:
    rng = np.random.default_rng(42)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    smooth = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(18) / 18, mode="same")
    sweep = np.sin(2 * np.pi * (140 + 260 * (t / dur)) * t) * 0.35
    return ((smooth * 2.2 + sweep) * (np.sin(np.pi * (t / dur)) ** 1.6) * vol).astype(np.float32)


def sfx_rewind(dur=0.48, vol=0.16) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    chirp = np.sin(2 * np.pi * (950 * t - 620 * (t ** 2) / dur + 90 * np.sin(55 * t)))
    return (chirp * (0.55 + 0.45 * np.sin(2 * np.pi * 28 * t)) * (np.sin(np.pi * (t / dur)) ** 0.7) * vol).astype(np.float32)


def sfx_boing(dur=0.34, vol=0.16) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 195 + 185 * (t / dur) + 35 * np.sin(2 * np.pi * 16 * t)
    return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-5.5 * t) * vol).astype(np.float32)


def sfx_cash(dur=0.32, vol=0.16) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    bell = 0.55 * np.sin(2 * np.pi * 2093 * t) + 0.40 * np.sin(2 * np.pi * 2637 * t) + 0.25 * np.sin(2 * np.pi * 4186 * t)
    return (bell * np.exp(-11 * t) * vol).astype(np.float32)


def sfx_clink(dur=0.24, vol=0.14) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ring = 0.5 * np.sin(2 * np.pi * 2480 * t) + 0.35 * np.sin(2 * np.pi * 3710 * t) + 0.2 * np.sin(2 * np.pi * 5120 * t)
    return (ring * np.exp(-16 * t) * vol).astype(np.float32)


def sfx_stamp(dur=0.26, vol=0.18) -> np.ndarray:
    rng = np.random.default_rng(13)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-12 * t) + 38) * t) * np.exp(-10 * t)
    click = rng.standard_normal(n) * np.exp(-45 * t) * 0.4
    return ((thud + click) * vol).astype(np.float32)


def build_pizzicato_bgm(n: int) -> np.ndarray:
    total_sec = n / SR
    bgm = np.zeros(n, dtype=np.float32)
    bpm = 114.0
    step_sec = (60.0 / bpm) / 2.0
    pattern_hz = [
        261.63, 329.63, 392.00, 329.63, 293.66, 349.23, 440.00, 349.23,
        246.94, 329.63, 392.00, 493.88, 261.63, 329.63, 392.00, 329.63,
        220.00, 261.63, 329.63, 261.63, 293.66, 349.23, 440.00, 349.23,
        196.00, 246.94, 293.66, 392.00, 261.63, 329.63, 293.66, 261.63,
    ]
    bass_hz = [130.81] * 8 + [123.47] * 8 + [110.00] * 8 + [98.00] * 8

    step_idx = 0
    cur_t = 0.0
    note_len = int(0.21 * SR)
    nt = np.linspace(0, 0.21, note_len, endpoint=False)
    while cur_t < total_sec - 0.25:
        pos = int(cur_t * SR)
        f = pattern_hz[step_idx % len(pattern_hz)]
        pluck = (
            0.65 * np.sin(2 * np.pi * f * nt)
            + 0.20 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-18 * nt)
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

    single_take_input = [{"id": b["id"], "clauses": [{"tts": b["tts"]}]} for b in BEATS]
    beat_results = synthesize_episode_single_take(single_take_input, TEMP_DIR, "ep02_louisiana_purchase")

    cur_sec = 0.14
    scenes_out = []
    all_subs = []
    vo_segments = []

    for b, (samples, _) in zip(BEATS, beat_results):
        dur = len(samples) / SR
        scene_start = cur_sec
        vo_end = scene_start + dur
        vo_segments.append((scene_start, samples))

        weights = [max(3, len(re.sub(r"[^0-9A-Za-z\u0E00-\u0E7F]+", "", s))) for s in b["subs"]]
        total_w = float(sum(weights))
        sub_cursor = scene_start
        beat_subs = []
        for idx, (s_text, w) in enumerate(zip(b["subs"], weights)):
            s_dur = dur * (w / total_w)
            c_start = sub_cursor
            sub_end = (vo_end + 0.06) if idx == len(b["subs"]) - 1 else (sub_cursor + s_dur)
            sub_item = {
                "text": s_text,
                "start": round(c_start, 3),
                "end": round(sub_end, 3),
                "startFrame": int(round(c_start * FPS)),
                "endFrame": int(round(sub_end * FPS)),
            }
            beat_subs.append(sub_item)
            all_subs.append(sub_item)
            sub_cursor = c_start + s_dur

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
        print(f"  Synthesized {b['id']} ({b['scene']}): {dur:.2f}s")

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

    mix_at(sfx_track, sfx_pop(320, 660), 0.12)
    mix_at(sfx_track, sfx_whoosh(), sm["shot_01_voyage"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(380, 740), sm["shot_02_chalkboard_hook"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_02_chalkboard_hook"]["subs"][3]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_1802"]["start"] - 0.04))
    mix_at(sfx_track, sfx_clink(), sm["shot_03_rewind_1802"]["subs"][3]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_baguette_plan"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_04_baguette_plan"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_05_haiti_money_machine"]["start"])
    mix_at(sfx_track, sfx_cash(), sm["shot_05_haiti_money_machine"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_pop(350, 720), sm["shot_05_haiti_money_machine"]["subs"][3]["start"])
    mix_at(sfx_track, sfx_pop(390, 780), sm["shot_05_haiti_money_machine"]["subs"][4]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_06_plantation_revolt"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_clink(), sm["shot_06_plantation_revolt"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_07_yellow_fever"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_07_yellow_fever"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_pop(500, 260), sm["shot_07_yellow_fever"]["subs"][4]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_08_mississippi_jefferson"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(360, 720), sm["shot_08_mississippi_jefferson"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_cash(), sm["shot_08_mississippi_jefferson"]["subs"][4]["start"])

    mix_at(sfx_track, sfx_pop(440, 240), sm["shot_09_wallet_bat_15m"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_09_wallet_bat_15m"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_09_wallet_bat_15m"]["subs"][3]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_10_sold_4cents"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_10_sold_4cents"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_cash(), sm["shot_10_sold_4cents"]["subs"][3]["start"])

    bgm_track = build_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep02_louisiana_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    s7_start = int(sm["shot_07_yellow_fever"]["start"] * SR)
    s8_end = min(len(stereo), int(sm["shot_08_mississippi_jefferson"]["end"] * SR))
    audit_wav = TEMP_DIR / "audit_s7_s8_human.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s7_start:s8_end].tobytes())

    timeline = {
        "episodeId": "ep02_louisiana_purchase",
        "title": "สหรัฐฯ ซื้อหลุยเซียนาได้ยังไง? ดีล 15 ล้านดอลลาร์ของนโปเลียน!",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"HUMAN EP02 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
