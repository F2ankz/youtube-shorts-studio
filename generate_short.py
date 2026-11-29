import asyncio
import json
import math
import os
import subprocess
import sys
import wave
from pathlib import Path

import cv2
import edge_tts
import imageio_ffmpeg
import numpy as np
import requests
from PIL import Image, ImageDraw, ImageFont

WORKSPACE_DIR = Path(r"d:\youtube short")
ASSETS_DIR = WORKSPACE_DIR / "assets"
OUTPUT_DIR = WORKSPACE_DIR / "output"
TEMP_DIR = WORKSPACE_DIR / "temp"
HISTORY_FILE = WORKSPACE_DIR / "posted_history.json"

WIDTH = 1080
HEIGHT = 1920
FPS = 30
SAMPLE_RATE = 44100


_FONT_CACHE: dict[int, ImageFont.FreeTypeFont] = {}
_WORD_OVERLAY_CACHE: dict[tuple, tuple[np.ndarray, np.ndarray]] = {}
_BADGE_OVERLAY_CACHE: dict[tuple, tuple[np.ndarray, np.ndarray]] = {}


def trim_pillarbox_borders(raw_bgr: np.ndarray) -> np.ndarray:
    """Trims uniform dark letterbox/pillarbox margins (up to 16% per edge) on horizontal/square archival images/clips only."""
    if raw_bgr is None or raw_bgr.size == 0:
        return raw_bgr
    h, w = raw_bgr.shape[:2]
    if h < 120 or w < 120 or (w / max(1, h)) <= 0.78:
        return raw_bgr
    gray = cv2.cvtColor(raw_bgr, cv2.COLOR_BGR2GRAY)
    col_mean = gray.mean(axis=0)
    row_mean = gray.mean(axis=1)
    max_x = int(w * 0.16)
    max_y = int(h * 0.16)
    x0, x1 = 0, w
    y0, y1 = 0, h
    while x0 < max_x and col_mean[x0] < 16:
        x0 += 1
    while (w - x1) < max_x and col_mean[x1 - 1] < 16:
        x1 -= 1
    while y0 < max_y and row_mean[y0] < 16:
        y0 += 1
    while (h - y1) < max_y and row_mean[y1 - 1] < 16:
        y1 -= 1
    if (x1 - x0) >= int(w * 0.65) and (y1 - y0) >= int(h * 0.65):
        return raw_bgr[y0:y1, x0:x1]
    return raw_bgr


def group_short_words(words: list[dict]) -> list[dict]:
    """Merges tiny connector words (a, the, to, in, of, an, on, at, by, for, no, he, it, is) with the next short word for smoother Shorts readability."""
    if not words:
        return words
    connectors = {"a", "an", "the", "to", "in", "on", "at", "of", "by", "for", "no", "he", "it", "is", "my", "his", "one", "two"}
    grouped = []
    i = 0
    while i < len(words):
        cur = dict(words[i])
        clean_cur = cur["word"].strip(".,!?\"'—-").lower()
        if (
            i + 1 < len(words)
            and clean_cur in connectors
            and not cur["word"].endswith((".", ",", "!", "?", "—"))
            and (words[i + 1]["start"] - cur["end"]) < 0.12
            and len(cur["word"]) + 1 + len(words[i + 1]["word"]) <= 13
        ):
            nxt = words[i + 1]
            cur["word"] = f"{cur['word']} {nxt['word']}"
            cur["end"] = nxt["end"]
            grouped.append(cur)
            i += 2
        else:
            grouped.append(cur)
            i += 1
    return grouped


