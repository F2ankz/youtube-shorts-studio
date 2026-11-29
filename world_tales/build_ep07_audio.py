import json
import math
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
TEMP_DIR = PROJ_DIR / "episodes" / "ep07_human_temp"
TIMELINE_JSON = PROJ_DIR / "src" / "ep07_timeline.json"

FPS = 30

BEATS = [
    {
        "id": "beat_01",
        "scene": "shot_01_smartphone_vs_apollo",
        "clauses": [
            {"text": "รู้ไหมครับว่า สมาร์ตโฟนที่คุณกำลังถือดูคลิปนี้อยู่...", "tts": "รู้ไหมครับว่า... สมาร์ตโฟนเครื่องเล็กๆ ที่คุณกำลังถือดูคลิปนี้อยู่"},
            {"text": "มีพลังประมวลผลแรงกว่าคอมพิวเตอร์ของยาน อะพอลโล 11", "tts": "มีพลังประมวลผลแรงกว่าคอมพิวเตอร์ทั้งลำ ของยานอะพอลโลสิบเอ็ด"},
            {"text": "ที่พามนุษย์ไปเหยียบดวงจันทร์ ถึงหลายล้านเท่า!", "tts": "ที่พามนุษย์ไปเหยียบดวงจันทร์ ถึงหลายล้านเท่าเลยครับ!"},
        ],
        "gap_after": 0.18,
    },
    {
        "id": "beat_02",
        "scene": "shot_02_twenty_seven_ton_hook",
        "clauses": [
            {"text": "ทั้งที่เมื่อ 80 ปีก่อน คอมพิวเตอร์ 1 เครื่อง หนักถึง 27 ตัน!", "tts": "<breath> ทั้งที่ย้อนไปแค่แปดสิบปีก่อน คอมพิวเตอร์เพียงเครื่องเดียว มีน้ำหนักถึง ยี่สิบเจ็ดตัน!"},
            {"text": "มนุษย์ย่อเครื่องจักรยักษ์เต็มห้อง ลงมาอยู่ในฝ่ามือได้อย่างไร?!", "tts": "มนุษย์เราย่อเครื่องจักรยักษ์เต็มห้อง ลงมาอยู่ในฝ่ามือได้ยังไง ไปดูกันครับ!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_03",
        "scene": "shot_03_ww2_turing_eniac",
        "clauses": [
            {"text": "จุดกำเนิดเริ่มขึ้นในสงครามโลกครั้งที่ 2 ช่วงปี ค.ศ. 1943–1945", "tts": "<breath> จุดกำเนิดเริ่มขึ้นในยุคสงครามโลกครั้งที่สอง ช่วงปี พันเก้าร้อยสี่สิบสาม ถึง พันเก้าร้อยสี่สิบห้า"},
            {"text": "อังกฤษสร้างเครื่องถอดรหัสลับ ส่วนสหรัฐฯ สร้างเครื่อง อีนิแอค!", "tts": "เมื่อ อลัน ทัวริง ที่อังกฤษสร้างเครื่องถอดรหัสลับ และสหรัฐอเมริกาสร้างเครื่อง อีนิแอค ขึ้นมาคำนวณวิถีกระสุนปืนใหญ่"},
            {"text": "ที่ต้องใช้ หลอดสุญญากาศ กว่า 17,000 หลอด ร้อนจัดและกินไฟทั้งเมือง!", "tts": "โดยต้องใช้หลอดแก้วสุญญากาศกว่า หมื่นเจ็ดพันหลอด จนเครื่องร้อนจัดและกินไฟแทบทั้งย่าน!"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_04",
        "scene": "shot_04_moth_first_bug_gag",
        "clauses": [
            {"text": "ค.ศ. 1947 • แสงไฟและความร้อนดึงดูด แมลงเม่า บินเข้าไปช็อตเครื่อง!", "tts": "<chuckle> แถมในปี พันเก้าร้อยสี่สิบเจ็ด แสงไฟและความร้อนของเครื่อง ดันล่อให้แมลงเม่าบินเข้าไปติดในวงจรจนเครื่องพัง!"},
            {"text": "ทีมวิศวกรจึงคีบซากแมลงแปะลงสมุดบันทึก...", "tts": "ทีมวิศวกรเลยคีบซากแมลงตัวนั้น แปะเทปลงในสมุดรายงาน..."},
            {"text": "กลายเป็นที่มาของคำว่า บั๊กคอมพิวเตอร์ ที่เราพูดติดปากจนถึงทุกวันนี้!", "tts": "จนกลายเป็นที่มาของคำว่า บั๊กคอมพิวเตอร์ ที่พวกเราพูดติดปากกันมาถึงทุกวันนี้เลยครับ!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_05",
        "scene": "shot_05_transistor_silicon_valley",
        "clauses": [
            {"text": "จุดเปลี่ยนโลกเกิดขึ้นเมื่อนักวิทยาศาสตร์ประดิษฐ์ ทรานซิสเตอร์!", "tts": "<breath> จุดเปลี่ยนโลกครั้งใหญ่ เกิดขึ้นเมื่อนักวิทยาศาสตร์ประดิษฐ์ ทรานซิสเตอร์ มาแทนหลอดแก้วเทอะทะ"},
            {"text": "และย่อส่วนวงจรนับพันชิ้น ลงบนแผ่นทรายซิลิคอนจิ๋ว!", "tts": "ก่อนจะย่อส่วนวงจรนับพันชิ้น ลงบนแผ่นซิลิคอนขนาดเท่าปลายเล็บ!"},
            {"text": "ก่อกำเนิดหุบเขาเทคโนโลยี ซิลิคอนแวลลีย์ ในแคลิฟอร์เนีย!", "tts": "จนกลายเป็นจุดกำเนิดของ ซิลิคอนแวลลีย์ ในรัฐแคลิฟอร์เนียนั่นเองครับ"},
        ],
        "gap_after": 0.20,
    },
    {
        "id": "beat_06",
        "scene": "shot_06_apollo_70kb_moon",
        "clauses": [
            {"text": "ค.ศ. 1969 • ไมโครชิปยุคแรกพา อะพอลโล 11 ไปลงดวงจันทร์!", "tts": "<breath> พอถึงปี พันเก้าร้อยหกสิบเก้า ไมโครชิปยุคแรก ก็พายานอะพอลโลสิบเอ็ด ไปลงจอดบนดวงจันทร์ได้สำเร็จ!"},
            {"text": "ด้วยความจุหน่วยความจำแค่ 70 กิโลไบต์ น้อยกว่ารูปมือถือ 1 รูป!", "tts": "ทั้งที่คอมพิวเตอร์บนยาน มีความจุแค่ เจ็ดสิบกิโลไบต์ น้อยกว่ารูปถ่ายในมือถือหนึ่งรูปเป็นหมื่นเท่า!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_07",
        "scene": "shot_07_garage_pc_revolution",
        "clauses": [
            {"text": "ยุค 1970–1980 • จากโรงจอดรถเล็กๆ สู่คอมพิวเตอร์ประจำบ้าน!", "tts": "<breath> เข้าสู่ยุค พันเก้าร้อยเจ็ดสิบ ถึง แปดสิบ... ท่ามกลางคำปรามาสของบริษัทยักษ์ใหญ่ว่า ใครจะอยากเอาคอมพิวเตอร์ไปไว้ในบ้าน?!"},
            {"text": "คนหนุ่มสาวกลับสร้าง คอมพิวเตอร์ส่วนบุคคล เปลี่ยนโต๊ะทำงานทั่วโลก!", "tts": "นักประดิษฐ์รุ่นใหม่ในโรงจอดรถ กลับสร้าง คอมพิวเตอร์ตั้งโต๊ะส่วนบุคคล จนเข้าไปอยู่ในบ้านและออฟฟิศทั่วโลก!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_08",
        "scene": "shot_08_internet_and_smartphone",
        "clauses": [
            {"text": "ยุค 1990 • สายเคเบิลอินเทอร์เน็ตใต้น้ำ เชื่อมคอมพิวเตอร์ทั้งโลกเข้าด้วยกัน!", "tts": "<breath> พอถึงยุคเก้าศูนย์ เครือข่ายอินเทอร์เน็ตก็เชื่อมคอมพิวเตอร์ทุกทวีปเข้าด้วยกัน"},
            {"text": "และปี ค.ศ. 2007 • การมาถึงของ สมาร์ตโฟนจอสัมผัส...", "tts": "ก่อนที่ในปี สองพันเจ็ด การเปิดตัวของสมาร์ตโฟนจอสัมผัส..."},
            {"text": "จะหลอมรวมคอมพิวเตอร์ กล้อง และอินเทอร์เน็ต ไว้ในกระเป๋ากางเกง!", "tts": "จะหลอมรวมทั้งคอมพิวเตอร์ กล้องถ่ายรูป และอินเทอร์เน็ต มาไว้ในกระเป๋ากางเกงของเราทุกคน!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_09",
        "scene": "shot_09_taiwan_nanometer_ai",
        "clauses": [
            {"text": "ปัจจุบัน ชิปแค่ 1 ตัว อัดแน่นทรานซิสเตอร์ระดับนาโนเมตรกว่าหมื่นล้านชิ้น!", "tts": "<breath> มาถึงวันนี้ ชิปขนาดจิ๋วแค่ตัวเดียว อัดแน่นทรานซิสเตอร์ระดับนาโนเมตรไว้หลายหมื่นล้านชิ้น เล็กยิ่งกว่าไวรัสซะอีก!"},
            {"text": "โดยกว่า 90% ของชิปที่ล้ำที่สุดในโลก ผลิตบนเกาะเล็กๆ อย่าง ไต้หวัน!", "tts": "โดยกว่าเก้าสิบเปอร์เซ็นต์ ของชิปเอไอที่ล้ำที่สุดในโลก ล้วนผลิตขึ้นบนเกาะเล็กๆ อย่าง ไต้หวัน จนกลายเป็นหัวใจยุทธศาสตร์โลก!"},
        ],
        "gap_after": 0.22,
    },
    {
        "id": "beat_10",
        "scene": "shot_10_eighty_years_future_payoff",
        "clauses": [
            {"text": "จากตู้เหล็ก 27 ตันในห้องแล็บ สู่สมองกล AI อัจฉริยะในมือคุณ", "tts": "<breath> จากตู้เหล็กยี่สิบเจ็ดตันในวันนั้น สู่สมองกลเอไออัจฉริยะในมือคุณวันนี้"},
            {"text": "ทั้งหมดนี้ใช้เวลาเดินทางเพียงแค่ 80 ปี หรือชั่วอายุคนเดียวเท่านั้น!", "tts": "ทั้งหมดนี้ ใช้เวลาเดินทางเพียงแค่แปดสิบปี หรือชั่วอายุคนเดียวเท่านั้นเองครับ!"},
            {"text": "ลองจินตนาการดูสิครับว่า อีก 20 ปีข้างหน้า... โลกจะไปไกลขนาดไหน!", "tts": "ลองจินตนาการดูสิครับว่า อีกยี่สิบปีข้างหน้า... คอมพิวเตอร์จะพาโลกเราไปไกลขนาดไหน!"},
        ],
        "gap_after": 0.45,
    },
]


def sfx_pop(freq0=350.0, freq1=740.0, dur=0.085, vol=0.12) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    phase = 2 * np.pi * (freq0 * t + 0.5 * (freq1 - freq0) * (t ** 2) / dur)
    return (np.sin(phase) * np.sin(np.pi * t / dur) * np.exp(-14 * t) * vol).astype(np.float32)


def sfx_whoosh(dur=0.25, vol=0.09) -> np.ndarray:
    rng = np.random.default_rng(42)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    smooth = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(18) / 18, mode="same")
    sweep = np.sin(2 * np.pi * (160 + 290 * (t / dur)) * t) * 0.35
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


def sfx_digital_bleep(dur=0.22, vol=0.11) -> np.ndarray:
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    b1 = np.sin(2 * np.pi * 1046.5 * t) * (t < 0.10)
    b2 = np.sin(2 * np.pi * 1568.0 * t) * (t >= 0.10) * np.exp(-14 * np.maximum(0, t - 0.10))
    return ((b1 * 0.6 + b2 * 0.8) * vol).astype(np.float32)


def sfx_stamp(dur=0.26, vol=0.14) -> np.ndarray:
    rng = np.random.default_rng(13)
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-12 * t) + 38) * t) * np.exp(-10 * t)
    click = rng.standard_normal(n) * np.exp(-45 * t) * 0.4
    return ((thud + click) * vol).astype(np.float32)


def build_tech_pulse_bgm(n: int) -> np.ndarray:
    """Warm futuristic synth-pluck progression in D-minor / F-major (Dm -> Bb -> F -> C) kept subtle (~ -35 dB)."""
    total_sec = n / SR
    bgm = np.zeros(n, dtype=np.float32)
    bpm = 122.0
    step_sec = (60.0 / bpm) / 2.0
    pattern_hz = [
        293.66, 349.23, 440.00, 587.33, 440.00, 349.23, 440.00, 293.66,
        233.08, 293.66, 349.23, 466.16, 349.23, 293.66, 349.23, 233.08,
        349.23, 440.00, 523.25, 698.46, 523.25, 440.00, 523.25, 349.23,
        261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 392.00, 261.63,
    ]
    bass_hz = [146.83] * 8 + [116.54] * 8 + [174.61] * 8 + [130.81] * 8

    step_idx = 0
    cur_t = 0.0
    note_len = int(0.19 * SR)
    nt = np.linspace(0, 0.19, note_len, endpoint=False)
    while cur_t < total_sec - 0.25:
        pos = int(cur_t * SR)
        f = pattern_hz[step_idx % len(pattern_hz)]
        pluck = (
            0.64 * np.sin(2 * np.pi * f * nt)
            + 0.22 * np.sin(2 * np.pi * 2 * f * nt) * np.exp(-17 * nt)
        ) * np.exp(-13.5 * nt)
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

    beat_results = synthesize_episode_single_take(BEATS, TEMP_DIR, "ep07_computer_evolution")

    for b, (beat_samples, rel_bounds) in zip(BEATS, beat_results):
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

    mix_at(sfx_track, sfx_digital_bleep(), 0.12)
    mix_at(sfx_track, sfx_whoosh(), sm["shot_01_smartphone_vs_apollo"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_02_twenty_seven_ton_hook"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(380, 780), sm["shot_02_twenty_seven_ton_hook"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_rewind(), max(0.0, sm["shot_03_ww2_turing_eniac"]["start"] - 0.04))
    mix_at(sfx_track, sfx_stamp(), sm["shot_03_ww2_turing_eniac"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_boing(), sm["shot_04_moth_first_bug_gag"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(420, 840), sm["shot_04_moth_first_bug_gag"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_digital_bleep(), sm["shot_05_transistor_silicon_valley"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_pop(440, 880), sm["shot_05_transistor_silicon_valley"]["subs"][2]["start"])

    mix_at(sfx_track, sfx_whoosh(), sm["shot_06_apollo_70kb_moon"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_boing(), sm["shot_06_apollo_70kb_moon"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_digital_bleep(), sm["shot_07_garage_pc_revolution"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_whoosh(), sm["shot_08_internet_and_smartphone"]["subs"][0]["start"])
    mix_at(sfx_track, sfx_digital_bleep(), sm["shot_08_internet_and_smartphone"]["subs"][1]["start"])

    mix_at(sfx_track, sfx_pop(460, 920), sm["shot_09_taiwan_nanometer_ai"]["subs"][1]["start"])
    mix_at(sfx_track, sfx_stamp(), sm["shot_10_eighty_years_future_payoff"]["subs"][1]["start"])

    bgm_track = build_tech_pulse_bgm(total_samples)
    left = vo_track + sfx_track * 0.72 + bgm_track
    right = vo_track + np.roll(sfx_track, 18) * 0.72 + np.roll(bgm_track, 36) * 0.95
    stereo = np.stack([left, right], axis=1)
    peak = np.max(np.abs(stereo))
    if peak > 0.92:
        stereo = stereo * (0.90 / peak)

    master_wav = AUDIO_DIR / "ep07_computer_evolution_master.wav"
    pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())

    s3_start = int(sm["shot_03_ww2_turing_eniac"]["start"] * SR)
    s6_end = min(len(stereo), int(sm["shot_06_apollo_70kb_moon"]["end"] * SR))
    audit_wav = TEMP_DIR / "audit_s3_s6_human.wav"
    with wave.open(str(audit_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm[s3_start:s6_end].tobytes())

    timeline = {
        "episodeId": "ep07_computer_evolution",
        "title": "จากเครื่องจักรยักษ์ 27 ตัน สู่ชิปในฝ่ามือที่แรงกว่ายานอะพอลโล 11 ล้านเท่า!",
        "fps": FPS,
        "width": 1080,
        "height": 1920,
        "totalSeconds": round(total_frames / FPS, 3),
        "totalFrames": total_frames,
        "scenes": scenes_out,
        "subtitles": all_subs,
    }
    TIMELINE_JSON.write_text(json.dumps(timeline, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"HUMAN EP07 Master audio: {master_wav} ({total_frames / FPS:.2f}s, {total_frames} frames @ {FPS}fps)")


if __name__ == "__main__":
    main()
