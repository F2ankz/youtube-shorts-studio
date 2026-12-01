---
name: facebook-ai-automation
description: >-
  Use this skill when connecting a Facebook Page to an AI agent for automatic
  comment replying (Reels, Videos, Feed Posts), automatic Messenger chat
  replying (Page Inbox), Comment-to-Messenger Private Replies (DM product
  links when viewers comment asking for price/link), spam comment hiding, or
  setting up Meta Graph API v21.0 permissions and real-time Webhooks.
---

# Facebook AI Automation Skill: ตอบคอมเมนต์ + ตอบแชทอัตโนมัติ (`facebook-ai-automation`)

สกิลนี้ใช้สำหรับเชื่อมต่อเพจ Facebook เข้ากับระบบ AI อัตโนมัติผ่าน **Meta Graph API v21.0** เพื่อให้ AI ทำงานแทนแอดมินเพจครบวงจร:
1. **AI ตอบคอมเมนต์อัตโนมัติ (Comment Auto-Replier)**: กดถูกใจ + ตอบกลับคอมเมนต์ใต้คลิป Reels, วิดีโอ และโพสต์หน้าเพจตามบริบทเนื้อหาและบุคลิกของเพจ (`NEXUS ข่าวด่วนทันโลก` และ `ความลับจิตวิทยา / แฟรงค์ไปเรื่อย`) พร้อมซ่อนคอมเมนต์สแปม/เว็บพนันอัตโนมัติ
2. **AI ตอบแชทอินบ็อกซ์อัตโนมัติ (Messenger Chat Auto-Replier)**: อ่านข้อความในแชทเพจ (`/{page_id}/conversations`) และตอบกลับลูกเพจอัตโนมัติ (`POST /me/messages`) ทั้งคำถามทั่วไปและแนะนำพิกัดสินค้า Shopee Affiliate
3. **AI ดึงคนจากคอมเมนต์เข้าแชท (Comment-to-Inbox Private Reply)**: เมื่อมีผู้ชมคอมเมนต์ถามหาสินค้า เช่น *"ขอพิกัด"*, *"สนใจ"*, *"ราคาเท่าไหร่"*, *"ซื้อที่ไหน"* ระบบจะตอบกลับใต้คอมเมนต์พร้อมทักแชทส่วนตัว (`POST /{comment_id}/private_replies`) ส่งลิงก์สั่งซื้อเข้า Messenger ของผู้ชมทันที

---

## 1. โครงสร้างไฟล์หลักในระบบ (Core Scripts & Credentials)

| หน้าที่การทำงาน | ไฟล์ในโปรเจกต์ | รายละเอียด |
| :--- | :--- | :--- |
| **Facebook AI Agent (ครบวงจร: เม้น + แชท + Webhook)** | [`src/publisher/facebook_ai_agent.py`](./scripts/facebook_ai_agent.py) | สคริปต์หลักสำหรับตรวจสถานะสิทธิ์ (`--check`), ตอบคอมเมนต์ (`--mode comments`), ตอบแชท (`--mode chat`), ดึงคนเข้าแชท (`Private Reply`), รันโหมดต่อเนื่อง 24 ชม. (`--daemon`), และรัน Real-Time Webhook (`--webhook-server`) |
| **Multi-Platform Comment Auto-Replier** | [`src/publisher/comment_auto_replier.py`](./scripts/comment_auto_replier.py) | สแกนและตอบคอมเมนต์ทั้งบน YouTube Shorts และ Facebook Page Reels/Videos พร้อมป้องกันการตอบซ้ำ (`output/comment_replies_history.json`) |
| **Meta Auto-Setup (Browser Wizard)** | [`src/publisher/meta_auto_setup.py`](./scripts/meta_auto_setup.py) | เปิด Chrome พาไปหน้า Meta Graph API Explorer เลือกสิทธิ์สำหรับบอทและดึง Permanent Page Token มาบันทึกให้อัตโนมัติ |
| **คู่มือตั้งค่า Messenger & Webhook เชิงลึก** | [`references/meta_webhook_and_messenger_guide.md`](./references/meta_webhook_and_messenger_guide.md) | ขั้นตอนเปิดใช้งานผลิตภัณฑ์ Messenger ในแอป Meta, การขอสิทธิ์ `pages_messaging`, และการผูก Webhook แบบ Real-time |
| **Token เพจสายข่าว (`--channel news`)** | `credentials/facebook_token.json` | เก็บ Permanent Page Access Token (`expires_at: 0`) ของเพจข่าว |
| **Token เพจจิตวิทยา (`--channel psych`)** | `credentials/facebook_token_psych.json` | เก็บ Permanent Page Access Token (`expires_at: 0`) ของเพจจิตวิทยา |
| **ตั้งค่าคีย์ Gemini LLM (ตัวเลือกเสริม)** | `credentials/llm_config.json` | เก็บ `gemini_api_key` สำหรับใช้โมเดล `gemini-2.5-flash` ตอบแชทและคอมเมนต์ (หากไม่ตั้งค่า ระบบจะใช้ Built-in Thai Contextual NLP ทันทีโดยไม่ต้องมีคีย์) |

