/**
 * popup.js
 * Controls the Shopee Affiliate Extractor Popup UI:
 * - Syncs with chrome.storage.local
 * - Filters, sorts, and selects products
 * - Triggers page scan, auto-scroll, and batch short link generation
 * - Exports CSV (Excel UTF-8 BOM), JSON, and YouTube Shorts story_bundle.json
 */
const STORAGE_KEY = "shopee_affiliate_products";
const OFFER_URL = "https://affiliate.shopee.co.th/offer/product_offer";

let allProducts = [];
let selectedIds = new Set();

function setStatus(html) {
  const el = document.getElementById("status-banner");
  if (el) el.innerHTML = html;
}

function getFilteredAndSortedProducts() {
  const query = (document.getElementById("search-input")?.value || "").trim().toLowerCase();
  const minComm = parseFloat(document.getElementById("min-comm-input")?.value || "0") || 0;
  const sortMode = document.getElementById("sort-select")?.value || "comm_amt_desc";

  const filtered = allProducts.filter((p) => {
    if (query) {
      const hay = `${p.title || ""} ${p.shop_name || ""} ${p.item_id || ""}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    if (minComm > 0) {
      const rate = Number(p.commission_rate || 0);
      if (rate < minComm) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    if (sortMode === "comm_amt_desc") {
      return (Number(b.commission_amount) || 0) - (Number(a.commission_amount) || 0);
    }
    if (sortMode === "comm_rate_desc") {
      return (Number(b.commission_rate) || 0) - (Number(a.commission_rate) || 0);
    }
    if (sortMode === "price_asc") {
      return (Number(a.price) || 9999999) - (Number(b.price) || 9999999);
    }
    if (sortMode === "price_desc") {
      return (Number(b.price) || 0) - (Number(a.price) || 0);
    }
    return String(b.captured_at || "").localeCompare(String(a.captured_at || ""));
  });

  return filtered;
}

function renderProducts() {
  const listEl = document.getElementById("product-list");
  const totalPill = document.getElementById("total-count-pill");
  const selectedCountEl = document.getElementById("selected-count");
  const selectAllCheckbox = document.getElementById("select-all-checkbox");

  if (totalPill) totalPill.textContent = `${allProducts.length} รายการ`;

  const visible = getFilteredAndSortedProducts();
  const visibleSelectedCount = visible.filter((p) => selectedIds.has(p.id)).length;
  if (selectedCountEl) selectedCountEl.textContent = String(visibleSelectedCount);
  if (selectAllCheckbox) {
    selectAllCheckbox.checked = visible.length > 0 && visibleSelectedCount === visible.length;
  }

  if (!listEl) return;
  if (visible.length === 0) {
    listEl.innerHTML = `<div class="empty-state">ไม่พบรายการสินค้า กดปุ่ม "🔍 ดึงสินค้าหน้านี้" บนหน้า Shopee Affiliate Product Offer</div>`;
    return;
  }

  listEl.innerHTML = "";
  for (const prod of visible) {
    const card = document.createElement("div");
    card.className = "product-card";

    const isChecked = selectedIds.has(prod.id);
    const priceStr = prod.price !== null && prod.price !== undefined ? `฿${Number(prod.price).toLocaleString()}` : "฿-";
    const commRateStr = prod.commission_rate ? `${prod.commission_rate}%` : "";
    const commAmtStr = prod.commission_amount ? `(฿${Number(prod.commission_amount).toLocaleString()})` : "";
    const commBadge = commRateStr || commAmtStr ? `<span class="tag-comm">คอมฯ ${commRateStr} ${commAmtStr}</span>` : "";
    const badgeHtml = prod.shop_badge ? `<span class="tag-badge">${prod.shop_badge}</span>` : "";
    const soldHtml = prod.sold ? `<span class="tag-sold">ขายแล้ว ${prod.sold}</span>` : "";
    const linkIcon = prod.affiliate_url ? "🔗 ShortLink" : "📋 ลิงก์";

    card.innerHTML = `
      <input type="checkbox" class="prod-check" data-id="${prod.id}" ${isChecked ? "checked" : ""} />
      <img class="prod-thumb" src="${prod.image_url || "icon48.png"}" alt="thumb" referrerpolicy="no-referrer" />
      <div class="prod-info">
        <div class="prod-title" title="${(prod.title || "").replace(/"/g, "&quot;")}">${prod.title || "ไม่มีชื่อสินค้า"}</div>
        <div class="prod-meta">
          ${badgeHtml}
          <span class="tag-price">${priceStr}</span>
          ${commBadge}
          ${soldHtml}
        </div>
      </div>
      <div class="prod-actions">
        <button class="btn-mini btn-copy-link" data-id="${prod.id}" title="คัดลอกลิงก์สินค้า/Affiliate">${linkIcon}</button>
        <button class="btn-mini btn-single-shorts" data-id="${prod.id}" title="ส่งออก Story Bundle สำหรับทำคลิป Shorts ชิ้นนี้">🎬 Shorts</button>
      </div>
    `;

    const checkEl = card.querySelector(".prod-check");
    checkEl.addEventListener("change", (e) => {
      if (e.target.checked) selectedIds.add(prod.id);
      else selectedIds.delete(prod.id);
      renderProducts();
    });

    const copyBtn = card.querySelector(".btn-copy-link");
    copyBtn.addEventListener("click", async () => {
      const linkToCopy = prod.affiliate_url || prod.product_url || "";
      if (!linkToCopy) {
        setStatus("⚠️ สินค้านี้ยังไม่มีลิงก์ กดปุ่ม 🔗 สร้าง Short Link ก่อน");
        return;
      }
      await navigator.clipboard.writeText(linkToCopy);
      setStatus(`✅ คัดลอกลิงก์แล้ว: <b>${linkToCopy}</b>`);
    });

    const shortsBtn = card.querySelector(".btn-single-shorts");
    shortsBtn.addEventListener("click", () => {
      exportShortsBundleForItems([prod]);
    });

    listEl.appendChild(card);
  }
}

function loadFromStorage() {
  chrome.storage.local.get([STORAGE_KEY], (res) => {
    const list = Array.isArray(res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
    const hadNone = allProducts.length === 0;
    allProducts = list;
    if (hadNone || selectedIds.size === 0) {
      for (const p of allProducts) selectedIds.add(p.id);
    }
    renderProducts();
  });
}

async function sendToActiveTab(payload) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    setStatus("⚠️ ไม่พบแท็บที่เปิดอยู่");
    return null;
  }
  if (!tab.url || !tab.url.includes("shopee.co.th")) {
    setStatus(`⚠️ กรุณาเปิดหน้า <b>affiliate.shopee.co.th/offer/product_offer</b> ก่อนใช้งาน`);
    return null;
  }
  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tab.id, payload, (resp) => {
      if (chrome.runtime.lastError) {
        setStatus("⚠️ กรุณารีเฟรชหน้าเว็บ Shopee 1 ครั้งเพื่อให้ Extension เชื่อมต่อ");
        resolve(null);
      } else {
        resolve(resp);
      }
    });
  });
}

function getSelectedOrVisibleProducts() {
  const visible = getFilteredAndSortedProducts();
  const chosen = visible.filter((p) => selectedIds.has(p.id));
  return chosen.length > 0 ? chosen : visible;
}

function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 500);
}

function exportCsv() {
  const items = getSelectedOrVisibleProducts();
  if (items.length === 0) {
    setStatus("⚠️ ไม่มีสินค้าสำหรับส่งออก CSV");
    return;
  }
  const headers = [
    "item_id",
    "shop_id",
    "title",
    "price",
    "original_price",
    "discount",
    "commission_rate(%)",
    "commission_amount(THB)",
    "sold",
    "rating",
    "shop_name",
    "shop_badge",
    "affiliate_url",
    "product_url",
    "image_url"
  ];
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = items.map((p) =>
    [
      p.item_id,
      p.shop_id,
      p.title,
      p.price,
      p.original_price,
      p.discount,
      p.commission_rate,
      p.commission_amount,
      p.sold,
      p.rating,
      p.shop_name,
      p.shop_badge,
      p.affiliate_url || p.product_url,
      p.product_url,
      p.image_url
    ]
      .map(esc)
      .join(",")
  );
  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
  const dateStr = new Date().toISOString().slice(0, 10);
  downloadBlob(`shopee_affiliate_products_${dateStr}.csv`, csv, "text/csv;charset=utf-8;");
  setStatus(`📥 ดาวน์โหลด CSV สำเร็จ (${items.length} รายการ)`);
}

async function saveToReelPool() {
  let items = getSelectedOrVisibleProducts();
  if (items.length === 0) {
    setStatus("⚠️ ไม่มีสินค้าสำหรับบันทึกเข้าคลังโพสต์ Reel");
    return;
  }
  const missingShort = items.some(
    (p) => p.product_url && (!p.affiliate_url || !p.affiliate_url.includes("s.shopee"))
  );
  if (missingShort) {
    const rawSub = (document.getElementById("subid-input")?.value || "youtubeshorts").trim();
    const subIds = rawSub
      ? rawSub.split(",").map((s) => s.replace(/[^a-zA-Z0-9]/g, "")).filter(Boolean)
      : ["youtubeshorts"];
    setStatus("🔗 กำลังแปลงลิงก์สินค้าเป็น Short Link (s.shopee.co.th) ก่อนบันทึกคลัง...");
    const resp = await sendToActiveTab({ action: "GENERATE_SHORT_LINKS", subIds });
    if (resp && resp.success && Array.isArray(resp.products)) {
      allProducts = resp.products;
      items = getSelectedOrVisibleProducts();
    }
  }
  const shortCount = items.filter((p) => p.affiliate_url && p.affiliate_url.includes("s.shopee")).length;
  const payload = {
    updated_at: new Date().toISOString(),
    total_count: items.length,
    short_link_count: shortCount,
    products: items
  };
  downloadBlob(
    "shopee_affiliate_pool.json",
    JSON.stringify(payload, null, 2),
    "application/json;charset=utf-8;"
  );
  setStatus(`📲 บันทึกคลังสินค้า (<b>${items.length} รายการ</b>, Short Link ${shortCount} ลิงก์) เรียบร้อย!`);
}

function exportJson() {
  const items = getSelectedOrVisibleProducts();
  if (items.length === 0) {
    setStatus("⚠️ ไม่มีสินค้าสำหรับส่งออก JSON");
    return;
  }
  const dateStr = new Date().toISOString().slice(0, 10);
  downloadBlob(
    `shopee_affiliate_products_${dateStr}.json`,
    JSON.stringify(items, null, 2),
    "application/json;charset=utf-8;"
  );
  setStatus(`📥 ดาวน์โหลด JSON สำเร็จ (${items.length} รายการ)`);
}

function exportShortsBundleForItems(items) {
  if (!items || items.length === 0) {
    setStatus("⚠️ กรุณาเลือกสินค้าอย่างน้อย 1 รายการ");
    return;
  }
  const topItems = items.slice(0, 3);
  const dateStr = new Date().toISOString().slice(0, 10);
  const first = topItems[0];
  const shortTitle = (first.title || "ไอเทมเด็ด Shopee").slice(0, 46).trim();

  const segments = topItems.map((item, idx) => {
    const cleanName = (item.title || "").replace(/\s+/g, " ").trim().slice(0, 65);
    const priceText = item.price ? `ราคาเพียง ${Number(item.price).toLocaleString()} บาท` : "ราคาสุดคุ้ม";
    const soldText = item.sold ? `ยอดขายกว่า ${item.sold}` : "รีวิวแน่น";
    const badgeText = item.shop_badge ? ` (${item.shop_badge})` : "";
    const link = item.affiliate_url || item.product_url || "";

    return {
      segment_type: "news",
      segment_id: `card_${idx + 1}`,
      category_tag: (topItems.length === 1 ? "ไอเทมเด็ดน่าตำ 🔥" : `อันดับที่ ${idx + 1} • ขายดี 🔥`).slice(0, 40),
      headline_display: cleanName.slice(0, 85),
      bullet_points: [
        `${priceText}${badgeText} ${soldText}`.trim(),
        link ? `พิกัดสั่งซื้อ: ${link}` : "กดดูพิกัดสินค้าในคอมเมนต์ปักหมุด"
      ],
      tts_text:
        topItems.length === 1
          ? `ขอป้ายยา ${cleanName} ตัวนี้เลยครับ ${priceText} ${soldText} ใช้งานดีและคุ้มค่ามากๆ ครับ`
          : `ชิ้นที่ ${idx + 1} ${cleanName} ตัวนี้ฮิตสุดๆ ${priceText} ${soldText} บอกเลยว่าคุ้มค่าเกินราคาครับ`,
      image_prompt_or_path: item.image_url || "",
      sfx_cue: idx === topItems.length - 1 ? "ding" : "pop"
    };
  });

  const allLinksText = topItems
    .map((it, i) => `🛒 พิกัดชิ้นที่ ${i + 1} (${(it.title || "").slice(0, 35)}...): ${it.affiliate_url || it.product_url || "-"}`)
    .join("\n");

  const bundle = {
    article_url: first.product_url || OFFER_URL,
    image_queries: topItems.map((it) => it.image_url || (it.title || "").slice(0, 40)),
    source_info: "Shopee Affiliate Thailand Product Offer",
    shopee_products: topItems,
    script: {
      job_id: `${dateStr}_shopee-offer-${first.item_id || Date.now().toString().slice(-5)}`,
      template_type: "news",
      language: "th-TH",
      voice: "th-TH-NiwatNeural",
      voice_rate: "+8%",
      theme: {
        primary_color: "#EE4D2D",
        accent_color: "#FFD700",
        bg_style: "dark_gradient_motion"
      },
      hook: {
        tts_text:
          topItems.length === 1
            ? `ใครกำลังมองหา ${shortTitle} ที่คุ้มที่สุดในตอนนี้ ต้องดูตัวนี้เลยครับ!`
            : `ชี้เป้า ${topItems.length} ไอเทมเด็ดขายดีบนช้อปปี้ ที่คนรีวิวเยอะและคุ้มค่าที่สุดในตอนนี้!`,
        display_headline: (
          topItems.length === 1
            ? `ป้ายยาไอเทมเด็ด Shopee: ${shortTitle} 🛒🔥`
            : `ชี้เป้า ${topItems.length} ไอเทมเด็ดขายดีบน Shopee 🛒🔥`
        ).slice(0, 70),
        sfx_cue: "whoosh"
      },
      segments,
      outro: {
        tts_text: "ใครสนใจสั่งซื้อ กดที่พิกัดลิงก์ของแท้ในคอมเมนต์ปักหมุดด้านล่างได้เลยครับ!",
        display_text: "พิกัดสั่งซื้อของแท้ อยู่ที่คอมเมนต์ปักหมุด 👇🛒",
        sfx_cue: "pop"
      }
    },
    custom_meta: {
      title_options: [
        `ป้ายยาของดี Shopee: ${shortTitle} คุ้มมาก! #Shorts`,
        `ชี้เป้า ${topItems.length} ไอเทมเด็ดขายดีบน Shopee ต้องมีติดบ้าน #ป้ายยา #Shorts`,
        `รีวิวของจริง ขายดีถล่มทลายบน Shopee พิกัดในคอมเมนต์! #Shorts`
      ],
      description: `รวมพิกัดของดีขายดีจาก Shopee คัดมาให้แล้ว:\n\n${allLinksText}\n\n#ShopeeTH #ป้ายยาช้อปปี้ #รีวิวของดีบอกต่อ #Shorts`,
      hashtags: ["#Shorts", "#ShopeeTH", "#ป้ายยา", "#รีวิวของดีบอกต่อ"],
      tags: ["Shopee", "ป้ายยา", "รีวิวสินค้า", "ช้อปปี้", "ของดีบอกต่อ", "Shorts"],
      pinned_comment: `🛒 พิกัดสั่งซื้อสินค้าของแท้จาก Shopee:\n${allLinksText}`,
      source_info: "Shopee Affiliate Product Offer"
    }
  };

  downloadBlob(
    `story_bundle_shopee_${first.item_id || dateStr}.json`,
    JSON.stringify(bundle, null, 2),
    "application/json;charset=utf-8;"
  );
  setStatus(`🎬 ดาวน์โหลด <b>story_bundle.json</b> สำเร็จ! นำไปรันสร้างคลิป Shorts ได้ทันที`);
}

