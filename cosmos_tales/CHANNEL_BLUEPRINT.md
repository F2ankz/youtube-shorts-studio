# พิมพ์เขียวช่องจักรวาล (`cosmos_tales/CHANNEL_BLUEPRINT.md`)

> โฟลเดอร์ตั้งต้นสำหรับ **ช่อง YouTube Shorts จักรวาล (ตั้งแต่ดาวเคราะห์ → ดาวเคราะห์นอกระบบ → หลุมดำ → กาแล็กซีอื่น → จุดจบจักรวาล → มัลติเวิร์ส)**

---

## 1. ตัวตนและจุดยืนของช่อง (Channel Positioning)

- **ธีมหลัก:** พาผู้ชมเดินทางข้ามสเกลแห่งจักรวาล — จากสิ่งที่ใกล้ตัวที่สุดอย่างดาวเคราะห์ในระบบสุริยะ ซูมออกสู่โลกฝนแก้วนอกระบบสุริยะ หลุมดำแสนล้านเท่าดวงอาทิตย์ กาแล็กซีและเส้นใยจักรวาล ไปจนถึงระดับ **มัลติเวิร์ส 4 ระดับและมิติที่ 11**
- **จุดต่างที่ทำให้คนกดติดตาม (USP):**
  1. **ข้อมูลสดใหม่ระดับปี 2026:** ใช้ข้อมูลจริงจากกล้อง JWST, Gaia, DESI, NASA Exoplanet Archive (ไม่เอาข้อมูลตำราเก่า 10 ปีที่แล้วมาเล่าซ้ำ!)
  2. **ซื่อสัตย์ทางวิทยาศาสตร์แต่เล่าสนุกสุดขีด:** ใช้กฎ **4 ระดับความจริง (Tier 1–4)** จาก [`cosmos-expert-council`](../.agents/skills/cosmos-expert-council/SKILL.md) แยกชัดว่าเรื่องไหนพิสูจน์แล้ว เรื่องไหนคือสมการฟิสิกส์ทฤษฎี เรื่องไหนคือสมมติฐานมัลติเวิร์ส
  3. **ภาพระดับ IMAX + เสียงเล่าธรรมชาติ 1.000x:** ผสมภาพจริงสาธารณสมบัติ NASA/ESA/JWST + วิดีโอ AI ซีนีมาติก (`flow-mcp`) + กราฟิกเทียบขนาด (Scale HUD) ใน Remotion (`1080×1920 @ 30fps`) คู่เสียงพากย์ทุ้มลึกน่าค้นหาโทน EP.06 (`thai-clear-tts`)

---

## 2. โครงสร้าง 6 เพลย์ลิสต์หลักหน้าช่อง (6-Scale Binge Ladder)

เรียงจากสเกลใกล้ตัว → ไกลสุดขอบจินตนาการ (ดูรายละเอียด 60 ตอนใน [คลังไอเดีย 60 ตอน](../.agents/skills/thai-cosmos-explainer/references/09_episode_bank_100_ideas.md)):

1. **Playlist 1 — ความลับระบบสุริยะ (Solar System Secrets):** ดาวพุธถึงเนปจูน, ดวงจันทร์ ~293 ดวงของดาวเสาร์, ยูโรปา/เอนเซลาดัส/ไททัน, Planet Nine, Voyager 1
2. **Playlist 2 — โลกสุดวิปริตนอกระบบสุริยะ (Extreme Exoplanets):** ฝนแก้ว, ฝนเหล็ก, น้ำแข็งติดไฟ, ดาวเคราะห์พเนจร, TRAPPIST-1, ดราม่า K2-18b
3. **Playlist 3 — สัตว์ประหลาดแห่งอวกาศ & หลุมดำ (Stars & Black Holes):** Stephenson 2-18, ดาวนิวตรอน, แมกนีทาร์, Phoenix A*, TON 618, สปาเก็ตตีฟิเคชัน, รังสีฮอว์คิง, หลุมขาว/รูหนอน
4. **Playlist 4 — กาแล็กซีอื่นและเส้นใยจักรวาล (Galaxies & Cosmic Web):** ทางช้างเผือก–แอนโดรเมดา (อัปเดต 50/50), JWST MoM-z14, Quipu Superstructure, Boötes Void, Great Attractor, Laniakea
5. **Playlist 5 — กำเนิดและจุดจบของจักรวาล (Cosmology & Cosmic Fate):** บิ๊กแบง, 93 พันล้านปีแสง, สสารมืด/พลังงานมืด (DESI), Big Freeze / Big Rip / Big Crunch / False Vacuum Decay
6. **Playlist 6 — มัลติเวิร์สและมิติสูง (Multiverse & Higher Dimensions):** มัลติเวิร์ส 4 ระดับ (Max Tegmark), Eternal Inflation, Many-Worlds, String Theory 11D & Branes, โฮโลกราฟิก, จักรวาลในหลุมดำ, มิติที่ 4, Kardashev Scale Type 0–V