---

## 2. ขั้นตอนที่ 1: ตรวจสอบสิทธิ์และเชื่อมต่อ Facebook Page (`--check`)

### 1.1 ตรวจสุขภาพการเชื่อมต่อและสิทธิ์ของเพจปัจจุบัน
รันคำสั่งตรวจสอบความพร้อมของเพจทั้งด้านการตอบคอมเมนต์และการตอบแชท:
```powershell
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --check
```

### 1.2 ตารางสิทธิ์ (Permissions) ที่ต้องใช้ใน Meta App (`Tanlok60s Reels Bot`)

| ฟีเจอร์ AI อัตโนมัติ | สิทธิ์ (Permissions) ที่ต้องเปิดใน Graph API Explorer | สถานะเริ่มต้น |
| :--- | :--- | :--- |
| **1. ตอบคอมเมนต์ + กดหัวใจ/ไลก์เม้น** | `pages_show_list`, `pages_read_engagement`, `pages_manage_posts` (หรือ `pages_manage_engagement`) | เปิดใช้งานแล้ว |
| **2. ตอบแชท Messenger + ทักแชทจากเม้น (Private Reply)** | เพิ่มสิทธิ์ **`pages_messaging`** (ต้องกด Add Product -> **Messenger** ในหน้าแอป Meta ก่อน) | ต้องเพิ่ม `pages_messaging` หากต้องการให้ตอบแชท |
| **3. ผูก Real-Time Webhook** | เพิ่มสิทธิ์ **`pages_manage_metadata`** | ใช้เฉพาะโหมด Webhook |

### 1.3 วิธีอัปเดต Token ให้มีสิทธิ์ครบทั้งตอบเม้น + ตอบแชท (ทำครั้งเดียว ไม่หมดอายุ)
* **วิธีที่ 1: ใช้บอทเปิดเบราว์เซอร์ตั้งค่าให้อัตโนมัติ**
  ```powershell
  .\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\meta_auto_setup.py --with-messaging --channel all
  ```
  *(หากช่องค้นหาสิทธิ์ใน Graph API Explorer ยังไม่ขึ้น `pages_messaging` ให้ดูขั้นตอนเปิดปุ่ม Messenger ใน [`references/meta_webhook_and_messenger_guide.md`](./references/meta_webhook_and_messenger_guide.md))*

* **วิธีที่ 2: นำ Token จาก Graph API Explorer มาแลกเป็น Permanent Token ผ่าน CLI**
  ```powershell
  # สำหรับเพจข่าว (--channel news)
  .\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py --channel news --set-token "<EAA_TOKEN>" --app-id "2601907560317203" --app-secret "<APP_SECRET>"

  # สำหรับเพจจิตวิทยา (--channel psych)
  .\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py --channel psych --set-token "<EAA_TOKEN>" --app-id "2601907560317203" --app-secret "<APP_SECRET>"
  ```

---

## 3. ขั้นตอนที่ 2: ตั้งค่าสมอง AI (Gemini 2.5 Flash + Built-in Thai NLP)

ระบบรองรับสมอง AI แบบ **Hybrid 2 ชั้น**:
1. **ชั้นที่ 1 (Built-in Thai Contextual NLP + Shopee Product Matcher)**: ทำงานได้ทันที 100% โดยไม่ต้องใช้ API Key วิเคราะห์หัวข้อคลิป เจตนาคอมเมนต์/แชท และดึงลิงก์สินค้าจาก `link_affiliate/shopee_affiliate_pool.json` มาตอบให้อัตโนมัติ
2. **ชั้นที่ 2 (Google Gemini 2.5 Flash LLM)**: หากต้องการให้ AI โต้ตอบแบบยืดหยุ่นเหมือนมนุษย์พิมพ์คุยทุกประโยค ให้บันทึก Gemini API Key ด้วยคำสั่ง:
   ```powershell
   .\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --set-gemini-key "AIzaSy..."
   ```

