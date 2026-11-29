# FORU PREMIUMS — MASTER PRODUCTION PLAYBOOK (SOP)

ไฟล์มาตรฐานการผลิตประจำโปรเจค `@forupremium` (ใช้ควบคุมทุก EP ตั้งแต่ EP01 v3 เป็นต้นไป)

## 1. แก่นธุรกิจที่ต้องสื่อสารให้ถูกต้องทุกตอน
- **FORU Premiums** คือผู้ให้บริการ **รับผลิตและจัดหาของพรีเมียมสำหรับองค์กร พร้อมสกรีน/พิมพ์/ปั๊มโลโก้บริษัทลูกค้า และจัดเซตแพ็กเกจจิ้ง**
- **ห้าม** ทำให้ผู้ชมเข้าใจผิดว่า FORU เป็นแบรนด์ขายร่มหรือขายสินค้าปลีกยี่ห้อ FORU
- โลโก้ `FORU` ที่ปรากฏบนสินค้าในละครสั้นเป็น **"ตัวอย่างงานสกรีน/ผลิต"** และต้องสื่อสารปิดท้ายชัดเจนเสมอว่า **"เปลี่ยนเป็นโลโก้บริษัทคุณได้"**
- **Website:** `https://forupremium.com` | **LINE OA:** `@forupremium`

## 2. Visual Identity & Branding System (1080×1920 Vertical 9:16 — B2B Corporate Relaunch)
- **Visual Style (Updated `2026-11-27` — Professional B2B Studio):**
  - ยกเลิกแนวการ์ตูน/ซิทคอม/มีมทั้งหมด (ซ่อนคลิปเดิม 10 คลิปเป็น `Private` แล้ว)
  - ใช้สไตล์ **Luxury Corporate B2B Product & Custom-Branding Showcase** เน้นภาพสินค้าจริงและผลงานสกรีน/เลเซอร์โลโก้จริงจาก `forupremium.com` จัดวางในสตูดิโอเรียบหรู น่าเชื่อถือระดับผู้บริหารและฝ่ายจัดซื้อองค์กร (ดูแผนคอนเทนต์รายสัปดาห์ที่ `D:\youtube short\forupremium\PRO_CONTENT_ROADMAP.md`)
- **Thai Typography & Zero-Typo Standard (MANDATORY):**
  - **ห้ามใช้ Python Pillow (`PIL.ImageDraw.text`) วาดข้อความภาษาไทยเด็ดขาด** (ทำให้ไม้โททับสระอี / ไม้เอกหาย)
  - บังคับเรนเดอร์ข้อความภาษาไทยทั้งหมดผ่าน **Chromium HarfBuzz Engine** (Remotion Studio หรือ `D:\youtube short\forupremium\render_thai_overlays.mjs`) ด้วยฟอนต์ **`IBM Plex Sans Thai`** (`D:\youtube short\forupremium\branding\fonts\IBMPlexSansThai-*.ttf`)
  - ต้องตรวจสะกดคำทุกคำและครอปซูมดูภาพข้อความภาษาไทยด้วยตา (`read_file`) เพื่อยืนยันว่าสระบน-ล่างและวรรณยุกต์ (`่ ้ ๊ ๋ ิ ี ึ ื ุ ู ็ ์`) แยกชั้นชัดเจนไม่ซ้อนทับก่อนเรนเดอร์วิดีโอทุกครั้ง
- **Reusable Compositing Tools:** `D:\youtube short\forupremium\render_thai_overlays.mjs` (ข้อความภาษาไทย) + `D:\youtube short\forupremium\build_brand_overlays.py` (สร้างเฉพาะ `foru_overlay_badge.png` จากโลโก้ต้นฉบับ)

### A. Brand Overlay มุมซ้ายบน (ตลอดทั้งคลิป ตั้งแต่เฟรม 0 ถึงเฟรมสุดท้าย)
- **ไฟล์ต้นฉบับ:** `D:\youtube short\forupremium\branding\foru-logo.jpg` (ตัดพื้นหลังโปร่งใส / ห้ามสร้างโลโก้ใหม่หรือบิดสัดส่วน)
- **ตำแหน่งเริ่มต้น (1080×1920):** `x = 80px` จากขอบซ้าย, `y = 180px` จากขอบบน (อยู่ใน Safe Zone ของ Reels / TikTok / Shorts)
- **ขนาดแนะนำ:** กว้าง ~`210–240px` อ่านชัดแต่ไม่แย่งสายตาจากใบหน้าตัวละคร
- **ความคมชัด:** ใส่แผ่นรองโปร่งแสงบาง ๆ (เช่น `rgba(255,255,255,0.78)` มุมโค้งมนพร้อมเงาอ่อน) เฉพาะเมื่อพื้นหลังมืดหรือซับซ้อนทำให้ตัวอักษร `FORU` ไม่ชัด
- **วิธีทำ:** ทำด้วย Post-Production Compositing (FFmpeg / Python) ห้ามให้ AI วาดโลโก้ Overlay เอง

