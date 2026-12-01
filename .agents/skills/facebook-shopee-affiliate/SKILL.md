---
name: facebook-shopee-affiliate
description: >-
  Use this skill when connecting a Facebook Page (Meta Graph API v21.0), receiving
  or extracting product links from Shopee / Shopee Affiliate (s.shopee.co.th or
  shopee.co.th/product/...), and posting vertical video clips (Facebook Reels)
  with Shopee Affiliate links automatically injected into both the Reel caption
  and the first comment.
---

# Facebook Reels + Shopee Affiliate Auto-Publisher Skill (`facebook-shopee-affiliate`)

This skill governs the end-to-end workflow for connecting Facebook Pages via **Meta Graph API v21.0**, ingesting product links from **Shopee / Shopee Affiliate**, and publishing vertical 9:16 video clips (`final_short.mp4` or any `.mp4` file) to **Facebook Page Reels** with high-converting Shopee Affiliate CTAs in both the **Reel Caption** and the **First Comment**.

---

## 1. System Architecture & Core Files

| Component | File Path | Responsibility |
| :--- | :--- | :--- |
| **Facebook Reels Uploader** | [`src/publisher/facebook_reels_uploader.py`](./scripts/facebook_reels_uploader.py) | 3-step Resumable Reel Upload (`start` -> `rupload.facebook.com` -> `finish`), Permanent Page Token exchange, Caption Affiliate injection, and First Comment auto-posting (`/{video_id}/comments`). |
| **Shopee Affiliate Injector & Pool** | [`src/publisher/shopee_affiliate_injector.py`](./scripts/shopee_affiliate_injector.py) | Parses Shopee URLs (`s.shopee.co.th/...`, `shopee.co.th/product/{shop_id}/{item_id}`, `shopee.co.th/{slug}-i.{shop_id}.{item_id}`), syncs `link_affiliate/shopee_affiliate_pool.json`, formats CTA blocks, and backfills live Reels. |
| **Shopee Chrome/Edge Extension** | [`shopee_affiliate_extension/`](./shopee_affiliate_extension/README.md) | Manifest V3 extension that scrapes `affiliate.shopee.co.th/offer/product_offer`, generates batch `s.shopee.co.th` short links via `batchCustomLink`, and exports JSON/CSV/`story_bundle.json`. |
| **Primary Product Pool** | [`link_affiliate/shopee_affiliate_pool.json`](./resources/shopee_affiliate_pool.example.json) | Master JSON database of cleaned Shopee Affiliate products (title, price, commission, short link, high-res image, usage counter). |
| **Facebook Token (News Page)** | `credentials/facebook_token.json` | Permanent Page Access Token for **NEXUS ข่าวด่วนทันโลก** (`--channel news`). |
| **Facebook Token (Psych Page)** | `credentials/facebook_token_psych.json` | Permanent Page Access Token for **ความลับจิตวิทยา** (`--channel psych`). |

---

## 2. Step-by-Step Workflows

### Workflow A: Connect Facebook Page & Obtain Permanent Token (`expires_at: 0`)

1. **Check Current Connection Status**:
   ```powershell
   .\.venv\Scripts\python.exe src\publisher\multi_publisher.py --check
   ```
2. **Configure or Exchange for a Never-Expiring Page Access Token**:
   - Pass a Meta User Access Token (with `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`) along with `--app-id` and `--app-secret` to automatically exchange for a **Permanent Page Access Token (`is_permanent: true`)**:
   ```powershell
   # For News Page (NEXUS ข่าวด่วนทันโลก)
   .\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py --channel news --set-token "<USER_OR_PAGE_TOKEN>" --app-id "<APP_ID>" --app-secret "<APP_SECRET>"

   # For Psychology Page (ความลับจิตวิทยา)
   .\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py --channel psych --set-token "<USER_OR_PAGE_TOKEN>" --app-id "<APP_ID>" --app-secret "<APP_SECRET>"
   ```

---

### Workflow B: Receive Product Links from Shopee (3 Supported Modes)

#### Mode 1: Direct Shopee Link Input (`--shopee-link` / `--add-link`)
Accepts any Shopee URL format:
- Short affiliate link: `https://s.shopee.co.th/xxxx` or `https://shope.ee/xxxx` (auto-resolves HTTP redirect to extract `shop_id` & `item_id`)
- Consumer product link: `https://shopee.co.th/product/{shop_id}/{item_id}`
- Slug product link: `https://shopee.co.th/{thai-product-slug}-i.{shop_id}.{item_id}` (auto-extracts Thai product name from the URL slug)

