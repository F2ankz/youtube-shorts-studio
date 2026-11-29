"""
Official FORU Brand Badge Generator + Thai Overlay Bridge.
IMPORTANT RULE: NEVER use Pillow ImageDraw.text() to render Thai text (breaks Thai tone marks/vowels).
All Thai text overlays (Subtitles, End-Frames, Thumbnails) are delegated to `render_thai_overlays.mjs`
which uses Chromium HarfBuzz/DirectWrite + IBM Plex Sans Thai.
"""
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

BRAND_DIR = Path(r"D:\youtube short\forupremium\branding")
LOGO_SRC = BRAND_DIR / "foru-logo.jpg"
OVERLAY_OUT = BRAND_DIR / "foru_overlay_badge.png"
NODE_RENDERER = Path(r"D:\youtube short\forupremium\render_thai_overlays.mjs")


def build_official_logo_badge(target_logo_width: int = 216) -> Path:
    """Create crisp, proportion-true Brand Overlay badge from official foru-logo.jpg (no text drawing)."""
    img = Image.open(LOGO_SRC).convert("RGBA")
    arr = np.array(img, dtype=np.float32)

    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]
    dist = np.sqrt((255.0 - r) ** 2 + (255.0 - g) ** 2 + (255.0 - b) ** 2)

    mask_content = dist > 18.0
    ys, xs = np.where(mask_content)
    pad = 12
    x0, x1 = max(0, int(xs.min()) - pad), min(img.width, int(xs.max()) + pad)
    y0, y1 = max(0, int(ys.min()) - pad), min(img.height, int(ys.max()) + pad)

    cropped = img.crop((x0, y0, x1, y1))
    c_arr = np.array(cropped, dtype=np.float32)
    cr, cg, cb = c_arr[:, :, 0], c_arr[:, :, 1], c_arr[:, :, 2]
    cdist = np.sqrt((253.0 - cr) ** 2 + (252.0 - cg) ** 2 + (249.0 - cb) ** 2)
    c_arr[:, :, 3] = np.clip((cdist - 8.0) / 36.0, 0.0, 1.0) * 255.0
    logo_rgba = Image.fromarray(c_arr.astype(np.uint8), "RGBA")

    aspect = logo_rgba.height / logo_rgba.width
    new_w = target_logo_width
    new_h = max(1, int(round(new_w * aspect)))
    logo_resized = logo_rgba.resize((new_w, new_h), Image.Resampling.LANCZOS)

    pad_x, pad_y = 22, 16
    shadow_pad = 14
    badge_w = new_w + pad_x * 2
    badge_h = new_h + pad_y * 2
    canvas = Image.new("RGBA", (badge_w + shadow_pad * 2, badge_h + shadow_pad * 2), (0, 0, 0, 0))

    shadow = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle(
        [shadow_pad, shadow_pad + 3, shadow_pad + badge_w, shadow_pad + badge_h + 3],
        radius=18,
        fill=(14, 22, 17, 75),
    )
    canvas.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(6)))

    pill = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    ImageDraw.Draw(pill).rounded_rectangle(
        [shadow_pad, shadow_pad, shadow_pad + badge_w, shadow_pad + badge_h],
        radius=18,
        fill=(252, 248, 240, 224),
        outline=(184, 149, 82, 180),
        width=2,
    )
    canvas.alpha_composite(pill)
    canvas.alpha_composite(logo_resized, (shadow_pad + pad_x, shadow_pad + pad_y))
    canvas.save(OVERLAY_OUT)
    print(f"Saved official brand badge: {OVERLAY_OUT} ({canvas.size})")
    return OVERLAY_OUT


def render_thai_overlays(config_json_path: str | None = None):
    """Delegate all Thai text rendering to Chromium HarfBuzz + IBM Plex Sans Thai."""
    cmd = ["node", str(NODE_RENDERER)]
    if config_json_path:
        cmd.append(str(config_json_path))
    subprocess.run(cmd, check=True)


if __name__ == "__main__":
    build_official_logo_badge()
    render_thai_overlays()