### B. โลโก้บนตัวสินค้า (In-Scene Product Branding)
- วางบนพื้นผิวสินค้าจริงตาม Artwork อ้างอิง (ผ้าร่ม, ตัวกระบอกน้ำ, ผ้ากระเป๋า, ปกสมุด, กล่อง Gift Set, ตัวพัดลม)
- รักษาขนาด สี ตำแหน่ง และลักษณะงานพิมพ์ให้คงที่ตลอดทุกช็อต หาก AI ทำให้ตัวอักษรเพี้ยน ให้ซ่อมด้วย Compositing หรือแก้เฉพาะช็อตนั้น

### C. End Frame & B2B CTA (2.0–2.5 วินาทีท้ายคลิป)
- หมุนเวียนข้อความหลักตามอารมณ์ตอน:
  1. `"เปลี่ยนเป็นโลโก้บริษัทคุณได้"`
  2. `"รับผลิตของพรีเมียม พร้อมโลโก้องค์กร"`
  3. `"ของพรีเมียมที่คนอยากใช้จริง"`
  4. `"ให้แบรนด์คุณอยู่ในทุกวันของลูกค้า"`
- ช่องทางติดต่อบังคับ: **`FORU Premiums | LINE @forupremium`** (+ `forupremium.com`)

## 3. กฎการผลิต คุณภาพ และจริยธรรม (QA Gate ก่อนส่งมาสเตอร์)
1. **Format:** `1080×1920` (9:16), MP4 H.264 High Profile, `bt709`, AAC 48kHz Stereo, `+faststart`
2. **Subtitles:** อ่านง่าย ≤ 2 บรรทัดต่อจังหวะ, วางใน Safe Zone ช่วงล่างเหนือ UI แพลตฟอร์ม (ประมาณ `y = 1360–1520px`) ไม่บังใบหน้าและไม่ชนโลโก้มุมซ้ายบน
3. **8-Point AI Video QA:** Character Consistency, Product Consistency, Logo Accuracy, Physical Realism, Lip Sync, Scene Continuity, Platform Safe Zone, Clean Export (ไม่มีลายน้ำเครื่องมือ AI เช่น `Veo`, ไม่มีเฟรมเสีย, ไม่มี Dead Air)
4. **Budget & Tool Honesty:** ใช้ทรัพยากร/ไฟล์เดิมให้คุ้มที่สุด และใช้โมเดลที่ไม่เสียเครดิตก่อนเมื่อคุณภาพเหมาะสม **ห้ามกล่าวอ้างว่าใช้ 0 เครดิตโดยไม่ตรวจสอบสถานะจริงจากระบบก่อน** และขออนุมัติก่อนใช้เครื่องมือที่มีค่าใช้จ่ายเสมอ
5. **Approval Gate:** ส่ง Pre-Production Pack ครบ 13 ข้อก่อนเริ่มผลิตทุก EP และ **ห้ามเผยแพร่คลิปอัตโนมัติ** จนกว่าเจ้าของโปรเจคจะอนุมัติ
6. **Hashtag & B2B SEO Rule:** **ห้ามใส่ `#shorts`** ในชื่อคลิป คำอธิบาย หรือแท็ก ให้ใช้เฉพาะแฮชแท็กที่ตรงกับเว็บไซต์และธุรกิจของ FORU Premiums ได้แก่ **`#forupremiumcom`**, **`#ForuPremium`**, **`#ของขวัญพรีเมี่ยม`**, **`#รับผลิตของพรีเมี่ยม`**, **`#ของพรีเมี่ยมสกรีนโลโก้`** และแฮชแท็กชื่อสินค้าจริงของตอนนั้นเสมอ
7. **Measurement Cycle:** แยกวัดผล **"Viewer Engagement"** (3-sec hold, Avg Watch Time, Completion, Replay, Share/Save) กับ **"B2B Business Conversion"** (Profile Visits, LINE OA Inquiries) และทบทวนปรับสูตรทุก 5 EP
