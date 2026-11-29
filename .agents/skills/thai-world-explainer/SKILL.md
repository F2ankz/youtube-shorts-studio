---
name: thai-world-explainer
description: สร้างคลิป YouTube Shorts สารคดีแผนที่ ประวัติศาสตร์ ภัยพิบัติ เศรษฐกิจ โรคระบาด และวิวัฒนการเทคโนโลยีเป็นภาษาไทย สไตล์ GeoGlobeTales / OverSimplified งานละเอียดสูง ด้วย Remotion (1080x1920), แผนที่ 1:10m แม่นยำไร้สีล้ำเขต + แรเงาสันเขา 3 มิติจริง + ดาวเทียม z=6, ตัวละครและพร็อพงานวาด (StudioSprite), เสียงพากย์โทน EP.06 1.000x, ปกโปสเตอร์ High-CTR และฟอนต์ IBM Plex Sans Thai (HarfBuzz)
---

# Thai World Explainer Shorts Skill — v2.0 Studio Master (`thai-world-explainer`)

ใช้สกิลนี้ทุกครั้งเมื่อผลิตหรือแก้ไขคลิป YouTube Shorts แนวสารคดีเล่าเรื่องระดับโลกเป็นภาษาไทย (ช่อง `@hetoris` หรือโปรเจกต์ใน `world_tales/`) เช่น ประวัติศาสตร์ภูมิรัฐศาสตร์, มหาภัยพิบัติ, สนธิสัญญาเปลี่ยนโลก, วิกฤตเศรษฐกิจ, โรคระบาด และวิวัฒนการเทคโนโลยี

---

## 1. ระบบแผนที่ความแม่นยำสูง `1:10m` ไร้สีล้ำเขต (`world_tales/src/GeoMapCanvas.tsx`)

1. **บังคับใช้เวกเตอร์ `1:10m` (`world-atlas/countries-10m.json`) สำหรับทุกพื้นที่ที่ไฮไลต์สี:**
   - ห้ามระบายสีประเทศด้วยไฟล์หยาบ `110m` หรือวาด Polygon กะระยะเองเด็ดขาด เพราะสีจะล้ำลงทะเลหรือกินพรมแดนเพื่อนบ้าน
   - กรณีต้องรวมหลายประเทศเป็นอาณาจักรเดียวกันในอดีต (เช่น จักรวรรดิอังกฤษในพม่า-อินเดีย, อินโดจีนฝรั่งเศส, สหภาพโซเวียต) ให้เปิด `merge: true` เพื่อใช้ `topojson.merge` (`getMerged10mGeometry`) ลบเส้นพรมแดนยุคใหม่ด้านในออกจนเนียนเป็นผืนเดียว:
     ```tsx
     { ids: COUNTRY_IDS.FRENCH_INDOCHINA, fill: "#2563EB", merge: true, opacity: 0.80 }
     ```
   - กรณีประเทศที่มีเกาะหรือดินแดนโพ้นทะเลข้ามทวีป (เช่น สหรัฐฯ ฮาวาย/อลาสก้า, ฝรั่งเศส เฟรนช์เกียนา, เนเธอร์แลนด์ แคริบเบียน) ต้องใส่ `clipBbox: [lonMin, latMin, lonMax, latMax]` เพื่อกรองด้วย `filterGeometryByBbox` ไม่ให้ดินแดนนอกกรอบติดสีไปด้วย:
     ```tsx
     { ids: COUNTRY_IDS.USA, fill: "#0284C7", clipBbox: [-168, 16, -65, 52], opacity: 0.85 }
     ```
2. **พื้นผิวแผนที่ภูมิประเทศแรเงา 3 มิติจริง & ดาวเทียมความละเอียดสูง (`z=6` Regional Basemaps):**
   - เมื่อซูมระดับภูมิภาค (`scale > 1400`) ให้ใช้ภาพพื้นหลังความละเอียดสูง `z=6` (ESRI World Imagery + World Hillshade) ใน `public/maps/` คู่กับพิกัด Web Mercator แม่นยำใน `src/map_bounds.json` (ดูสคริปต์ต้นแบบ `world_tales/build_japan_maps.py` และ `build_indochina_maps.py`)
   - สลับอารมณ์แผนที่ระหว่าง `theme="vintage"` (เล่าอดีต/จุดกำเนิด) กับ `theme="satellite"` (ฉากวิกฤต/ปัจจุบัน/หน้าปก)