---

## 3. สกิลและเครื่องมือที่ติดตั้งพร้อมใช้งานในเวิร์กสเปซนี้

| สกิล | บทบาทในการผลิตคลิปช่องจักรวาล |
| :--- | :--- |
| **[`thai-cosmos-explainer`](../.agents/skills/thai-cosmos-explainer/SKILL.md)** | สกิลหลัก + คลังความรู้จักรวาล 9 โมดูล + สคริปต์ดึงภาพ/ข้อมูล NASA API (`nasa_media_fetcher.py`) |
| **[`cosmos-expert-council`](../.agents/skills/cosmos-expert-council/SKILL.md)** | สภาผู้เชี่ยวชาญ 8 สาขา (Planetary, Exoplanet, Astrobiology, Stellar, High-Energy, Galactic, Cosmology, String Theory) สำหรับ Fact-Check |
| **[`astropy`](../.agents/skills/astropy/SKILL.md)** | คำนวณระยะทางจักรวาลวิทยา (`Planck18`), Redshift, พิกัดท้องฟ้า และแปลงหน่วยวัดแม่นยำด้วย Python |
| **[`thai-clear-tts`](../.agents/skills/thai-clear-tts/SKILL.md)** | เสียงพากย์ภาษาไทยธรรมชาติ `1.000x` + พจนานุกรมคำอ่านดาราศาสตร์กันเพี้ยน |
| **[`high-ctr-shorts-cover`](../.agents/skills/high-ctr-shorts-cover/SKILL.md)** | ออกแบบปกโปสเตอร์อวกาศ 5 เลเยอร์ + ฝังเฟรม `0..7` ให้หน้า `/shorts` แสดงปกอัตโนมัติ |
| **[`thai-harfbuzz-typography`](../.agents/skills/thai-harfbuzz-typography/SKILL.md)** | ฟอนต์ `IBM Plex Sans Thai` ผ่าน Chromium HarfBuzz ไร้สระลอย/วรรณยุกต์ชน |
| **[`flow-mcp`](../.agents/skills/flow-mcp/SKILL.md)** | เจนภาพและวิดีโออวกาศซีนีมาติก (Veo / Imagen) สำหรับฉากที่ไม่มีกล้องถ่ายจริงได้ |

---

## 4. แนะนำ 3 ตอนเปิดตัวช่องชุดแรก (Launch Trio — ครบ 3 สเกลทันที!)

เพื่อให้ YouTube Algorithm เข้าใจแก่นช่องตั้งแต่วันแรกว่าช่องนี้ทำเรื่อง **ดาวเคราะห์ → กาแล็กซี → มัลติเวิร์ส**:
- **EP.01 (หมวดดาวเคราะห์นอกระบบ — Hook สุดโหด):** *"ดาวเคราะห์สีฟ้าที่สวยเหมือนโลก... แต่ฝนตกเป็นเศษแก้วความเร็ว 8,700 กม./ชม.! (HD 189733 b)"*
- **EP.02 (หมวดหลุมดำ/กาแล็กซี — Scale Shock):** *"Phoenix A* หลุมดำที่ใหญ่กว่าระบบสุริยะ 100 เท่า — แสงต้องวิ่งข้ามปากหลุมดำนาน 23 วัน!"* *(หรือตอน "ข่าวช็อก: ทางช้างเผือกอาจไม่ชนแอนโดรเมดาแล้ว!")*
- **EP.03 (หมวดมัลติเวิร์ส — Mind-Blowing Flagship):** *"มัลติเวิร์ส 4 ระดับตามฟิสิกส์จริง: จาก 'ตัวคุณอีกคน' เลยขอบฟ้าแสง สู่จักรวาลที่กฎฟิสิกส์เปลี่ยนไปหมด!"*

---

## 5. ตัวอย่างคำสั่งสำหรับเริ่มสร้างตอนแรกทันที

คัดลอกไปสั่ง AI ได้เลย:
> *"ใช้สกิล `thai-cosmos-explainer` + `cosmos-expert-council` ช่วยเขียนสคริปต์และวางสตอรีบอร์ด EP.01 เรื่อง 'มัลติเวิร์ส 4 ระดับ (Max Tegmark)' แยกคอลัมน์ `text` กับ `tts` พร้อมเช็กความถูกต้องทางฟิสิกส์และดึงภาพจริงจาก NASA ประกอบ"*
