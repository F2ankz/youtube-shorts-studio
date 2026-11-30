# YouTube Shorts Studio & Master AI Skills (`youtube-shorts-studio`)

คลังรวม **AI Skills ทั้งหมด + โค้ดต้นฉบับ Remotion / Python Studio** ที่ใช้สร้างและแก้ไขคลิป YouTube Shorts คุณภาพระดับสตูดิโอ ครบทั้ง **แนวคิด/Hook**, **ปกโปสเตอร์ High-CTR**, **แผนที่ 1:10m ไร้สีล้ำเขต & สไปรต์งานวาด**, **เสียงพากย์ธรรมชาติโทน EP.06 (1.000x)**, **ฟอนต์ภาษาไทย HarfBuzz ไร้สระชน**, **Flow Veo MCP** และ **ระบบอัปโหลด/จัดช่อง YouTube**

ออกแบบมาเพื่อให้ **คอมพิวเตอร์เครื่องอื่น `git clone` ไปติดตั้งสกิลและเปิดแก้ไขคลิปเดิม (`EP.01`–`EP.20`) หรือสั่ง AI สร้างตอนใหม่ (`EP.21+`) ต่อได้ทันที**

---

## ชุด Skill สร้างคลิปทั้งหมดในคลังนี้ (`.agents/skills/`)

เมื่อเปิดโฟลเดอร์นี้ใน **Antigravity IDE / Claude Code / Cursor / Codex** ระบบจะมองเห็นกฎเหล็กใน [`AGENTS.md`](./AGENTS.md) และสกิลทั้งหมดอัตโนมัติ (หรือรัน `.\setup-studio.ps1` เพื่อติดตั้งเป็น Global Plugin ใช้ได้ทุกโปรเจกต์ในเครื่อง):

