# 08. แหล่งภาพ/วิดีโออวกาศสาธารณสมบัติ 8K และสูตรเจนภาพ-วิดีโอจักรวาล (Visual Pipeline)

> คู่มือจัดหาและสร้างภาพจักรวาลระดับสารคดีโรงภาพยนตร์ IMAX บนเฟรมแนวตั้ง `1080×1920 @ 30fps` แบบ **100% ปลอดภัยลิขสิทธิ์ (Public Domain / CC-BY / AI-Generated)**

---

## 1. แหล่งภาพและวิดีโออวกาศจริงคุณภาพ 4K–8K ฟรีไร้ลิขสิทธิ์ (Verified Public Sources)

| แหล่งข้อมูล | URL / API | สิทธิ์การใช้งาน | จุดเด่นที่สุด |
| :--- | :--- | :--- | :--- |
| **NASA Image & Video Library** | `https://images-api.nasa.gov/search` *(มีสคริปต์ [`nasa_media_fetcher.py`](../scripts/nasa_media_fetcher.py) พร้อมใช้ในสกิลนี้!)* | **Public Domain** (ฟรีสำหรับ YouTube เชิงพาณิชย์ ให้เครดิต `Credit: NASA`) | ภาพถ่ายจริงจาก Hubble, Cassini, Juno, Mars Rovers, Voyager และคลิปแอนิเมชันดาวเคราะห์ |
| **NASA Scientific Visualization Studio (SVS)** | `https://svs.gsfc.nasa.gov/` | **Public Domain** (`Credit: NASA's Scientific Visualization Studio`) | วิดีโอจำลองหลุมดำ 4K, เส้นใยจักรวาล, สุริยุปราคา, พายุบนดาวพฤหัส ที่ทีม NASA ทำด้วยซูเปอร์คอมพิวเตอร์! |
| **ESA / Webb (JWST Gallery)** | `https://esawebb.org/images/` | **CC BY 4.0** (`Credit: NASA, ESA, CSA, STScI`) | ภาพต้นฉบับไม่บีบอัด (TIFF/JPG ความละเอียดยักษ์) ของเนบิวลา, Pillars of Creation, กาแล็กซีลึกสุดของจักรวาล |
| **ESA / Hubble** | `https://esahubble.org/images/` | **CC BY 4.0** (`Credit: ESA/Hubble & NASA`) | กาแล็กซีแอนโดรเมดา, ซอมเบรโร, Hoag's Object, เนบิวลาดาวเคราะห์ |
| **ESO (European Southern Observatory)** | `https://www.eso.org/public/images/` | **CC BY 4.0** (`Credit: ESO`) | ภาพศิลปินจำลองดาวเคราะห์นอกระบบ (เช่น Proxima b, WASP-76b ฝนเหล็ก), ภาพหลุมดำ EHT และคลิปซูม 4K |
| **NASA Eyes on the Solar System** | `https://eyes.nasa.gov/apps/solar-system/` | Public Domain (NASA JPL) | แอปเว็บ 3D จำลองวงโคจรดาวเคราะห์ ดาวหาง และยานอวกาศแบบเรียลไทม์ |
| **NASA Exoplanet Archive API** | `https://exoplanetarchive.ipac.caltech.edu/TAP/sync` | Public Data | ดึงตัวเลขจริงของดาวเคราะห์นอกระบบสุริยะทั้ง >6,000 ดวงด้วย SQL/ADQL ได้ทันที (รองรับใน `nasa_media_fetcher.py`) |

---

## 2. สถาปัตยกรรมภาพ 3 เลเยอร์สำหรับคลิปจักรวาล (Hybrid Cosmos Visual Engine)

ช่องสารคดีจักรวาลที่ได้ยอดวิวหลักล้าน (สไตล์ Kurzgesagt + MelodySheep + Astrum + Kosmo) ใช้สูตรผสม **3 สไตล์ภาพสลับกันทุก 10–18 วินาที** เพื่อไม่ให้ตาคนดูชินและคงความตะลึงตลอด 2–3 นาที:

1. **Real Space Imagery + 2.5D Ken Burns Parallax (Remotion):**
   - ใช้ภาพความละเอียดสูงจริงจาก NASA/JWST/Hubble ใส่กล้องซูมเข้า-ออกนุ่มนวล (`interpolate` scale `1.0 → 1.18`), ดาวระยิบด้านหน้า (`StarfieldCanvas`), และเส้นกราฟิก HUD วัดขนาด/ระยะทาง (`ScaleHUD` ที่วิ่งตัวเลขปีแสงแบบเรียลไทม์!)
2. **Cinematic AI Video Clips (Google Flow Veo 3.1 / Imagen ผ่านสกิล `flow-mcp`):**
   - ใช้สร้างช็อตที่ไม่เคยมีกล้องจริงถ่ายได้ เช่น *ยืนอยู่บนพื้นผิวดาว HD 189733b ท่ามกลางพายุฝนแก้ว*, *ดำดิ่งเข้าสู่ขอบฟ้าเหตุการณ์หลุมดำ Phoenix A**, *ฟองจักรวาลนับพันในมัลติเวิร์สระดับ 2*, *แผ่นจักรวาล 3-Brane ชนกันในมิติที่ 4*
   - **กฎบังคับ:** ทุกพรอมป์ต้องระบุ **`vertical 9:16 framing, ZERO text, ZERO watermark, photorealistic IMAX documentary cinema style, deep obsidian space shadows`**
