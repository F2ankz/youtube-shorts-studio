"""
Creates a custom Thai Human Storyteller persona via Gemini 3.8 Flash TTS Voice Design
and generates 3 audition WAV samples so the user can pick their favorite non-AI human voice!
"""

import base64
import json
from pathlib import Path
from google import genai
from thai_tts_articulator import VOICE_PROFILE_FILE, load_local_env

OUT_DIR = Path(r"d:\youtube short\world_tales\output\voice_samples")
SAMPLE_SCRIPT = (
    "เชื่อไหมครับว่า... <short pause> ครั้งหนึ่งในประวัติศาสตร์โลก <breath> "
    "ดอกทิวลิปแค่เพียงหัวเดียว กลับมีราคาแพงกว่าคฤหาสน์หรูริมคลองทั้งหลัง! "
    "<chuckle> แถมยังมีกะลาสีเรือเผลอหยิบมากินกับปลาเค็ม เพราะนึกว่าเป็นหัวหอมซะอย่างนั้น!"
)


def synth_sample(client, voice_id: str, style: str, out_wav: Path):
    content_block = {"type": "text", "text": SAMPLE_SCRIPT}
    if style:
        content_block["annotations"] = [{"type": "speech_metadata", "style": style}]
    inter = client.interactions.create(
        model="gemini-3.8-flash-tts",
        input=[{"type": "user_input", "content": [content_block]}],
        response_format={"type": "audio"},
        generation_config={"speech_config": [{"voice": voice_id}]},
    )
    out_wav.write_bytes(base64.b64decode(inter.output_audio.data))
    print(f"Saved sample: {out_wav} (voice={voice_id})")


def main():
    load_local_env()
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    client = genai.Client(http_options={"api_version": "v1beta"})

    # 1. Design a custom natural Thai YouTuber / Storyteller persona via Voice Design!
    created = client.voices.create(
        store=True,
        voice={
            "model": "gemini-3.8-flash-tts",
            "type": "prompted",
            "display_name": "Frank Thai World Storyteller",
            "gender": "male",
            "language_code": "th-TH",
            "prompted": {
                "input": (
                    "A charismatic 30-year-old native Thai male YouTuber and storyteller "
                    "with a warm, relaxed baritone voice, speaking natural conversational Thai "
                    "like telling an amazing story to a close friend, never stiff or robotic."
                )
            },
        },
    )
    custom_id = created.id
    print(f"Created custom Thai Voice Design ID: {custom_id}")

    # Default profile -> save custom human storyteller voice!
    VOICE_PROFILE_FILE.write_text(
        json.dumps(
            {
                "voice": custom_id,
                "display_name": "Frank Thai World Storyteller (Voice Design)",
                "baseline_style": "",
            },
            indent=2,
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    # Generate 3 distinct human voice samples on the exact same Thai script!
    synth_sample(client, custom_id, "", OUT_DIR / "01_custom_thai_youtuber.wav")
    synth_sample(
        client,
        "Puck",
        "casual, lively, conversational storytelling",
        OUT_DIR / "02_puck_energetic_storyteller.wav",
    )
    synth_sample(
        client,
        "Charon",
        "warm, deep, intriguing documentary narrator",
        OUT_DIR / "03_charon_deep_documentary.wav",
    )


if __name__ == "__main__":
    main()