| ชื่อ Skill | หน้าที่หลัก (ครบทุกมิติคุณภาพคลิป) |
| :--- | :--- |
| **[`youtube-shorts-master`](./.agents/skills/youtube-shorts-master/SKILL.md)** | **สกิลแม่บทครบวงจร ("Skill สร้างคลิป")** รวมสูตร 5 เสาหลัก (แนวคิด 10 ฉาก, ปก, ภาพแผนที่/สไปรต์, เสียง EP.06, คำ/ฟอนต์) + คู่มือแก้คลิปข้ามเครื่อง |
| **[`thai-world-explainer`](./.agents/skills/thai-world-explainer/SKILL.md)** | สูตรผลิตสารคดีแผนที่สไตล์ GeoGlobeTales / OverSimplified (`1080×1920 @ 30fps`), ตัวละคร Chibi Doughboy เต็มตัวสุดน่ารัก (`2.3` ส่วนหัว), แผนที่เวกเตอร์ `1:10m` ไร้สีล้ำเขต และแผนที่ภูมิประเทศ `z=6`/`z=7` |
| **[`thai-clear-tts`](./.agents/skills/thai-clear-tts/SKILL.md)** | สูตรเสียงพากย์ภาษาไทยโทนมนุษย์จริง **มาตรฐาน EP.06 (`1.000x` Untouched Waveform ไม่เร่ง `atempo` ไม่หั่นลมหายใจ)** + พจนานุกรมคำอ่านไทยกันเพี้ยน + Warm Podcast EQ + ดนตรีคลอ C-minor `-35 dB` |
| **[`high-ctr-shorts-cover`](./.agents/skills/high-ctr-shorts-cover/SKILL.md)** | สูตรออกแบบปกโปสเตอร์ 5 เลเยอร์หยุดนิ้วโป้ง + การฝังปกลง `Frames 0..7` ให้ตาราง `/shorts` แสดงปกอัตโนมัติ + สูตรตั้งชื่อคลิป & SEO เพลย์ลิสต์ |
| **[`thai-harfbuzz-typography`](./.agents/skills/thai-harfbuzz-typography/SKILL.md)** | กฎเหล็กฟอนต์ `IBM Plex Sans Thai` ผ่าน Chromium HarfBuzz (ห้ามใช้ Pillow วาดภาษาไทยเด็ดขาด), `paint-order: stroke fill`, กฎห้ามคำติ่งบรรทัด 3 และ Visual QA Gate |
| **[`human-shorts-commentator`](./.agents/skills/human-shorts-commentator/SKILL.md)** | สูตรพากย์คลิปไวรัล/กีฬาแบบต่อเนื่องไร้รอยต่อ (`Single-Take Voice` + `gemini-3.5-transcribe` ซับระดับคำ) |
| **[`flow-mcp`](./.agents/skills/flow-mcp/SKILL.md)** | สกิลและเซิร์ฟเวอร์เชื่อมต่อ Google Flow (Veo / Imagen) สำหรับเจนภาพและวิดีโอหลายฉากต่อเนื่อง (`flow-mcp/`) |
| **[`thai-cosmos-explainer`](./.agents/skills/thai-cosmos-explainer/SKILL.md)** | สกิลผลิตช่องจักรวาลครบทุกสเกล (ระบบสุริยะ → ดาวเคราะห์นอกระบบ → หลุมดำ → กาแล็กซี → เส้นใยจักรวาล → มัลติเวิร์ส 4 ระดับ) พร้อมคลังความรู้ 9 โมดูลอัปเดตปี 2026 + สคริปต์ดึงภาพและข้อมูล NASA API (`nasa_media_fetcher.py`) |
| **[`cosmos-expert-council`](./.agents/skills/cosmos-expert-council/SKILL.md)** | สภาผู้เชี่ยวชาญดาราศาสตร์และฟิสิกส์ทฤษฎี 8 สาขา (MIT จาก K-Dense Scientific Agents) สำหรับ Fact-Check และแยกแยะข้อเท็จจริงออกจากสมมติฐานมัลติเวิร์ส (Tier 1–4) |
| **[`astropy`](./.agents/skills/astropy/SKILL.md)** | สกิลคำนวณดาราศาสตร์และจักรวาลวิทยาแม่นยำด้วย Python `Astropy` (`Planck18`, Redshift/Comoving Distance, พิกัดท้องฟ้า, FITS) |
| **[`video-editing`](./.agents/skills/video-editing/SKILL.md)** & **[`media-use`](./.agents/skills/media-use/SKILL.md)** | ไปป์ไลน์ตัดต่อฟุตเทจจริงด้วย FFmpeg + Remotion และจัดการสื่อประกอบ |

*(รวมถึงชุดสกิลเสริมด้าน Remotion และเสียงใน `world_tales/.agents/skills/` และ SOP งาน B2B ของพรีเมียมใน `forupremium/MASTER_PLAYBOOK.md`)*

---

## วิธีใช้งานบนคอมเครื่องอื่น (Quick Start หลัง `git clone`)

### 1. โคลนโปรเจกต์และรันสคริปต์ติดตั้งคำสั่งเดียว

**สำหรับ Windows (PowerShell):**
```powershell
git clone https://github.com/F2ankz/youtube-shorts-studio.git
cd youtube-shorts-studio
.\setup-studio.ps1
```

**สำหรับ macOS / Linux:**
```bash
git clone https://github.com/F2ankz/youtube-shorts-studio.git
cd youtube-shorts-studio
chmod +x setup-studio.sh && ./setup-studio.sh
```

สิ่งที่ `setup-studio` ทำให้โดยอัตโนมัติ:
1. ติดตั้ง Skill ทั้งหมดเป็น Global Plugin ลงใน `~/.gemini/config/plugins/youtube-shorts-studio` (สำหรับ Antigravity) และ `~/.claude/skills` (สำหรับ Claude Code)
2. ติดตั้งแพ็กเกจ Node/Remotion (`world_tales/node_modules`) และแพ็กเกจ Python (`requirements.txt` พร้อม `imageio-ffmpeg` ในตัว)
3. แตกไฟล์เสียงมาสเตอร์คุณภาพสูงของ **`EP.01` ถึง `EP.20`** จาก `world_tales/public/audio_mp3/*.mp3` กลับมาเป็น `world_tales/public/audio/*.wav` ให้พร้อมแก้ไขและเรนเดอร์คลิปได้ทันทีโดยไม่ต้องเจนเสียงใหม่!