document.addEventListener("DOMContentLoaded", () => {
  loadFromStorage();

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local" && changes[STORAGE_KEY]) {
      loadFromStorage();
    }
  });

  document.getElementById("btn-open-offer")?.addEventListener("click", () => {
    chrome.tabs.create({ url: OFFER_URL });
  });

  document.getElementById("btn-scan-page")?.addEventListener("click", async () => {
    setStatus("🔍 กำลังสแกนสินค้าจากหน้าเว็บปัจจุบัน...");
    const resp = await sendToActiveTab({ action: "SCAN_CURRENT_PAGE" });
    if (resp && resp.success) {
      setStatus(`✅ ดึงข้อมูลหน้านี้สำเร็จ! สะสมทั้งหมด <b>${resp.totalCount}</b> รายการ`);
      loadFromStorage();
    }
  });

  document.getElementById("btn-auto-collect")?.addEventListener("click", async () => {
    const resp = await sendToActiveTab({ action: "TOGGLE_AUTO_COLLECT" });
    if (resp && resp.success) {
      setStatus(
        resp.isAutoCollecting
          ? "🚀 กำลังเลื่อนหน้าจอและเปิดหน้าถัดไปเพื่อดึงสินค้าอัตโนมัติ..."
          : `⏹️ หยุดดึงอัตโนมัติแล้ว (รวม <b>${resp.totalCount}</b> รายการ)`
      );
    }
  });

  document.getElementById("btn-gen-links")?.addEventListener("click", async () => {
    const rawSub = (document.getElementById("subid-input")?.value || "").trim();
    const subIds = rawSub ? rawSub.split(",").map((s) => s.trim()) : [];
    setStatus("🔗 กำลังสร้างลิงก์ Affiliate (Short Link) ผ่านบัญชีที่ล็อกอินอยู่...");
    const resp = await sendToActiveTab({ action: "GENERATE_SHORT_LINKS", subIds });
    if (resp && resp.success) {
      setStatus(`✅ สร้าง Short Link สำเร็จ <b>${resp.updated}</b> รายการ!`);
      loadFromStorage();
    }
  });

  document.getElementById("search-input")?.addEventListener("input", () => renderProducts());
  document.getElementById("min-comm-input")?.addEventListener("input", () => renderProducts());
  document.getElementById("sort-select")?.addEventListener("change", () => renderProducts());

  document.getElementById("select-all-checkbox")?.addEventListener("change", (e) => {
    const visible = getFilteredAndSortedProducts();
    if (e.target.checked) {
      for (const p of visible) selectedIds.add(p.id);
    } else {
      for (const p of visible) selectedIds.delete(p.id);
    }
    renderProducts();
  });

  document.getElementById("btn-clear-all")?.addEventListener("click", async () => {
    selectedIds.clear();
    allProducts = [];
    chrome.storage.local.set({ [STORAGE_KEY]: [] }, () => {
      renderProducts();
      setStatus("🗑️ ล้างรายการสินค้าทั้งหมดเรียบร้อย");
    });
    await sendToActiveTab({ action: "CLEAR_PRODUCTS" });
  });

  document.getElementById("btn-save-reel-pool")?.addEventListener("click", () => saveToReelPool());
  document.getElementById("btn-export-csv")?.addEventListener("click", () => exportCsv());
  document.getElementById("btn-export-json")?.addEventListener("click", () => exportJson());
  document.getElementById("btn-export-shorts")?.addEventListener("click", () => {
    const chosen = getSelectedOrVisibleProducts();
    exportShortsBundleForItems(chosen);
  });
});
