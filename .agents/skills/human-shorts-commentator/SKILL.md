---
name: human-shorts-commentator
description: Turn viral sports or reaction clips into crisp 1080x1920 HD YouTube Shorts with continuous original-clip flow, authentic human single-take commentary (Gemini 3.8 Flash TTS Voice Design), verbatim word-level captions (Gemini 3.5 Transcribe), zero distracting red circles, and whisper-soft studio BGM.
---

# Human Shorts Commentator Skill

Use this skill when narrating over existing viral clips (such as football highlights, sports moments, or press conferences) where viewers want **the uninterrupted original video** paired with **a genuinely human-sounding storyteller voice** and **ultra-subtle background audio**.

## Core Principles

1. **Continuous Original Clip (No Choppy Filler Cuts)**
   - Keep the viewer locked onto the actual viral clip from start to finish instead of cutting away to unrelated stock/highlight clips.
   - Strip external meme headers, Twitter/X handles, or white/black letterbox bars by cropping strictly to the active video ROI `(x0, y0, x1, y1)` with a 4–6px inward margin.
   - Upscale the active ROI to `1080px` width using `INTER_LANCZOS4` + light luminance unsharp mask (`amount=0.42, sigma=1.1`), composited over a darkened (`0.22x`), Gaussian-blurred ambient backdrop (`1080x1920 @ 30fps`, direct FFmpeg H.264 `-crf 17 -preset slow -movflags +faststart`).
   - **Natural Duration Matching:**
     - When `0.84 <= clip_dur / vo_dur <= 1.18`: gently rate-match the continuous clip to fit the voiceover (`vo_dur + 0.35s`).
     - When `clip_dur < 0.84 * vo_dur` (short `6s–12s` clips): play `100%` of the original clip at `1.0x` real-time speed first, then transition seamlessly into a `0.50x–0.58x` slightly zoomed (`1.10x`) **instant slow-motion replay** of the climax window so the human commentary finishes naturally without filler footage.

2. **Zero Red Circles or Cluttered HUDs**
   - Never draw red circles, arrows, or giant center-screen banners over the action. Let the footage speak for itself while the voiceover guides the viewer's eye.

3. **Single-Take Human Voiceover (`gemini-3.8-flash-tts` + Voice Design)**
   - Synthesize the **entire 13s–24s script in ONE single continuous API call** using a persistent custom `voice_id` created via Gemini Voice Design (`d:\youtube short\football_v4\english_voice_profile.json`). Stitching separate per-sentence clips creates robotic cadence resets—single-take synthesis preserves natural breath groups and pitch arcs.
   - Write how a real friend talks watching a match—contractions (`watch right here`, `he didn't even look`, `and look at his face`), micro-reactions, and inline vocal tags (`<short pause>`, `<breath>`, `<chuckle>`).
   - Apply warm broadcast mic EQ (`GEMINI_NATURAL_AF`):
     `highpass=f=75,equalizer=f=240:t=q:w=1.2:g=-1.4,equalizer=f=3800:t=q:w=1.1:g=1.5,acompressor=threshold=-18dB:ratio=2.0:attack=12:release=120:makeup=1.6`
   - Space TTS requests `4.5s–6.0s` apart to respect rate limits, with exponential backoff on HTTP 429.

4. **Millisecond Word-Sync Captions (`gemini-3.5-transcribe`)**
   - Pass the final mastered `.wav` to `gemini-3.5-transcribe` with:
     `generation_config.transcription_config.mode = {"type": "verbatim", "timestamp_granularities": ["word"]}`
   - Read word timings from `steps[0].content[0].annotations` (`type == "word_info"`) and group into clean `2–3 word` pop-up chunks in the lower safe zone (`y ~ 1520` on `1920px`) so captions never obscure players on the pitch.

5. **Whisper-Soft Background Bed (`-29 dB` Under Voice)**
   - Mute copyrighted TikTok/pop music from the source video.
   - Mix a subtle instrumental bed at **`rms ~ 0.0075` (`~ -29 dB` to `-31 dB` below voiceover)** with gentle sidechain ducking while speaking, and **zero synthetic whoosh/chime SFX**.
