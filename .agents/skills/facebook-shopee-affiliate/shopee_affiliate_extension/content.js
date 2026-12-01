/**
 * content.js (Runs in ISOLATED world on affiliate.shopee.co.th and shopee.co.th)
 * - Receives intercepted API product data & short links from page_hook.js
 * - Scrapes DOM product cards on https://affiliate.shopee.co.th/offer/product_offer
 * - Provides Auto-Scroll + Auto-Pagination collector
 * - Renders a collapsible floating control panel on affiliate.shopee.co.th
 */
(function () {
  if (window.__SHOPEE_AFFILIATE_CONTENT_LOADED__) return;
  window.__SHOPEE_AFFILIATE_CONTENT_LOADED__ = true;

  const STORAGE_KEY = "shopee_affiliate_products";
  let productMap = new Map(); // key -> product object
  let isAutoCollecting = false;
  let autoCollectTimer = null;
  let autoShortLinkTimer = null;
  let isGeneratingShortLinks = false;
  let pendingShortLinkCallbacks = new Map();

  function getImageHash(url) {
    if (!url || typeof url !== "string") return "";
    const m = url.match(/\/file\/([a-zA-Z0-9\-_]+)/);
    return m ? m[1].replace(/_tn$/, "") : "";
  }

  function normalizeTitleKey(title) {
    return String(title || "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ")
      .slice(0, 80);
  }

  function findExistingKey(prod) {
    if (prod.item_id && productMap.has(`id:${prod.item_id}`)) {
      return `id:${prod.item_id}`;
    }
    const imgHash = getImageHash(prod.image_url);
    const titleKey = normalizeTitleKey(prod.title);
    for (const [k, existing] of productMap.entries()) {
      if (prod.item_id && existing.item_id && prod.item_id === existing.item_id) {
        return k;
      }
      if (prod.product_url && existing.product_url && prod.product_url === existing.product_url) {
        return k;
      }
      if (imgHash && getImageHash(existing.image_url) === imgHash) {
        return k;
      }
      if (titleKey && titleKey.length > 8 && normalizeTitleKey(existing.title) === titleKey) {
        return k;
      }
    }
    if (prod.item_id) return `id:${prod.item_id}`;
    if (imgHash) return `img:${imgHash}`;
    return `title:${titleKey || Math.random().toString(36).slice(2)}`;
  }

  function isValidProductPhoto(url) {
    if (!url || typeof url !== "string") return false;
    const u = url.trim().toLowerCase();
    if (!u.startsWith("http://") && !u.startsWith("https://")) return false;
    if (u.endsWith(".svg") || u.includes("label_xtra") || u.includes("deo.shopeemobile.com")) {
      return false;
    }
    return true;
  }

  function mergeProduct(existing, incoming) {
    if (!existing) return { ...incoming };
    const merged = { ...existing };
    for (const [k, v] of Object.entries(incoming)) {
      if (v !== null && v !== undefined && v !== "" && !(Array.isArray(v) && v.length === 0)) {
        if (k === "images" && Array.isArray(existing.images)) {
          const combined = [...existing.images.filter(isValidProductPhoto)];
          for (const img of v) {
            if (isValidProductPhoto(img) && !combined.includes(img)) combined.push(img);
          }
          merged.images = combined;
        } else if (k === "image_url") {
          if (isValidProductPhoto(v)) {
            merged.image_url = v;
          }
        } else if (k === "product_url") {
          // Never overwrite a public shopee.co.th/product/ URL with an internal affiliate.shopee.co.th/offer/ URL
          if (!String(v).includes("affiliate.shopee.co.th/offer/")) {
            merged.product_url = v;
          }
        } else if (k === "commission_rate") {
          // Avoid overwriting real commission rate with '100' parsed from 'แท้100%' in title
          if (Number(v) <= 60 || !merged.commission_rate) {
            merged.commission_rate = v;
          }
        } else {
          merged[k] = v;
        }
      }
    }
    if (merged.item_id && merged.shop_id) {
      merged.product_url = `https://shopee.co.th/product/${merged.shop_id}/${merged.item_id}`;
    }
    if (!isValidProductPhoto(merged.image_url) && Array.isArray(merged.images) && merged.images.length > 0) {
      merged.image_url = merged.images[0];
    }
    if (
      (merged.commission_amount === null || merged.commission_amount === undefined) &&
      merged.price &&
      merged.commission_rate
    ) {
      merged.commission_amount = +((merged.price * merged.commission_rate) / 100).toFixed(2);
    }
    return merged;
  }

  async function loadStoredProducts() {
    return new Promise((resolve) => {
      chrome.storage.local.get([STORAGE_KEY], (res) => {
        const list = Array.isArray(res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
        productMap.clear();
        let cleanedAny = false;
        for (const p of list) {
          if (
            !p ||
            !p.title ||
            /^(ขายได้|ขายแล้ว|ยอดขาย|อัตราค่าคอม|ค่าคอมมิชชัน|เอา\s*ลิงก์|รับ\s*ลิงก์|get\s*link)/i.test(p.title)
          ) {
            cleanedAny = true;
            continue;
          }
          if (p.shop_id && p.item_id && (!p.product_url || p.product_url.includes("affiliate.shopee.co.th/offer/"))) {
            p.product_url = `https://shopee.co.th/product/${p.shop_id}/${p.item_id}`;
            cleanedAny = true;
          }
          if (!isValidProductPhoto(p.image_url) && Array.isArray(p.images)) {
            const goodImg = p.images.find(isValidProductPhoto);
            if (goodImg) {
              p.image_url = goodImg;
              cleanedAny = true;
            }
          }
          if (!p.item_id && !p.product_url && !p.affiliate_url) {
            cleanedAny = true;
            continue;
          }
          const key = findExistingKey(p);
          productMap.set(key, p);
        }
        if (cleanedAny) {
          chrome.storage.local.set({ [STORAGE_KEY]: Array.from(productMap.values()) });
        }
        updateFloatingUiCount();
        resolve(Array.from(productMap.values()));
      });
    });
  }

  async function saveProductsToStorage() {
    const list = Array.from(productMap.values());
    return new Promise((resolve) => {
      chrome.storage.local.set({ [STORAGE_KEY]: list }, () => {
        updateFloatingUiCount();
        resolve(list);
      });
    });
  }

  async function upsertProducts(newProducts) {
    if (!Array.isArray(newProducts) || newProducts.length === 0) return 0;
    let addedOrUpdated = 0;
    for (const prod of newProducts) {
      if (!prod || !prod.title) continue;
      const key = findExistingKey(prod);
      const existing = productMap.get(key);
      const merged = mergeProduct(existing, prod);
      const finalKey = merged.item_id ? `id:${merged.item_id}` : key;
      if (finalKey !== key) {
        productMap.delete(key);
      }
      productMap.set(finalKey, merged);
      addedOrUpdated++;
    }
    await saveProductsToStorage();
    scheduleAutoShortLinkGeneration();
    return addedOrUpdated;
  }

  function scheduleAutoShortLinkGeneration() {
    if (!window.location.hostname.includes("affiliate.shopee.co.th")) return;
    if (autoShortLinkTimer) clearTimeout(autoShortLinkTimer);
    autoShortLinkTimer = setTimeout(async () => {
      if (isGeneratingShortLinks) return;
      const needLinks = Array.from(productMap.values()).filter(
        (p) => p.product_url && (!p.affiliate_url || !p.affiliate_url.includes("s.shopee"))
      );
      if (needLinks.length > 0) {
        isGeneratingShortLinks = true;
        try {
          const subIdVal = (document.getElementById("sae-subid-input")?.value || "youtubeshorts").trim();
          const subIds = subIdVal
            ? subIdVal.split(",").map((s) => s.replace(/[^a-zA-Z0-9]/g, "")).filter(Boolean)
            : ["youtubeshorts"];
          await generateAffiliateLinksForAll(subIds);
        } finally {
          isGeneratingShortLinks = false;
        }
      }
    }, 1200);
  }

  // Parse numbers from Thai text e.g. "฿1,290", "15.5%", "ขายแล้ว 1.2พัน ชิ้น"
  function parseThaiPrice(text) {
    if (!text) return null;
    const m = text.match(/฿\s*([\d,]+(?:\.\d{1,2})?)/);
    if (m) {
      const val = parseFloat(m[1].replace(/,/g, ""));
      return isNaN(val) ? null : val;
    }
    return null;
  }

  function parseCommissionRateFromText(text) {
    if (!text) return null;
    // Look for pattern near คอมมิชชัน or Commission or %
    const m1 = text.match(/(?:คอมมิชชัน|commission)[^\d%]{0,25}(\d+(?:\.\d+)?)\s*%/i);
    if (m1) return parseFloat(m1[1]);
    const allPercents = [...text.matchAll(/(\d+(?:\.\d+)?)\s*%/g)].map((m) => parseFloat(m[1]));
    if (allPercents.length > 0) {
      return allPercents[0];
    }
    return null;
  }

  function parseCommissionAmountFromText(text, price, rate) {
    if (!text) return null;
    const m = text.match(/(?:ค่าคอมมิชชัน|คอมมิชชัน|commission)[^฿\d]{0,20}฿\s*([\d,]+(?:\.\d{1,2})?)/i);
    if (m) {
      const val = parseFloat(m[1].replace(/,/g, ""));
      if (!isNaN(val)) return val;
    }
    if (price && rate) {
      return +((price * rate) / 100).toFixed(2);
    }
    return null;
  }

  function parseSoldFromText(text) {
    if (!text) return "";
    const m = text.match(/(?:ขายแล้ว|ยอดขาย|sold)\s*([\d,.]+\s*(?:พัน|หมื่น|แสน|ล้าน|k|m)?(?:\+)?\s*(?:ชิ้น|รายการ)?)/i);
    return m ? m[1].trim() : "";
  }

  function extractShopeeIdsFromUrl(url) {
    if (!url || typeof url !== "string") return { shopId: "", itemId: "" };
    // Pattern 1: /product/{shopId}/{itemId}
    let m = url.match(/\/product\/(\d+)\/(\d+)/);
    if (m) return { shopId: m[1], itemId: m[2] };
    // Pattern 2: -i.{shopId}.{itemId}
    m = url.match(/-i\.(\d+)\.(\d+)/);
    if (m) return { shopId: m[1], itemId: m[2] };
    // Pattern 3: /offer/product_offer/{itemId}
    m = url.match(/\/product_offer\/(\d+)/);
    if (m) return { shopId: "", itemId: m[1] };
    // Pattern 4: item_id=...&shop_id=...
    try {
      const u = new URL(url, window.location.origin);
      const itemId = u.searchParams.get("item_id") || u.searchParams.get("itemid") || "";
      const shopId = u.searchParams.get("shop_id") || u.searchParams.get("shopid") || "";
      return { shopId, itemId };
    } catch (e) {
      return { shopId: "", itemId: "" };
    }
  }

  /**
   * Multi-Strategy DOM Scraper for https://affiliate.shopee.co.th/offer/product_offer
   * and general Shopee product listing pages.
   */
  function scrapeCurrentDomProducts() {
    const scraped = [];
    const candidateCards = new Set();

    // Strategy 1: Explicit Shopee Affiliate & Shopee card selectors
    const explicitSelectors = [
      ".product-offer-item",
      "[class*='product-offer-item']",
      "[class*='ProductOfferItem']",
      "[class*='offer-item-card']",
      "[class*='product-card']",
      "[class*='ItemCard']",
      ".shopee-search-item-result__item",
      "tr.ant-table-row",
      "tr.el-table__row"
    ];

    for (const sel of explicitSelectors) {
      document.querySelectorAll(sel).forEach((el) => candidateCards.add(el));
    }

    // Strategy 2: Heuristic Card Discovery via Product Images
    const allImages = Array.from(document.querySelectorAll("img"));
    for (const img of allImages) {
      const src = img.currentSrc || img.src || img.getAttribute("data-src") || "";
      if (!src || src.startsWith("data:") || img.width < 48 || img.height < 48) continue;
      if (
        !src.includes("susercontent.com") &&
        !src.includes("shopee") &&
        !img.closest("[class*='product'], [class*='offer'], [class*='item']")
      ) {
        continue;
      }

      // Walk up 1 to 6 ancestors to find the tightest container with price/commission text
      let curr = img.parentElement;
      for (let depth = 0; depth < 6 && curr && curr !== document.body; depth++) {
        const imgsInCurr = curr.querySelectorAll("img");
        // Stop if container holds multiple large product images (i.e. it's the grid wrapper)
        const productImgs = Array.from(imgsInCurr).filter((i) => {
          const s = i.currentSrc || i.src || "";
          return (s.includes("susercontent.com") || s.includes("shopee")) && i.width >= 60;
        });
        if (productImgs.length > 2) break;

        const text = curr.innerText || "";
        if (
          text.includes("฿") &&
          (text.includes("คอมมิชชัน") ||
            text.includes("Commission") ||
            text.includes("รับลิงก์") ||
            text.includes("Get Link") ||
            text.includes("%") ||
            text.includes("ขายแล้ว"))
        ) {
          candidateCards.add(curr);
          break;
        }
        curr = curr.parentElement;
      }
    }

    for (const card of candidateCards) {
      try {
        const rawText = (card.innerText || "").trim();
        if (!rawText || rawText.length < 6) continue;

        // 1. Image URL (skip .svg and label_xtra badges)
        let imageUrl = "";
        const cardImgs = Array.from(card.querySelectorAll("img"));
        for (const imgEl of cardImgs) {
          const candSrc = (
            imgEl.currentSrc ||
            imgEl.src ||
            imgEl.getAttribute("data-src") ||
            ""
          ).replace(/_tn$/, "");
          if (isValidProductPhoto(candSrc)) {
            imageUrl = candSrc;
            break;
          }
        }

        // 2. Link & IDs
        let productUrl = "";
        let affiliateUrl = "";
        let itemId = card.getAttribute("data-item-id") || card.getAttribute("data-itemid") || "";
        let shopId = card.getAttribute("data-shop-id") || card.getAttribute("data-shopid") || "";

        const links = Array.from(card.querySelectorAll("a[href]"));
        for (const a of links) {
          const href = a.href || "";
          if (href.includes("s.shopee.co.th") || href.includes("shope.ee")) {
            affiliateUrl = href;
          } else if (href.includes("shopee.co.th")) {
            const ids = extractShopeeIdsFromUrl(href);
            if (ids.itemId) itemId = ids.itemId;
            if (ids.shopId) shopId = ids.shopId;
            if (!href.includes("affiliate.shopee.co.th/offer/")) {
              productUrl = href;
            }
          }
        }
        if (shopId && itemId) {
          productUrl = `https://shopee.co.th/product/${shopId}/${itemId}`;
        }

        // 3. Title
        let title = "";
        const titleSelectors = [
          "[class*='product-name']",
          "[class*='item-name']",
          "[class*='productName']",
          "[class*='title']",
          "[class*='name']",
          "h3",
          "h4"
        ];
        for (const tSel of titleSelectors) {
          const tEl = card.querySelector(tSel);
          if (tEl && tEl.innerText && tEl.innerText.trim().length > 5) {
            const candidate = tEl.innerText.trim();
            if (!candidate.startsWith("฿") && !candidate.includes("รับลิงก์")) {
              title = candidate;
              break;
            }
          }
        }
        if (!title && imgEl && imgEl.alt && imgEl.alt.trim().length > 5) {
          title = imgEl.alt.trim();
        }
        if (!title) {
          // Pick longest meaningful line from card text
          const lines = rawText
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(
              (l) =>
                l.length > 6 &&
                !l.startsWith("฿") &&
                !l.match(/^(รับลิงก์|Get Link|คอมมิชชัน|อัตราค่าคอม|ขายแล้ว|Mall|ร้านแนะนำ)$/i)
            );
          if (lines.length > 0) {
            title = lines.sort((a, b) => b.length - a.length)[0];
          }
        }
        if (
          !title ||
          /^(ขายได้|ขายแล้ว|ยอดขาย|อัตราค่าคอม|ค่าคอมมิชชัน|เอา\s*ลิงก์|รับ\s*ลิงก์|get\s*link)/i.test(title)
        ) {
          continue;
        }
        if (!itemId && !productUrl && !imageUrl) continue;

        // 4. Price, Commission, Sold, Shop Badge
        const price = parseThaiPrice(rawText);
        const commissionRate = parseCommissionRateFromText(rawText);
        const commissionAmount = parseCommissionAmountFromText(rawText, price, commissionRate);
        const sold = parseSoldFromText(rawText);

        let shopBadge = "";
        if (/Shopee\s*Mall|Mall/i.test(rawText)) shopBadge = "Shopee Mall";
        else if (/ร้านแนะนำ|Preferred/i.test(rawText)) shopBadge = "ร้านแนะนำ";

        scraped.push({
          id: itemId || getImageHash(imageUrl) || normalizeTitleKey(title),
          item_id: itemId,
          shop_id: shopId,
          title,
          price,
          commission_rate: commissionRate,
          commission_amount: commissionAmount,
          sold,
          shop_badge: shopBadge,
          image_url: imageUrl,
          images: imageUrl ? [imageUrl] : [],
          product_url: productUrl,
          affiliate_url: affiliateUrl,
          source: "dom",
          captured_at: new Date().toISOString()
        });
      } catch (e) {}
    }

    return scraped;
  }

  // Request batch short links from page_hook.js
  function requestBatchShortLinksFromPage(urls, subIds = []) {
    return new Promise((resolve) => {
      if (!urls || urls.length === 0) {
        resolve([]);
        return;
      }
      const requestId = "req_" + Date.now() + "_" + Math.random().toString(36).slice(2);
      const timeout = setTimeout(() => {
        pendingShortLinkCallbacks.delete(requestId);
        resolve([]);
      }, 15000);

      pendingShortLinkCallbacks.set(requestId, (results) => {
        clearTimeout(timeout);
        resolve(results || []);
      });

      window.postMessage(
        {
          type: "SHOPEE_EXT_REQUEST_SHORT_LINKS",
          requestId,
          urls,
          subIds
        },
        "*"
      );
    });
  }

  async function generateAffiliateLinksForAll(subIds = []) {
    const allProducts = Array.from(productMap.values());
    const targets = allProducts.filter(
      (p) => p.product_url && (!p.affiliate_url || !p.affiliate_url.includes("s.shopee"))
    );

    if (targets.length === 0) {
      setStatusText("⚠️ ไม่พบสินค้าที่มีลิงก์หลักสำหรับแปลง หรือสร้างลิงก์ครบแล้ว");
      return { updated: 0, total: allProducts.length };
    }

    setStatusText(`🔗 กำลังขอ Short Link (${targets.length} รายการ)...`);
    const batchSize = 20;
    let updatedCount = 0;

    for (let i = 0; i < targets.length; i += batchSize) {
      const chunk = targets.slice(i, i + batchSize);
      const urls = chunk.map((p) => p.product_url);
      const resList = await requestBatchShortLinksFromPage(urls, subIds);

      if (Array.isArray(resList)) {
        for (let j = 0; j < chunk.length; j++) {
          const linkObj = resList[j];
          if (linkObj && (linkObj.shortLink || linkObj.longLink)) {
            chunk[j].affiliate_url = linkObj.shortLink || linkObj.longLink;
            updatedCount++;
          }
        }
      }
    }

    await saveProductsToStorage();
    setStatusText(`✅ สร้างลิงก์ Affiliate สำเร็จ ${updatedCount}/${targets.length} รายการ`);
    return { updated: updatedCount, total: allProducts.length };
  }

  // Listen to messages from page_hook.js
  window.addEventListener("message", async (event) => {
    if (event.source !== window || !event.data) return;

    if (event.data.type === "SHOPEE_EXT_API_PRODUCTS") {
      const count = await upsertProducts(event.data.products || []);
      if (count > 0) {
        setStatusText(`⚡ ดักจับสินค้าจาก API อัตโนมัติ (+${count} รายการ)`);
      }
    } else if (event.data.type === "SHOPEE_EXT_CUSTOM_LINKS_CAPTURED") {
      const links = event.data.links || [];
      let matched = 0;
      for (const l of links) {
        const shortUrl = l.shortLink || l.short_link || "";
        const longUrl = l.longLink || l.long_link || "";
        if (!shortUrl) continue;
        const ids = extractShopeeIdsFromUrl(longUrl);
        for (const prod of productMap.values()) {
          if (
            (ids.itemId && prod.item_id === ids.itemId) ||
            (longUrl && prod.product_url && longUrl.includes(prod.product_url))
          ) {
            prod.affiliate_url = shortUrl;
            matched++;
          }
        }
      }
      if (matched > 0) {
        await saveProductsToStorage();
        setStatusText(`🔗 บันทึก Short Link อัตโนมัติ (${matched} รายการ)`);
      }
    } else if (event.data.type === "SHOPEE_EXT_RESPONSE_SHORT_LINKS") {
      const cb = pendingShortLinkCallbacks.get(event.data.requestId);
      if (cb) {
        pendingShortLinkCallbacks.delete(event.data.requestId);
        cb(event.data.results || []);
      }
    }
  });

  // Auto-Scroll & Pagination Collector
  function findNextPageButton() {
    const nextSelectors = [
      ".ant-pagination-next:not(.ant-pagination-disabled) button",
      ".ant-pagination-next:not(.ant-pagination-disabled)",
      ".el-pagination .btn-next:not([disabled])",
      ".shopee-icon-button--right:not([disabled])",
      "[class*='pagination-next']:not([class*='disabled'])",
      "button[aria-label='Next']:not([disabled])"
    ];
    for (const sel of nextSelectors) {
      const el = document.querySelector(sel);
      if (el && el.offsetParent !== null) return el;
    }
    return null;
  }

  async function toggleAutoCollect() {
    const autoBtn = document.getElementById("sae-btn-autocollect");
    if (isAutoCollecting) {
      isAutoCollecting = false;
      if (autoCollectTimer) clearTimeout(autoCollectTimer);
      if (autoBtn) autoBtn.textContent = "⚡ เลื่อนดึงอัตโนมัติ";
      setStatusText(`⏹️ หยุดดึงอัตโนมัติแล้ว (รวม ${productMap.size} รายการ)`);
      return;
    }

    isAutoCollecting = true;
    if (autoBtn) autoBtn.textContent = "⏹️ หยุดดึงอัตโนมัติ";
    setStatusText("🚀 กำลังเลื่อนหน้าจอและดึงสินค้าอัตโนมัติ...");

    let step = 0;
    async function runStep() {
      if (!isAutoCollecting) return;
      step++;
      window.scrollBy({ top: 700, behavior: "smooth" });
      const domItems = scrapeCurrentDomProducts();
      await upsertProducts(domItems);
      setStatusText(`🔄 กำลังดึงสินค้า... (สะสม ${productMap.size} รายการ)`);

      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 250;
      if (nearBottom || step % 6 === 0) {
        const nextBtn = findNextPageButton();
        if (nextBtn) {
          setStatusText(`⏭️ กำลังเปิดหน้าถัดไป... (สะสม ${productMap.size} รายการ)`);
          nextBtn.click();
          window.scrollTo({ top: 0, behavior: "smooth" });
          autoCollectTimer = setTimeout(runStep, 2800);
          return;
        } else if (nearBottom && step > 3) {
          isAutoCollecting = false;
          if (autoBtn) autoBtn.textContent = "⚡ เลื่อนดึงอัตโนมัติ";
          setStatusText(`✅ ดึงครบทุกหน้าแล้ว! รวมทั้งหมด ${productMap.size} รายการ`);
          return;
        }
      }
      autoCollectTimer = setTimeout(runStep, 1400);
    }

    runStep();
  }

  // Export Helpers (CSV, JSON, YouTube Shorts story_bundle.json)
  function triggerFileDownload(filename, content, mimeType) {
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

  async function ensureShortLinksReady() {
    const needLinks = Array.from(productMap.values()).filter(
      (p) => p.product_url && (!p.affiliate_url || !p.affiliate_url.includes("s.shopee"))
    );
    if (needLinks.length > 0 && window.location.hostname.includes("affiliate.shopee.co.th")) {
      const subIdVal = (document.getElementById("sae-subid-input")?.value || "youtubeshorts").trim();
      const subIds = subIdVal
        ? subIdVal.split(",").map((s) => s.replace(/[^a-zA-Z0-9]/g, "")).filter(Boolean)
        : ["youtubeshorts"];
      await generateAffiliateLinksForAll(subIds);
    }
  }

  async function exportProductsCsv() {
    if (productMap.size === 0) {
      setStatusText("⚠️ ยังไม่มีสินค้าให้ส่งออก กรุณากดดึงสินค้าก่อน");
      return;
    }
    await ensureShortLinksReady();
    const list = Array.from(productMap.values());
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
    const escapeCsv = (val) => {
      const s = val === null || val === undefined ? "" : String(val);
      return `"${s.replace(/"/g, '""')}"`;
    };
    const rows = list.map((p) =>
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
        .map(escapeCsv)
        .join(",")
    );
    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const dateStr = new Date().toISOString().slice(0, 10);
    triggerFileDownload(`shopee_affiliate_products_${dateStr}.csv`, csvContent, "text/csv;charset=utf-8;");
    setStatusText(`📥 ส่งออกไฟล์ CSV (${list.length} รายการ) เรียบร้อย!`);
  }

  async function exportReelPoolJson() {
    if (productMap.size === 0) {
      setStatusText("⚠️ ยังไม่มีสินค้าให้บันทึกเข้าคลังโพสต์ Reel กรุณากดดึงสินค้าก่อน");
      return;
    }
    await ensureShortLinksReady();
    const list = Array.from(productMap.values());
    const shortCount = list.filter((p) => p.affiliate_url && p.affiliate_url.includes("s.shopee")).length;
    const payload = {
      updated_at: new Date().toISOString(),
      total_count: list.length,
      short_link_count: shortCount,
      products: list
    };
    triggerFileDownload(
      "shopee_affiliate_pool.json",
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8;"
    );
    setStatusText(`📲 บันทึกคลังสินค้า (${list.length} รายการ, Short Link ${shortCount} ลิงก์) แล้ว!`);
  }

  async function exportProductsJson() {
    if (productMap.size === 0) {
      setStatusText("⚠️ ยังไม่มีสินค้าให้ส่งออก กรุณากดดึงสินค้าก่อน");
      return;
    }
    await ensureShortLinksReady();
    const list = Array.from(productMap.values());
    const dateStr = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `shopee_affiliate_products_${dateStr}.json`,
      JSON.stringify(list, null, 2),
      "application/json;charset=utf-8;"
    );
    setStatusText(`📥 ส่งออกไฟล์ JSON (${list.length} รายการ) เรียบร้อย!`);
  }

  function buildShortsStoryBundle(products) {
    const topItems = [...products]
      .sort((a, b) => (b.commission_amount || b.commission_rate || 0) - (a.commission_amount || a.commission_rate || 0))
      .slice(0, 3);

    const dateStr = new Date().toISOString().slice(0, 10);
    const mainItem = topItems[0];
    const shortTitle = mainItem.title.slice(0, 48).trim();

    const segments = topItems.map((item, idx) => {
      const cleanName = item.title.replace(/\s+/g, " ").trim().slice(0, 65);
      const priceText = item.price ? `ราคาเพียง ${item.price.toLocaleString()} บาท` : "ราคาคุ้มค่า";
      const soldText = item.sold ? `ยอดขายกว่า ${item.sold}` : "รีวิวแน่น";
      const badgeText = item.shop_badge ? ` (${item.shop_badge})` : "";
      const linkToUse = item.affiliate_url || item.product_url || "";

      return {
        segment_type: "news",
        segment_id: `card_${idx + 1}`,
        category_tag: `พิกัดชิ้นที่ ${idx + 1} • น่าตำ 🔥`.slice(0, 40),
        headline_display: cleanName.slice(0, 85),
        bullet_points: [
          `${priceText}${badgeText} ${soldText}`.trim(),
          linkToUse ? `พิกัดสั่งซื้อ: ${linkToUse}` : "กดดูพิกัดสินค้าได้ในคอมเมนต์ปักหมุด"
        ],
        tts_text: `ชิ้นที่ ${idx + 1} ${cleanName} รุ่นนี้ฮิตมาก ${priceText} ${soldText} ใครกำลังมองหาของดีใช้งานคุ้มค่าตัวนี้ตอบโจทย์สุดๆ ครับ`,
        image_prompt_or_path: item.image_url || "",
        sfx_cue: idx === topItems.length - 1 ? "ding" : "pop"
      };
    });

    const allLinksText = topItems
      .map((it, i) => `🛒 พิกัดชิ้นที่ ${i + 1} (${it.title.slice(0, 35)}...): ${it.affiliate_url || it.product_url || "-"}`)
      .join("\n");

    return {
      article_url: mainItem.product_url || "https://affiliate.shopee.co.th/offer/product_offer",
      image_queries: topItems.map((it) => it.image_url || it.title.slice(0, 40)),
      source_info: "Shopee Affiliate Thailand Product Offer",
      shopee_products: topItems,
      script: {
        job_id: `${dateStr}_shopee-review-${mainItem.item_id || "top-picks"}`,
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
          tts_text: `ชี้เป้า ${topItems.length} ไอเทมเด็ดขายดีบนช้อปปี้ ที่คนรีวิวเยอะและคุ้มค่าที่สุดในตอนนี้!`,
          display_headline: `ชี้เป้า ${topItems.length} ไอเทมเด็ดขายดีบน Shopee 🛒🔥`.slice(0, 70),
          sfx_cue: "whoosh"
        },
        segments,
        outro: {
          tts_text: "ใครสนใจชิ้นไหน กดเข้าไปดูพิกัดลิงก์ของแท้ที่คอมเมนต์ปักหมุดด้านล่างได้เลยครับ!",
          display_text: "พิกัดสั่งซื้อของแท้ อยู่ที่คอมเมนต์ปักหมุด 👇🛒",
          sfx_cue: "pop"
        }
      },
      custom_meta: {
        title_options: [
          `ชี้เป้า ${topItems.length} ไอเทมเด็ด Shopee น่าตำ: ${shortTitle} #Shorts`,
          `รีวิวของดี Shopee ขายดีถล่มทลาย คุ้มราคาสุดๆ! #ป้ายยา #Shorts`,
          `เปิดวาร์ป ${topItems.length} สินค้าขายดีบน Shopee ที่ต้องมีติดบ้าน #ช้อปปี้ #Shorts`
        ],
        description: `รวมพิกัดของดีขายดีจาก Shopee คัดมาให้เน้นๆ:\n\n${allLinksText}\n\n#ShopeeTH #ป้ายยาช้อปปี้ #รีวิวของดีบอกต่อ #Shorts`,
        hashtags: ["#Shorts", "#ShopeeTH", "#ป้ายยา", "#รีวิวของดีบอกต่อ"],
        tags: ["Shopee", "ป้ายยา", "รีวิวสินค้า", "ช้อปปี้", "ของดีบอกต่อ", "Shorts"],
        pinned_comment: `🛒 รวมพิกัดสั่งซื้อสินค้าในคลิป (ลิงก์แท้ Shopee):\n${allLinksText}`,
        source_info: "Shopee Affiliate Product Offer"
      }
    };
  }

  async function exportShortsStoryBundle() {
    if (productMap.size === 0) {
      setStatusText("⚠️ ยังไม่มีสินค้าให้สร้าง Story Bundle กรุณากดดึงสินค้าก่อน");
      return;
    }
    await ensureShortLinksReady();
    const list = Array.from(productMap.values());
    const bundle = buildShortsStoryBundle(list);
    const dateStr = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `story_bundle_shopee_${dateStr}.json`,
      JSON.stringify(bundle, null, 2),
      "application/json;charset=utf-8;"
    );
    setStatusText("🎬 ส่งออก story_bundle.json สำหรับทำคลิป Shorts เรียบร้อย!");
  }

  // Floating Panel UI on affiliate.shopee.co.th
  function updateFloatingUiCount() {
    const badge = document.getElementById("sae-count-badge");
    if (badge) {
      badge.textContent = String(productMap.size);
    }
  }

  function setStatusText(msg) {
    const st = document.getElementById("sae-status-box");
    if (st) st.textContent = msg;
  }

  function mountFloatingPanel() {
    if (!window.location.hostname.includes("shopee.co.th")) return;
    if (document.getElementById("shopee-ext-floating-panel")) return;

    const panel = document.createElement("div");
    panel.id = "shopee-ext-floating-panel";
    panel.innerHTML = `
      <div class="sae-header" id="sae-header-bar">
        <div class="sae-header-title">
          <span>🛍️ Shopee Extractor</span>
          <span class="sae-badge-count" id="sae-count-badge">0</span>
        </div>
        <button class="sae-toggle-btn" id="sae-minimize-btn" title="ย่อ/ขยาย">−</button>
      </div>
      <div class="sae-body">
        <div class="sae-status" id="sae-status-box">
          พร้อมดึงสินค้าจากหน้า Product Offer (ดักจับ API + DOM อัตโนมัติ)
        </div>
        <div class="sae-subid-row">
          <input type="text" id="sae-subid-input" class="sae-input" placeholder="SubID ภาษาอังกฤษ/ตัวเลข (เช่น youtubeshorts)" value="youtubeshorts" />
        </div>
        <div class="sae-grid-btns">
          <button class="sae-btn sae-btn-primary" id="sae-btn-scan">🔍 ดึงหน้านี้</button>
          <button class="sae-btn sae-btn-warning" id="sae-btn-autocollect">⚡ เลื่อนดึงอัตโนมัติ</button>
          <button class="sae-btn sae-btn-accent sae-btn-full" id="sae-btn-shortlink">🔗 สร้างลิงก์ Affiliate ทั้งหมด</button>
          <button class="sae-btn sae-btn-primary sae-btn-full" id="sae-btn-reel-pool">📲 บันทึกเข้าคลังโพสต์ Reel อัตโนมัติ</button>
          <button class="sae-btn sae-btn-secondary" id="sae-btn-csv">📥 Export CSV</button>
          <button class="sae-btn sae-btn-secondary" id="sae-btn-json">📥 Export JSON</button>
          <button class="sae-btn sae-btn-secondary sae-btn-full" id="sae-btn-shorts">🎬 Export Shorts Bundle</button>
          <button class="sae-btn sae-btn-danger sae-btn-full" id="sae-btn-clear">🗑️ ล้างรายการที่เก็บไว้</button>
        </div>
      </div>
    `;
    document.body.appendChild(panel);

    document.getElementById("sae-minimize-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      panel.classList.toggle("minimized");
      document.getElementById("sae-minimize-btn").textContent = panel.classList.contains("minimized")
        ? "+"
        : "−";
    });

    document.getElementById("sae-btn-scan").addEventListener("click", async () => {
      window.postMessage({ type: "SHOPEE_EXT_SCAN_MEMORY" }, "*");
      const items = scrapeCurrentDomProducts();
      await upsertProducts(items);
      setStatusText(`✅ สแกนหน้านี้สำเร็จ (รวมสะสม ${productMap.size} รายการ) กำลังแปลง Short Link...`);
    });

    document.getElementById("sae-btn-reel-pool").addEventListener("click", () => exportReelPoolJson());

    document.getElementById("sae-btn-autocollect").addEventListener("click", () => {
      toggleAutoCollect();
    });

    document.getElementById("sae-btn-shortlink").addEventListener("click", async () => {
      const subIdVal = (document.getElementById("sae-subid-input")?.value || "").trim();
      const subIds = subIdVal ? subIdVal.split(",").map((s) => s.replace(/[^a-zA-Z0-9]/g, "")).filter(Boolean) : [];
      await generateAffiliateLinksForAll(subIds);
    });

    document.getElementById("sae-btn-csv").addEventListener("click", () => exportProductsCsv());
    document.getElementById("sae-btn-json").addEventListener("click", () => exportProductsJson());
    document.getElementById("sae-btn-shorts").addEventListener("click", () => exportShortsStoryBundle());

    document.getElementById("sae-btn-clear").addEventListener("click", async () => {
      productMap.clear();
      await saveProductsToStorage();
      setStatusText("🗑️ ล้างข้อมูลสินค้าทั้งหมดแล้ว");
    });

    updateFloatingUiCount();
  }

  // Listen to messages from Popup / Background
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (!msg || !msg.action) return;

    if (msg.action === "SCAN_CURRENT_PAGE") {
      window.postMessage({ type: "SHOPEE_EXT_SCAN_MEMORY" }, "*");
      const domItems = scrapeCurrentDomProducts();
      upsertProducts(domItems).then(() => {
        sendResponse({
          success: true,
          scannedCount: domItems.length,
          totalCount: productMap.size,
          products: Array.from(productMap.values())
        });
      });
      return true;
    }

    if (msg.action === "TOGGLE_AUTO_COLLECT") {
      toggleAutoCollect();
      sendResponse({
        success: true,
        isAutoCollecting,
        totalCount: productMap.size
      });
      return true;
    }

    if (msg.action === "GENERATE_SHORT_LINKS") {
      generateAffiliateLinksForAll(msg.subIds || []).then((res) => {
        sendResponse({
          success: true,
          ...res,
          products: Array.from(productMap.values())
        });
      });
      return true;
    }

    if (msg.action === "CLEAR_PRODUCTS") {
      productMap.clear();
      saveProductsToStorage().then(() => {
        sendResponse({ success: true, totalCount: 0 });
      });
      return true;
    }
  });

  // Initialize
  loadStoredProducts().then(() => {
    mountFloatingPanel();
    // Perform an initial DOM scan once the page settles
    setTimeout(() => {
      const initialDom = scrapeCurrentDomProducts();
      if (initialDom.length > 0) {
        upsertProducts(initialDom);
      }
    }, 2000);
  });
})();
