---
name: thai-cosmos-explainer
description: สร้างคลิป YouTube Shorts สารคดีอวกาศ ดาราศาสตร์ และจักรวาลวิทยาภาษาไทย ครบทุกสเกลตั้งแต่ระบบสุริยะ ดาวเคราะห์ ดาวเคราะห์นอกระบบสุดวิปริต ดาวฤกษ์ หลุมดำ กาแล็กซีอื่น โครงสร้างยักษ์แห่งจักรวาล บิ๊กแบง ไปจนถึงระดับมัลติเวิร์สและมิติสูง พร้อมคลังข้อมูลวิทยาศาสตร์อัปเดตปี 2026, สคริปต์ดึงภาพจริง NASA/Exoplanet Archive, พจนานุกรมคำอ่าน TTS ภาษาไทย และสูตรผลิตภาพ-เสียง-ปก High-CTR มาตรฐานสตูดิโอ ใช้เมื่อสั่งทำช่องจักรวาล คิดตอนอวกาศ เขียนบทดาราศาสตร์ หรือสร้างคลิปเกี่ยวกับดาวเคราะห์ กาแล็กซี หลุมดำ และมัลติเวิร์ส
---

# Thai Cosmos & Multiverse Explainer Skill (`thai-cosmos-explainer`)

สกิลหลักครบวงจรสำหรับผลิตคลิป YouTube Shorts ช่อง **จักรวาล / ดาราศาสตร์ / ฟิสิกส์ดาราศาสตร์ / มัลติเวิร์ส** (มาตรฐาน `1080×1920 @ 30fps`, ความยาว `1:30–2:55` นาที ต่ำกว่าเพดาน `180s`) ที่ผสานความตื่นตาแบบ IMAX เข้ากับความแม่นยำทางวิทยาศาสตร์ระดับงานวิจัย (อัปเดตข้อมูลล่าสุดปี 2026)

---

## 1. สารบัญคลังความรู้จักรวาลแบบโหลดตามหัวข้อ (`references/`)

> **หลัก Progressive Disclosure:** เปิดอ่านเฉพาะไฟล์อ้างอิงที่ตรงกับหัวข้อตอนที่กำลังผลิต เพื่อประหยัด Context และได้ข้อมูลแม่นยำสูงสุด