---

### 2. วิธีเปิดแก้ไขคลิปเดิม (`EP.01` – `EP.20`) บนเครื่องใหม่

#### ก. เปิดหน้าต่างพรีวิวแก้ไขสด (Remotion Studio GUI)
```powershell
cd world_tales
npx remotion studio
```
สามารถเลื่อนดูทุกเฟรมของ `Ep01` ถึง `Ep20` และหน้าปก `Ep01Thumbnail` ถึง `Ep20Thumbnail` แบบสดๆ ในเบราว์เซอร์

#### ข. ตำแหน่งไฟล์เวลาต้องการแก้จุดต่างๆ
- **แก้หน้าปก / สีแผนที่ / ป้ายชื่อประเทศ / ตำแหน่งตัวละคร:** แก้ที่ `world_tales/src/EpXX...Short.tsx` (เช่น `Ep13JapanTsunamiShort.tsx`, `Ep12SiamSurvivalShort.tsx`)
- **แก้ข้อความซับไตเติลบนจอ (โดยใช้เสียงเดิม):** แก้ฟิลด์ `"text"` ทั้งใน `"scenes"` และ `"subtitles"` ของไฟล์ `world_tales/src/epXX_timeline.json`
- **แก้บทพูดและสังเคราะห์เสียงพากย์ใหม่:**
  1. คัดลอก `world_tales/.env.example` เป็น `world_tales/.env` แล้วใส่ `GEMINI_API_KEY=...`
  2. แก้บทใน `world_tales/build_epXX_audio.py` แล้วรัน:
     ```powershell
     cd world_tales
     python -u build_ep13_audio.py
     ```

#### ค. เรนเดอร์เป็นไฟล์ `.mp4` + ภาพปก `.jpg` พร้อมอัปโหลด
ใช้สคริปต์กลาง `render_episode.mjs` ที่รองรับทุกตอน (`ep01` ถึง `ep20`):
```powershell
cd world_tales

# เรนเดอร์ทั้งภาพปก .jpg และวิดีโอตัวเต็ม .mp4 (1080x1920 @ 30fps)
node render_episode.mjs ep18

# หรือเรนเดอร์เฉพาะภาพปกอย่างเดียวอย่างรวดเร็ว
node render_episode.mjs ep18 --still-only
```
ไฟล์ที่ได้จะอยู่ใน `world_tales/output/`

---

### 3. วิธีสั่ง AI สร้างตอนใหม่ (`EP.21+`) บนเครื่องอื่น

เพียงเปิดโปรเจกต์นี้ใน Antigravity หรือ Claude Code แล้วพิมพ์สั่งตามปกติ เช่น:
> *"ใช้สกิล `youtube-shorts-master` สร้าง EP.21 เรื่อง [หัวข้อที่ต้องการ] โดยใช้ตัวการ์ตูนเต็มตัวสไตล์น่ารัก โทนเสียงและความเร็วธรรมชาติเหมือน EP.06 แผนที่ 1:10m แม่นยำ และทำปกโปสเตอร์ให้น่าดึงดูด"*

---

## ความปลอดภัยด้านข้อมูลลับ (Zero-Secret Policy)

คลังนี้ตั้งค่า `.gitignore` บล็อกไฟล์ความลับทั้งหมดไม่ให้ถูกอัปโหลดขึ้น GitHub โดยเด็ดขาด:
- **ไม่รวม** `.env` (API Keys ทุกชนิด) — ให้สร้างใหม่จาก `world_tales/.env.example` บนเครื่องปลายทาง
- **ไม่รวม** `youtube_channel_token.json`, `client_secret*.json`, `token.json` และโปรไฟล์ล็อกอิน Chrome (`chrome-profile`)