---

## 2. มาตรฐานตัวละคร พร็อพ และฉากวาด (`StudioSprite` & Cutaway Plates)

1. **ห้ามใช้อีโมจิระบบ (`💣`, `🌊`, `📄`) หรือรูปเรขาคณิตแบนๆ แทนตัวละครและพร็อพเด็ดขาด**
2. **สูตรเจนแผ่นสไปรต์ `2×2` (`1:1` Square Sheet บนพื้นขาวบริสุทธิ์ `#FFFFFF`):**
   - สั่งวาดตัวละคร 4 ตัว หรือพร็อพ 4 ชิ้น แยกในตาราง `2×2` เว้นระยะห่างจากขอบและกึ่งกลางชัดเจน
   - สไตล์บังคับ: *"2D illustrated historical documentary sprite style (OverSimplified meets detailed graphic novel), crisp dark ink outlines (`#1B1613`), rich cel-shading and fabric folds, isolated on pure `#FFFFFF` solid white background, ZERO text, ZERO letters, ZERO drop shadows on background."*
   - ข้อควรระวังเรื่องเสื้อขาว: หากตัวละครใส่เสื้อขาว ต้องวาดให้เห็นชายเสื้อครบทั้งตัวเหนือขอบล่างของช่อง ไม่ให้เนื้อผ้าสีขาวแตะขอบภาพ (ป้องกัน Flood-fill รั่วเข้าเสื้อ)
3. **การไดคัทสไปรต์และตรวจแผ่นตารางหมากรุก (`extract_ep13_sprites.py`):**
   - ใช้ Flood-fill จากขอบนอก + ลบช่องว่างสีขาวปิดล้อม (`pure_white > 248` ในช่วงลำตัว/ขา/ห่วงสายไฟ `min_gap_px=24`) + ลบขอบขาว 1px รอบเส้นหมึก
   - บังคับสร้างไฟล์ตรวจ `episodes/epXX_qa/sprites_qa_sheet.png` (พื้นตารางหมากรุกสีเข้ม) แล้วเปิดตรวจทุกตัวก่อนนำไปลงทะเบียนใน `src/StudioSprite.tsx`

---

## 3. โครงสร้าง 10 ฉาก + ปกโปสเตอร์ + เสียงพากย์โทน EP.06

1. **หน้าปก High-CTR และ `Frames 0..7`:**
   - สร้าง `<HighCtr...CoverContent />` ตามสกิล [`high-ctr-shorts-cover`](../high-ctr-shorts-cover/SKILL.md) (`pitchDeg={0}`, Vignette วางด้านนอก, พาดหัว 3D 2 บรรทัด, Hero Trio, ป้ายล่างเอียง `-2deg`) และเรนเดอร์ใน `Frames 0..7` ของ `Shot 1` ทุกตอน
2. **เสียงพากย์ ซาวด์เอฟเฟกต์ และดนตรีคลอ:**
   - ปฏิบัติตามสกิล [`thai-clear-tts`](../thai-clear-tts/SKILL.md) อย่างเคร่งครัด: ใช้สคริปต์ต้นแบบ `world_tales/build_ep13_audio.py` ความเร็วธรรมชาติ **`1.000x` แท้ (Zero `atempo`, Zero `tighten_dead_air`)** พร้อม `build_tense_pulse_bgm` (`-35 dB`) และ Micro-SFX (`sfx_pop`, `sfx_whoosh`, `sfx_rewind`, `sfx_alert_ping`, `sfx_stamp`)
3. **การเรนเดอร์ที่เสถียร 100% (`world_tales/render_ep13_video.mjs`):**
   - ก่อนเรนเดอร์เต็ม ต้องรัน `node qa_epXX_stills.mjs` ตรวจตามสกิล [`thai-harfbuzz-typography`](../thai-harfbuzz-typography/SKILL.md)
   - ตั้ง `concurrency: 4`, `crf: 18`, `pixelFormat: "yuv420p"` แล้วรวมเสียงมาสเตอร์ 48kHz Stereo AAC `192k` พร้อม `-movflags +faststart`
