# คู่มือเชิงลึก: การเปิดสิทธิ์ Messenger API (`pages_messaging`) และตั้งค่า Real-Time Webhook สำหรับเพจ Facebook

เอกสารอ้างอิงนี้สำหรับสกิล [`facebook-ai-automation`](../SKILL.md) อธิบายขั้นตอนการเปิดสิทธิ์ให้ AI ตอบแชทในอินบ็อกซ์เพจ (**Facebook Messenger**) และดึงคนจากคอมเมนต์เข้าแชท (**Comment-to-Inbox Private Reply**) รวมถึงการตั้งค่า **Webhook** และ **Windows Task Scheduler**

---

## ส่วนที่ 1: วิธีเปิดใช้งาน Messenger ในแอป Meta เพื่อขอสิทธิ์ `pages_messaging`

หากรันคำสั่ง `.\.venv\Scripts\python.exe src\publisher\facebook_ai_agent.py --check` แล้วพบว่า:
- `comment_auto_reply`: `true` (ตอบคอมเมนต์ได้แล้ว)
- `messenger_chat_auto_reply`: `false` (`missing_scopes_for_chat: ["pages_messaging"]`)

สาเหตุเกิดจากแอป Meta เริ่มต้นยังไม่ได้เพิ่มผลิตภัณฑ์ **Messenger** เข้าไป ให้ทำตาม 4 ขั้นตอนสั้นๆ ดังนี้ (ทำครั้งเดียว):

### ขั้นตอนที่ 1: เพิ่มผลิตภัณฑ์ Messenger เข้าสู่แอป Meta
1. เปิดหน้าแดชบอร์ดของแอปคุณบน Meta for Developers:
   - ลิงก์ตรงสำหรับแอปของคุณ: `https://developers.facebook.com/apps/2601907560317203/dashboard/`
2. ในเมนูด้านซ้าย ให้คลิก **เพิ่มผลิตภัณฑ์ (Add Product)**
3. มองหาการ์ด **Messenger** แล้วกดปุ่ม **ตั้งค่า (Set up)**

### ขั้นตอนที่ 2: สร้าง Token ใหม่พร้อมสิทธิ์ `pages_messaging`
1. เปิดหน้า **Graph API Explorer**:
   - `https://developers.facebook.com/tools/explorer/2601907560317203/`
   - หรือรันสคริปต์ช่วยเปิดอัตโนมัติ:
     ```powershell
     .\.venv\Scripts\python.exe src\publisher\meta_auto_setup.py --with-messaging --channel all
     ```
2. ในช่อง **Permissions (สิทธิ์)** ด้านขวา ให้ตรวจสอบว่ามีสิทธิ์ครบดังนี้:
   - `pages_show_list`
   - `pages_read_engagement`
   - `pages_manage_posts`
   - `pages_manage_engagement`
   - `pages_messaging` *(สำหรับการอ่าน-ตอบแชท Messenger และ Private Reply)*
   - `pages_manage_metadata` *(หากต้องการผูก Webhook)*
3. กดปุ่มสีฟ้า **Generate Access Token (สร้างโทเค็นการเข้าถึง)** และติ๊กเลือกเพจของคุณในหน้าต่างป๊อปอัป

### ขั้นตอนที่ 3: บันทึกเป็น Permanent Page Token (ไม่มีวันหมดอายุ `expires_at: 0`)
หากไม่ได้ใช้ `meta_auto_setup.py` ดึงให้อัตโนมัติ สามารถคัดลอกรหัส `EAA...` จากช่อง Access Token มารันคำสั่งด้านล่าง:
```powershell
# บันทึกลงเพจข่าว (--channel news)
.\.venv\Scripts\python.exe src\publisher\facebook_reels_uploader.py --channel news --set-token "<วางรหัส_EAA_ที่นี่>"

# บันทึกลงเพจจิตวิทยา (--channel psych)
.\.venv\Scripts\python.exe src\publisher\facebook_reels_uploader.py --channel psych --set-token "<วางรหัส_EAA_ที่นี่>"
```

### ขั้นตอนที่ 4: ยืนยันความพร้อม
```powershell
.\.venv\Scripts\python.exe src\publisher\facebook_ai_agent.py --check
```
เมื่อสำเร็จ ค่า `messenger_chat_auto_reply` และ `comment_to_inbox_private_reply` จะเปลี่ยนเป็น `true` ทันที!

---

## ส่วนที่ 2: การเปรียบเทียบโหมด Polling (`--daemon`) vs โหมด Real-Time Webhook (`--webhook-server`)

| หัวข้อเปรียบเทียบ | โหมด Polling (`--daemon`) | โหมด Real-Time Webhook (`--webhook-server`) |
| :--- | :--- | :--- |
| **ความยากในการตั้งค่า** | ง่ายมาก รันได้ทันทีบนเครื่อง ไม่ต้องมีโดเมนหรือเปิดพอร์ต | ต้องมี HTTPS Public URL (เช่น Cloudflare Tunnel หรือ ngrok) |
| **ความเร็วในการตอบ** | ตอบภายใน 30–120 วินาที (ตามค่า `--interval-seconds`) | ตอบทันทีภายใน 1–3 วินาทีหลังลูกเพจกดส่ง |
| **การป้องกันตอบซ้ำ** | เช็กจาก `output/comment_replies_history.json` และ `output/messenger_replies_history.json` | ตอบตาม Event ที่ยิงเข้ามาจริงและบันทึกประวัติ |

### วิธีตั้งค่า Real-Time Webhook (กรณีต้องการใช้ `--webhook-server`)
1. รันเซิร์ฟเวอร์ Webhook ของ AI บนพอร์ต `8080`:
   ```powershell
   .\.venv\Scripts\python.exe src\publisher\facebook_ai_agent.py --webhook-server --port 8080 --verify-token "nexus_fb_ai_verify_2026"
   ```
2. เปิด HTTPS Tunnel ชี้มาที่พอร์ต `8080` (เช่นใช้ `cloudflared` หรือ `ngrok`):
   ```powershell
   cloudflared tunnel --url http://localhost:8080
   ```
3. นำ URL ที่ได้ (เช่น `https://xxxx.trycloudflare.com/webhook`) ไปใส่ในหน้า **Meta App Dashboard -> Webhooks (หรือ Messenger -> Settings -> Webhooks)**:
   - **Callback URL**: `https://xxxx.trycloudflare.com/webhook`
   - **Verify Token**: `nexus_fb_ai_verify_2026`
   - **Webhook Fields ที่ต้องกด Subscribe**:
     - `messages` (รับข้อความแชทใหม่ใน Messenger)
     - `messaging_postbacks` (รับการกดปุ่มในแชท)
     - `feed` (รับแจ้งเตือนเมื่อมีคนคอมเมนต์ใต้โพสต์หรือ Reels)

---

## ส่วนที่ 3: การตั้งเวลาทำงานอัตโนมัติบน Windows Task Scheduler

หากต้องการให้ Windows รัน AI ตอบคอมเมนต์และตอบแชทอัตโนมัติทุกๆ 15 นาทีโดยไม่ต้องเปิดหน้าต่างโปรแกรมค้างไว้:
```powershell
$Action = New-ScheduledTaskAction -Execute "E:\youtube gen\.venv\Scripts\python.exe" -Argument "src\publisher\facebook_ai_agent.py --channel all --mode all --hide-spam" -WorkingDirectory "E:\youtube gen"
$Trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 15)
Register-ScheduledTask -TaskName "Facebook_AI_Auto_Responder" -Action $Action -Trigger $Trigger -Description "AI Auto-Reply for Facebook Page Comments and Messenger Chats" -Force
```
