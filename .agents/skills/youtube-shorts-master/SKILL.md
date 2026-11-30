---
name: youtube-shorts-master
description: สกิลหลักครบวงจรสำหรับสร้างและแก้ไขคลิป YouTube Shorts คุณภาพระดับสตูดิโอ (รวมทุกสูตรลับ แนวคิด/Hook, ปกโปสเตอร์ High-CTR, ภาพแผนที่ 1:10m ไร้สีล้ำเขต & StudioSprite, เสียงพากย์ธรรมชาติโทน EP.06 1.000x, ฟอนต์ภาษาไทย HarfBuzz ไร้สระชน, Flow Veo MCP และการตั้งเวลาลงช่อง) ใช้เมื่อสั่ง "สร้างคลิป", "ทำ Shorts ตอนใหม่", "แก้คลิป EP...", หรือโคลนโปรเจกต์ไปทำต่อเครื่องอื่น
---

# YouTube Shorts Master Studio Skill (`youtube-shorts-master`)

สกิลแม่บทที่รวบรวม **องค์ความรู้ กฎเหล็ก และไปป์ไลน์ทั้งหมด** ที่ทำให้คลิปในเครื่องนี้ออกมามีคุณภาพสูงครบทุกมิติ ทั้ง **แนวคิด (Story/Hook)**, **ภาพ (1:10m Maps & Illustrated Sprites)**, **เสียง (True EP.06 Natural Voice & Sound Design)**, **ปก (High-CTR Poster Cover)** และ **คำ/ซับไตเติล (Zero-Typo Thai HarfBuzz)** พร้อมวิธีแก้ไขคลิปเดิมหลัง `git clone` ไปยังคอมเครื่องอื่น

---

## สารบัญสกิลย่อยในชุดนี้ (Modular Skill Architecture)

เวลาทำงานเจาะลึกในแต่ละด้าน ให้เปิดอ่านสกิลเฉพาะทางควบคู่กันเสมอ:
1. **[`thai-world-explainer`](../thai-world-explainer/SKILL.md)** — สูตรผลิตสารคดีแผนที่ ประวัติศาสตร์ ภัยพิบัติ เศรษฐกิจ สไตล์ GeoGlobeTales / OverSimplified ด้วย Remotion (`1080×1920 @ 30fps`) + แผนที่ `1:10m` แม่นยำระดับซับพิกเซล (`GeoMapCanvas.tsx`) + ตัวละคร `StudioSprite.tsx`
2. **[`thai-clear-tts`](../thai-clear-tts/SKILL.md)** — สูตรสังเคราะห์เสียงพากย์ภาษาไทยโทนมนุษย์จริง **มาตรฐาน EP.06 (`1.000x` Untouched Waveform)** ไม่เร่ง `atempo`, ไม่หั่นจังหวะหายใจ, ระบบแยกคำอ่าน `tts` ออกจากซับ `text`, Warm Podcast EQ (`GEMINI_NATURAL_AF`) และดนตรีคลอ C-minor Pulse (`-35 dB`)
3. **[`high-ctr-shorts-cover`](../high-ctr-shorts-cover/SKILL.md)** — สูตรออกแบบปกคลิปสไตล์โปสเตอร์หยุดนิ้วโป้ง (High-CTR Poster Cover) + การฝังปกลง `Frames 0..7` เพื่อให้หน้า `/shorts` แสดงปกอัตโนมัติ + สูตรตั้งชื่อคลิปและจัดหน้าช่อง YouTube
4. **[`thai-harfbuzz-typography`](../thai-harfbuzz-typography/SKILL.md)** — กฎเหล็กฟอนต์ภาษาไทย `IBM Plex Sans Thai` ผ่าน Chromium HarfBuzz (ห้ามใช้ Pillow วาดภาษาไทยเด็ดขาด), การตัดบรรทัดซับไตเติลไม่ให้มีคำติ่งบรรทัดที่ 3 และระบบตรวจซูมสระ-วรรณยุกต์ (`Visual QA Gate`)
5. **[`human-shorts-commentator`](../human-shorts-commentator/SKILL.md)** — สูตรทำคลิปพากย์ขยี้จังหวะคลิปไวรัล/ฟุตบอลแบบต่อเนื่องไร้รอยต่อ (`Single-Take Human Voice` + `gemini-3.5-transcribe` ซับระดับคำ)
6. **[`flow-mcp`](../flow-mcp/SKILL.md)** — สกิลเชื่อมต่อ Google Flow (Veo / Imagen) ผ่าน Local MCP Server สำหรับเจนภาพและวิดีโอหลายฉากต่อเนื่อง
7. **[`video-editing`](../video-editing/SKILL.md)** & **[`media-use`](../media-use/SKILL.md)** — ไปป์ไลน์ตัดต่อฟุตเทจจริงด้วย FFmpeg + Remotion และการจัดการสื่อประกอบ
8. **[`thai-cosmos-explainer`](../thai-cosmos-explainer/SKILL.md)** — สูตรผลิตสารคดีจักรวาล ดาวเคราะห์ ดาวเคราะห์นอกระบบ หลุมดำ กาแล็กซี และมัลติเวิร์ส พร้อมคลังความรู้ 9 โมดูลอัปเดตปี 2026 + สคริปต์ดึงภาพจริง NASA/Exoplanet Archive (`nasa_media_fetcher.py`)
9. **[`cosmos-expert-council`](../cosmos-expert-council/SKILL.md)** & **[`astropy`](../astropy/SKILL.md)** — สภาผู้เชี่ยวชาญดาราศาสตร์/จักรวาลวิทยา/ทฤษฎีสตริง 8 สาขาสำหรับ Fact-Check ระดับงานวิจัย + เครื่องมือคำนวณฟิสิกส์ดาราศาสตร์ด้วย Astropy

