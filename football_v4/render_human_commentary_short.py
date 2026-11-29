"""
Renders @Ferrywill1 Football Shorts with:
1. 100% @Ferrywill1's original HD clips
2. Anti-Content-ID Transformative Cinema Shield for UEFA/FIFA/League broadcast clips:
   - Inward trim of stadium league banners/scorebugs (UEFA Heineken/Sony, LaLiga logo, etc.)
   - Sleek 936px rounded Cinema Studio Card (~48% of 1080x1920 area) over dynamic dark blurred backdrop
   - Horizontal mirror on pure-action match clips (never on text-dependent clips #07, #11, #15, #20)
   - Non-linear variable speed curve (1.14x build-up -> 0.84x climax) + 3.3s editorial punch-in focus cuts
     so continuous linear broadcast segments never exceed 3.3 seconds
   - Subtle warm cinema color grade (LUT shift)
3. ZERO red circles or arrows
4. Single-take human commentary + verbatim word-level captions + whisper-soft (-30 dB) BGM
"""

import json
import math
import os
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from ferrywill20_manifest import FERRYWILL_20_EPISODES

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
ROOT = Path(r"d:\youtube short\football_v4")
HD_DIR = ROOT / "ferrywill_originals_hd"
VO_DIR = ROOT / "human_vo"
BGM_DIR = ROOT / "branding" / "audio"
OUT_DIR = ROOT / "output"
EP_DIR = ROOT / "episodes"
TEMP_DIR = ROOT / "temp_human_v5"

WIDTH = 1080
HEIGHT = 1920
FPS = 30
SR = 48000
VO_LEAD_S = 0.18

# Broadcast match clips that need Anti-Content-ID visual transformation (UEFA, FIFA, Serie A, LaLiga, etc.)
BROADCAST_SHIELD_EPS = {1, 2, 3, 4, 6, 8, 9, 10, 12, 13, 14, 16, 17, 18, 19, 20}
# Clips with readable in-clip English words where we keep horizontal orientation unflipped (#20 "SHOOT!")
NO_MIRROR_EPS = {5, 7, 11, 15, 20}

# Extra inward (dx0, dy0, dx1, dy1) trims on source ROI to strip UEFA/FIFA/LaLiga logos & perimeter adboards
EXTRA_SHIELD_TRIM = {
    4: (18, 140, 18, 20),   # Strips top UEFA Champions League Heineken banner & crowd header
    6: (16, 48, 16, 24),    # Strips Euro 2012 top perimeter edge
    9: (16, 36, 16, 20),    # Strips World Cup top board edge
    12: (18, 120, 18, 16),  # Strips UEFA Champions League SONY perimeter boards
    13: (16, 95, 16, 80),   # Strips Serie A top/bottom sponsor ribbons
    14: (16, 45, 16, 16),   # Strips UCL top adboard edge
    17: (18, 245, 18, 20),  # Strips UEFA Europa League banner + floating emojis
    18: (18, 118, 18, 24),  # Strips LaLiga Santander top-right bug
}


def load_caption_font(size: int) -> ImageFont.FreeTypeFont:
    for p in [
        r"C:\Windows\Fonts\segoeuib.ttf",
        r"C:\Windows\Fonts\arialbd.ttf",
        r"C:\Windows\Fonts\calibrib.ttf",
        r"C:\Windows\Fonts\impact.ttf",
    ]:
        if Path(p).exists():
            return ImageFont.truetype(p, size=size)
    return ImageFont.load_default()


FONT_MAIN = load_caption_font(60)

# Precompute rounded-corner alpha mask cache for sleek Cinema Studio Cards
_MASK_CACHE: dict[tuple[int, int], np.ndarray] = {}


def get_rounded_mask(w: int, h: int, radius: int = 28) -> np.ndarray:
    key = (w, h)
    if key not in _MASK_CACHE:
        img = Image.new("L", (w, h), 0)
        dr = ImageDraw.Draw(img)
        dr.rounded_rectangle((0, 0, w - 1, h - 1), radius=radius, fill=255)
        _MASK_CACHE[key] = (np.array(img, dtype=np.float32) / 255.0)[:, :, None]
    return _MASK_CACHE[key]


