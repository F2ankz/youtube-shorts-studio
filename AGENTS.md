# Workspace Rules — YouTube Shorts Studio (`youtube-shorts-studio`)

## คำสั่งบังคับอย่างแรกเมื่อโคลนโปรเจกต์มาที่เครื่องใหม่ (First-Run AI Bootstrap — MANDATORY)

หากตรวจพบว่าเครื่องนี้เพิ่ง `git clone` โปรเจกต์มาใหม่ (เช่น ยังไม่มีโฟลเดอร์ `world_tales/node_modules` หรือยังไม่มีไฟล์เสียง `world_tales/public/audio/ep13_japan_tsunami_2011_master.wav`):
1. **ให้รันสคริปต์ติดตั้งอัตโนมัติเป็นอันดับแรกทันที:**
   - บน Windows (PowerShell): รัน `.\setup-studio.ps1`
   - บน macOS / Linux: รัน `chmod +x setup-studio.sh && ./setup-studio.sh`
2. **ติดตั้ง Flow MCP (ถ้าผู้ใช้ต้องการเจนวิดีโอ Veo / ภาพจาก Google Flow):** รัน `powershell -ExecutionPolicy Bypass -File .\flow-mcp\flow-mcp\install.ps1` (Windows) หรือ `bash ./flow-mcp/flow-mcp/install.sh` (macOS/Linux)
3. **เปิดอ่านสกิลแม่บทก่อนเริ่มสร้างหรือแก้ไขคลิปทุกครั้ง:** อ่าน [`.agents/skills/youtube-shorts-master/SKILL.md`](.agents/skills/youtube-shorts-master/SKILL.md) ร่วมกับสกิลเฉพาะด้านใน `.agents/skills/` (`thai-world-explainer`, `thai-cosmos-explainer`, `cosmos-expert-council`, `astropy`, `thai-clear-tts`, `high-ctr-shorts-cover`, `thai-harfbuzz-typography`, `human-shorts-commentator`, `flow-mcp`)
4. **ตั้งค่า API Key (เฉพาะกรณีต้องการสังเคราะห์เสียงพากย์ใหม่ด้วย Gemini TTS):** หากยังไม่มีไฟล์ `world_tales/.env` ให้คัดลอกจาก `world_tales/.env.example` แล้วถาม `GEMINI_API_KEY` จากผู้ใช้มาใส่ (หากแค่แก้ภาพ/ซับไตเติล/ปกของ EP.01–EP.13 สามารถใช้ไฟล์เสียงที่แตกออกมาเรนเดอร์ด้วย `node render_episode.mjs ep13` ได้ทันทีโดยไม่ต้องใช้คีย์!)

## กฎบังคับด้านฟอนต์และการเรนเดอร์ภาษาไทย (Thai Typography & Zero-Typo Rule — MANDATORY)

1. **ห้ามใช้ Python Pillow (`PIL.ImageDraw.text`) เรนเดอร์ข้อความภาษาไทยโดยเด็ดขาด**
   - Pillow บน Windows ที่ไม่มี `libraqm` ไม่สามารถจัดตำแหน่งสระบน-ล่างและวรรณยุกต์ภาษาไทยได้ (ทำให้ **ไม้โททับสระอี**, **ไม้เอกหาย**, หรือสระชนกัน เช่น `เปลี่ยน`, `นี้`, `ที่`, `อยู่`)
2. **บังคับใช้ Chromium/HarfBuzz Renderer + ฟอนต์ `IBM Plex Sans Thai` เสมอ**
   - ใช้สคริปต์มาตรฐาน [`D:\youtube short\forupremium\render_thai_overlays.mjs`](file:///d:/youtube%20short/forupremium/render_thai_overlays.mjs) (Playwright + Headless Chrome + `IBM Plex Sans Thai` ใน `D:\youtube short\forupremium\branding\fonts\`) ในการสร้างไฟล์ Overlay PNG พื้นหลังโปร่งใส (Subtitles, End-Frame) และภาพปก Thumbnail ภาษาไทยทุกครั้ง
   - อนุญาตให้ใช้ Pillow เฉพาะงานตัด/ประกอบภาพที่ **ไม่มีการวาดข้อความภาษาไทย** เท่านั้น (เช่น การครอปโลโก้ต้นฉบับ `foru_overlay_badge.png`)
3. **บังคับตรวจสะกดคำและตรวจซูมภาพข้อความภาษาไทยก่อนประกอบคลิปทุกครั้ง (Thai QA Gate)**
   - ตรวจตัวสะกดทุกคำในสคริปต์ก่อนเรนเดอร์
   - หลังเรนเดอร์ PNG/JPG แล้ว ต้องครอปซูมเฉพาะจุดที่มีข้อความภาษาไทยและเปิดดูด้วย `read_file` เพื่อตรวจ **ทุกวรรณยุกต์และสระซ้อน** (`่ ้ ๊ ๋` บน `ิ ี ึ ื ั`, `ุ ู`, `็`, `์`) ให้แน่ใจว่าแยกชั้นสวยงาม ไม่มีวรรณยุกต์ทับสระ และไม่มีตัวอักษรหาย ก่อนส่งเข้า FFmpeg ทุกครั้ง

## กฎมาตรฐานช่อง FORU Premiums (`@forupremium`)

- อ้างอิง SOP ฉบับเต็มที่ `D:\youtube short\forupremium\MASTER_PLAYBOOK.md`
- ทุก EP ต้องมีโลโก้ต้นฉบับ `foru-logo.jpg` วางมุมซ้ายบนคงที่ (`x=80px, y=180px` บนเฟรม `1080×1920`), ปิดท้ายสื่อสารชัดเจนว่า **รับผลิตของพรีเมียมพร้อมเปลี่ยนเป็นโลโก้บริษัทลูกค้าได้** (`FORU Premiums | LINE @forupremium`), ไม่มีลายน้ำเครื่องมือ AI, และ **ห้ามเผยแพร่คลิปอัตโนมัติโดยไม่ได้รับอนุมัติ**
- **กฎแฮชแท็กและ SEO บังคับ:** **ห้ามใส่ `#shorts` (หรือแฮชแท็กกว้างไม่เกี่ยวกับธุรกิจ)** ในชื่อคลิป คำอธิบาย หรือแท็กเด็ดขาด ให้ใส่แฮชแท็กที่เกี่ยวกับเว็บไซต์และธุรกิจของเราเสมอ ได้แก่ **`#forupremiumcom` `#ForuPremium` `#ของขวัญพรีเมี่ยม` `#รับผลิตของพรีเมี่ยม`** + แฮชแท็กหมวดสินค้าจริงของตอนนั้น (เช่น `#พัดลมพกพา` `#พัดลมสกรีนโลโก้` `#รถเข็นพับได้` `#ผ้าห่มพรีเมี่ยม` `#ร่มสกรีนโลโก้`) พร้อมแนบลิงก์ `https://forupremium.com/...` ในคำอธิบายทุกครั้ง