---

## 4. ขั้นตอนที่ 3: สั่งให้ AI ตอบคอมเมนต์และตอบแชทอัตโนมัติ

### 4.1 ทดสอบดูตัวอย่างคำตอบของ AI ก่อนส่งจริง (`--dry-run`)
```powershell
# ทดสอบทั้งตอบคอมเมนต์และตอบแชทของทุกเพจโดยไม่ส่งจริง
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --channel all --mode all --dry-run
```

### 4.2 สั่งให้ AI สแกนและตอบคอมเมนต์ใต้ Reels, วิดีโอ และโพสต์ทั้งหมดทันที
```powershell
# ตอบเฉพาะคอมเมนต์บน Facebook (พร้อมกดถูกใจเม้น + ซ่อนเม้นสแปมเว็บพนัน + ทักแชทคนขอพิกัดสินค้า)
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --channel all --mode comments --hide-spam

# หรือตอบคอมเมนต์ทั้ง YouTube Shorts + Facebook Reels พร้อมกัน
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\comment_auto_replier.py --channel all --platform all
```

### 4.3 สั่งให้ AI สแกนและตอบแชทใน Facebook Messenger Inbox ทันที
```powershell
# สแกนอินบ็อกซ์เพจและตอบกลับข้อความที่ยังไม่ได้ตอบ
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --channel all --mode chat
```

### 4.4 คำสั่งส่งข้อความแชทหรือทักแชทจากคอมเมนต์แบบเจาะจง (Manual Override)
```powershell
# ส่งข้อความเข้าแชทลูกเพจตาม PSID
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --channel news --send-chat "<RECIPIENT_PSID>" --text "สวัสดีครับ พิกัดสินค้าตามลิงก์นี้เลยครับ..."

# ดึงลูกเพจจากคอมเมนต์เข้าแชทส่วนตัว (Private Reply จาก Comment ID)
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --channel news --private-reply "<COMMENT_ID>" --text "แอดมินส่งรายละเอียดพิกัดสินค้าให้ทางแชทนี้แล้วนะครับ 🛒"
```

---

## 5. ขั้นตอนที่ 4: เปิดให้ AI ทำงานอัตโนมัติ 24 ชั่วโมง (2 โหมดให้เลือก)

### โหมด A: Background Polling Daemon (แนะนำ — ง่ายที่สุด ไม่ต้องตั้งค่าเซิร์ฟเวอร์หรือโดเมน)
รันสคริปต์ค้างไว้เบื้องหลังเพื่อตรวจเช็กคอมเมนต์ใหม่และแชทใหม่ทุกๆ 2 นาที (120 วินาที):
```powershell
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --channel all --mode all --hide-spam --daemon --interval-seconds 120
```

### โหมด B: Real-Time Webhook Server (ตอบกลับระดับวินาทีเมื่อมีคนเม้นหรือทักแชท)
หากต้องการรับ Event จาก Meta แบบ Real-time ผ่าน Webhook:
```powershell
.\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\facebook_ai_agent.py --webhook-server --port 8080 --verify-token "nexus_fb_ai_verify_2026"
```
*(ดูขั้นตอนเชื่อม Cloudflare Tunnel / ngrok กับ Meta App Dashboard ได้ใน [`references/meta_webhook_and_messenger_guide.md`](./references/meta_webhook_and_messenger_guide.md))*

---

## 6. การตรวจสอบประวัติการทำงาน (Audit Logs & History)

* **ประวัติการตอบคอมเมนต์**: บันทึกอยู่ใน `output/comment_replies_history.json` และ `output/_comment_auto_replier.log`
  ```powershell
  .\.venv\Scripts\python.exe .agents\skills\facebook-ai-automation\scripts\comment_auto_replier.py --history
  ```
* **ประวัติการตอบแชท Messenger และ Private Reply**: บันทึกอยู่ใน `output/messenger_replies_history.json` และ `output/_facebook_ai_agent.log`
