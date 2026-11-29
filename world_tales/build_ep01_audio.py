"""
EP.01 Human Voiceover Upgrade (`ep01_ww1_wrong_turn`):
- Upgraded from old fast Edge TTS (`+14%` NiwatNeural + harsh silenceremove) to
  Single-Take Human Thai Storyteller (`Gemini 3.8 Flash TTS` + Custom Voice Design `gemini_voice_profile.json`).
- Preserves exact 7 scene IDs and exact `subs` count per scene so `Ep01Ww1Short.tsx` animations & Micro-SFX lock 100%.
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
TEMP_DIR = PROJ_DIR / "episodes" / "ep01_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep01_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "hook_wrong_turn",
        "tts": (
            "เชื่อไหมครับว่า... มหาสงครามที่คร่าชีวิตผู้คนไปกว่ายี่สิบล้านคน และล้มล้างสี่จักรวรรดิยักษ์ใหญ่ "
            "<short pause> เริ่มต้นจากการที่คนขับรถเลี้ยวผิดซอย! แค่ครั้งเดียว... หน้าร้านแซนด์วิชครับ!"
        ),
        "subs": [
            "เชื่อไหมครับว่า",
            "มหาสงครามที่คร่าชีวิตผู้คน",
            "กว่า 20 ล้านคน",
            "และล้มล้าง 4 จักรวรรดิยักษ์ใหญ่",
            "เริ่มต้นจากการที่",
            "คนขับรถเลี้ยวผิดซอย!",
            "แค่ครั้งเดียว... หน้าร้านแซนด์วิช!",
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_02",
        "scene": "rewind_1914_alliances",
        "tts": (
            "<breath> แต่เรื่องทั้งหมดต้องย้อนกลับไปในปี พันเก้าร้อยสิบสี่... "
            "วันที่ทวีปยุโรปเต็มไปด้วยสนธิสัญญาพันธมิตรลับ ที่ผูกมหาอำนาจไว้เหมือนระเบิดเวลา!"
        ),
        "subs": [
            "แต่เรื่องทั้งหมด",
            "ต้องย้อนกลับไปในปี 1914",
            "วันที่ทวีปยุโรปเต็มไปด้วย",
            "สนธิสัญญาพันธมิตรลับ",
            "ที่ผูกไว้เหมือนระเบิดเวลา!",
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_03",
        "scene": "sarajevo_bomb_fail",
        "tts": (
            "<breath> วันที่ยี่สิบแปดมิถุนายน รัชทายาทแห่งออสเตรียฮังการี เสด็จเยือนเมืองซาราเยโว "
            "<short pause> มือสังหารปาระเบิดใส่ขบวนรถ... แต่ดันพลาดเป้าไปโดนคันข้างหลังแทน!"
        ),
        "subs": [
            "28 มิถุนายน 1914",
            "รัชทายาทออสเตรีย-ฮังการี",
            "เสด็จเยือนเมืองซาราเยโว",
            "มือสังหารปาระเบิดใส่ขบวนรถ",
            "แต่ดันพลาดเป้า!",
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_04",
        "scene": "cutaway_sandwich_shop",
        "tts": (
            "<chuckle> ขบวนรถรีบเปลี่ยนเส้นทางหนี แต่ดันลืมบอกคนขับรถ! "
            "<short pause> เขาเลี้ยวผิดซอย แล้วเหยียบเบรกจอดนิ่ง ตรงหน้า กัฟรีโล พรินซิป... "
            "มือสังหารที่เพิ่งเดินออกจากร้านแซนด์วิชพอดีเป๊ะ!"
        ),
        "subs": [
            "ขบวนรถรีบเปลี่ยนเส้นทางหนี",
            "แต่ดันลืมบอกคนขับรถ!",
            "เขาเลี้ยวผิดซอย",
            "แล้วเหยียบเบรกจอดนิ่ง",
            "ตรงหน้า กัฟรีโล พรินซิป",
            "ที่เพิ่งเดินออกจากร้านพอดีเป๊ะ!",
        ],
        "gap_after": 0.28,
    },
    {
        "id": "beat_05",
        "scene": "domino_chains",
        "tts": (
            "<breath> กระสุนนัดนั้นจุดชนวนโดมิโนทันที! "
            "ออสเตรียฮังการีประกาศสงครามบุกเซอร์เบีย รัสเซียจึงโดดเข้ามาปกป้องทันที "
            "ทำให้เยอรมนีต้องโดดเข้ามาช่วยออสเตรียตามสนธิสัญญาพันธมิตร!"
        ),
        "subs": [
            "กระสุนนัดนั้นจุดชนวนโดมิโน!",
            "ออสเตรีย-ฮังการี บุกเซอร์เบีย",
            "รัสเซียโดดเข้ามาปกป้องทันที",
            "เยอรมนีจึงโดดเข้ามาช่วยออสเตรีย",
            "ตามสนธิสัญญาพันธมิตร!",
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_06",
        "scene": "belgium_treaty_world",
        "tts": (
            "<breath> แต่เยอรมนีไม่อยากรับศึกสองด้าน จึงบุกอ้อมเข้าฝรั่งเศส โดยเดินทัพผ่าเบลเยียมที่เป็นกลาง "
            "<short pause> ซึ่งละเมิดสนธิสัญญาลอนดอน ปี พันแปดร้อยสามสิบเก้า... "
            "ดึงจักรวรรดิอังกฤษและอาณานิคมทั่วโลกเข้าสู่สงครามทันที!"
        ),
        "subs": [
            "เยอรมนีไม่อยากรับศึกสองด้าน",
            "จึงบุกอ้อมเข้าฝรั่งเศส",
            "โดยเดินทัพผ่าเบลเยียมที่เป็นกลาง",
            "ละเมิดสนธิสัญญาลอนดอน ปี 1839",
            "ดึงจักรวรรดิอังกฤษเข้าสู่สงครามทันที!",
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_07",
        "scene": "versailles_payoff",
        "tts": (
            "<breath> สี่ปีต่อมา สงครามจบลงด้วยผู้เสียชีวิตกว่ายี่สิบล้านคน "
            "และปิดฉากด้วยสนธิสัญญาแวร์ซาย ที่บีบเยอรมนีจนหลังแอ่น... "
            "กลายเป็นชนวนระเบิดลูกใหม่ของสงครามโลกครั้งที่สอง ในอีกยี่สิบปีต่อมาครับ!"
        ),
        "subs": [
            "4 ปีต่อมา สงครามจบลง",
            "ด้วยผู้เสียชีวิตกว่า 20 ล้านคน",
            "ปิดฉากด้วย สนธิสัญญาแวร์ซาย",
            "ที่บีบเยอรมนีจนหลังแอ่น",
            "กลายเป็นชนวนระเบิดลูกใหม่",
            "ของสงครามโลกครั้งที่ 2!",
        ],
        "gap_after": 0.45,
    },
]


def sfx_pop(freq0=320.0, freq1=680.0, dur=0.09, vol=0.14) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    phase = 2 * np.pi * (freq0 * t + 0.5 * (freq1 - freq0) * (t ** 2) / dur)
    env = np.sin(np.pi * t / dur) * np.exp(-14 * t)
    return (np.sin(phase) * env * vol).astype(np.float32)


def sfx_whoosh(dur=0.26, vol=0.11) -> np.ndarray:
    rng = np.random.default_rng(42)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = rng.standard_normal(n).astype(np.float32)
    smooth = np.convolve(noise, np.ones(18) / 18, mode="same")
    sweep = np.sin(2 * np.pi * (140 + 260 * (t / dur)) * t) * 0.35
    env = np.sin(np.pi * (t / dur)) ** 1.6
    return ((smooth * 2.2 + sweep) * env * vol).astype(np.float32)


def sfx_rewind(dur=0.52, vol=0.16) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    chirp = np.sin(2 * np.pi * (950 * t - 620 * (t ** 2) / dur + 90 * np.sin(55 * t)))
    flutter = 0.55 + 0.45 * np.sin(2 * np.pi * 28 * t)
    env = np.sin(np.pi * (t / dur)) ** 0.7
    return (chirp * flutter * env * vol).astype(np.float32)


def sfx_boing(dur=0.36, vol=0.15) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 190 + 180 * (t / dur) + 35 * np.sin(2 * np.pi * 16 * t)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (np.sin(phase) * np.exp(-5.5 * t) * vol).astype(np.float32)


def sfx_boom(dur=0.62, vol=0.20) -> np.ndarray:
    rng = np.random.default_rng(99)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sub = np.sin(2 * np.pi * (95 * np.exp(-4.5 * t) + 32) * t)
    noise = np.convolve(rng.standard_normal(n), np.ones(28) / 28, mode="same")
    return ((0.65 * sub + 0.55 * noise) * np.exp(-5.2 * t) * vol).astype(np.float32)


def sfx_gunshot(dur=0.42, vol=0.24) -> np.ndarray:
    rng = np.random.default_rng(7)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    crack = rng.standard_normal(n) * np.exp(-28 * t)
    body = np.sin(2 * np.pi * (160 * np.exp(-9 * t) + 45) * t) * np.exp(-8 * t)
    return ((0.7 * crack + 0.7 * body) * vol).astype(np.float32)


def sfx_stamp(dur=0.26, vol=0.18) -> np.ndarray:
    rng = np.random.default_rng(13)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-12 * t) + 38) * t) * np.exp(-10 * t)
    click = rng.standard_normal(n) * np.exp(-45 * t) * 0.4
    return ((thud + click) * vol).astype(np.float32)


def sfx_clink(dur=0.24, vol=0.14) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    ring = 0.5 * np.sin(2 * np.pi * 2480 * t) + 0.35 * np.sin(2 * np.pi * 3710 * t) + 0.2 * np.sin(2 * np.pi * 5120 * t)
    return (ring * np.exp(-16 * t) * vol).astype(np.float32)


def build_pizzicato_bgm(n: int) -> np.ndarray:
    """Whisper-subtle (-31 dB) mischievous historical pizzicato strings so human voice stays 100% upfront."""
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
    note_len = int(0.22 * SR)
    nt = np.linspace(0, 0.22, note_len, endpoint=False)
    while cur_t < total_sec - 0.25:
        pos = int(cur_t * SR)
        f = pattern_hz[step_idx % len(pattern_hz)]
        pluck = (
            0.65 * np.sin(2 * np.pi * f * nt)
            + 0.25 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-18 * nt)
            + 0.10 * np.sin(2 * np.pi * 3 * f * nt) * np.exp(-28 * nt)
        ) * np.exp(-11.5 * nt)
        end = min(n, pos + note_len)
        bgm[pos:end] += pluck[: end - pos] * 0.022

        if step_idx % 4 == 0:
            bf = bass_hz[step_idx % len(bass_hz)]
            b_pluck = np.sin(2 * np.pi * bf * nt) * np.exp(-9.0 * nt)
            bgm[pos:end] += b_pluck[: end - pos] * 0.028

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
    beat_results = synthesize_episode_single_take(single_take_input, TEMP_DIR, "ep01_ww1_wrong_turn")

    cur_sec = 0.14
    scenes_out = []
    all_subs = []
    vo_segments = []

    for b, (samples, _) in zip(BEATS, beat_results):
        dur = len(samples) / SR
        start_sec = cur_sec
        end_sec = start_sec + dur
        vo_segments.append((start_sec, samples))

        weights = [max(3, len(re.sub(r"[^0-9A-Za-z\u0E00-\u0E7F]+", "", s))) for s in b["subs"]]
        total_w = float(sum(weights))
        sub_cursor = start_sec
        beat_subs = []
        for idx, (s_text, w) in enumerate(zip(b["subs"], weights)):
            s_dur = dur * (w / total_w)
            s_start = sub_cursor
            s_end = (end_sec + 0.05) if idx == len(b["subs"]) - 1 else (sub_cursor + s_dur)
            sub_item = {
                "text": s_text,
                "start": round(s_start, 3),
                "end": round(s_end, 3),
                "startFrame": int(round(s_start * FPS)),
                "endFrame": int(round(s_end * FPS)),
            }
            beat_subs.append(sub_item)
            all_subs.append(sub_item)
            sub_cursor = s_start + s_dur

        scene_end_with_gap = end_sec + b["gap_after"]
        scenes_out.append(
            {
                "id": b["id"],
                "scene": b["scene"],
                "start": round(start_sec, 3),
                "voEnd": round(end_sec, 3),
                "end": round(scene_end_with_gap, 3),
                "startFrame": int(round(start_sec * FPS)),
                "endFrame": int(round(scene_end_with_gap * FPS)),
                "durationInFrames": 1,
                "subs": beat_subs,
            }
        )
        cur_sec = scene_end_with_gap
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
    smap = {s["scene"]: s for s in scenes_out}

    s1 = smap["hook_wrong_turn"]
    mix_at(sfx_track, sfx_whoosh(), 0.05)
    mix_at(sfx_track, sfx_pop(300, 650), s1["subs"][2]["start"])
    mix_at(sfx_track, sfx_stamp(), s1["subs"][3]["start"])
    mix_at(sfx_track, sfx_boing(), s1["subs"][5]["start"])
    mix_at(sfx_track, sfx_pop(420, 820), s1["subs"][6]["start"])

    s2 = smap["rewind_1914_alliances"]
    mix_at(sfx_track, sfx_rewind(), max(0.0, s2["start"] - 0.06))
    mix_at(sfx_track, sfx_pop(280, 580), s2["subs"][2]["start"])
    mix_at(sfx_track, sfx_clink(), s2["subs"][3]["start"])
    mix_at(sfx_track, sfx_stamp(), s2["subs"][4]["start"])

    s3 = smap["sarajevo_bomb_fail"]
    mix_at(sfx_track, sfx_whoosh(), s3["start"])
    mix_at(sfx_track, sfx_boing(), s3["subs"][3]["start"] + 0.25)
    mix_at(sfx_track, sfx_boom(), s3["subs"][4]["start"])

    s4 = smap["cutaway_sandwich_shop"]
    mix_at(sfx_track, sfx_whoosh(), s4["start"])
    mix_at(sfx_track, sfx_pop(350, 720), s4["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), s4["subs"][3]["start"])
    mix_at(sfx_track, sfx_pop(450, 880), s4["subs"][4]["start"])
    mix_at(sfx_track, sfx_gunshot(), s4["voEnd"] - 0.18)

    s5 = smap["domino_chains"]
    mix_at(sfx_track, sfx_stamp(), s5["subs"][0]["start"])
    mix_at(sfx_track, sfx_clink(), s5["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(240, 520), s5["subs"][2]["start"])
    mix_at(sfx_track, sfx_clink(), s5["subs"][3]["start"])

    s6 = smap["belgium_treaty_world"]
    mix_at(sfx_track, sfx_whoosh(), s6["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), s6["subs"][2]["start"])
    mix_at(sfx_track, sfx_clink(), s6["subs"][3]["start"])
    mix_at(sfx_track, sfx_boom(), s6["subs"][4]["start"])

    s7 = smap["versailles_payoff"]
    mix_at(sfx_track, sfx_whoosh(), s7["start"])
    mix_at(sfx_track, sfx_stamp(), s7["subs"][2]["start"])
    mix_at(sfx_track, sfx_boing(), s7["subs"][3]["start"])
    mix_at(sfx_track, sfx_boom(), s7["subs"][5]["start"])

    bgm_track = build_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep01_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    audit_wav = TEMP_DIR / "audit_s3_s4_human.wav"
    a0 = int(s3["start"] * SR)
    a1 = min(len(pcm), int(s4["end"] * SR))
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[a0:a1].tobytes())

    timeline = {
        "episodeId": "ep01_ww1_wrong_turn",
        "title": "คนขับรถเลี้ยวผิดซอยแค่ครั้งเดียว... ลากทั้งโลกเข้าสู่สงครามโลกครั้งที่ 1 ได้ยังไง?",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"HUMAN EP01 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