| สเกลจักรวาล / หัวข้อ | ไฟล์อ้างอิงในสกิลนี้ | เนื้อหาหลัก |
| :--- | :--- | :--- |
| **Scale 1: ระบบสุริยะ** | [`references/01_solar_system_planets_moons.md`](./references/01_solar_system_planets_moons.md) | ดาวเคราะห์ทั้ง 8, ดวงจันทร์สุดขั้ว (Europa/Enceladus/Titan/Io/Triton), ดาวเสาร์ ~285–293 ดวงจันทร์, Planet Nine, Voyager & เมฆออร์ต |
| **Scale 2: ดาวเคราะห์นอกระบบ** | [`references/02_exoplanets_extreme_worlds.md`](./references/02_exoplanets_extreme_worlds.md) | ดาวเคราะห์นอกระบบ >6,000–6,400 ดวง: ฝนแก้ว (HD 189733b), ฝนเหล็ก (WASP-76b), น้ำแข็งติดไฟ, ดาวพเนจร, TRAPPIST-1, K2-18b (อัปเดต 2025–2026) |
| **Scale 3: ดาวฤกษ์ & หลุมดำ** | [`references/03_stars_blackholes_extreme_objects.md`](./references/03_stars_blackholes_extreme_objects.md) | Stephenson 2-18, เบเทลจุส, ซูเปอร์โนวา/คิโลโนวา, ดาวนิวตรอน, แมกนีทาร์, Sgr A*, M87*, TON 618, Phoenix A*, รังสีฮอว์คิง, หลุมขาว/รูหนอน |
| **Scale 4: กาแล็กซี & เส้นใยจักรวาล** | [`references/04_galaxies_cosmic_web.md`](./references/04_galaxies_cosmic_web.md) | ทางช้างเผือก, แอนโดรเมดา (อัปเดต *Nature Astronomy* 2025 โอกาสชน ~50%!), JWST MoM-z14, Laniakea, Great Attractor, **Quipu Superstructure (2025)**, Boötes Void |
| **Scale 5: กำเนิด & จุดจบจักรวาล** | [`references/05_cosmology_origin_fate.md`](./references/05_cosmology_origin_fate.md) | บิ๊กแบง, Cosmic Inflation, CMB, สสารมืด/พลังงานมืด (**DESI 2025**), Hubble Tension, ขอบฟ้า 93 พันล้านปีแสง, 5 ฉากจบ (Big Freeze/Rip/Crunch/Bounce/False Vacuum) |
| **Scale 6: มัลติเวิร์ส & มิติสูง** | [`references/06_multiverse_higher_dimensions.md`](./references/06_multiverse_higher_dimensions.md) | **Max Tegmark Level I–IV**, Eternal Inflation, Many-Worlds, String Theory 11D & Branes, Holographic Principle, Black Hole Cosmology, 4D Tesseract, Kardashev Scale, Fermi Paradox |
| **เสียงพากย์ & หน่วยวัดไทย** | [`references/07_thai_astronomy_tts_glossary.md`](./references/07_thai_astronomy_tts_glossary.md) | พจนานุกรมแยก `text` บนจอ vs `tts` เสียงพากย์ (ป้องกันอ่านชื่อดาว/เลขยกกำลังเพี้ยน) + สูตรเทียบหน่วยวัด |
| **ภาพ 8K & Prompt เจนวิดีโอ** | [`references/08_visual_sources_and_prompts.md`](./references/08_visual_sources_and_prompts.md) | แหล่งภาพฟรี Public Domain (NASA/ESA/Webb/ESO/SVS) + สูตร Prompt Flow Veo/Imagen + พาเลตสีปก High-CTR |
| **คลังไอเดีย 60 ตอน** | [`references/09_episode_bank_100_ideas.md`](./references/09_episode_bank_100_ideas.md) | 6 ซีรีส์หลัก 60 ตอนพร้อม Hook 3 วินาทีแรกสำหรับวางแผนลงช่องต่อเนื่อง |

---

## 2. เครื่องมือและสกิลคู่หูที่ต้องใช้ร่วมกัน (Integrated Cosmic Stack)

1. **ด่านตรวจความถูกต้องระดับ PhD:** สกิล **[`cosmos-expert-council`](../cosmos-expert-council/SKILL.md)** — เปิดอ่านโปรไฟล์ผู้เชี่ยวชาญ 1–2 สาขาที่ตรงกับตอนนั้น + บังคับใช้ **กฎ 4 ระดับความน่าเชื่อถือ (Tier 1–4)** แยกข้อเท็จจริงออกจากสมมติฐานมัลติเวิร์สอย่างชัดเจน
2. **คำนวณดาราศาสตร์และจักรวาลวิทยาแม่นยำ:** สกิล **[`astropy`](../astropy/SKILL.md)** — ใช้ Python `astropy.cosmology` (`Planck18`) คำนวณระยะทาง Comoving Distance, Lookback Time จาก Redshift $z$ หรือแปลงหน่วยวัดจริงก่อนใส่ตัวเลขลงสคริปต์
3. **ดึงภาพจริง NASA และข้อมูล Exoplanet สด:** รันสคริปต์ [`scripts/nasa_media_fetcher.py`](./scripts/nasa_media_fetcher.py)
   ```powershell
   # ค้นหาภาพจริงความละเอียดสูงจาก NASA Image Library (ไม่ต้องใช้ API Key!)
   python ".agents/skills/thai-cosmos-explainer/scripts/nasa_media_fetcher.py" search "James Webb deep field" --limit 5

   # ดาวน์โหลดภาพจริงลงโฟลเดอร์โปรเจกต์
   python ".agents/skills/thai-cosmos-explainer/scripts/nasa_media_fetcher.py" search "Saturn rings Cassini" --limit 3 --download "cosmos_tales/public/media/ep01"

   # ดึงข้อมูลจริงของดาวเคราะห์นอกระบบจาก NASA Exoplanet Archive (ไม่ต้องใช้ API Key!)
   python ".agents/skills/thai-cosmos-explainer/scripts/nasa_media_fetcher.py" exoplanet "HD 189733 b"
   ```