---

## 5 เสาหลักที่ทำให้คลิปออกมามีคุณภาพสูง (The 5 Quality Pillars)

### 1. แนวคิด & โครงเรื่องหยุดนิ้วโป้ง (`Story & Hook Architecture`)
- **โครงสร้าง 10 ฉาก (10-Beat Documentary Arc — ความยาวรวม `2:45–2:57` นาที ต่ำกว่าเพดาน Shorts `180s`):**
  - **Beat 1 (`0:00–0:17`) — Paradox Shock:** เปิดด้วยข้อเท็จจริงหรือตัวเลขที่ขัดสามัญสำนึกทันที (เช่น *"แผ่นดินไหว 9.1 ขยับเกาะฮอนชู 2.4 เมตร จนแกนโลกเอียงในพริบตา"*, *"ชาติรอบข้างตกเป็นเมืองขึ้นหมด แต่สยามรอดอยู่ชาติเดียว"*)
  - **Beat 2 (`0:17–0:32`) — Curiosity Hook:** ผูกปมคำถามที่คนต้องดูจนจบ (เช่น *"แต่กลับมีหมู่บ้านหนึ่งรอดชีวิตครบ 100% เพราะแผ่นหินโบราณอายุ 600 ปี!"*)
  - **Beat 3 (`0:32–0:51`) — Rewind Origin:** กรอย้อนกลับไปดูต้นเหตุเชิงภูมิศาสตร์/ประวัติศาสตร์บนแผนที่
  - **Beats 4–7 (`0:51–2:03`) — Escalation & Domino Chain:** ไล่ลำดับเหตุการณ์แบบโดมิโน สลับจังหวะระหว่าง **แผนที่ดาวเทียม (Satellite)**, **แผนที่ภูมิประเทศโบราณ (Vintage Relief)** และ **ฉากภาพวาดเต็มจอ (Full-Bleed Illustrated Cutaway)** ทุก 15–20 วินาทีเพื่อไม่ให้ตาคนดูล้า
  - **Beat 8 (`2:03–2:22`) — Climax / Secret Reveal:** เฉลยจุดพีคหรือหมากเด็ดที่ตั้งคำถามไว้ในต้นคลิป
  - **Beat 9 (`2:22–2:42`) — Global Impact / Aftermath:** ผลลัพธ์ที่เปลี่ยนโลกหรือระบบใหม่ที่เกิดขึ้น
  - **Beat 10 (`2:42–2:57`) — Timeless Payoff:** ประโยคสรุปคมๆ ที่ทิ้งข้อคิดทรงพลังให้คนอยากกดแชร์และคอมเมนต์
- **สไตล์การเขียนบทพูดให้เป็นธรรมชาติ:**
  - เขียนประโยคสั้น **วรรคละ `45–68` ตัวอักษร** คั่นจังหวะคิดด้วย `...` เหมือนเพื่อนเล่าเรื่องให้เพื่อนฟัง
  - หลีกเลี่ยงประโยคยาวติดกันเกิน 95 ตัวอักษร และอย่าลงท้ายด้วย `!` ถี่เกินไปในฟิลด์ `tts` (เพราะจะทำให้โมเดลเสียงตะโกนแข็งเหมือนโฆษณา)

