from PIL import Image, ImageDraw, ImageFont
import numpy as np
from pathlib import Path

target_dir = Path(r"d:\youtube short\assets\alcatraz_1962_impossible_escape")
font_bold = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 44)
font_title = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 54)
font_sub = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 32)
font_body = ImageFont.truetype(r"C:\Windows\Fonts\segoeuib.ttf", 38)
font_small = ImageFont.truetype(r"C:\Windows\Fonts\consola.ttf", 26)

w, h = 1080, 1080

# 1. scene_05_raft_evidence.png
canvas = Image.new("RGB", (w, h), (18, 20, 24))
draw = ImageDraw.Draw(canvas)

for y in range(0, h, 4):
    c = 16 + int(6 * np.sin(y / 40.0))
    draw.line([(0, y), (w, y)], fill=(c, c + 2, c + 4), width=4)

draw.rectangle([(50, 50), (w - 50, h - 50)], outline=(195, 45, 45), width=6)
draw.rectangle([(62, 62), (w - 62, h - 62)], outline=(80, 85, 95), width=2)

draw.rectangle([(70, 70), (w - 70, 180)], fill=(195, 45, 45))
draw.text((100, 85), "FBI FORENSIC EVIDENCE LOG", font=font_title, fill=(255, 255, 255))
draw.text((100, 142), "CASE FILE: 76-26295 // ALCATRAZ ESCAPE 1962", font=font_small, fill=(240, 240, 240))

lines = [
    ("EXHIBIT ITEM:", "INFLATABLE RAFT & HOMEMADE PADDLES"),
    ("MATERIALS:", "50 VULCANIZED RUBBERIZED RAINCOATS"),
    ("ADHESIVE:", "STOLEN LIQUID CONTACT CEMENT & HEAT PIPES"),
    ("PROPULSION:", "PLYWOOD PADDLES & ACCORDION INFLATOR"),
    ("RECOVERED:", "CHRONOLOGY SEARCH // ANGEL ISLAND SHORE"),
    ("STATUS:", "ZERO BODIES RECOVERED // CASE ACTIVE")
]

y_pos = 230
for label, val in lines:
    draw.text((90, y_pos), label, font=font_bold, fill=(255, 205, 55))
    draw.text((90, y_pos + 48), val, font=font_body, fill=(240, 240, 245))
    draw.line([(90, y_pos + 95), (w - 90, y_pos + 95)], fill=(50, 55, 65), width=2)
    y_pos += 115

draw.rectangle([(650, 820), (990, 930)], outline=(220, 40, 40), width=5)
draw.text((680, 845), "CONFIDENTIAL", font=font_title, fill=(220, 40, 40))
draw.text((720, 895), "U.S. DEPT OF JUSTICE", font=font_small, fill=(220, 40, 40))

canvas.save(str(target_dir / "scene_05_raft_evidence.png"))
print("Saved scene_05_raft_evidence.png")

# 2. scene_06b_john_anglin_letter.png
canvas2 = Image.new("RGB", (w, h), (24, 22, 20))
draw2 = ImageDraw.Draw(canvas2)

for y in range(0, h, 4):
    c = 22 + int(5 * np.sin(y / 35.0))
    draw2.line([(0, y), (w, y)], fill=(c, c - 2, c - 4), width=4)

draw2.rectangle([(50, 50), (w - 50, h - 50)], outline=(210, 175, 75), width=6)
draw2.rectangle([(62, 62), (w - 62, h - 62)], outline=(90, 80, 60), width=2)

draw2.rectangle([(70, 70), (w - 70, 180)], fill=(40, 36, 30))
draw2.text((100, 85), "SAN FRANCISCO POLICE DEPT", font=font_title, fill=(255, 220, 110))
draw2.text((100, 142), "EVIDENCE ARCHIVE // 2013 HANDWRITTEN LETTER", font=font_small, fill=(200, 190, 170))

letter_lines = [
    "\"My name is John Anglin.",
    "I escape from Alcatraz in June 1962",
    "with my brother Clarence and Frank Morris.",
    "",
    "I'm 83 years old and in bad shape.",
    "I have cancer.",
    "",
    "Yes, we all made it that night",
    "but barely!\""
]

y_pos2 = 225
for line in letter_lines:
    if line:
        draw2.text((100, y_pos2), line, font=font_body, fill=(255, 250, 235))
    y_pos2 += 48

draw2.rectangle([(90, 780), (w - 90, 950)], fill=(35, 30, 25), outline=(180, 50, 50), width=3)
draw2.text((120, 805), "FBI LAB FORENSIC VERDICT:", font=font_bold, fill=(240, 80, 80))
draw2.text((120, 860), "* DNA & Fingerprints: INCONCLUSIVE", font=font_sub, fill=(230, 230, 230))
draw2.text((120, 902), "* US Marshals: Case remains OPEN until age 100", font=font_sub, fill=(230, 230, 230))

canvas2.save(str(target_dir / "scene_06b_john_anglin_letter.png"))
print("Saved scene_06b_john_anglin_letter.png")