4. **มาตรฐานการผลิตคลิปของสตูดิโอ:**
   - **เสียงพากย์:** ปฏิบัติตาม **[`thai-clear-tts`](../thai-clear-tts/SKILL.md)** (`1.000x` Untouched Waveform โทนทุ้มลึกลับน่าค้นหา ไม่เร่ง `atempo`, แยก `text`/`tts` ตาม [`07_thai_astronomy_tts_glossary.md`](./references/07_thai_astronomy_tts_glossary.md)) + BGM แนว **Deep Space Ambient Drone / Hans Zimmer Sub-Bass Pulse (`-32 dB` ถึง `-35 dB`)**
   - **ฟอนต์และซับไตเติล:** ปฏิบัติตาม **[`thai-harfbuzz-typography`](../thai-harfbuzz-typography/SKILL.md)** (`IBM Plex Sans Thai` ผ่าน Chromium HarfBuzz เท่านั้น ห้ามใช้ Pillow วาดภาษาไทยเด็ดขาด)
   - **ปกโปสเตอร์ & เฟรม 0..7:** ปฏิบัติตาม **[`high-ctr-shorts-cover`](../high-ctr-shorts-cover/SKILL.md)** (ฝังปกโปสเตอร์ใน `Frames 0..7`, ใช้พาเลตสีอวกาศใน `08_visual_sources_and_prompts.md`)
   - **วิดีโอ AI ฉากเหนือจินตนาการ:** ใช้ **[`flow-mcp`](../flow-mcp/SKILL.md)** (Google Flow Veo / Imagen) เฉพาะฉากที่ไม่มีภาพจริง (เช่น พื้นผิวดาวฝนแก้ว, ฟองมัลติเวิร์ส, มิติที่ 4) โดยขออนุมัติเครดิตจากผู้ใช้ก่อนกด Submit เสมอ

---

## 3. โครงสร้างการเล่าเรื่องจักรวาล 8–10 จังหวะ (Cosmic Scale-Zoom Arc)

คลิปจักรวาลที่ดึงคนดูจนจบ (Retention > 80%) จะใช้เทคนิค **"เขย่าสเกล (Scale Escalation)"** และ **"เปรียบเทียบกับสิ่งที่คุ้นเคย (Earth-Anchor Analogy)"**:

