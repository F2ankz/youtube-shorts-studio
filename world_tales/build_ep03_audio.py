import json
import math
import wave
from pathlib import Path

import numpy as np
from thai_tts_articulator import SR, detect_engine, synthesize_clause

PROJ_DIR = Path(__file__).resolve().parent
AUDIO_DIR = PROJ_DIR / "public" / "audio"
TEMP_DIR = PROJ_DIR / "episodes" / "ep03_clear_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep03_timeline.json"

FPS = 30
EDGE_VOICE = "th-TH-NiwatNeural"
EDGE_RATE = "-4%"

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_language_paradox",
        "clauses": [
            {"text": "เคยสงสัยไหมครับว่า ทำไมเกือบทั้งอเมริกาใต้", "tts": "เคยสงสัยไหมครับว่า... ทำไมเกือบทั้งทวีป อะเม-ริกาใต้"},
            {"text": "ถึงพูดภาษาสเปนกันแทบทุกประเทศ", "tts": "ถึงพูดภาษาสเปนกัน แทบทุกประเทศ"},
            {"text": "ยกเว้นยักษ์ใหญ่อย่าง บราซิล ที่พูดโปรตุเกส!", "tts": "ยกเว้นประเทศยักษ์ใหญ่อย่าง บราซิล ที่พูดภาษาโปรตุเกส"},
        ],
        "gap_after": 0.16,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_ruler_hook",
        "clauses": [
            {"text": "ทั้งหมดนี้เกิดจากการที่ สเปนกับโปรตุเกส", "tts": "ทั้งหมดนี้ เกิดจากการที่ สเปนกับโปรตุเกส"},
            {"text": "ขีดเส้นผ่าครึ่งโลกแบ่งกันแค่ 2 ประเทศ!", "tts": "เอาไม้บรรทัด มาขีดเส้นผ่าครึ่งโลก แบ่งกันแค่สองประเทศ"},
            {"text": "โดยไม่รู้ด้วยซ้ำ... ว่ามีทวีปซ่อนอยู่ตรงนั้น!", "tts": "โดยที่ไม่รู้ด้วยซ้ำ ว่ามีทวีปซ่อนอยู่ตรงนั้น"},
        ],
        "gap_after": 0.24,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_rewind_spice_blockade",
        "clauses": [
            {"text": "แต่เรื่องทั้งหมดต้องย้อนไปในยุคสำรวจทะเล", "tts": "แต่เรื่องทั้งหมด ต้องย้อนกลับไป ในยุคสำรวจทางทะเล"},
            {"text": "ยุโรปต้องการเครื่องเทศล้ำค่าจากเอเชีย", "tts": "ตอนนั้น ชาวยุโรป ต้องการเครื่องเทศล้ำค่า จากทวีปเอเชีย"},
            {"text": "แต่จักรวรรดิออตโตมัน ปิดทางและเก็บภาษีโหด!", "tts": "แต่จักรวรรดิ ออตโตมัน ดันปิดเส้นทางบก และเก็บภาษีแพงมหาโหด"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_portugal_vs_columbus",
        "clauses": [
            {"text": "โปรตุเกสจึงแล่นเรืออ้อมแอฟริกาไปทางตะวันออก", "tts": "โปรตุเกส จึงส่งกองเรือ อ้อมทวีปแอฟริกา ไปทางทิศตะวันออก"},
            {"text": "ค.ศ. 1492 • โคลัมบัสแห่งสเปน แล่นไปทางตะวันตก", "tts": "ส่วนในปี พันสี่ร้อยเก้าสิบสอง... โคลัมบัส แห่งสเปน เลือกแล่นเรือมุ่งหน้าไปทางตะวันตก"},
            {"text": "แล้วไปชนหมู่เกาะแคริบเบียน แต่คิดว่าเป็นอินเดีย!", "tts": "แล้วไปชนเข้ากับหมู่เกาะแคริบเบียน... แต่ดันเข้าใจผิด คิดว่าเป็นอินเดีย"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_pope_mediates",
        "clauses": [
            {"text": "พอโคลัมบัสกลับมา โปรตุเกสก็โวยวายทันที!", "tts": "แต่พอโคลัมบัสกลับมา โปรตุเกสก็โวยวายทันที ว่าดินแดนนั้นเป็นของตัวเอง"},
            {"text": "หวิดเกิดสงครามใหญ่ ทั้งคู่จึงไปหาพระสันตะปาปา", "tts": "เมื่อหวิดจะเกิดสงครามใหญ่ ทั้งคู่จึงต้องไปพึ่ง พระสันตะปาปา ให้ช่วยตัดสิน"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_tordesillas_line",
        "clauses": [
            {"text": "ค.ศ. 1494 • สนธิสัญญาทอร์เดซิญาส", "tts": "จนเกิดเป็น สนธิสัญญา ทอร์เดซียา ในปี พันสี่ร้อยเก้าสิบสี่"},
            {"text": "ขีดเส้นผ่ากลางมหาสมุทรแอตแลนติก!", "tts": "ด้วยการขีดเส้นตรง ผ่ากลางมหาสมุทรแอตแลนติก จากขั้วโลกเหนือ ยาวไปจนถึงขั้วโลกใต้"},
            {"text": "ดินแดนใหม่ฝั่งตะวันตกทั้งหมด เป็นของสเปน", "tts": "ดินแดนที่ค้นพบใหม่ ทางฝั่งตะวันตกทั้งหมด ให้เป็นของสเปน"},
            {"text": "ส่วนฝั่งตะวันออกทั้งหมด เป็นของโปรตุเกส", "tts": "ส่วนทางฝั่งตะวันออกทั้งหมด ให้เป็นของโปรตุเกส"},
            {"text": "โดยไม่ถามอังกฤษกับฝรั่งเศสสักคำ!", "tts": "โดยไม่หันไปถาม อังกฤษกับฝรั่งเศส เลยแม้แต่คำเดียว"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_portugal_nudges_line",
        "clauses": [
            {"text": "แต่จุดพีคอยู่ที่ตอนเจรจาต่อรอง!", "tts": "แต่จุดหักมุมที่แสบที่สุด อยู่ที่ตอนเจรจาต่อรอง"},
            {"text": "โปรตุเกสขอขยับเส้นไปทางตะวันตกอีกนิดเดียว", "tts": "โปรตุเกส ขอให้ขยับเส้นแบ่ง ไปทางทิศตะวันตก อีกเพียงนิดเดียว"},
            {"text": "สเปนเห็นว่าเป็นแค่ทะเลว่างเปล่า จึงยอมตกลง!", "tts": "สเปนเข้าใจว่า แถวนั้นมีแต่น้ำทะเลว่างเปล่า จึงยอมตกลงแบบไม่คิดอะไร"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_cabral_brazil_1500",
        "clauses": [
            {"text": "6 ปีต่อมา ค.ศ. 1500 • กองเรือของ เปโดร กาบรัล", "tts": "แต่หกปีต่อมา ในปี พันห้าร้อย... กองเรือโปรตุเกส ของ เปโดร คาบรัล"},
            {"text": "ถูกลมพัดออกนอกเส้นทาง ไปขึ้นฝั่งที่ชายหาดลึกลับ!", "tts": "ถูกลมพัดออกนอกเส้นทาง จนไปเจอกับชายหาดลึกลับ แห่งหนึ่ง"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_bulge_inside_line",
        "clauses": [
            {"text": "และเมื่อกางแผนที่ดู... ทุกคนก็ต้องตกตะลึง!", "tts": "และเมื่อกางแผนที่ดู ทุกคนก็ต้องตกตะลึง"},
            {"text": "เพราะปลายทวีปอเมริกาใต้ ยื่นล้ำเข้ามาในเส้นพอดีเป๊ะ!", "tts": "เพราะปลายทวีป อะเม-ริกาใต้ ดันยื่นล้ำเข้ามา ในฝั่งของโปรตุเกส พอดีเป๊ะ"},
            {"text": "สเปนพูดไม่ออก เพราะเซ็นสัญญาไปแล้ว!", "tts": "ทำเอาสเปนพูดไม่ออก เพราะตัวเองดันเซ็นสัญญาไปแล้ว"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_brazil_giant_payoff",
        "clauses": [
            {"text": "จากติ่งชายฝั่งเล็กๆ ขยายลึกเข้าสู่ป่าแอมะซอน", "tts": "จากติ่งชายฝั่งเล็กๆ ในวันนั้น โปรตุเกสก็ค่อยๆ ขยายอาณาเขต ลึกเข้าไปในป่า แอมะซอน"},
            {"text": "จนกลายเป็นประเทศ บราซิล ที่ใหญ่เกือบครึ่งทวีป", "tts": "จนกลายเป็นประเทศ บราซิล ที่ใหญ่โตเกือบครึ่งทวีป"},
            {"text": "และพูดภาษาโปรตุเกส อยู่ประเทศเดียวมาจนถึงทุกวันนี้!", "tts": "และพูดภาษาโปรตุเกส อยู่เพียงประเทศเดียว มาจนถึงทุกวันนี้"},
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


def sfx_slice(dur=0.28, vol=0.17) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    swish = np.sin(2 * np.pi * (1800 - 1200 * (t / dur)) * t) * np.exp(-12 * t)
    return (swish * vol).astype(np.float32)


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
    bpm = 116.0
    step_sec = (60.0 / bpm) / 2.0
    # Iberian/Maritime D-minor progression (Dm -> Gm -> A7 -> Dm)
    pattern_hz = [
        293.66, 349.23, 440.00, 349.23, 293.66, 440.00, 392.00, 349.23,
        392.00, 466.16, 587.33, 466.16, 392.00, 587.33, 523.25, 466.16,
        329.63, 415.30, 493.88, 440.00, 329.63, 440.00, 415.30, 329.63,
        293.66, 349.23, 440.00, 587.33, 440.00, 349.23, 329.63, 293.66,
    ]
    bass_hz = [146.83] * 8 + [196.00] * 8 + [110.00] * 8 + [146.83] * 8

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
        bgm[pos:end] += pluck[: end - pos] * 0.025
        if step_idx % 4 == 0:
            bf = bass_hz[step_idx % len(bass_hz)]
            bgm[pos:end] += (np.sin(2 * np.pi * bf * nt) * np.exp(-9.0 * nt))[: end - pos] * 0.032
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
    print(f"Using TTS Engine: {detect_engine()} (voice={EDGE_VOICE}, rate={EDGE_RATE})")

    cur_sec = 0.14
    clause_breath_sec = 0.13
    scenes_out = []
    all_subs = []
    vo_segments = []

    for b in BEATS:
        scene_start = cur_sec
        beat_subs = []
        for c_idx, clause in enumerate(b["clauses"]):
            cid = f"{b['id']}_c{c_idx:02d}"
            samples = synthesize_clause(
                clause["tts"],
                TEMP_DIR,
                cid,
                edge_voice=EDGE_VOICE,
                edge_rate=EDGE_RATE,
            )
            dur = len(samples) / SR
            c_start = cur_sec
            c_end = c_start + dur
            vo_segments.append((c_start, samples))

            sub_end = c_end + (clause_breath_sec if c_idx < len(b["clauses"]) - 1 else 0.06)
            sub_item = {
                "text": clause["text"],
                "start": round(c_start, 3),
                "end": round(sub_end, 3),
                "startFrame": int(round(c_start * FPS)),
                "endFrame": int(round(sub_end * FPS)),
            }
            beat_subs.append(sub_item)
            all_subs.append(sub_item)
            cur_sec = c_end + (clause_breath_sec if c_idx < len(b["clauses"]) - 1 else 0.0)

        vo_end = cur_sec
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

    for i in range(len(scenes_out)):
        scenes_out[i]["startFrame"] = 0 if i == 0 else scenes_out[i - 1]["endFrame"]
        scenes_out[i]["durationInFrames"] = scenes_out[i]["endFrame"] - scenes_out[i]["startFrame"]

    total_frames = scenes_out[-1]["endFrame"]
    total_sec = total_frames / FPS + 0.15
    total_samples = int(math.ceil(total_sec * SR))

    vo_track = np.zeros(total_samples, dtype=np.float32)
    for start_sec, samples in vo_segments:
        mix_at(vo_track, samples * 1.24, start_sec)

    sfx_track = np.zeros(total_samples, dtype=np.float32)
    sm = {s["scene"]: s for s in scenes_out}

    mix_at(sfx_track, sfx_pop(320, 660), 0.12)
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_01_language_paradox"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_slice(), sm["shot_02_ruler_hook"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_02_ruler_hook"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_rewind_spice_blockade"]["start"] - 0.04))
    mix_at(sfx_track, sfx_stamp(), sm["shot_03_rewind_spice_blockade"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_portugal_vs_columbus"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_04_portugal_vs_columbus"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(380, 760), sm["shot_04_portugal_vs_columbus"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_stamp(), sm["shot_05_pope_mediates"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(340, 700), sm["shot_05_pope_mediates"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_slice(), sm["shot_06_tordesillas_line"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(300, 600), sm["shot_06_tordesillas_line"]["subs"][2]["start"])
    mix_at(sfx_track, sfx_pop(360, 720), sm["shot_06_tordesillas_line"]["subs"][3]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_06_tordesillas_line"]["subs"][4]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_07_portugal_nudges_line"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_pop(450, 820), sm["shot_07_portugal_nudges_line"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_08_cabral_brazil_1500"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(350, 710), sm["shot_08_cabral_brazil_1500"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_slice(), sm["shot_09_bulge_inside_line"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_09_bulge_inside_line"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_10_brazil_giant_payoff"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_brazil_giant_payoff"]["subs"][2]["start"])

    bgm_track = build_pizzicato_bgm(total_samples)
    left = vo_track + sfx_track * 0.75 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.75 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep03_tordesillas_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    # Save audit clip covering Shot 6 (Tordesillas 1494) & Shot 8 (Cabral 1500) for mandatory ear-check!
    s6_start = int(sm["shot_06_tordesillas_line"]["start"] * SR)
    s8_end = min(len(stereo), int(sm["shot_08_cabral_brazil_1500"]["end"] * SR))
    audit_wav = TEMP_DIR / "audit_s6_s8_master.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s6_start:s8_end].tobytes())

    timeline = {
        "episodeId": "ep03_tordesillas_line",
        "title": "ทำไมทั้งอเมริกาใต้พูดสเปน... ยกเว้นบราซิล?! เส้นผ่าครึ่งโลก ค.ศ. 1494",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"CLEAR EP03 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")
    for s in scenes_out:
        print(f"  {s['id']} ({s['scene']}): {s['start']:.2f}s -> {s['end']:.2f}s ({s['durationInFrames']} frames)")


if __name__ == "__main__":
    main()