### 2. ภาพ แผนที่ 1:10m ไร้สีล้ำเขต & สไปรต์งานวาด (`Visuals, Maps & StudioSprite`)
- **ความแม่นยำแผนที่ระดับ `1:10m` (`world_tales/src/GeoMapCanvas.tsx`):**
  - ใช้ `world-atlas/countries-10m.json` คู่กับ `getMerged10mGeometry(ids, clipBbox)`:
    - `merge: true` รวมหลายประเทศในจักรวรรดิเดียวกันให้ไร้เส้นพรมแดนยุคใหม่คั่นกลาง
    - `clipBbox: [lonMin, latMin, lonMax, latMax]` ป้องกันเกาะโพ้นทะเลข้ามทวีป (เช่น เฟรนช์เกียนา หรือหมู่เกาะแคริบเบียน) ติดสีไปด้วยเวลาไฮไลต์ประเทศแม่
  - สำหรับภูมิภาคที่ต้องซูมลึก (`scale > 1500`) ให้รัน `build_<region>_maps.py` ดึงภาพดาวเทียม + แรเงาสันเขาจริงระดับ `z=6` ลง `public/maps/` และเพิ่มพิกัดใน `src/map_bounds.json`
- **ตัวละครและพร็อพ `StudioSprite` (`world_tales/src/StudioSprite.tsx`):**
  - เจนภาพแผ่นรวม `2×2` บนพื้นหลังขาวบริสุทธิ์ `#FFFFFF` ลายเส้นหมึกคมเข้ม (`#1B1613`) ลงแสงเงาละเอียด ห้ามมีตัวหนังสือในภาพวาดเด็ดขาด
  - ไดคัทด้วย `extract_ep13_sprites.py` (Flood-fill ขอบนอก + ลบช่องว่างสีขาวปิดล้อมระหว่างแขน/ขา/สายไฟ + ลบขอบขาว 1px) แล้วตรวจผ่านแผ่นตารางหมากรุกมืด (`sprites_qa_sheet.png`) ทุกครั้ง

### 3. เสียงพากย์ธรรมชาติโทน EP.06 (`True 1.000x Human Voice & Sound`)
- **กฎเหล็กโทนเสียง EP.06 (`world_tales/thai_tts_articulator.py` + `build_ep13_audio.py`):**
  - ใช้ Custom Voice Design (`Frank Thai World Storyteller` — `voice_sej8utdhif7n` หรือโปรไฟล์ประจำ API Key ใน `gemini_voice_profile.json`)
  - **ห้ามเร่ง `atempo` (`1.000x` แท้)** และ **ห้ามใช้ `tighten_dead_air` หั่นลมหายใจกลางประโยค** (การเร่งสปีดแม้เพียง `+12%` จะทำให้เสียงทุ้มในอกหายและกลายเป็นเสียงผู้ประกาศเร่งรีบ)
  - คุมความยาวคลิปให้ `< 180s` ด้วย **การเกลาจำนวนพยางค์ของบทพูด** ไม่ใช่การเร่งสปีดไฟล์เสียง
  - แยกฟิลด์ `tts` (คำอ่านออกเสียงชัดเจน ไม่มี `ฯ`, แปลงตัวเลข/ปี ค.ศ./คำอ่านยาก เช่น `โศกนาฏกรรม`, `แผ่นหินสลัก`) ออกจากฟิลด์ `text` (ข้อความขึ้นจอ) และ **เปิดฟังไฟล์ `.wav` จริงตรวจทุกวรรคก่อนเรนเดอร์**
  - ผสมดนตรีคลอ `build_tense_pulse_bgm` (C-minor 118 BPM ระดับเบาพิเศษ `~ -35 dB`) + Micro-SFX (`pop`, `whoosh`, `rewind`, `alert_ping`, `stamp`) ไม่ให้กวนเสียงพูด

### 4. ปกโปสเตอร์ High-CTR & เฟรมแรกสำหรับหน้า `/shorts` (`Poster Thumbnail`)
- ตั้ง `pitchDeg={0}` บนแผนที่หน้าปกเสมอ และวางเลเยอร์ Vignette มืดไล่เฉด **ไว้นอก `<GeoMapCanvas>`** เพื่อไม่ให้ขอบดำเอียง
- องค์ประกอบครบ 5 ชั้น: (1) Pill Badge สีสดด้านบน, (2) พาดหัว 2 บรรทัดมีขอบดำหนา `17px #090A0F` (`paintOrder: "stroke fill"`), (3) แสงออร่าสีทองหลังจุดโฟกัส, (4) Hero Trio ตัวละคร/พร็อพ 3 ชิ้นเรียงซ้าย-กลาง-ขวา, (5) ป้ายคาดล่างเอียง `-2deg`
- **สำคัญมาก:** เรนเดอร์คอมโพเนนต์ปกเดียวกันลงใน **`Frames 0..7` (0.27 วินาทีแรก) ของ `Shot 1`** ทุกครั้ง เพื่อให้ตารางหน้าช่อง `/shorts` ดึงภาพปกโปสเตอร์ไปแสดงอัตโนมัติแม้ช่องยังไม่ได้ยืนยันเบอร์โทร