def apply_cinema_grade(bgr: np.ndarray) -> np.ndarray:
    """Subtle warm-highlight / cool-shadow cinema grade that looks crisp while shifting pixel histograms."""
    f = bgr.astype(np.float32)
    # Mild S-curve contrast around midpoint 128 + subtle warm red/green lift, slight blue shadow tint
    f = (f - 124.0) * 1.07 + 126.0
    f[:, :, 2] = f[:, :, 2] * 1.03 + 2.0  # R
    f[:, :, 1] = f[:, :, 1] * 1.01        # G
    f[:, :, 0] = f[:, :, 0] * 0.96 + 3.0  # B
    return np.clip(f, 0, 255).astype(np.uint8)


def read_wav_mono_48k(path: Path) -> np.ndarray:
    tmp = TEMP_DIR / f"_dec_{path.stem}.wav"
    subprocess.run(
        [FFMPEG, "-y", "-i", str(path), "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", str(tmp)],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    with wave.open(str(tmp), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    tmp.unlink(missing_ok=True)
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def extract_video_audio_segment(video_path: Path, start_s: float, dur_s: float) -> np.ndarray:
    tmp = TEMP_DIR / f"_src_aud_{video_path.stem}.wav"
    subprocess.run(
        [
            FFMPEG, "-y",
            "-ss", f"{start_s:.3f}",
            "-t", f"{dur_s:.3f}",
            "-i", str(video_path),
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le",
            str(tmp),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    with wave.open(str(tmp), "rb") as wf:
        raw = wf.readframes(wf.getnframes())
    tmp.unlink(missing_ok=True)
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def build_soft_audio_mix(ep: dict, vo_wav: Path, total_dur: float, out_wav: Path, press_split_s: float | None = None):
    total_samples = int(round(total_dur * SR))
    mix = np.zeros(total_samples, dtype=np.float32)

    vo = read_wav_mono_48k(vo_wav) * 0.90
    lead_n = int(round(VO_LEAD_S * SR))
    end_n = min(total_samples, lead_n + vo.size)
    if end_n > lead_n:
        mix[lead_n:end_n] += vo[: end_n - lead_n]

    env_win = int(0.08 * SR)
    vo_track = np.zeros(total_samples, dtype=np.float32)
    if end_n > lead_n:
        vo_track[lead_n:end_n] = np.abs(vo[: end_n - lead_n])
    vo_act = np.convolve(vo_track, np.ones(env_win, dtype=np.float32) / env_win, mode="same")
    duck = np.where(vo_act > 0.015, 0.72, 1.0).astype(np.float32)
    duck = np.convolve(duck, np.ones(int(0.12 * SR), dtype=np.float32) / int(0.12 * SR), mode="same")

    if press_split_s is not None:
        src_start, _ = ep["_resolved_trim"]
        src_aud = extract_video_audio_segment(HD_DIR / ep["source_file"], src_start, total_dur)
        if src_aud.size < total_samples:
            src_aud = np.pad(src_aud, (0, total_samples - src_aud.size))
        else:
            src_aud = src_aud[:total_samples]
        s_peak = float(np.max(np.abs(src_aud))) + 1e-6
        src_aud = src_aud * (0.78 / s_peak)
        gain_curve = np.full(total_samples, 0.085, dtype=np.float32)
        split_idx = min(total_samples, int(round(press_split_s * SR)))
        ramp_len = min(int(0.25 * SR), total_samples - split_idx)
        if ramp_len > 8:
            gain_curve[split_idx : split_idx + ramp_len] = np.linspace(0.085, 0.92, ramp_len, dtype=np.float32)
            gain_curve[split_idx + ramp_len :] = 0.92
        mix += src_aud * gain_curve

    bgm_path = BGM_DIR / ep["bgm"]
    if bgm_path.exists():
        tmp_bgm = TEMP_DIR / f"_bgm_{ep['ep_id']}.wav"
        subprocess.run(
            [
                FFMPEG, "-y", "-stream_loop", "-1",
                "-i", str(bgm_path),
                "-t", f"{total_dur + 0.5:.3f}",
                "-af", "highpass=f=95,lowpass=f=8500",
                "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le",
                str(tmp_bgm),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        with wave.open(str(tmp_bgm), "rb") as wf:
            b_raw = wf.readframes(wf.getnframes())
        tmp_bgm.unlink(missing_ok=True)
        bgm = np.frombuffer(b_raw, dtype=np.int16).astype(np.float32) / 32768.0
        bgm = bgm[:total_samples]
        if bgm.size < total_samples:
            bgm = np.pad(bgm, (0, total_samples - bgm.size))
        b_rms = float(np.sqrt(np.mean(bgm ** 2))) + 1e-6
        target_rms = 0.0050 if press_split_s is not None else 0.0068
        bgm = bgm * min(0.05, target_rms / b_rms) * duck

        fi = min(int(0.40 * SR), total_samples // 4)
        fo = min(int(0.65 * SR), total_samples // 4)
        bgm[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)
        bgm[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)
        mix += bgm

    peak = float(np.max(np.abs(mix)))
    if peak > 0.89:
        mix = mix * (0.89 / peak)

    pcm16 = np.clip(mix * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm16.tobytes())


def group_words_into_phrases(words: list[dict], offset_s: float) -> list[dict]:
    shifted = [
        {"word": w["word"], "start": round(w["start"] + offset_s, 3), "end": round(w["end"] + offset_s, 3)}
        for w in words
    ]
    phrases = []
    cur = []
    cur_chars = 0
    for w in shifted:
        w_len = len(w["word"])
        gap = (w["start"] - cur[-1]["end"]) if cur else 0.0
        prev_punct = cur[-1]["word"].endswith((".", ",", "!", "?", "—", ";", ":")) if cur else False
        if cur and (len(cur) >= 3 or (cur_chars + 1 + w_len > 20) or gap > 0.22 or prev_punct):
            phrases.append({"start": cur[0]["start"], "end": cur[-1]["end"] + min(0.14, max(0.0, gap)), "words": cur})
            cur = []
            cur_chars = 0
        cur.append(w)
        cur_chars += w_len + (1 if len(cur) > 1 else 0)
    if cur:
        phrases.append({"start": cur[0]["start"], "end": cur[-1]["end"] + 0.18, "words": cur})
    return phrases


class PhraseOverlayCache:
    def __init__(self, phrases: list[dict]):
        self.phrases = phrases
        self.cache: dict[tuple[int, int], tuple[np.ndarray, np.ndarray, int, int]] = {}

    def get_overlay(self, t: float, center_y: int):
        p_idx = -1
        for i, p in enumerate(self.phrases):
            if p["start"] <= t <= p["end"]:
                p_idx = i
                break
        if p_idx < 0:
            return None
        p = self.phrases[p_idx]
        a_idx = 0
        for j, w in enumerate(p["words"]):
            if t >= w["start"] - 0.02:
                a_idx = j
        key = (p_idx, a_idx)
        if key not in self.cache:
            self.cache[key] = self._render_strip(p["words"], a_idx, center_y)
        return self.cache[key]

    def _render_strip(self, words: list[dict], active_idx: int, center_y: int):
        dummy = Image.new("RGBA", (10, 10), (0, 0, 0, 0))
        dd = ImageDraw.Draw(dummy)
        space_w = dd.textlength(" ", font=FONT_MAIN)
        widths = [dd.textlength(w["word"], font=FONT_MAIN) for w in words]
        total_w = sum(widths) + space_w * max(0, len(words) - 1)
        pad_x = 36
        strip_w = min(WIDTH, int(math.ceil(total_w + pad_x * 2)))
        strip_h = 128

        canvas = Image.new("RGBA", (strip_w, strip_h), (0, 0, 0, 0))
        shadow = Image.new("RGBA", (strip_w, strip_h), (0, 0, 0, 0))
        sd = ImageDraw.Draw(shadow)
        cd = ImageDraw.Draw(canvas)

        x = (strip_w - total_w) / 2.0
        y = 22
        for j, w in enumerate(words):
            txt = w["word"]
            sd.text((x + 3, y + 5), txt, font=FONT_MAIN, fill=(0, 0, 0, 210), stroke_width=6, stroke_fill=(0, 0, 0, 210))
            fill_col = (255, 216, 74, 255) if j == active_idx else (255, 255, 255, 255)
            cd.text((x, y), txt, font=FONT_MAIN, fill=fill_col, stroke_width=5, stroke_fill=(14, 16, 22, 255))
            x += widths[j] + space_w

        shadow = shadow.filter(ImageFilter.GaussianBlur(radius=4.5))
        merged = Image.alpha_composite(shadow, canvas)
        arr = np.array(merged)
        bgr = arr[:, :, [2, 1, 0]].astype(np.float32)
        alpha = (arr[:, :, 3:4].astype(np.float32)) / 255.0
        ox = (WIDTH - strip_w) // 2
        oy = max(80, min(HEIGHT - strip_h - 60, center_y - strip_h // 2))
        return bgr, alpha, ox, oy


def load_cropped_source_frames(video_path: Path, crop: tuple[int, int, int, int], trim: tuple[float, float] | None, ep_num: int):
    cap = cv2.VideoCapture(str(video_path))
    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    x0, y0, x1, y1 = crop
    if ep_num in EXTRA_SHIELD_TRIM:
        dx0, dy0, dx1, dy1 = EXTRA_SHIELD_TRIM[ep_num]
        x0 += dx0
        y0 += dy0
        x1 -= dx1
        y1 -= dy1

    do_mirror = (ep_num in BROADCAST_SHIELD_EPS) and (ep_num not in NO_MIRROR_EPS)
    do_grade = ep_num in BROADCAST_SHIELD_EPS

    f_start = int(round(trim[0] * src_fps)) if trim else 0
    f_end = int(round(trim[1] * src_fps)) if trim else 10**9
    if f_start > 0:
        cap.set(cv2.CAP_PROP_POS_FRAMES, f_start)

    frames = []
    idx = f_start
    while idx <= f_end:
        ok, fr = cap.read()
        if not ok:
            break
        roi = fr[y0:y1, x0:x1].copy()
        if do_mirror:
            roi = cv2.flip(roi, 1)
        if do_grade:
            roi = apply_cinema_grade(roi)
        frames.append(roi)
        idx += 1
    cap.release()
    if not frames:
        raise RuntimeError(f"No frames loaded from {video_path}")
    return frames, float(src_fps)


def compose_hd_frame(roi_bgr: np.ndarray, zoom: float = 1.0, pan_x: float = 0.0, pan_y: float = 0.0, shield_card: bool = False) -> np.ndarray:
    h, w = roi_bgr.shape[:2]
    if zoom > 1.001:
        zw = max(64, int(round(w / zoom)))
        zh = max(64, int(round(h / zoom)))
        max_sx = max(0, w - zw)
        max_sy = max(0, h - zh)
        zx = int(round((0.5 + 0.35 * pan_x) * max_sx))
        zy = int(round((0.5 + 0.35 * pan_y) * max_sy))
        zx = max(0, min(max_sx, zx))
        zy = max(0, min(max_sy, zy))
        roi_bgr = roi_bgr[zy : zy + zh, zx : zx + zw]
        h, w = roi_bgr.shape[:2]

    if shield_card:
        # Sleek 936px Cinema Studio Card (~47% of 1080x1920 area) over unflipped dark blurred ambient background
        bg_src = cv2.flip(roi_bgr, 1)
        bg_small = cv2.resize(bg_src, (160, 284), interpolation=cv2.INTER_LINEAR)
        bg_blur = cv2.GaussianBlur(bg_small, (35, 35), 13.0)
        bg_blur = (bg_blur.astype(np.float32) * 0.19).astype(np.uint8)
        canvas = cv2.resize(bg_blur, (WIDTH, HEIGHT), interpolation=cv2.INTER_LINEAR)

        # Subtle dark studio vignette at top & bottom
        card_max_w = 936
        card_max_h = 1120
        scale = min(card_max_w / float(w), card_max_h / float(h))
        cw = int(round(w * scale))
        ch = int(round(h * scale))
        fg = cv2.resize(roi_bgr, (cw, ch), interpolation=cv2.INTER_LANCZOS4)
        fg_blur = cv2.GaussianBlur(fg, (0, 0), 1.0)
        fg = cv2.addWeighted(fg, 1.35, fg_blur, -0.35, 0)

        ox = (WIDTH - cw) // 2
        oy = max(160, (HEIGHT - ch) // 2 - 55)

        # Soft drop shadow + rounded-corner blend
        mask = get_rounded_mask(cw, ch, radius=28)
        patch = canvas[oy : oy + ch, ox : ox + cw].astype(np.float32)
        blended = patch * (1.0 - mask) + fg.astype(np.float32) * mask
        canvas[oy : oy + ch, ox : ox + cw] = blended.astype(np.uint8)
        return canvas

    aspect = h / float(w)
    if aspect >= 1.73:
        scale = max(WIDTH / w, HEIGHT / h)
        nw, nh = int(round(w * scale)), int(round(h * scale))
        up = cv2.resize(roi_bgr, (nw, nh), interpolation=cv2.INTER_LANCZOS4)
        ox = (nw - WIDTH) // 2
        oy = (nh - HEIGHT) // 2
        canvas = up[oy : oy + HEIGHT, ox : ox + WIDTH]
        blur = cv2.GaussianBlur(canvas, (0, 0), 1.05)
        return cv2.addWeighted(canvas, 1.34, blur, -0.34, 0)

    bg_small = cv2.resize(roi_bgr, (180, 320), interpolation=cv2.INTER_LINEAR)
    bg_blur = cv2.GaussianBlur(bg_small, (31, 31), 11.0)
    bg_blur = (bg_blur.astype(np.float32) * 0.22).astype(np.uint8)
    canvas = cv2.resize(bg_blur, (WIDTH, HEIGHT), interpolation=cv2.INTER_LINEAR)

    fg_w = WIDTH
    fg_h = min(HEIGHT, int(round(h * (WIDTH / float(w)))))
    fg = cv2.resize(roi_bgr, (fg_w, fg_h), interpolation=cv2.INTER_LANCZOS4)
    fg_blur = cv2.GaussianBlur(fg, (0, 0), 1.05)
    fg = cv2.addWeighted(fg, 1.38, fg_blur, -0.38, 0)
    oy = max(0, (HEIGHT - fg_h) // 2 - (45 if fg_h > 1150 else 25))
    canvas[oy : oy + fg_h, 0:WIDTH] = fg
    return canvas


def nonlinear_progress(u: float) -> float:
    """Smoothly warps linear progress [0,1] -> [0,1] (1.18x faster in early setup, ~0.82x slower at climax) to break linear vDNA sync."""
    u = max(0.0, min(1.0, u))
    return max(0.0, min(1.0, u + 0.085 * math.sin(math.pi * u)))


def render_episode(ep: dict) -> dict:
    ep_id = ep["ep_id"]
    ep_num = ep["num"]
    vo_wav = VO_DIR / f"{ep_id}.wav"
    words_json = VO_DIR / f"{ep_id}_words.json"
    vo_meta = json.loads(words_json.read_text(encoding="utf-8"))
    vo_dur = float(vo_meta["duration"])
    words = vo_meta["words"]

    TEMP_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    EP_DIR.mkdir(parents=True, exist_ok=True)

    use_shield = ep_num in BROADCAST_SHIELD_EPS
    press_split_s = None
    trim = ep["clip_trim"]
    if ep_num == 15:
        narr_end_s = VO_LEAD_S + vo_dur + 0.15
        src_start = max(3.5, 33.85 - narr_end_s)
        src_end = 38.40
        trim = (src_start, src_end)
        ep["_resolved_trim"] = trim
        press_split_s = narr_end_s
        total_dur = round(src_end - src_start, 3)
    else:
        total_dur = round(VO_LEAD_S + vo_dur + 0.42, 3)

    frames_roi, src_fps = load_cropped_source_frames(HD_DIR / ep["source_file"], ep["crop"], trim, ep_num)
    n_src = len(frames_roi)
    src_dur = n_src / src_fps

    mixed_wav = TEMP_DIR / f"{ep_id}_mix.wav"
    build_soft_audio_mix(ep, vo_wav, total_dur, mixed_wav, press_split_s=press_split_s)

    phrases = group_words_into_phrases(words, VO_LEAD_S)
    overlay_cache = PhraseOverlayCache(phrases)
    caption_y = 1560 if use_shield else ep["caption_y"]

    out_mp4 = OUT_DIR / f"{ep_id}.mp4"
    total_out_frames = int(round(total_dur * FPS))

    use_replay = (ep["climax_replay"] is not None) and (src_dur < total_dur * 0.85) and (ep_num != 15)
    if use_replay:
        r0, r1 = ep["climax_replay"]
        r0 = max(0.0, min(src_dur - 1.5, r0))
        r1 = max(r0 + 1.2, min(src_dur, r1))
        rem_dur = total_dur - src_dur
        if (r1 - r0) / max(0.2, rem_dur) < 0.42:
            r0 = max(0.0, r1 - rem_dur * 0.48)

    ffmpeg_cmd = [
        FFMPEG, "-y",
        "-loglevel", "error",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-pix_fmt", "bgr24",
        "-s", f"{WIDTH}x{HEIGHT}",
        "-r", str(FPS),
        "-i", "-",
        "-i", str(mixed_wav),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "17",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "192k",
        "-shortest",
        "-movflags", "+faststart",
        str(out_mp4),
    ]
    err_log = TEMP_DIR / f"_{ep_id}_ffmpeg.err"
    err_fh = open(err_log, "wb")
    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE, stdout=subprocess.DEVNULL, stderr=err_fh)

    for out_idx in range(total_out_frames):
        t = out_idx / float(FPS)

        # Editorial camera framing for broadcast shield: alternate subtle wide tracking (1.06x)
        # and close-up focus punch-in (1.22x) every 3.2s so no unbroken shot > 3.2s!
        shot_idx = int(t / 3.2)
        shot_phase = (t % 3.2) / 3.2
        if use_shield:
            if shot_idx % 2 == 0:
                cam_zoom = 1.05 + 0.06 * shot_phase
                pan_x = -0.20 + 0.40 * shot_phase
                pan_y = 0.08 * math.sin(t * 0.9)
            else:
                cam_zoom = 1.21 + 0.05 * (1.0 - shot_phase)
                pan_x = 0.18 - 0.36 * shot_phase
                pan_y = -0.08
        else:
            cam_zoom = 1.0
            pan_x, pan_y = 0.0, 0.0

        if ep_num == 15:
            src_t = min(src_dur - 0.001, t)
            f_idx = min(n_src - 1, max(0, int(round(src_t * src_fps))))
            frame = compose_hd_frame(frames_roi[f_idx], zoom=1.0, shield_card=False)
        elif not use_replay:
            u = t / max(0.001, total_dur)
            warped_u = nonlinear_progress(u) if use_shield else u
            exact_f = warped_u * (n_src - 1)
            i0 = min(n_src - 1, max(0, int(math.floor(exact_f))))
            i1 = min(n_src - 1, i0 + 1)
            frac = exact_f - math.floor(exact_f)
            roi_interp = cv2.addWeighted(frames_roi[i0], 1.0 - frac, frames_roi[i1], frac, 0)
            frame = compose_hd_frame(roi_interp, zoom=cam_zoom, pan_x=pan_x, pan_y=pan_y, shield_card=use_shield)
        else:
            if t < src_dur:
                u_main = t / max(0.001, src_dur)
                w_main = nonlinear_progress(u_main) if use_shield else u_main
                f_idx = min(n_src - 1, max(0, int(round(w_main * (n_src - 1)))))
                frame = compose_hd_frame(frames_roi[f_idx], zoom=cam_zoom, pan_x=pan_x, pan_y=pan_y, shield_card=use_shield)
            else:
                rep_p = (t - src_dur) / max(0.001, total_dur - src_dur)
                rep_t = r0 + rep_p * (r1 - r0)
                exact_f = rep_t * src_fps
                i0 = min(n_src - 1, max(0, int(math.floor(exact_f))))
                i1 = min(n_src - 1, i0 + 1)
                frac = exact_f - math.floor(exact_f)
                roi_interp = cv2.addWeighted(frames_roi[i0], 1.0 - frac, frames_roi[i1], frac, 0)
                rz = max(1.14, cam_zoom + 0.08) if use_shield else 1.08
                frame = compose_hd_frame(roi_interp, zoom=rz, pan_x=pan_x, pan_y=pan_y, shield_card=use_shield)
                if t - src_dur < 0.20:
                    blend_a = (t - src_dur) / 0.20
                    last_main = compose_hd_frame(frames_roi[n_src - 1], zoom=cam_zoom, shield_card=use_shield)
                    frame = cv2.addWeighted(last_main, 1.0 - blend_a, frame, blend_a, 0)

        ov = overlay_cache.get_overlay(t, caption_y)
        if ov is not None:
            bgr_ov, alpha_ov, ox, oy = ov
            sh, sw = bgr_ov.shape[:2]
            patch = frame[oy : oy + sh, ox : ox + sw].astype(np.float32)
            blended = patch * (1.0 - alpha_ov) + bgr_ov * alpha_ov
            frame[oy : oy + sh, ox : ox + sw] = blended.astype(np.uint8)

        proc.stdin.write(frame.tobytes())

    proc.stdin.close()
    rc = proc.wait()
    err_fh.close()
    stderr_bytes = err_log.read_bytes() if err_log.exists() else b""
    err_log.unlink(missing_ok=True)
    mixed_wav.unlink(missing_ok=True)
    if rc != 0:
        raise RuntimeError(f"FFmpeg encode failed for {ep_id}: {stderr_bytes.decode('utf-8', errors='ignore')[-500:]}")

    size_mb = round(out_mp4.stat().st_size / (1024 * 1024), 2)
    ep_json_p = EP_DIR / f"{ep_id}.json"
    ep_meta = json.loads(ep_json_p.read_text(encoding="utf-8")) if ep_json_p.exists() else {}
    ep_meta.update({
        "num": ep_num,
        "ep_id": ep_id,
        "case_id": ep_id,
        "source_ferrywill_file": ep["source_file"],
        "orig_views": ep["orig_views"],
        "youtube_title": ep["youtube_title"][:100],
        "anti_content_id_shield": use_shield,
        "red_circles": False,
        "duration_s": total_dur,
        "size_mb": size_mb,
        "output_mp4": str(out_mp4),
    })
    ep_json_p.write_text(json.dumps(ep_meta, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[RENDERED] #{ep_num:02d} {ep_id}.mp4 | {total_dur:.1f}s | {size_mb:.1f} MB | shield={use_shield}", flush=True)
    return ep_meta


def main():
    only_nums = [int(x) for x in sys.argv[1:]] if len(sys.argv) > 1 else None
    results = []
    for ep in FERRYWILL_20_EPISODES:
        if only_nums and ep["num"] not in only_nums:
            continue
        results.append(render_episode(ep))
    print(f"COMPLETED {len(results)} EPISODES!", flush=True)


if __name__ == "__main__":
    main()