To add a Shopee link into the persistent pool (`link_affiliate/shopee_affiliate_pool.json`):
```powershell
.\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\shopee_affiliate_injector.py --add-link "https://s.shopee.co.th/xxxx" --title "ชื่อสินค้าบน Shopee" --price 399
```

#### Mode 2: Bulk Extraction via Chrome/Edge Extension (`shopee_affiliate_extension`)
1. Load unpacked extension from `.agents\skills\facebook-shopee-affiliate\shopee_affiliate_extension` in `chrome://extensions/` or `edge://extensions/`.
2. Open `https://affiliate.shopee.co.th/offer/product_offer`.
3. Click **`⚡ เลื่อนดึงอัตโนมัติ`** to scrape product cards and **`🔗 สร้าง Short Link ทั้งหมด`** to convert links into `s.shopee.co.th/...`.
4. Click **`📥 Export JSON`** (or **`🎬 Export Shorts Bundle`**) and sync into the pool:
   ```powershell
   .\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\shopee_affiliate_injector.py --sync
   ```

#### Mode 3: Automatic Smart Pool Rotation
When no explicit `--shopee-link` is passed, `pick_affiliate_products_for_post()` automatically selects the best product from `link_affiliate/shopee_affiliate_pool.json` using:
1. Short link priority (`s.shopee.co.th` / `shope.ee`)
2. Least-recently-used rotation (`-used_count`)
3. Contextual keyword match with the video caption
4. Highest commission amount (฿) and rate (%)

---

### Workflow C: Post Video Clip + Shopee Affiliate Link to Facebook Reels

#### Case 1: Post a Standalone `.mp4` Video Clip with a Specific Shopee Link
```powershell
.\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py `
  --video "path\to\video.mp4" `
  --caption "แคปชันรีวิวหรือสรุปเนื้อหาคลิปสั้น #ReelsTH" `
  --shopee-link "https://s.shopee.co.th/xxxx" `
  --product-title "ชื่อสินค้าแนะนำ" `
  --product-price 429 `
  --channel news
```

#### Case 2: Post a Pipeline Job Folder (`output/YYYY-MM-DD_<slug>`) with a Specific Shopee Link
```powershell
.\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py `
  --job-dir "output\2026-11-06_<slug>" `
  --shopee-link "https://s.shopee.co.th/xxxx" `
  --channel news
```

#### Case 3: Post a Pipeline Job Folder with Auto-Rotated Shopee Link from Pool
```powershell
# News Facebook Page (NEXUS ข่าวด่วนทันโลก)
.\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py --job-dir "output\2026-11-06_<slug>" --channel news

# Psychology Facebook Page (ความลับจิตวิทยา)
.\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py --job-dir "output\2026-11-06_psych-<slug>" --channel psych
```

#### Case 4: Generate Full Video from a Shopee Product Bundle & Publish to Facebook Reels
If you exported `story_bundle_shopee_*.json` from the extension (or created a product bundle):
```powershell
.\.venv\Scripts\python.exe src\pipeline\cut_news_short.py --bundle "link_affiliate\story_bundle_shopee.json"
.\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\facebook_reels_uploader.py --job-dir "output\<generated_folder>" --channel news
```

---

### Workflow D: Backfill Shopee Affiliate Links onto Already-Published Facebook Reels

To scan all uploaded Reels in `output/` that do not yet have an affiliate link and automatically update their Facebook Reel caption + post the first comment via Graph API:
```powershell
.\.venv\Scripts\python.exe .agents\skills\facebook-shopee-affiliate\scripts\shopee_affiliate_injector.py --backfill
```

---

## 3. Output Format & Verification Rules

Every Facebook Reel upload automatically performs **Dual Placement**:
1. **Reel Caption Placement (`inject_affiliate_into_caption`)**:
   Places the CTA block immediately above the trailing hashtags line so it is visible above the fold:
   ```text
   🛒 พิกัดสินค้าน่าช้อป (ของแท้ Shopee):
   👉 [ชื่อสินค้า] (฿429)
   📍 พิกัดสั่งซื้อ: https://s.shopee.co.th/xxxx
   ```
2. **First Comment Placement (`POST /{video_id}/comments`)**:
   Posts the exact same `🛒 พิกัดสินค้าน่าช้อป (ของแท้ Shopee):` block as the first comment under the Reel immediately after `upload_phase=finish` succeeds.
3. **Audit Receipt (`upload_result_facebook.json`)**:
   Saves `video_id`, `url` (`https://www.facebook.com/reel/<video_id>`), `affiliate_products`, and `comment_response` inside the job directory.