1. **Beat 1 (`0:00–0:14`) — Cosmic Paradox Hook:** เปิดด้วยภาพชวนอึ้ง + ประโยคขัดสามัญสำนึกทันที *(เช่น "จักรวาลอายุแค่ 1.38 หมื่นล้านปี แต่ทำไมมันกว้างตั้ง 9.3 หมื่นล้านปีแสง?", "ดาวดวงนี้สีฟ้าสวยเหมือนโลก... แต่ถ้าคุณก้าวออกไป 1 วินาที คุณจะถูกฝนเศษแก้วฉีกเป็นชิ้นๆ!")*
2. **Beat 2 (`0:14–0:28`) — Scale Anchor (เทียบกับโลก/ชีวิตจริง):** แปลงตัวเลขดาราศาสตร์ที่สมองคนนึกไม่ออกให้กลายเป็นภาพที่จับต้องได้ *(1 ช้อนชา = ภูเขาเอเวอเรสต์, ดวงอาทิตย์ = ลูกฟุตบอล / โลก = หัวเข็มหมุด)*
3. **Beats 3–6 (`0:28–1:45`) — Progressive Zoom / Escalation:** พาคนดูเดินทางลึกเข้าไปหรือซูมถอยหลังออกทีละขั้น สลับภาพจริง NASA/JWST กับกราฟิกเทียบขนาดและช็อต AI ซีนีมาติกทุก 12–16 วินาที พร้อมแถบ HUD บอกสเกล/ระยะทางมุมจอ
4. **Beat 7 (`1:45–2:15`) — Scientific Twist / Latest 2025–2026 Discovery:** หักมุมด้วยฟิสิกส์ที่คนส่วนใหญ่เข้าใจผิด หรือผลวิจัยล่าสุดที่เพิ่งเปลี่ยนตำรา (เช่น อัปเดต Andromeda 50/50, DESI Dark Energy, หรือความต่างแรงไทดัลหลุมดำเล็ก vs ยักษ์)
5. **Beat 8 (`2:15–2:45`) — Existential / Mind-Blowing Payoff:** ทิ้งภาพซูมออกกว้างสุดขั้ว + คำถามกระตุ้นให้คนดูอยากคอมเมนต์ถกเถียง (เช่น *"ถ้ามีตัวคุณอีกคนในจักรวาลคู่ขนานตอนนี้... คุณคิดว่าเขาเลือกทางเดินชีวิตต่างจากคุณตรงไหน?"*)

---

## 4. ขั้นตอนการทำงานมาตรฐานเมื่อสั่งสร้างตอนใหม่ (Step-by-Step Workflow)

1. **เลือกหัวข้อ & ตรวจสอบสเกล:** เลือกจาก [`09_episode_bank_100_ideas.md`](./references/09_episode_bank_100_ideas.md) หรือโจทย์ผู้ใช้ → เปิดอ่าน `references/01..06` ที่ตรงเรื่อง
2. **Fact-Check ด้วย `cosmos-expert-council` + `astropy`:** ตรวจตัวเลขทุกค่าและติดป้าย Tier 1–4 ภายในบันทึกสคริปต์ก่อนเขียนบทพูด
3. **เขียนบท 2 คอลัมน์ (`text` ซับไตเติล vs `tts` คำอ่าน):** ตรวจทุกคำศัพท์ด้วย [`07_thai_astronomy_tts_glossary.md`](./references/07_thai_astronomy_tts_glossary.md) ให้ความยาวบทอยู่ที่ `~130–165` วินาทีที่สปีด `1.000x`
4. **รวบรวมสื่อภาพ 3 ชั้น:**
   - ดึงภาพ/ข้อมูลจริงด้วย `scripts/nasa_media_fetcher.py` (พร้อมลงเครดิต `NASA / ESA / JWST` มุมล่างเบาๆ)
   - เตรียม Prompt ฉากซีนีมาติกสำหรับ `flow-mcp` หรือ `image-generator` (ไร้ตัวหนังสือ 100%)
   - สร้างกราฟิก Scale HUD / ปกโปสเตอร์ 5 เลเยอร์ (`Frames 0..7`) ด้วย Remotion + `IBM Plex Sans Thai`
5. **QA Gate ครบ 3 ด่านก่อนเรนเดอร์จริง:**
   - **Fact QA:** ไม่มีข้อมูลวิทยาศาสตร์ผิดหรือเคลมเกิน Tier
   - **Audio Ear-Check:** ฟังเสียงพากย์ `1.000x` ทุก Beat ไม่มีคำทับศัพท์อ่านเพี้ยน
   - **Visual/Thai Typography QA:** เปิดดูภาพนิ่งตรวจสระ-วรรณยุกต์ภาษาไทยและตำแหน่งกราฟิกก่อนเรนเดอร์ `.mp4`