def get_caption_font(size: int = 86) -> ImageFont.FreeTypeFont:
    """Clean geometric sans-serif bold font matching @true.touchdown's center captions (cached in memory)."""
    if size in _FONT_CACHE:
        return _FONT_CACHE[size]
    candidates = [
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\calibrib.ttf",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                f = ImageFont.truetype(path, size)
                _FONT_CACHE[size] = f
                return f
            except Exception:
                pass
    f = ImageFont.load_default()
    _FONT_CACHE[size] = f
    return f


async def synthesize_scene_with_word_timings(
    text: str, voice: str, rate: str, pitch: str, mp3_path: Path, wav_path: Path, ffmpeg_exe: str
) -> list[dict]:
    word_timings = []
    # Newer Conversation neural voices (like AndrewNeural) can fail when an explicit +0Hz pitch tag is injected or on transient websocket drops.
    candidate_voices = [voice]
    for fb in ("en-US-AndrewNeural", "en-US-BrianNeural", "en-US-GuyNeural"):
        if fb not in candidate_voices:
            candidate_voices.append(fb)

    last_err = None
    expected_words = max(1, len(text.split()))
    tts_text = text.replace("—", ", ")
    for cand_v in candidate_voices:
        for attempt in range(3):
            word_timings = []
            try:
                kwargs = {"voice": cand_v, "rate": rate, "boundary": "WordBoundary"}
                if pitch and pitch not in ("+0Hz", "0Hz", "-0Hz"):
                    kwargs["pitch"] = pitch
                communicate = edge_tts.Communicate(tts_text, **kwargs)
                with open(mp3_path, "wb") as audio_file:
                    async for chunk in communicate.stream():
                        if chunk["type"] == "audio":
                            audio_file.write(chunk["data"])
                        elif chunk["type"] == "WordBoundary":
                            word_timings.append(
                                {
                                    "word": chunk["text"],
                                    "start": chunk["offset"] / 1e7,
                                    "duration": chunk["duration"] / 1e7,
                                }
                            )
                # Guard against silent Edge TTS stream truncation!
                if mp3_path.exists() and mp3_path.stat().st_size > 2000 and len(word_timings) >= max(1, int(expected_words * 0.72)):
                    last_err = None
                    break
                last_err = RuntimeError(
                    f"Truncated TTS stream from {cand_v}: got {len(word_timings)}/{expected_words} words"
                )
                await asyncio.sleep(0.6)
            except Exception as e:
                last_err = e
                await asyncio.sleep(0.6)
        if last_err is None:
            break
    if last_err is not None:
        raise last_err
    await asyncio.sleep(0.1)
    for attempt in range(3):
        try:
            subprocess.run(
                [ffmpeg_exe, "-y", "-i", str(mp3_path), "-ar", str(SAMPLE_RATE), "-ac", "1", str(wav_path)],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            break
        except subprocess.CalledProcessError:
            if attempt == 2:
                raise
            await asyncio.sleep(0.3)
    return word_timings


def read_wav_samples_and_trim(wav_path: Path, word_timings: list[dict], fallback_text: str) -> tuple[np.ndarray, list[dict]]:
    with wave.open(str(wav_path), "rb") as wf:
        n_frames = wf.getnframes()
        raw = wf.readframes(n_frames)
        samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        non_silent = np.where(np.abs(samples) > 0.015)[0]
        trim_start_sec = 0.0
        if len(non_silent) > 0:
            end_idx = min(len(samples), non_silent[-1] + int(0.06 * SAMPLE_RATE))
            start_idx = max(0, non_silent[0] - int(0.02 * SAMPLE_RATE))
            trim_start_sec = start_idx / SAMPLE_RATE
            samples = samples[start_idx:end_idx]

    dur_sec = len(samples) / SAMPLE_RATE
    if word_timings:
        adjusted = []
        # Attach punctuation from original text if helpful while keeping natural casing
        orig_tokens = fallback_text.split()
        for idx, w in enumerate(word_timings):
            s = max(0.0, w["start"] - trim_start_sec)
            e = s + max(0.08, w["duration"])
            display_word = w["word"]
            if idx < len(orig_tokens) and orig_tokens[idx].strip(".,!?\"'—-").lower() == display_word.lower():
                display_word = orig_tokens[idx].strip("\"'—")
            adjusted.append({"word": display_word, "start": s, "end": e})
        # Make word intervals contiguous so there is no blank flicker between consecutive words
        for i in range(len(adjusted) - 1):
            if adjusted[i + 1]["start"] - adjusted[i]["end"] < 0.18:
                adjusted[i]["end"] = adjusted[i + 1]["start"]
        return samples, adjusted

    words = fallback_text.split()
    step = dur_sec / max(1, len(words))
    fallback = [{"word": w, "start": i * step, "end": (i + 1) * step} for i, w in enumerate(words)]
    return samples, fallback


def ensure_real_video_clip(case_id: str, ep: dict, ffmpeg_exe: str) -> Path | None:
    """Downloads real documentary/news video footage related to the case via yt-dlp if not cached."""
    case_dir = ASSETS_DIR / case_id
    case_dir.mkdir(parents=True, exist_ok=True)
    clip_path = case_dir / "source_clip.mp4"
    if clip_path.exists() and clip_path.stat().st_size > 100_000:
        return clip_path

    video_query = ep.get("video_query") or f"{ep.get('case_title', case_id)} documentary"
    yt_url = ep.get("youtube_source_url")
    try:
        if not yt_url:
            out = subprocess.check_output(
                [
                    "yt-dlp",
                    "--js-runtimes",
                    "node",
                    "--flat-playlist",
                    "--dump-json",
                    f"ytsearch5:{video_query}",
                ],
                text=True,
                encoding="utf-8",
            )
            for line in out.strip().splitlines():
                d = json.loads(line)
                dur = d.get("duration") or 0
                if 45 <= dur <= 2400:
                    yt_url = f"https://www.youtube.com/watch?v={d['id']}"
                    break
        if yt_url:
            print(f"[INFO] Downloading real footage for '{case_id}' from {yt_url}...", flush=True)
            subprocess.run(
                [
                    "yt-dlp",
                    "--js-runtimes",
                    "node",
                    "--remote-components",
                    "ejs:github",
                    "--ffmpeg-location",
                    ffmpeg_exe,
                    "--download-sections",
                    "*00:00:05-00:01:05",
                    "-f",
                    "best[height<=720]/best",
                    "-o",
                    str(clip_path),
                    yt_url,
                ],
                check=True,
            )
            if clip_path.exists() and clip_path.stat().st_size > 100_000:
                return clip_path
    except Exception as e:
        print(f"[WARN] Could not auto-download video clip for '{case_id}': {e}", flush=True)
    return None


def fetch_wikimedia_photos(query: str, case_dir: Path, prefix: str, limit: int = 2) -> list[Path]:
    headers = {"User-Agent": "BrainlessnaireBot/1.0 (https://youtube.com/@Brainlessnaire)"}
    saved = []
    skip_terms = ("logo", "icon", "svg", "diagram", "map", "flag", "coat_of_arms", "symbol", "skc")
    try:
        r = requests.get(
            "https://commons.wikimedia.org/w/api.php",
            params={
                "action": "query",
                "generator": "search",
                "gsrsearch": query,
                "gsrnamespace": 6,
                "gsrlimit": 10,
                "prop": "imageinfo",
                "iiprop": "url",
                "iiurlwidth": 1080,
                "format": "json",
            },
            headers=headers,
            timeout=12,
        )
        pages = r.json().get("query", {}).get("pages", {})
        for idx, p in enumerate(pages.values()):
            if len(saved) >= limit:
                break
            title_lower = p.get("title", "").lower()
            if any(term in title_lower for term in skip_terms):
                continue
            info = p.get("imageinfo", [{}])[0]
            url = info.get("thumburl") or info.get("url", "")
            clean_url = url.split("?")[0].lower()
            if clean_url.endswith((".jpg", ".jpeg", ".png")):
                out_p = case_dir / f"{prefix}_{idx}.jpg"
                if not out_p.exists():
                    resp = requests.get(url, headers=headers, timeout=15)
                    if resp.status_code == 200 and len(resp.content) > 15000:
                        out_p.write_bytes(resp.content)
                if out_p.exists():
                    saved.append(out_p)
    except Exception as e:
        print(f"[WARN] Wikimedia search failed for '{query}': {e}", flush=True)
    return saved


def enhance_frame_brightness_and_vibrance(raw_bgr: np.ndarray, extra_pop: bool = False) -> np.ndarray:
    """
    Applies natural cinematic clarity and crisp sharpening (Unsharp Mask + subtle micro-contrast)
    without overexposing or washing out highlights. Preserves rich blacks and natural colors.
    """
    if raw_bgr is None or raw_bgr.size == 0:
        return raw_bgr

    # 1. Gentle micro-contrast in LAB Luminance channel (blended 45% so it never looks harsh or washed out)
    lab = cv2.cvtColor(raw_bgr, cv2.COLOR_BGR2LAB)
    l_chan, a_chan, b_chan = cv2.split(lab)

    # Only if an archival frame is genuinely very dark (mean_l < 92), give a mild natural lift while keeping black depth
    mean_l = float(np.mean(l_chan))
    if mean_l < 92.0:
        gamma = max(0.84, min(0.95, math.log(98.0 / 255.0) / math.log(max(20.0, mean_l) / 255.0)))
        lut = np.array([min(255, int(((i / 255.0) ** gamma) * 255.0)) for i in range(256)], dtype=np.uint8)
        l_chan = cv2.LUT(l_chan, lut)

    clahe = cv2.createCLAHE(clipLimit=1.35, tileGridSize=(8, 8))
    l_clahe = clahe.apply(l_chan)
    l_blended = cv2.addWeighted(l_chan, 0.55, l_clahe, 0.45, 0)

    crisp_bgr = cv2.cvtColor(cv2.merge((l_blended, a_chan, b_chan)), cv2.COLOR_LAB2BGR)

    # 2. Subtle 8% color richness without raising brightness/value
    hsv = cv2.cvtColor(crisp_bgr, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[:, :, 1] = np.clip(hsv[:, :, 1] * 1.08, 0, 255)
    rich_bgr = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)

    # 3. Fine Unsharp Mask for razor-sharp, clean visual clarity
    soft = cv2.GaussianBlur(rich_bgr, (0, 0), sigmaX=1.4)
    sharpened = cv2.addWeighted(rich_bgr, 1.32, soft, -0.32, 0)
    return sharpened


def format_frame_true_touchdown_style(
    raw_bgr: np.ndarray,
    zoom: float = 1.0,
    pan_x: float = 0.0,
    pan_y: float = 0.0,
    extra_pop: bool = False,
    already_enhanced: bool = False,
    editorial_card: bool = False,
    accent_color: tuple[int, int, int] = (255, 215, 30),
    shake_x: int = 0,
    shake_y: int = 0,
    force_full_9x16: bool = False,
    crop_x_bias: float = 0.0,
    hd_sharpen: bool = False,
) -> np.ndarray:
    """
    Formats any video frame or photo in high-retention Shorts style:
    - Applies crisp sharpening & natural cinematic clarity (never overexposed).
    - If vertical (aspect <= 0.72) or force_full_9x16=True: full-screen 1080x1920 cover with subtle zoom, pan, crop_x_bias, and optional impact shake.
    - If horizontal/square (16:9, 4:3): trims dark pillarbox borders and renders either a clean blurred backdrop
      or (when editorial_card=True) a sleek framed documentary card positioned cleanly above captions.
    """
    if not already_enhanced:
        raw_bgr = trim_pillarbox_borders(raw_bgr)
        raw_bgr = enhance_frame_brightness_and_vibrance(raw_bgr, extra_pop=extra_pop)
    elif hd_sharpen:
        raw_bgr = trim_pillarbox_borders(raw_bgr)
    h, w = raw_bgr.shape[:2]
    aspect = w / max(1, h)
    interp = cv2.INTER_CUBIC if hd_sharpen else cv2.INTER_LINEAR

    if aspect <= 0.72 or force_full_9x16:
        scale = max(WIDTH / w, HEIGHT / h) * max(1.0, zoom)
        crop_w = max(1, min(w, int(round(WIDTH / scale))))
        crop_h = max(1, min(h, int(round(HEIGHT / scale))))
        rem_x = max(0, w - crop_w)
        rem_y = max(0, h - crop_h)
        eff_pan_x = max(-1.0, min(1.0, crop_x_bias + pan_x * (0.28 if force_full_9x16 else 1.0)))
        x0 = max(0, min(rem_x, int(rem_x * (0.5 + 0.45 * eff_pan_x)) + shake_x))
        y0 = max(0, min(rem_y, int(rem_y * (0.5 + 0.45 * max(-1.0, min(1.0, pan_y)))) + shake_y))
        roi = raw_bgr[y0 : y0 + crop_h, x0 : x0 + crop_w]
        out_full = cv2.resize(roi, (WIDTH, HEIGHT), interpolation=interp)
        if hd_sharpen:
            blur_f = cv2.GaussianBlur(out_full, (0, 0), 1.15)
            out_full = cv2.addWeighted(out_full, 1.32, blur_f, -0.32, 0)
        return out_full

    # Horizontal / 4:3 / 16:9 source -> Rich Dark Blurred Ambient Backdrop (fast direct crop->180x320, zero 4K temp alloc!)
    target_ar = WIDTH / HEIGHT
    src_ar = w / max(1, h)
    if src_ar > target_ar:
        cw_bg = max(2, int(round(h * target_ar / 1.18)))
        ch_bg = max(2, int(round(h / 1.18)))
    else:
        cw_bg = max(2, int(round(w / 1.18)))
        ch_bg = max(2, int(round(w / target_ar / 1.18)))
    bx0 = max(0, (w - cw_bg) // 2)
    by0 = max(0, (h - ch_bg) // 2)
    bg_roi = raw_bgr[by0 : by0 + ch_bg, bx0 : bx0 + cw_bg]
    small_bg = cv2.resize(bg_roi, (WIDTH // 6, HEIGHT // 6), interpolation=cv2.INTER_AREA)
    small_bg = cv2.GaussianBlur(small_bg, (29, 29), 0)
    dim_factor = 0.46 if editorial_card else 0.78
    bg_canvas = (cv2.resize(small_bg, (WIDTH, HEIGHT), interpolation=cv2.INTER_LINEAR).astype(np.float32) * dim_factor).astype(
        np.uint8
    )

    if editorial_card:
        card_w = 1004 if hd_sharpen else 996
        fg_scale = (card_w / w) * max(1.0, zoom)
        fg_w, fg_h = max(card_w, int(w * fg_scale)), int(h * fg_scale)
        fg_resized = cv2.resize(raw_bgr, (fg_w, fg_h), interpolation=interp)
        rem_fx = max(0, fg_w - card_w)
        fx0 = max(0, min(rem_fx, int(rem_fx * (0.5 + 0.45 * max(-1.0, min(1.0, pan_x))))))
        fg_cropped = fg_resized[:, fx0 : fx0 + card_w]
        max_card_h = 840
        if fg_cropped.shape[0] > max_card_h:
            rem_fy = fg_cropped.shape[0] - max_card_h
            fy0 = max(0, min(rem_fy, int(rem_fy * (0.5 + 0.45 * max(-1.0, min(1.0, pan_y))))))
            fg_cropped = fg_cropped[fy0 : fy0 + max_card_h, :]
        if hd_sharpen:
            blur_c = cv2.GaussianBlur(fg_cropped, (0, 0), 1.1)
            fg_cropped = cv2.addWeighted(fg_cropped, 1.34, blur_c, -0.34, 0)
        fh, fw = fg_cropped.shape[:2]
        x_left = max(0, min(WIDTH - fw, (WIDTH - fw) // 2 + shake_x))
        # Position centered around y=780 so top badge (y~210) and lower caption (y~1180) never collide with the photo!
        y_top = max(350, min(HEIGHT - fh - 380, 770 - fh // 2 + shake_y))
        # Soft drop shadow
        sh_y0, sh_y1 = min(HEIGHT, y_top + 14), min(HEIGHT, y_top + fh + 22)
        sh_x0, sh_x1 = max(0, x_left - 8), min(WIDTH, x_left + fw + 14)
        bg_canvas[sh_y0:sh_y1, sh_x0:sh_x1] = (bg_canvas[sh_y0:sh_y1, sh_x0:sh_x1].astype(np.float32) * 0.35).astype(np.uint8)
        # Thin crisp accent border
        acc_bgr = (int(accent_color[2]), int(accent_color[1]), int(accent_color[0]))
        cv2.rectangle(bg_canvas, (x_left - 4, y_top - 4), (x_left + fw + 3, y_top + fh + 3), acc_bgr, 4)
        bg_canvas[y_top : y_top + fh, x_left : x_left + fw] = fg_cropped
        return bg_canvas

    # Classic @true.touchdown full-width centered band
    fg_scale = (WIDTH / w) * max(1.0, zoom)
    fg_w, fg_h = max(WIDTH, int(w * fg_scale)), int(h * fg_scale)
    fg_resized = cv2.resize(raw_bgr, (fg_w, fg_h), interpolation=cv2.INTER_LINEAR)
    rem_fx = max(0, fg_w - WIDTH)
    fx0 = max(0, min(rem_fx, int(rem_fx * (0.5 + 0.45 * max(-1.0, min(1.0, pan_x))))))
    fg_cropped = fg_resized[:, fx0 : fx0 + WIDTH]
    if fg_cropped.shape[0] > 1180:
        rem_fy = fg_cropped.shape[0] - 1180
        fy0 = max(0, min(rem_fy, int(rem_fy * (0.5 + 0.45 * max(-1.0, min(1.0, pan_y))))))
        fg_cropped = fg_cropped[fy0 : fy0 + 1180, :]
    fh = fg_cropped.shape[0]
    y_top = (HEIGHT - fh) // 2
    bg_canvas[y_top : y_top + fh, :WIDTH] = fg_cropped
    return bg_canvas


def draw_scene_badge(
    frame_bgr: np.ndarray,
    headline: str,
    subtext: str,
    accent_color: list[int] | tuple[int, int, int],
    local_t: float,
    display_dur: float = 2.6,
) -> np.ndarray:
    """
    Draws a sleek modern sports-doc top-third headline callout card in YouTube Shorts safe zone (y~210).
    Pops in smoothly over 0.16s and fades out cleanly over 0.20s so muted/scrolling viewers immediately hook in.
    """
    if not headline or local_t < 0.0 or local_t > display_dur:
        return frame_bgr

    acc_rgb = (int(accent_color[0]), int(accent_color[1]), int(accent_color[2]))
    cache_key = (headline, subtext, acc_rgb)
    if cache_key not in _BADGE_OVERLAY_CACHE:
        f_head = get_caption_font(52)
        f_sub = get_caption_font(30)
        dummy = ImageDraw.Draw(Image.new("RGBA", (10, 10), (0, 0, 0, 0)))
        hb = dummy.textbbox((0, 0), headline, font=f_head)
        sb = dummy.textbbox((0, 0), subtext, font=f_sub) if subtext else (0, 0, 0, 0)
        hw, hh = hb[2] - hb[0], hb[3] - hb[1]
        sw, sh = (sb[2] - sb[0], sb[3] - sb[1]) if subtext else (0, 0)
        pad_x, pad_y, bar_w, gap_y = 34, 22, 12, 10
        card_w = min(940, max(hw, sw) + pad_x * 2 + bar_w + 18)
        card_h = hh + (sh + gap_y if subtext else 0) + pad_y * 2 + 8

        img = Image.new("RGBA", (card_w, card_h), (0, 0, 0, 0))
        dr = ImageDraw.Draw(img)
        # Sleek dark glass pill with subtle outline
        dr.rounded_rectangle([0, 0, card_w - 1, card_h - 1], radius=18, fill=(10, 12, 20, 218), outline=(255, 255, 255, 55), width=2)
        # Glowing vertical accent bar on left
        dr.rounded_rectangle([14, 14, 14 + bar_w, card_h - 15], radius=6, fill=(*acc_rgb, 255))
        tx = 14 + bar_w + 20
        dr.text((tx - hb[0], pad_y - hb[1]), headline, font=f_head, fill=(255, 255, 255, 255))
        if subtext:
            dr.text((tx - sb[0], pad_y + hh + gap_y - sb[1]), subtext, font=f_sub, fill=(*acc_rgb, 255))
        rgba = np.array(img)
        bgr_c = cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2BGR).astype(np.float32)
        alpha_c = (rgba[:, :, 3:4].astype(np.float32)) / 255.0
        _BADGE_OVERLAY_CACHE[cache_key] = (bgr_c, alpha_c)

    bgr_c, alpha_c = _BADGE_OVERLAY_CACHE[cache_key]
    bh, bw = bgr_c.shape[:2]

    # Smooth slide-down entrance & clean fade-out
    if local_t < 0.16:
        p = local_t / 0.16
        ease = 1.0 - (1.0 - p) ** 3
        vis_alpha = ease
        y_offset = int((1.0 - ease) * -36)
    elif local_t > (display_dur - 0.20):
        vis_alpha = max(0.0, (display_dur - local_t) / 0.20)
        y_offset = 0
    else:
        vis_alpha = 1.0
        y_offset = 0

    if vis_alpha <= 0.01:
        return frame_bgr

    x0 = max(0, (WIDTH - bw) // 2)
    y0 = max(140, 210 + y_offset)
    if y0 + bh > HEIGHT:
        return frame_bgr
    roi = frame_bgr[y0 : y0 + bh, x0 : x0 + bw].astype(np.float32)
    a = alpha_c * vis_alpha
    frame_bgr[y0 : y0 + bh, x0 : x0 + bw] = (roi * (1.0 - a) + bgr_c * a).astype(np.uint8)
    return frame_bgr


def draw_focus_callout(
    frame_bgr: np.ndarray,
    callout: dict | None,
    elapsed_sec: float,
) -> np.ndarray:
    """
    Draws an animated viral-Shorts pulsing red target ring + optional arrow & crisp tag pointing to a hidden detail.
    callout = {"x": 0.48, "y": 0.68, "r": 130, "label": "SPILLED SODA", "arrow": True, "delay": 0.25}
    """
    if not callout:
        return frame_bgr
    delay = float(callout.get("delay", 0.20))
    t = elapsed_sec - delay
    if t < 0.0:
        return frame_bgr

    cx = int(WIDTH * float(callout.get("x", 0.50)))
    cy = int(HEIGHT * float(callout.get("y", 0.55)))
    base_r = int(callout.get("r", 125))
    color_rgb = tuple(callout.get("color", [255, 50, 50]))
    col_bgr = (int(color_rgb[2]), int(color_rgb[1]), int(color_rgb[0]))

    # Snappy elastic scale-in over 0.18s + gentle pulse
    if t < 0.18:
        p = t / 0.18
        scale = 1.45 - 0.45 * (1.0 - (1.0 - p) ** 3)
        alpha = min(1.0, p * 1.4)
    else:
        scale = 1.0 + 0.045 * math.sin((t - 0.18) * 9.0)
        alpha = 1.0

    r = max(25, int(base_r * scale))
    # Fast ROI-only soft glow ring (10x faster than copying full 1080x1920 frame)
    pad_g = r + 24
    gx0, gy0 = max(0, cx - pad_g), max(0, cy - pad_g)
    gx1, gy1 = min(WIDTH, cx + pad_g), min(HEIGHT, cy + pad_g)
    if gx1 > gx0 and gy1 > gy0:
        sub = frame_bgr[gy0:gy1, gx0:gx1]
        ov = sub.copy()
        cv2.circle(ov, (cx - gx0, cy - gy0), r + 6, col_bgr, 14, cv2.LINE_AA)
        cv2.addWeighted(ov, 0.28 * alpha, sub, 1.0 - 0.28 * alpha, 0.0, sub)
    cv2.circle(frame_bgr, (cx, cy), r, (0, 0, 0), 11, cv2.LINE_AA)
    cv2.circle(frame_bgr, (cx, cy), r, col_bgr, 7, cv2.LINE_AA)

    label = callout.get("label")
    if label:
        label_pos = callout.get("label_pos")
        if label_pos == "below":
            place_above = False
        elif label_pos == "above":
            place_above = True
        else:
            # Automatically avoid center caption band (y~1060..1260): if circle is below captions, put tag below!
            place_above = (680 < cy < 1180)
        dir_y = -1 if place_above else 1
        arr_start = (cx, cy + dir_y * (r + 88))
        arr_end = (cx, cy + dir_y * (r + 14))
        if callout.get("arrow", True):
            cv2.arrowedLine(frame_bgr, arr_start, arr_end, (0, 0, 0), 13, cv2.LINE_AA, tipLength=0.34)
            cv2.arrowedLine(frame_bgr, arr_start, arr_end, col_bgr, 7, cv2.LINE_AA, tipLength=0.34)

        cache_k = ("CALLOUT_TAG", label, color_rgb)
        if cache_k not in _BADGE_OVERLAY_CACHE:
            f_tag = get_caption_font(34)
            dummy = ImageDraw.Draw(Image.new("RGBA", (10, 10), (0, 0, 0, 0)))
            tb = dummy.textbbox((0, 0), label, font=f_tag)
            tw, th = tb[2] - tb[0], tb[3] - tb[1]
            pw, ph = tw + 34, th + 20
            im = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
            dr = ImageDraw.Draw(im)
            dr.rounded_rectangle([0, 0, pw - 1, ph - 1], radius=12, fill=(*color_rgb, 240), outline=(255, 255, 255, 210), width=3)
            dr.text((17 - tb[0], 10 - tb[1]), label, font=f_tag, fill=(255, 255, 255, 255))
            rgba = np.array(im)
            _BADGE_OVERLAY_CACHE[cache_k] = (
                cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2BGR).astype(np.float32),
                rgba[:, :, 3:4].astype(np.float32) / 255.0,
            )
        tbgr, talp = _BADGE_OVERLAY_CACHE[cache_k]
        th, tw = tbgr.shape[:2]
        tx0 = max(24, min(WIDTH - tw - 24, cx - tw // 2))
        ty0 = max(140, min(HEIGHT - th - 200, (arr_start[1] - th - 6) if place_above else (arr_start[1] + 6)))
        roi = frame_bgr[ty0 : ty0 + th, tx0 : tx0 + tw].astype(np.float32)
        frame_bgr[ty0 : ty0 + th, tx0 : tx0 + tw] = (roi * (1.0 - talp * alpha) + tbgr * (talp * alpha)).astype(np.uint8)
    return frame_bgr


def draw_true_touchdown_caption(
    frame_bgr: np.ndarray,
    active_word: str | None,
    word_age_sec: float = 1.0,
    v2_style: bool = False,
    custom_highlights: set[str] | None = None,
) -> np.ndarray:
    """
    Draws high-retention center/lower-center kinetic captions:
    - V2 mode: 4-color psychology (Red danger/cheating/fined, Green money/wins, Gold numbers/sports power words, White default),
      elastic 3-frame pop-in scale bounce, thick rounded black stroke + soft drop shadow, positioned cleanly below faces (y=1160).
    - Legacy mode: exact @true.touchdown dead-center (x=540, y=960) caption.
    """
    if not active_word:
        return frame_bgr

    tokens = [t.strip(".,!?\"'—-").lower() for t in active_word.split() if t.strip(".,!?\"'—-")]

    red_words = {
        "banned", "illegal", "fined", "fine", "caught", "cheating", "cheated", "cheat", "scandal",
        "arrested", "ejected", "suspended", "deleted", "fired", "penalty", "penalties", "mistake",
        "lost", "missed", "zero", "refused", "broken", "fake", "busted", "lied", "sweaty", "spilled",
        "spill", "hit", "banned", "forfeited", "worst", "dumbest", "stupidest", "furious", "angry",
        "disaster", "shattered", "exploded", "fatal", "trap", "trapped",
    }
    green_words = {
        "million", "billion", "thousand", "cash", "paid", "money", "fortune", "empire", "win",
        "won", "victory", "genius", "free", "timeout", "timeouts", "contract", "profit", "stock",
        "check", "dollars", "dollar", "touchdown", "score", "scored", "championship", "ring",
        "goal", "goals", "ovation", "applause", "perfection", "masterpiece", "legendary", "trophy",
    }
    gold_words = {
        "nba", "nfl", "ncaa", "ucl", "fifa", "super", "bowl", "lakers", "nets", "patriots", "chiefs", "eagles",
        "bulls", "celtics", "warriors", "raiders", "barcelona", "madrid", "juventus", "inter", "bayern", "ajax",
        "lazio", "roma", "spurs", "tottenham", "germany", "sweden", "spain", "italy", "miami", "burnley",
        "messi", "ronaldo", "cr7", "zlatan", "ibrahimovic", "haaland", "balotelli", "kroos", "reus", "kane",
        "beckham", "carlos", "roberto", "lewandowski", "neymar", "suarez", "coutinho", "felipe", "correa",
        "stankovic", "neuer", "ramos", "casillas", "volley", "bicycle", "overhead", "knuckleball", "curve",
        "dummy", "faked", "fake", "fakes", "cameraman", "halfway", "midfield", "goalkeeper", "keeper", "striker",
        "bench", "shoot", "crying", "tears", "hugging", "hug", "shoved", "standing", "95th", "96th", "world", "cup",
        "coach", "ref", "referee", "officials", "camera",
        "cameras", "soda", "ice", "cup", "floor", "mop", "mopping", "clipboard", "loophole", "rule",
        "rules", "rulebook", "kidd", "jason", "kobe", "lebron", "jordan", "jordans", "curry", "shaq",
        "brady", "mahomes", "hurts", "burrow", "scalabrine", "wilt", "magic", "cleats", "cleat",
        "shoes", "shoe", "sneaker", "sneakers", "dunk", "fumbled", "fumble", "kicked", "buzzer",
        "crazy", "craziest", "secret", "secretly", "history", "viral", "karma", "revenge", "mocked",
        "fifty", "hundred", "ten", "eight", "seconds", "second", "quarter", "game", "play", "but",
        "never", "ever", "instant", "instantly", "lips", "mouthing", "mouthed", "whispered",
        # Legacy Brainlessnaire crime highlights preserved
        "1046", "1935", "locked", "darkness", "missing", "31", "thirty-one", "thirty-year",
        "trace", "traced", "btk", "ego", "floppy", "disk", "safe", "dennis", "rader", "church",
        "arresting", "hours", "mystery", "clues", "rookie", "overnight", "fifty-one", "percent",
        "alcatraz", "inmates", "escape", "escaped", "spoons", "raincoats", "concrete", "walls",
        "vacuum", "guards", "heads", "dummy", "dummies", "soap", "alive", "freezing", "shark-filled",
        "raft", "fbi", "letter", "investigation", "shock", "unsolved", "diamonds", "diamond", "vault",
        "sandwich", "salami", "heist", "alarms", "leonardo", "dna", "phantom", "killer", "serial",
        "cotton", "swab", "swabs", "forty", "sixteen", "seventy-one", "humiliating", "existed",
        "audit", "manhunt", "eiffel", "tower", "scrap", "metal", "bribe", "suitcase", "suitcases",
        "demolition", "tycoon", "tycoons", "lustig", "victor", "vienna", "humiliated", "twice",
        "scam", "con", "paris", "craigslist", "curcio", "anthony", "decoys", "decoy", "landscapers",
        "vests", "vest", "masks", "mask", "pepper-sprayed", "creek", "tube", "lottery", "ticket",
        "scratch-off", "homeless", "armored", "truck", "bottle", "baffled", "mastermind", "baker",
        "street", "walkie-talkie", "walkie-talkies", "radio", "tunnel", "sherlock", "holmes",
        "scotland", "yard", "rowlands", "lloyds", "underneath", "guard", "robbers", "thieves",
        "loot", "looting",
    }
    if custom_highlights:
        gold_words = gold_words | custom_highlights

    has_dollar = "$" in active_word
    has_number = any(ch.isdigit() for ch in active_word) or ("%" in active_word)

    if v2_style:
        if has_dollar or any(t in green_words for t in tokens):
            text_color = (70, 255, 140, 255)
        elif any(t in red_words for t in tokens):
            text_color = (255, 76, 76, 255)
        elif has_number or any(t in gold_words for t in tokens):
            text_color = (255, 232, 42, 255)
        else:
            text_color = (255, 255, 255, 255)
    else:
        is_hl = has_dollar or has_number or any((t in gold_words or t in red_words or t in green_words) for t in tokens)
        text_color = (255, 232, 40, 255) if is_hl else (255, 255, 255, 255)

    # Elastic pop-in scale quantization (3 discrete pop levels -> fully cached & super fast!)
    if v2_style and word_age_sec < 0.10:
        pop_bucket = 2 if word_age_sec < 0.045 else 1
    else:
        pop_bucket = 0

    font_size = 90 if not v2_style else (106 if pop_bucket == 2 else (98 if pop_bucket == 1 else 92))
    # Auto-fit longer soundbite / 2-word captions so text NEVER clips off horizontal edges!
    if len(active_word) >= 30:
        font_size = int(font_size * 0.50)
    elif len(active_word) >= 24:
        font_size = int(font_size * 0.60)
    elif len(active_word) >= 18:
        font_size = int(font_size * 0.72)
    elif len(active_word) >= 12:
        font_size = int(font_size * 0.85)

    cache_key = (active_word, text_color, font_size, v2_style)
    if cache_key not in _WORD_OVERLAY_CACHE:
        font = get_caption_font(font_size)
        stroke_w = 11 if v2_style else 10
        dummy_img = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
        dummy_draw = ImageDraw.Draw(dummy_img)
        bbox = dummy_draw.textbbox((0, 0), active_word, font=font, stroke_width=stroke_w)
        pad = 28
        cw = min(WIDTH, (bbox[2] - bbox[0]) + pad * 2 + 8)
        ch = min(HEIGHT, (bbox[3] - bbox[1]) + pad * 2 + 12)
        crop_img = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
        crop_draw = ImageDraw.Draw(crop_img)
        tx = pad - bbox[0]
        ty = pad - bbox[1]
        if v2_style:
            # Soft crisp drop shadow underneath text
            crop_draw.text(
                (tx + 4, ty + 8),
                active_word,
                font=font,
                fill=(0, 0, 0, 175),
                stroke_width=stroke_w,
                stroke_fill=(0, 0, 0, 175),
            )
        crop_draw.text(
            (tx, ty),
            active_word,
            font=font,
            fill=text_color,
            stroke_width=stroke_w,
            stroke_fill=(0, 0, 0, 255),
        )
        rgba = np.array(crop_img)
        bgr_crop = cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2BGR).astype(np.float32)
        alpha_crop = (rgba[:, :, 3:4].astype(np.float32)) / 255.0
        _WORD_OVERLAY_CACHE[cache_key] = (bgr_crop, alpha_crop)

    bgr_crop, alpha_crop = _WORD_OVERLAY_CACHE[cache_key]
    ch, cw = bgr_crop.shape[:2]
    x0 = max(0, (WIDTH - cw) // 2)
    target_cy = int(HEIGHT * 0.61) if v2_style else (HEIGHT // 2)
    y0 = max(0, min(HEIGHT - ch, target_cy - ch // 2))
    roi = frame_bgr[y0 : y0 + ch, x0 : x0 + cw].astype(np.float32)
    frame_bgr[y0 : y0 + ch, x0 : x0 + cw] = (roi * (1.0 - alpha_crop) + bgr_crop * alpha_crop).astype(np.uint8)
    return frame_bgr


def generate_background_music(
    total_samples: int,
    scene_boundaries: list[tuple[int, str]],
    scene_records: list[dict] | None = None,
    bgm_style: str = "mystery",
    bgm_file: Path | None = None,
    ffmpeg_exe: str | None = None,
    sfx_dir: Path | None = None,
    seamless_loop: bool = False,
) -> np.ndarray:
    """Studio background music bed + real CC0 SFX (Whistle, Shutter, Cash, Crowd) + broadcast SFX & Soundbite ducking."""
    t = np.arange(total_samples, dtype=np.float32) / SAMPLE_RATE
    rng = np.random.default_rng(42)
    bgm = np.zeros(total_samples, dtype=np.float32)

    loaded_custom = False
    if bgm_file and bgm_file.exists() and ffmpeg_exe:
        try:
            tmp_bgm_wav = bgm_file.parent / f"_tmp_bgm_{total_samples}.wav"
            subprocess.run(
                [ffmpeg_exe, "-y", "-stream_loop", "-1", "-i", str(bgm_file), "-t", f"{total_samples / SAMPLE_RATE + 1.0:.2f}", "-ar", str(SAMPLE_RATE), "-ac", "1", str(tmp_bgm_wav)],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            with wave.open(str(tmp_bgm_wav), "rb") as wf:
                raw_b = wf.readframes(wf.getnframes())
                arr_b = np.frombuffer(raw_b, dtype=np.int16).astype(np.float32) / 32768.0
                # Skip initial 2.0s intro buildup on studio tracks so the beat hits immediately at 0.0s!
                skip_n = int(2.0 * SAMPLE_RATE) if len(arr_b) > total_samples + int(2.5 * SAMPLE_RATE) else 0
                arr_b = arr_b[skip_n:]
                rms = float(np.sqrt(np.mean(arr_b[: min(len(arr_b), total_samples)] ** 2))) if len(arr_b) else 0.1
                gain = min(0.24, 0.052 / max(0.02, rms))
                n_copy = min(total_samples, len(arr_b))
                bgm[:n_copy] = arr_b[:n_copy] * gain
            tmp_bgm_wav.unlink(missing_ok=True)
            loaded_custom = True
            print(f"[INFO] Loaded real studio BGM track: {bgm_file.name}", flush=True)
        except Exception as e:
            print(f"[WARN] Could not load studio BGM ({e}), falling back to procedural underscore.", flush=True)
            loaded_custom = False

    if not loaded_custom:
        if bgm_style == "sports_modern":
            # Upbeat 124 BPM modern sports-documentary underscore (tight kick + subtle hi-hat + chord-rooted warm sub-bass)
            beat_s = 60.0 / 124.0  # 0.4839s
            bar_s = beat_s * 4.0
            beat_phase = (t % beat_s) / beat_s
            eighth_phase = (t % (beat_s * 0.5)) / (beat_s * 0.5)

            # Warm modern progression: C2 (65.41Hz) -> Ab1 (51.91Hz) -> Eb2 (77.78Hz) -> G1 (49.00Hz)
            bar_idx = (t / bar_s).astype(np.int32) % 4
            bass_freqs = np.select(
                [bar_idx == 0, bar_idx == 1, bar_idx == 2, bar_idx == 3],
                [65.41, 51.91, 77.78, 49.00],
                default=65.41,
            ).astype(np.float32)
            # Smooth phase integration for click-free chord changes
            bass_phase = np.cumsum(2.0 * math.pi * bass_freqs / SAMPLE_RATE, dtype=np.float64).astype(np.float32)
            sub_bass = 0.044 * np.sin(bass_phase) + 0.018 * np.sin(2.0 * bass_phase)
            pad_env = 0.65 + 0.35 * np.sin(2.0 * math.pi * (t / (bar_s * 2.0)))
            warm_pad = 0.014 * pad_env * (np.sin(4.0 * bass_phase) + 0.6 * np.sin(6.0 * bass_phase))

            # Punchy tight kick on every beat (pitch-swept sine)
            kick_env = np.exp(-26.0 * beat_phase)
            kick_f = 48.0 + 78.0 * np.exp(-38.0 * beat_phase)
            kick = 0.058 * kick_env * np.sin(2.0 * math.pi * kick_f * (beat_phase * beat_s))

            # Subtle crisp high-frequency hi-hat pulse on 8th notes
            raw_noise = rng.standard_normal(total_samples).astype(np.float32)
            hp_noise = np.empty_like(raw_noise)
            hp_noise[0] = raw_noise[0]
            hp_noise[1:] = raw_noise[1:] - 0.92 * raw_noise[:-1]
            hat_env = np.exp(-42.0 * eighth_phase)
            hihat = 0.010 * hat_env * hp_noise

            bgm = sub_bass + warm_pad + kick + hihat
        else:
            lfo = 0.5 + 0.5 * np.sin(2 * math.pi * 0.25 * t)
            bgm = (
                0.042 * np.sin(2 * math.pi * 55.0 * t)
                + 0.028 * np.sin(2 * math.pi * 82.41 * t) * lfo
                + 0.018 * np.sin(2 * math.pi * 110.0 * t)
            )
            phase = (t % 0.535) / 0.535
            pulse = 0.042 * np.exp(-32.0 * phase) * np.sin(2 * math.pi * 52.0 * t)
            bgm += pulse

    def add_whoosh(at_sample: int, amp: float = 0.085, dur_s: float = 0.16):
        w_len = int(dur_s * SAMPLE_RATE)
        s0 = max(0, at_sample - w_len // 2)
        s1 = min(total_samples, s0 + w_len)
        n = s1 - s0
        if n <= 100:
            return
        wt = np.linspace(0.0, 1.0, n, dtype=np.float32)
        env = np.maximum(0.0, np.sin(math.pi * wt)) ** 1.8
        sweep = np.sin(2 * math.pi * (160.0 + 560.0 * (wt**1.5)) * (wt * dur_s))
        noise = rng.standard_normal(n).astype(np.float32)
        kernel = np.ones(7, dtype=np.float32) / 7.0
        air = np.convolve(noise, kernel, mode="same")
        bgm[s0:s1] += amp * env * (0.50 * sweep + 0.50 * air)

    def add_chime(at_sample: int, amp: float = 0.075):
        c_len = min(int(0.26 * SAMPLE_RATE), total_samples - at_sample)
        if c_len <= 100 or at_sample < 0:
            return
        ct = np.arange(c_len, dtype=np.float32) / SAMPLE_RATE
        env = np.exp(-15.0 * ct)
        bell = 0.65 * np.sin(2 * math.pi * 1567.98 * ct) + 0.35 * np.sin(2 * math.pi * 2349.32 * ct)
        bgm[at_sample : at_sample + c_len] += amp * env * bell

    def add_pop(at_sample: int, amp: float = 0.065):
        p_len = min(int(0.08 * SAMPLE_RATE), total_samples - at_sample)
        if p_len <= 50 or at_sample < 0:
            return
        pt = np.arange(p_len, dtype=np.float32) / SAMPLE_RATE
        env = np.exp(-48.0 * pt)
        tone = np.sin(2 * math.pi * (420.0 + 380.0 * np.exp(-35.0 * pt)) * pt)
        bgm[at_sample : at_sample + p_len] += amp * env * tone

    for start_sample, part in scene_boundaries:
        if part == "HOOK":
            b_len = min(int(0.70 * SAMPLE_RATE), total_samples - start_sample)
            bt = np.arange(b_len, dtype=np.float32) / SAMPLE_RATE
            bgm[start_sample : start_sample + b_len] += 0.22 * np.exp(-4.5 * bt) * np.sin(
                2 * math.pi * (98.0 * np.exp(-2.6 * bt) + 46.0) * bt
            )
            add_whoosh(start_sample + int(0.04 * SAMPLE_RATE), amp=0.095, dur_s=0.14)
        elif part == "BUT":
            # Dramatic 0.30s silence drop + deep bass impact right on the twist!
            s_len = min(int(0.30 * SAMPLE_RATE), total_samples - start_sample)
            bgm[start_sample : start_sample + s_len] *= 0.08
            hit_pos = min(total_samples - 1, start_sample + int(0.24 * SAMPLE_RATE))
            h_len = min(int(0.50 * SAMPLE_RATE), total_samples - hit_pos)
            if h_len > 100:
                ht = np.arange(h_len, dtype=np.float32) / SAMPLE_RATE
                bgm[hit_pos : hit_pos + h_len] += 0.18 * np.exp(-5.5 * ht) * np.sin(
                    2 * math.pi * (88.0 * np.exp(-3.0 * ht) + 42.0) * ht
                )
            add_whoosh(start_sample, amp=0.10, dur_s=0.17)
        else:
            add_whoosh(start_sample, amp=0.068, dur_s=0.14)
            if part in ("REVEAL_1", "REVEAL_2"):
                add_pop(start_sample + int(0.03 * SAMPLE_RATE), amp=0.06)

    # Load real recorded SFX files if available in branding/audio/
    sfx_bank: dict[str, np.ndarray] = {}
    if sfx_dir and sfx_dir.exists():
        for sfx_name in ("whistle", "shutter", "cash", "crowd"):
            sp = sfx_dir / f"sfx_{sfx_name}.wav"
            if sp.exists():
                try:
                    with wave.open(str(sp), "rb") as wf:
                        arr = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
                        sfx_bank[sfx_name] = arr
                except Exception:
                    pass

    def add_real_sfx(name: str, at_sample: int, gain: float = 0.16):
        arr = sfx_bank.get(name)
        if arr is None or at_sample < 0 or at_sample >= total_samples:
            return
        n = min(len(arr), total_samples - at_sample)
        if n > 100:
            bgm[at_sample : at_sample + n] += arr[:n] * gain

    if scene_records:
        money_words = {"million", "billion", "thousand", "fined", "hundred", "stock", "contract", "fortune", "empire", "50,000", "fifty"}
        camera_words = {"camera", "cameras", "zoomed", "replay", "caught", "live"}
        for rec in scene_records:
            sc_start = rec["start_sec"]
            sc_dur = rec["duration_sec"]
            sc_obj = rec["scene"]

            # Duck BGM sharply during real broadcast Soundbite Interrupts so real stadium/announcer audio POPS!
            if rec.get("is_soundbite"):
                s0 = max(0, int(sc_start * SAMPLE_RATE))
                s1 = min(total_samples, int((sc_start + sc_dur) * SAMPLE_RATE))
                bgm[s0:s1] *= 0.14
                add_whoosh(s0, amp=0.085, dur_s=0.14)
                add_whoosh(s1, amp=0.075, dur_s=0.14)
                continue

            # Explicit scene SFX cue (e.g. "sfx": "whistle" or "shutter" or "cash" or "crowd")
            req_sfx = sc_obj.get("sfx")
            if req_sfx and req_sfx in sfx_bank:
                sfx_off = float(sc_obj.get("sfx_offset_sec", 0.15))
                sfx_gain = float(sc_obj.get("sfx_gain", 0.15))
                add_real_sfx(req_sfx, int((sc_start + sfx_off) * SAMPLE_RATE), gain=sfx_gain)

            n_beats = max(1, len(rec["images"]))
            for b_i in range(1, n_beats):
                cut_sec = sc_start + (sc_dur * b_i / n_beats)
                add_whoosh(int(cut_sec * SAMPLE_RATE), amp=0.055, dur_s=0.12)

            chime_count = 0
            shutter_count = 0
            for w_obj in rec["words"]:
                toks = [x.strip(".,!?\"'—-").lower() for x in w_obj["word"].split()]
                at_s = int((sc_start + w_obj["start"]) * SAMPLE_RATE)
                if (any(cw in money_words for cw in toks) or "$" in w_obj["word"]) and chime_count < 1:
                    if "cash" in sfx_bank:
                        add_real_sfx("cash", at_s, gain=0.13)
                    else:
                        add_chime(at_s, amp=0.068)
                    chime_count += 1
                elif any(cw in camera_words for cw in toks) and shutter_count < 1 and "shutter" in sfx_bank:
                    add_real_sfx("shutter", at_s, gain=0.12)
                    shutter_count += 1

    if seamless_loop and total_samples > int(0.6 * SAMPLE_RATE):
        xf_n = int(0.22 * SAMPLE_RATE)
        ramp = np.linspace(0.0, 1.0, xf_n, dtype=np.float32)
        bgm[-xf_n:] = bgm[-xf_n:] * (1.0 - ramp) + bgm[:xf_n] * ramp

    return bgm


class VideoSubClip:
    """Lightweight window into a VideoClipPool starting at a specific offset so each scene gets fresh real footage."""

    def __init__(self, pool: "VideoClipPool", start_offset_sec: float = 0.0):
        self.pool = pool
        self.start_offset_sec = start_offset_sec

    def get_frame_at_offset(self, elapsed_sec: float) -> np.ndarray | None:
        return self.pool.get_frame_at(self.start_offset_sec + max(0.0, elapsed_sec))


class VideoClipPool:
    """Preloads real video frames for crisp 30fps playback (auto-caps to 1080px width & 30fps stride to prevent 60fps 1080p RAM bloat)."""

    def __init__(self, clip_path: Path | None):
        self.frames = []
        self.fps = 30.0
        if clip_path and clip_path.exists():
            cap = cv2.VideoCapture(str(clip_path))
            src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
            stride = 2 if src_fps > 45.0 else 1
            self.fps = src_fps / stride
            idx = 0
            while len(self.frames) < 900:
                ret, frame = cap.read()
                if not ret:
                    break
                if idx % stride == 0:
                    fh, fw = frame.shape[:2]
                    if fw > 1080:
                        nh = max(2, int(round(fh * (1080.0 / fw))))
                        frame = cv2.resize(frame, (1080, nh), interpolation=cv2.INTER_AREA)
                    self.frames.append(frame)
                idx += 1
            cap.release()
        self.total_frames = len(self.frames)
        self.duration = self.total_frames / max(1.0, self.fps) if self.total_frames > 0 else 0.0

    def get_frame_at(self, sec: float) -> np.ndarray | None:
        if self.total_frames <= 10:
            return None
        target_sec = (sec % max(1.0, self.duration - 2.0)) + 1.0
        frame_idx = int(target_sec * self.fps) % self.total_frames
        return self.frames[frame_idx]

    def get_frame_at_offset(self, elapsed_sec: float) -> np.ndarray | None:
        if self.total_frames <= 0:
            return None
        frame_idx = int(max(0.0, elapsed_sec) * self.fps) % self.total_frames
        return self.frames[frame_idx]

    def close(self):
        self.frames.clear()


def ensure_scene_clip(case_dir: Path, clip_spec: dict, ffmpeg_exe: str) -> Path | None:
    """Downloads a specific targeted video clip segment (e.g. 8-12s of exact archival action) for a specific scene beat."""
    fname = clip_spec.get("filename")
    if not fname:
        return None
    out_path = case_dir / fname
    if out_path.exists() and out_path.stat().st_size > 30_000:
        return out_path

    yt_url = clip_spec.get("url")
    query = clip_spec.get("query")
    start_ts = clip_spec.get("start", "00:00:04")
    end_ts = clip_spec.get("end", "00:00:15")
    try:
        if not yt_url and query:
            out = subprocess.check_output(
                [
                    "yt-dlp",
                    "--js-runtimes",
                    "node",
                    "--flat-playlist",
                    "--dump-json",
                    f"ytsearch5:{query}",
                ],
                text=True,
                encoding="utf-8",
            )
            for line in out.strip().splitlines():
                d = json.loads(line)
                dur = d.get("duration") or 0
                if 15 <= dur <= 900:
                    yt_url = f"https://www.youtube.com/watch?v={d['id']}"
                    break
        if yt_url:
            print(f"[INFO] Downloading targeted scene clip '{fname}' ({start_ts}-{end_ts}) from {yt_url}...", flush=True)
            subprocess.run(
                [
                    "yt-dlp",
                    "--js-runtimes",
                    "node",
                    "--remote-components",
                    "ejs:github",
                    "--ffmpeg-location",
                    ffmpeg_exe,
                    "--download-sections",
                    f"*{start_ts}-{end_ts}",
                    "-f",
                    "best[height<=720]/best",
                    "-o",
                    str(out_path),
                    yt_url,
                ],
                check=True,
            )
            if out_path.exists() and out_path.stat().st_size > 30_000:
                return out_path
    except Exception as e:
        print(f"[WARN] Could not download targeted scene clip '{fname}': {e}", flush=True)
    return None


def resolve_visual_frame(item, elapsed_sec: float) -> np.ndarray:
    if isinstance(item, (VideoClipPool, VideoSubClip)):
        frm = item.get_frame_at_offset(elapsed_sec)
        if frm is not None:
            return frm
        return np.zeros((HEIGHT, WIDTH, 3), dtype=np.uint8)
    return item


async def build_short(episode_path: Path, allow_recreate: bool = False) -> Path:
    episode_path = episode_path.resolve()
    # Automatically use channel root directory (e.g., d:\youtube short\clutch if episode is inside clutch\episodes)
    channel_root = episode_path.parent.parent if (episode_path.parent.name == "episodes") else WORKSPACE_DIR
    assets_dir = channel_root / "assets"
    output_dir = channel_root / "output"
    temp_dir = channel_root / "temp"
    history_file = channel_root / "posted_history.json"

    output_dir.mkdir(parents=True, exist_ok=True)
    temp_dir.mkdir(parents=True, exist_ok=True)

    with open(episode_path, "r", encoding="utf-8") as f:
        ep = json.load(f)

    case_id = ep["case_id"]
    if not allow_recreate and history_file.exists():
        with open(history_file, "r", encoding="utf-8") as hf:
            hist = json.load(hf)
        posted_ids = {item.get("case_id") for item in hist.get("posted_cases", [])}
        if case_id in posted_ids:
            raise RuntimeError(f"Duplicate prevention triggered: '{case_id}' was already posted!")

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    v2_style = bool(ep.get("v2_style", False))
    hd_sharpen = bool(ep.get("hd_sharpen", v2_style))
    seamless_loop = bool(ep.get("seamless_loop", False))
    voice = ep.get("voice", "en-US-AndrewNeural" if v2_style else "en-US-ChristopherNeural")
    rate = ep.get("rate", "+12%" if v2_style else "+10%")
    pitch = ep.get("pitch", "+0Hz" if v2_style else "-4Hz")
    show_scene_badges = bool(ep.get("show_scene_badges", v2_style))
    do_group_words = bool(ep.get("group_short_words", v2_style))
    custom_highlights = {str(w).strip().lower() for w in ep.get("highlight_words", [])}
    bgm_style = ep.get("bgm_style", "sports_modern" if v2_style else "mystery")

    # Detect unique declared visuals across all scenes so rich episodes NEVER auto-repeat or inject random talking heads!
    unique_declared_imgs = set()
    for sc in ep["scenes"]:
        for im_n in sc.get("images", []):
            unique_declared_imgs.add(im_n)
        if sc.get("clip"):
            unique_declared_imgs.add(sc["clip"])
    disable_auto_source = bool(
        ep.get("disable_auto_source_clip", False) or (v2_style and len(unique_declared_imgs) >= 6)
    )

    # 1. Ensure real video footage + real/cinematic photos exist for this case
    case_dir = assets_dir / case_id
    case_dir.mkdir(parents=True, exist_ok=True)
    global ASSETS_DIR
    ASSETS_DIR = assets_dir
    if disable_auto_source:
        source_clip_path = None
        clip_pool = VideoClipPool(None)
    else:
        source_clip_path = ensure_real_video_clip(case_id, ep, ffmpeg_exe)
        clip_pool = VideoClipPool(source_clip_path)

    scene_records = []
    all_voice_samples = []
    scene_boundaries = []
    current_sample = 0
    total_scenes = len(ep["scenes"])

    for idx, scene in enumerate(ep["scenes"]):
        is_last_scene = idx == total_scenes - 1
        wav_p = temp_dir / f"{case_id}_scene_{idx}.wav"

        # Download any targeted scene-specific video clips if specified
        for clip_spec in scene.get("clip_downloads", []):
            ensure_scene_clip(case_dir, clip_spec, ffmpeg_exe)

        if scene.get("type") == "soundbite" and scene.get("clip"):
            # REAL BROADCAST SOUNDBITE INTERRUPT: extract authentic video audio & sync frames directly!
            clip_p = case_dir / scene["clip"]
            sb_start = float(scene.get("audio_start", 0.0))
            sb_dur_limit = float(scene.get("max_duration", 3.4))
            subprocess.run(
                [
                    ffmpeg_exe,
                    "-y",
                    "-ss",
                    f"{sb_start:.2f}",
                    "-t",
                    f"{sb_dur_limit:.2f}",
                    "-i",
                    str(clip_p),
                    "-ar",
                    str(SAMPLE_RATE),
                    "-ac",
                    "1",
                    str(wav_p),
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            with wave.open(str(wav_p), "rb") as wf:
                raw_sb = wf.readframes(wf.getnframes())
                sb_samples = np.frombuffer(raw_sb, dtype=np.int16).astype(np.float32) / 32768.0
            pk = float(np.max(np.abs(sb_samples))) if len(sb_samples) else 1.0
            gain = float(scene.get("audio_gain", 0.90))
            if pk > 0.005:
                sb_samples = np.clip(sb_samples * (gain / pk), -0.96, 0.96)
            # Short 20ms smooth fade-in/out on soundbite edges to prevent clicks
            edge_n = min(len(sb_samples) // 6, int(0.025 * SAMPLE_RATE))
            if edge_n > 10:
                sb_samples[:edge_n] *= np.linspace(0.0, 1.0, edge_n, dtype=np.float32)
                sb_samples[-edge_n:] *= np.linspace(1.0, 0.0, edge_n, dtype=np.float32)
            scene_audio = sb_samples
            duration_sec = len(scene_audio) / SAMPLE_RATE
            vp = VideoClipPool(clip_p)
            scene_images = [vp] if vp.total_frames > 0 else []
            adjusted_words = []
            for cl in scene.get("caption_lines", []):
                adjusted_words.append(
                    {"word": cl["text"], "start": float(cl["start"]), "end": float(cl["end"])}
                )
            scene_boundaries.append((current_sample, scene.get("part", "SOUNDBITE")))
            scene_records.append(
                {
                    "scene": scene,
                    "idx": idx,
                    "start_sec": current_sample / SAMPLE_RATE,
                    "duration_sec": duration_sec,
                    "images": scene_images,
                    "raw_words": adjusted_words,
                    "words": adjusted_words,
                    "clip_offset": sb_start,
                    "is_soundbite": True,
                }
            )
            all_voice_samples.append(scene_audio)
            current_sample += len(scene_audio)
            continue

        mp3_p = temp_dir / f"{case_id}_scene_{idx}.mp3"
        raw_timings = await synthesize_scene_with_word_timings(
            scene["narration"], voice, rate, pitch, mp3_p, wav_p, ffmpeg_exe
        )
        samples, adjusted_words = read_wav_samples_and_trim(wav_p, raw_timings, scene["narration"])
        if do_group_words:
            display_words = group_short_words(adjusted_words)
        else:
            display_words = adjusted_words
        if seamless_loop and is_last_scene:
            # ZERO trailing dead air on final scene so ending loops straight into Frame 0!
            scene_audio = samples
        else:
            pause_sec = 0.04 if v2_style else 0.08
            pause = np.zeros(int(pause_sec * SAMPLE_RATE), dtype=np.float32)
            scene_audio = np.concatenate([samples, pause])

        scene_boundaries.append((current_sample, scene["part"]))
        duration_sec = len(scene_audio) / SAMPLE_RATE

        # Load scene-specific visuals (can be still images .png/.jpg OR targeted video clips .mp4)
        scene_images = []
        for img_name in scene.get("images", []):
            p = case_dir / img_name
            if p.exists():
                if p.suffix.lower() in (".mp4", ".mov", ".webm", ".mkv"):
                    vp = VideoClipPool(p)
                    if vp.total_frames > 0:
                        scene_images.append(vp)
                else:
                    im = cv2.imread(str(p))
                    if im is not None:
                        im = trim_pillarbox_borders(im)
                        scene_images.append(enhance_frame_brightness_and_vibrance(im))

        if not scene_images and scene.get("wikimedia_query"):
            fetched = fetch_wikimedia_photos(scene["wikimedia_query"], case_dir, f"wiki_s{idx}", limit=2)
            for fp in fetched:
                im = cv2.imread(str(fp))
                if im is not None:
                    im = trim_pillarbox_borders(im)
                    scene_images.append(enhance_frame_brightness_and_vibrance(im))

        # Legacy fallback only when auto source clip is enabled and episode didn't supply full unique visuals
        has_video_beat = any(isinstance(x, (VideoClipPool, VideoSubClip)) for x in scene_images)
        if not disable_auto_source and clip_pool.total_frames > 30 and not has_video_beat:
            sub_clip = VideoSubClip(clip_pool, start_offset_sec=idx * 8.5 + 2.0)
            if idx == 0:
                scene_images = [sub_clip] + scene_images
            elif len(scene_images) == 1:
                scene_images = [scene_images[0], sub_clip, scene_images[0]]
            elif len(scene_images) == 2:
                scene_images = [scene_images[0], sub_clip, scene_images[1]]

        scene_records.append(
            {
                "scene": scene,
                "idx": idx,
                "start_sec": current_sample / SAMPLE_RATE,
                "duration_sec": duration_sec,
                "images": scene_images,
                "raw_words": adjusted_words,
                "words": display_words,
                "clip_offset": idx * 7.5 + 3.0,
                "is_soundbite": False,
            }
        )
        all_voice_samples.append(scene_audio)
        current_sample += len(scene_audio)

    full_voice = np.concatenate(all_voice_samples)
    audio_dir = channel_root / "branding" / "audio"
    bgm_file_opt = None
    if ep.get("bgm_file"):
        cand = Path(ep["bgm_file"])
        bgm_file_opt = cand if cand.is_absolute() else (audio_dir / ep["bgm_file"])
    elif v2_style and audio_dir.exists():
        pref_name = "bgm_modern_hiphop.mp3" if bgm_style == "hiphop_modern" else "bgm_sports_action.mp3"
        if (audio_dir / pref_name).exists():
            bgm_file_opt = audio_dir / pref_name
    elif (channel_root / "branding" / "bgm.mp3").exists():
        bgm_file_opt = channel_root / "branding" / "bgm.mp3"

    bgm = generate_background_music(
        len(full_voice),
        scene_boundaries,
        scene_records=scene_records,
        bgm_style=bgm_style,
        bgm_file=bgm_file_opt if (bgm_file_opt and bgm_file_opt.exists()) else None,
        ffmpeg_exe=ffmpeg_exe,
        sfx_dir=audio_dir if audio_dir.exists() else None,
        seamless_loop=seamless_loop,
    )
    mixed = np.clip(full_voice * 0.96 + bgm, -0.98, 0.98)
    mixed_int16 = (mixed * 32767.0).astype(np.int16)

    master_wav = temp_dir / f"{case_id}_master.wav"
    with wave.open(str(master_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(mixed_int16.tobytes())

    total_duration = len(full_voice) / SAMPLE_RATE
    total_frames = int(math.ceil(total_duration * FPS))
    style_label = "V2 High-Retention Viral" if v2_style else "@true.touchdown style"
    print(
        f"[INFO] Rendering {style_label} Short ({total_duration:.2f}s, {total_frames} frames @ {FPS}fps, {len(unique_declared_imgs)} unique visuals)...",
        flush=True,
    )

    final_mp4 = output_dir / f"{case_id}.mp4"
    # Direct raw BGR24 -> FFmpeg H.264 CRF-17 pipe (eliminates blurry OpenCV mp4v intermediate compression!)
    ff_proc = subprocess.Popen(
        [
            ffmpeg_exe,
            "-y",
            "-f",
            "rawvideo",
            "-vcodec",
            "rawvideo",
            "-pix_fmt",
            "bgr24",
            "-s",
            f"{WIDTH}x{HEIGHT}",
            "-r",
            str(FPS),
            "-i",
            "-",
            "-i",
            str(master_wav),
            "-c:v",
            "libx264",
            "-preset",
            "fast",
            "-crf",
            "17" if hd_sharpen else "19",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            str(final_mp4),
        ],
        stdin=subprocess.PIPE,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    thumb_frame_idx = 6 if v2_style else 2

    for f_idx in range(total_frames):
        t_sec = f_idx / FPS
        active = scene_records[-1]
        for rec in scene_records:
            if rec["start_sec"] <= t_sec < rec["start_sec"] + rec["duration_sec"]:
                active = rec
                break

        local_t = max(0.0, t_sec - active["start_sec"])
        dur = max(0.01, active["duration_sec"])
        sc_part = active["scene"].get("part", "")
        sc_accent = tuple(active["scene"].get("accent_color", [255, 215, 30]))

        # Subtle crisp impact micro-shake on opening HOOK (0.0-0.20s) and BUT twist (0.0-0.18s)
        shake_x, shake_y = 0, 0
        if v2_style and sc_part in ("HOOK", "BUT") and local_t < 0.20:
            decay = max(0.0, 1.0 - local_t / 0.20)
            shake_x = int(round(math.sin(local_t * 95.0) * 10.0 * decay))
            shake_y = int(round(math.cos(local_t * 110.0) * 7.0 * decay))

        num_imgs = len(active["images"])
        frame_bgr = None

        if num_imgs >= 2:
            # Support multi-cue `switch_at_words` OR single `switch_at_word` (when 2 beats) OR balanced beat pacing
            cue_words = active["scene"].get("switch_at_words")
            split_points: list[float] = []
            if cue_words and len(cue_words) == num_imgs - 1:
                for cw in cue_words:
                    for w_obj in active["raw_words"]:
                        if w_obj["word"].strip(".,!?\"'—-").lower() == str(cw).lower():
                            cand = max(0.9, min(dur - 0.9, w_obj["start"]))
                            if not split_points or cand > split_points[-1] + 0.7:
                                split_points.append(cand)
                                break
            elif num_imgs == 2 and active["scene"].get("switch_at_word"):
                cue_word = str(active["scene"]["switch_at_word"]).lower()
                for w_obj in active["raw_words"]:
                    if w_obj["word"].strip(".,!?\"'—-").lower() == cue_word:
                        split_points.append(max(1.0, min(dur - 1.0, w_obj["start"])))
                        break

            if len(split_points) == num_imgs - 1:
                edges = [0.0] + split_points + [dur]
                beat_idx = num_imgs - 1
                for bi in range(num_imgs):
                    if edges[bi] <= local_t < edges[bi + 1]:
                        beat_idx = bi
                        break
                beat_start, beat_end = edges[beat_idx], edges[beat_idx + 1]
                beat_progress = (local_t - beat_start) / max(0.01, beat_end - beat_start)
                time_since_switch = local_t - beat_start
            else:
                beat_dur = dur / num_imgs
                beat_idx = min(num_imgs - 1, int(local_t / max(0.01, beat_dur)))
                beat_progress = (local_t - beat_idx * beat_dur) / max(0.01, beat_dur)
                time_since_switch = local_t - beat_idx * beat_dur

            # Varied documentary Ken Burns motion + snappy V2 punch-in on cut arrival (no ghost dissolves!)
            motion_mode = (active["idx"] * 3 + beat_idx) % 4
            if motion_mode == 0:
                zoom = 1.01 + 0.09 * beat_progress
                pan_x = -0.35 + 0.70 * beat_progress
                pan_y = -0.20 + 0.40 * beat_progress
            elif motion_mode == 1:
                zoom = 1.10 - 0.08 * beat_progress
                pan_x = 0.35 - 0.70 * beat_progress
                pan_y = 0.25 - 0.50 * beat_progress
            elif motion_mode == 2:
                zoom = 1.02 + 0.10 * beat_progress
                pan_x = 0.10 - 0.20 * beat_progress
                pan_y = -0.35 + 0.70 * beat_progress
            else:
                zoom = 1.09 - 0.07 * beat_progress
                pan_x = -0.25 + 0.50 * beat_progress
                pan_y = 0.30 - 0.60 * beat_progress

            if v2_style and time_since_switch < 0.16:
                punch = (1.0 - time_since_switch / 0.16) ** 2
                zoom += 0.045 * punch

            curr_item = active["images"][beat_idx]
            curr_img = resolve_visual_frame(curr_item, time_since_switch)
            is_still = not isinstance(curr_item, (VideoClipPool, VideoSubClip))
            skip_heavy_enhance = is_still or v2_style
            beat_crops = active["scene"].get("beat_crop_9x16", [])
            beat_biases = active["scene"].get("beat_crop_x_bias", [])
            force_9x16 = bool(beat_crops[beat_idx]) if beat_idx < len(beat_crops) else bool(active["scene"].get("crop_9x16", False))
            c_bias = float(beat_biases[beat_idx]) if beat_idx < len(beat_biases) else float(active["scene"].get("crop_x_bias", 0.0))
            frame_bgr = format_frame_true_touchdown_style(
                curr_img,
                zoom=zoom,
                pan_x=pan_x,
                pan_y=pan_y,
                already_enhanced=skip_heavy_enhance,
                editorial_card=v2_style,
                accent_color=sc_accent,
                shake_x=shake_x,
                shake_y=shake_y,
                force_full_9x16=force_9x16,
                crop_x_bias=c_bias,
                hd_sharpen=hd_sharpen,
            )

            # Optional pulsing red target circle / arrow focus callout for this beat
            callouts = active["scene"].get("callouts", [])
            active_callout = callouts[beat_idx] if beat_idx < len(callouts) else (active["scene"].get("callout") if beat_idx == 0 else None)
            if active_callout:
                frame_bgr = draw_focus_callout(frame_bgr, active_callout, time_since_switch)

            # Legacy cross-dissolve ONLY when v2_style is False (V2 uses crisp zero-ghost hard cuts + zoom-punch!)
            if not v2_style and beat_idx > 0 and time_since_switch < 0.14:
                alpha = time_since_switch / 0.14
                prev_item = active["images"][beat_idx - 1]
                prev_img = resolve_visual_frame(prev_item, 3.0)
                prev_still = not isinstance(prev_item, (VideoClipPool, VideoSubClip))
                prev_zoom = 1.09 if ((beat_idx - 1) % 2 == 0) else 1.02
                prev_bgr = format_frame_true_touchdown_style(
                    prev_img, zoom=prev_zoom, pan_x=-0.35, pan_y=0.30, already_enhanced=prev_still
                )
                frame_bgr = cv2.addWeighted(frame_bgr, alpha, prev_bgr, 1.0 - alpha, 0.0)

        elif num_imgs == 1:
            half = dur * 0.52
            pan_dir = 1.0 if active["idx"] % 2 == 0 else -1.0
            single_item = active["images"][0]
            vid_t = (active["clip_offset"] + local_t) if active.get("is_soundbite") else local_t
            single_img = resolve_visual_frame(single_item, vid_t)
            is_still = not isinstance(single_item, (VideoClipPool, VideoSubClip))
            force_9x16 = bool(active["scene"].get("crop_9x16", False))
            c_bias = float(active["scene"].get("crop_x_bias", 0.0))
            if active.get("is_soundbite"):
                prog = local_t / max(0.01, dur)
                zoom = 1.04 + 0.06 * prog
                frame_bgr = format_frame_true_touchdown_style(
                    single_img,
                    zoom=zoom,
                    pan_x=0.0,
                    pan_y=0.0,
                    already_enhanced=True,
                    editorial_card=v2_style,
                    accent_color=sc_accent,
                    shake_x=shake_x,
                    shake_y=shake_y,
                    force_full_9x16=force_9x16,
                    crop_x_bias=c_bias,
                    hd_sharpen=hd_sharpen,
                )
            elif local_t < half:
                prog = local_t / max(0.01, half)
                zoom = 1.01 + 0.08 * prog
                pan_x = pan_dir * (-0.35 + 0.70 * prog)
                pan_y = -0.25 + 0.50 * prog
                frame_bgr = format_frame_true_touchdown_style(
                    single_img,
                    zoom=zoom,
                    pan_x=pan_x,
                    pan_y=pan_y,
                    already_enhanced=is_still,
                    editorial_card=v2_style,
                    accent_color=sc_accent,
                    shake_x=shake_x,
                    shake_y=shake_y,
                    force_full_9x16=force_9x16,
                    crop_x_bias=c_bias,
                    hd_sharpen=hd_sharpen,
                )
            else:
                prog = (local_t - half) / max(0.01, dur - half)
                zoom = 1.14 + 0.07 * prog
                pan_x = -pan_dir * (-0.30 + 0.60 * prog)
                pan_y = 0.25 - 0.50 * prog
                frame_bgr = format_frame_true_touchdown_style(
                    single_img,
                    zoom=zoom,
                    pan_x=pan_x,
                    pan_y=pan_y,
                    already_enhanced=is_still,
                    editorial_card=v2_style,
                    accent_color=sc_accent,
                    shake_x=shake_x,
                    shake_y=shake_y,
                    force_full_9x16=force_9x16,
                    crop_x_bias=c_bias,
                    hd_sharpen=hd_sharpen,
                )
                if not v2_style and (local_t - half) < 0.14:
                    alpha = (local_t - half) / 0.14
                    prev_bgr = format_frame_true_touchdown_style(
                        single_img, zoom=1.08, pan_x=pan_dir * 0.35, pan_y=0.25, already_enhanced=is_still
                    )
                    frame_bgr = cv2.addWeighted(frame_bgr, alpha, prev_bgr, 1.0 - alpha, 0.0)
            if active["scene"].get("callout"):
                frame_bgr = draw_focus_callout(frame_bgr, active["scene"]["callout"], local_t)

        else:
            shot_local_progress = (local_t % 2.6) / 2.6
            zoom = 1.0 + 0.05 * shot_local_progress
            clip_sec = active["clip_offset"] + local_t
            raw_visual = clip_pool.get_frame_at(clip_sec)
            if raw_visual is None:
                raw_visual = np.zeros((HEIGHT, WIDTH, 3), dtype=np.uint8)
            frame_bgr = format_frame_true_touchdown_style(raw_visual, zoom=zoom, editorial_card=v2_style, accent_color=sc_accent)

        # Optional sleek top-third hook/stat badge on key dramatic beats (HOOK, BUT, REVEAL_1, REVEAL_2)
        if show_scene_badges and (
            active["scene"].get("show_badge", sc_part in ("HOOK", "BUT", "REVEAL_1", "REVEAL_2"))
        ):
            badge_dur = 2.9 if sc_part == "HOOK" else 2.4
            frame_bgr = draw_scene_badge(
                frame_bgr,
                active["scene"].get("headline", ""),
                active["scene"].get("subtext", ""),
                sc_accent,
                local_t,
                display_dur=min(badge_dur, max(1.2, dur - 0.15)),
            )

        # Find exact spoken word/phrase & word age at local_t
        active_word = None
        word_age = 1.0
        for w_obj in active["words"]:
            if w_obj["start"] <= local_t <= w_obj["end"]:
                active_word = w_obj["word"]
                word_age = max(0.0, local_t - w_obj["start"])
                break

        frame_bgr = draw_true_touchdown_caption(
            frame_bgr,
            active_word,
            word_age_sec=word_age,
            v2_style=v2_style,
            custom_highlights=custom_highlights,
        )
        if f_idx == thumb_frame_idx:
            thumb_vertical = output_dir / f"{case_id}_thumb_vertical.jpg"
            cv2.imwrite(str(thumb_vertical), frame_bgr, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
            thumb_16x9 = cv2.resize(frame_bgr, (1280, 720), interpolation=cv2.INTER_AREA)
            bg_16x9 = cv2.GaussianBlur(thumb_16x9, (35, 35), 0)
            fg_h = 720
            fg_w = int(WIDTH * (fg_h / HEIGHT))
            fg_16x9 = cv2.resize(frame_bgr, (fg_w, fg_h), interpolation=cv2.INTER_AREA)
            x_off = (1280 - fg_w) // 2
            bg_16x9[:, x_off : x_off + fg_w] = fg_16x9
            thumb_path = output_dir / f"{case_id}_thumb.jpg"
            cv2.imwrite(str(thumb_path), bg_16x9, [int(cv2.IMWRITE_JPEG_QUALITY), 95])

        ff_proc.stdin.write(frame_bgr.tobytes())

    ff_proc.stdin.close()
    rc = ff_proc.wait()
    clip_pool.close()
    if rc != 0:
        raise RuntimeError(f"FFmpeg direct pipe exited with code {rc}")
    print(f"[SUCCESS] Rendered V4 Crisp HD Short: {final_mp4}", flush=True)
    return final_mp4


if __name__ == "__main__":
    allow_rec = "--recreate" in sys.argv
    args = [a for a in sys.argv[1:] if a != "--recreate"]
    ep_arg = Path(args[0]) if args else WORKSPACE_DIR / "episodes" / "ep001_room_1046.json"
    asyncio.run(build_short(ep_arg, allow_recreate=allow_rec))