3. **Interactive Data / Scale Comparison Graphics (Remotion SVG / Canvas / Astropy):**
   - ใช้สำหรับฉากเปรียบเทียบขนาดสุดช็อก (เช่น *โลก vs ดวงอาทิตย์ vs Stephenson 2-18 vs หลุมดำ Phoenix A**), กราฟสัดส่วน 5% / 27% / 68%, และแผนที่ที่อยู่จักรวาล (Cosmic Zoom-Out Bar)

---

## 3. คลังแม่แบบ Prompt สำหรับเจนภาพ/วิดีโอจักรวาล (`flow-mcp` / `image-generator`)

### ก. ดาวเคราะห์นอกระบบสุดวิปริต (Extreme Exoplanet POV)
```text
Ultra-photorealistic IMAX space documentary shot, vertical 9:16 composition, dramatic low-angle view from the turbulent upper atmosphere of exoplanet HD 189733b, deep cobalt blue hurricane clouds tearing across the sky at supersonic speed, glowing shards of molten silicate glass rain streaking horizontally through roaring lightning storms, a massive blazing orange star looming huge on the horizon, cinematic volumetric lighting, hyper-detailed physics realism, 8K, ZERO text, ZERO letters, ZERO UI.
```

### ข. หลุมดำมวลมหึมา (Gargantuan Black Hole — Interstellar / EHT Realism)
```text
Cinematic IMAX astrophysical visualization, vertical 9:16 composition, supermassive black hole Phoenix A* towering over deep space, pitch-black circular event horizon surrounded by a razor-sharp golden-orange relativistic Doppler-beamed accretion disk bending light smoothly over and under the shadow via gravitational lensing, tiny sparkling background galaxies warped into glowing Einstein rings, awe-inspiring cosmic scale, deep dark space shadows, ultra-sharp 8K, ZERO text, ZERO watermark.
```

### ค. ซูมออกสู่เส้นใยจักรวาล (The Cosmic Web)
```text
Deep-space scientific visualization, vertical 9:16 composition, smooth cinematic camera pulling back from a spiral galaxy until thousands of galaxies merge into glowing violet, electric cyan, and golden spider-web filaments of the Cosmic Web separated by vast abyssal dark cosmic voids, neural-network-like large-scale structure of the universe, volumetric bioluminescent dust glow, IMAX documentary quality, 8K, ZERO text, ZERO labels.
```

### ง. มัลติเวิร์สฟองสบู่ / มิติสูง (Multiverse Level II / Brane Cosmology)
```text
Mind-bending theoretical astrophysics visualization, vertical 9:16 composition, an infinite abyss of shimmering dark quantum foam filled with countless luminous translucent bubble universes floating at different depths, each bubble glowing with a different internal color spectrum containing miniature swirling galaxies and distinct cosmic webs, subtle iridescent gravitational ripples between spheres, epic sci-fi documentary realism, cinematic depth of field, 8K, ZERO text, ZERO letters.
```

---

## 4. พาเลตสี High-CTR สำหรับปกโปสเตอร์ช่องจักรวาล (`high-ctr-shorts-cover`)

เพื่อให้ช่องจักรวาลมี **ลายเซ็นสี (Visual Identity)** ที่สะดุดตาบนหน้าฟีด YouTube Shorts ทันที (ต่างจากช่องแผนที่ประวัติศาสตร์):
- **พื้นหลังอวกาศลึก:** Deep Obsidian Void `#03050C` → Cosmic Indigo `#0B112B`
- **สีพาดหัวหลัก (Main Shock Hook):** Solar Gold `#FEF08A` หรือ Supernova Amber `#FACC15` พร้อมขอบดำหนา `17px #05070E` (`paintOrder: "stroke fill"`)
- **สีเน้นตามหมวดซีรีส์ (Pill Badge & Glow Accent):**
  - *ระบบสุริยะ & ดาวเคราะห์:* Electric Cyan `#22D3EE`
  - *ดาวเคราะห์นอกระบบสุดวิปริต:* Molten Orange `#FB923C` / Acid Violet `#C084FC`
  - *หลุมดำ & วัตถุสุดขั้ว:* Accretion Gold `#F59E0B` / Crimson Alert `#EF4444`
  - *กาแล็กซี & เส้นใยจักรวาล:* Nebula Magenta `#EC4899` / Cosmic Blue `#3B82F6`
  - *มัลติเวิร์ส & มิติสูง:* Quantum Violet `#A855F7` + Prism Teal `#2DD4BF`
- **องค์ประกอบหน้าปกบังคับ:** วาง **วัตถุเทียบสเกล (Scale Comparison)** ไว้กลางจอเสมอ (เช่น โลกจิ๋วเท่าจุดไข่ปลาเทียบกับหลุมดำยักษ์ หรือตัวเลข `×100,000,000,000` / `LEVEL 4`) พร้อมฝังปกใน **`Frames 0..7`** ตามมาตรฐาน [`high-ctr-shorts-cover`](../../high-ctr-shorts-cover/SKILL.md)!