### 5. คำ ฟอนต์ภาษาไทย & ระบบตรวจ QA ก่อนเรนเดอร์ (`Thai HarfBuzz QA Gate`)
- **ห้ามใช้ Python Pillow (`PIL.ImageDraw.text`) วาดภาษาไทยเด็ดขาด** บังคับใช้ Remotion / Playwright Headless Chromium (`IBM Plex Sans Thai`) เท่านั้น
- รัน `node qa_epXX_stills.mjs` เพื่อเรนเดอร์ภาพนิ่งทุกฉากสำคัญมาเปิดดูด้วยตาก่อนเรนเดอร์จริง เช็กว่า:
  1. ไม่มีสระลอยหรือวรรณยุกต์ทับสระ (`่ ้ ๊ ๋` บน `ิ ี ึ ื ั`)
  2. ป้ายชื่อบนแผนที่ (`territoryLabels`) ไม่ทับกันเองและไม่ชนตัวละคร
  3. ซับไตเติลไม่ตัดคำสั้น 1 คำหลุดไปอยู่บรรทัดที่ 3 (เช่น `ตา!`, `นาที!`)

---

## คู่มือสำหรับเครื่องอื่น: โคลนจาก GitHub แล้วแก้ไขคลิป / สร้างตอนใหม่ทันที

### ขั้นตอนที่ 1: ติดตั้งครั้งแรกหลัง `git clone`
```powershell
git clone https://github.com/F2ankz/youtube-shorts-studio.git
cd youtube-shorts-studio

# ติดตั้งสกิลทั้งหมดเข้าเครื่อง + ติดตั้งแพ็กเกจ Node/Python + แตกไฟล์เสียงมาสเตอร์ EP.01-EP.13 พร้อมเรนเดอร์ทันที
.\setup-studio.ps1
```
*(หากต้องการสังเคราะห์เสียงพากย์ใหม่ด้วย Gemini TTS ให้คัดลอก `world_tales/.env.example` เป็น `world_tales/.env` แล้วใส่ `GEMINI_API_KEY=...`)*

### ขั้นตอนที่ 2: วิธีแก้ไขคลิปเดิม (เช่น แก้ข้อความ ป้ายแผนที่ ปก หรือสีแผนที่ของ EP.01–EP.13)
1. **เปิดพรีวิวแบบสด (Live Preview GUI) ในเบราว์เซอร์:**
   ```powershell
   cd world_tales
   npx remotion studio
   ```
2. **ไฟล์ที่ใช้แก้ของแต่ละตอน (`EP.XX`):**
   - แก้ฉาก แผนที่ สีประเทศ ตำแหน่งป้าย ตัวละคร หรือหน้าปก: แก้ที่ `world_tales/src/EpXX...Short.tsx`
   - แก้คำผิดในซับไตเติลบนจอ (โดยไม่ต้องเจนเสียงใหม่): แก้ฟิลด์ `"text"` ทั้งใน `"scenes"[i]["subs"]` และ `"subtitles"` ใน `world_tales/src/epXX_timeline.json`
   - แก้บทพูดและสังเคราะห์เสียงใหม่เฉพาะบางฉาก: แก้ใน `world_tales/build_epXX_audio.py` แล้วรัน `python -u build_epXX_audio.py` (ระบบแคชใน `episodes/epXX_human_temp/` จะเจนใหม่เฉพาะฉากที่ข้อความเปลี่ยน!)
3. **เรนเดอร์ภาพตรวจ QA และเรนเดอร์ไฟล์ `.mp4` + ปก `.jpg` ตัวใหม่:**
   ```powershell
   cd world_tales
   node qa_ep13_stills.mjs
   node render_ep13_video.mjs
   ```
   ไฟล์ผลลัพธ์จะอยู่ที่ `world_tales/output/epXX_....mp4` และ `world_tales/output/epXX_..._thumb.jpg` (ตั้ง `concurrency: 4` ไว้แล้วเพื่อความเสถียรสูงสุด ไม่แครชกลางคัน)
