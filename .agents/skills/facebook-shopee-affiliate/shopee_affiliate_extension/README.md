# 🛍️ Shopee Affiliate Product Extractor (Chrome / Edge Extension)

ส่วนขยายเบราว์เซอร์ (Manifest V3) สำหรับดึงข้อมูลสินค้า ค่าคอมมิชชัน ยอดขาย รูปภาพ และสร้างลิงก์ Affiliate อัตโนมัติจากหน้า **[Shopee Affiliate Product Offer](https://affiliate.shopee.co.th/offer/product_offer)**

---

## ✨ ฟีเจอร์หลัก (Features)

1. **ดักจับข้อมูล 2 ชั้น (Dual-Layer Extraction: API + DOM)**:
   - **API Interceptor (`page_hook.js`)**: ดักจับข้อมูลสินค้าจาก Internal API / GraphQL ของ Shopee Affiliate (`/api/v3/offer/*`, `/api/v3/gql`) ทันทีที่เปิดหน้าเว็บหรือเปลี่ยนหน้า
   - **Smart DOM Scraper (`content.js`)**: กวาดการ์ดสินค้าที่แสดงอยู่บนหน้าจอ ดึงครบทั้ง **ชื่อสินค้า, ราคา, อัตราค่าคอมมิชชัน (%), ค่าคอมมิชชันต่อชิ้น (฿), ยอดขาย, ป้ายร้านค้า (Shopee Mall / ร้านแนะนำ), รูปภาพความละเอียดสูง และลิงก์สินค้า**
2. **โหมดเลื่อนหน้าจอและเปิดหน้าถัดไปอัตโนมัติ (`⚡ เลื่อนดึงอัตโนมัติ`)**:
   - เลื่อนหน้าจอลงเพื่อโหลดสินค้าและคลิกปุ่มหน้าถัดไป (Pagination) เก็บข้อมูลสะสมหลายหน้าต่อเนื่องอัตโนมัติ
3. **สร้างลิงก์ Affiliate แบบกลุ่ม (`🔗 สร้าง Short Link ทั้งหมด`)**:
   - เรียกใช้งาน `batchCustomLink` ผ่านเซสชันที่ล็อกอินอยู่บน `affiliate.shopee.co.th` พร้อมใส่ `SubID` (เช่น `youtube_shorts`) เพื่อแปลงเป็นลิงก์สั้น `s.shopee.co.th/...` ทีละหลายรายการ
4. **ส่งออกข้อมูลได้ 3 รูปแบบ**:
   - **`📥 Export CSV (Excel)`**: เข้ารหัส UTF-8 BOM เปิดใน Microsoft Excel ภาษาไทยไม่เพี้ยน
   - **`📥 Export JSON`**: ข้อมูลโครงสร้างสินค้าทั้งหมดสำหรับนำไปใช้ต่อในโปรแกรมอื่น
   - **`🎬 Export Shorts Bundle (story_bundle.json)`**: สร้างไฟล์สคริปต์ป้ายยาสินค้าพร้อมลิงก์คอมเมนต์ปักหมุดและรูปสินค้าจริง สำหรับนำไปเรนเดอร์คลิปสั้น 9:16 ด้วยไปป์ไลน์ `src/pipeline/cut_news_short.py` ทันที

---

## 🚀 วิธีติดตั้งลงใน Google Chrome / Microsoft Edge

1. เปิดเบราว์เซอร์ Chrome หรือ Edge แล้วพิมพ์ในช่อง URL:
   - Chrome: `chrome://extensions/`
   - Edge: `edge://extensions/`
2. เปิดสวิตช์ **โหมดนักพัฒนาซอฟต์แวร์ (Developer mode)** ที่มุมขวาบน
3. กดปุ่ม **โหลดส่วนขยายที่ยังไม่ได้แพ็ก (Load unpacked)**
4. เลือกโฟลเดอร์:
   ```text
   e:\youtube gen\shopee_affiliate_extension
   ```
5. เปิดหน้า **[https://affiliate.shopee.co.th/offer/product_offer](https://affiliate.shopee.co.th/offer/product_offer)** (ล็อกอินบัญชี Shopee Affiliate ให้เรียบร้อย)
6. จะมี **กล่องควบคุมลอย (Floating Panel)** อยู่มุมขวาล่างของหน้าเว็บ หรือสามารถกดที่ไอคอน **Shopee Affiliate Extractor** บนแถบส่วนขยายด้านบนขวาเพื่อเปิดหน้าต่างจัดการสินค้าได้ทันที

---

## 🎬 วิธีนำไฟล์ `story_bundle.json` มาเรนเดอร์คลิปสั้น (YouTube Shorts / Reels / TikTok)

หลังจากกดปุ่ม **`🎬 Export Shorts Bundle`** จากส่วนขยายแล้ว สามารถสั่งเรนเดอร์เป็นวิดีโอ `1080x1920` พร้อมเสียงพากย์ไทยและซับไตเติลได้ด้วยคำสั่ง:

```powershell
.\.venv\Scripts\python.exe src\pipeline\cut_news_short.py --bundle "path\to\story_bundle_shopee_YYYY-MM-DD.json"
```
