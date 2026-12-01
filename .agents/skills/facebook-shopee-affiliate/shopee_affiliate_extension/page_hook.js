/**
 * page_hook.js (Runs in MAIN world at document_start)
 * Intercepts Fetch and XMLHttpRequest on affiliate.shopee.co.th to capture:
 *  1. Product Offer lists (/api/v3/offer/product/list, /api/v1/offer/*, /api/v3/gql, etc.)
 *  2. Generated Short Links (batchCustomLink, short_link, offer_link)
 * Also provides an RPC bridge to call Shopee Affiliate's batchCustomLink GraphQL API using the user's active session.
 */
(function () {
  if (window.__SHOPEE_AFFILIATE_EXTRACTOR_HOOKED__) return;
  window.__SHOPEE_AFFILIATE_EXTRACTOR_HOOKED__ = true;

  function normalizeImageUrl(rawImg) {
    if (!rawImg || typeof rawImg !== "string") return "";
    const trimmed = rawImg.trim();
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed.replace(/_tn$/, "");
    }
    if (trimmed.startsWith("//")) {
      return "https:" + trimmed.replace(/_tn$/, "");
    }
    return `https://down-th.img.susercontent.com/file/${trimmed.replace(/^\/+/, "").replace(/_tn$/, "")}`;
  }

  function normalizeShopeePrice(val) {
    if (val === null || val === undefined || val === "") return null;
    if (typeof val === "string") {
      const clean = val.replace(/[,฿\s]/g, "");
      const num = parseFloat(clean);
      if (isNaN(num)) return null;
      // Check if string representation of micro-unit integer
      if (num > 1000000 && Number.isInteger(num) && num % 1000 === 0) {
        return +(num / 100000).toFixed(2);
      }
      return num;
    }
    if (typeof val === "number") {
      if (val > 1000000 && Number.isInteger(val) && val % 1000 === 0) {
        return +(val / 100000).toFixed(2);
      }
      return +val.toFixed(2);
    }
    return null;
  }

  function normalizeCommissionRate(rawRate) {
    if (rawRate === null || rawRate === undefined || rawRate === "") return null;
    if (typeof rawRate === "string") {
      const clean = rawRate.replace(/[%\s]/g, "");
      const num = parseFloat(clean);
      if (isNaN(num)) return null;
      if (rawRate.includes("%")) return +num.toFixed(2);
      if (num > 0 && num < 1) return +(num * 100).toFixed(2);
      if (num >= 100 && num <= 100000) return +(num / 100).toFixed(2);
      return +num.toFixed(2);
    }
    if (typeof rawRate === "number") {
      if (rawRate > 0 && rawRate < 1) return +(rawRate * 100).toFixed(2);
      // Shopee internal basis points (e.g. 1250 = 12.5% or 12500 = 12.5%)
      if (rawRate >= 1000 && rawRate <= 100000) {
        return rawRate > 10000 ? +(rawRate / 1000).toFixed(2) : +(rawRate / 100).toFixed(2);
      }
      return +rawRate.toFixed(2);
    }
    return null;
  }

  function extractProductFromRawObject(obj) {
    if (!obj || typeof obj !== "object") return null;

    // Unwrap nested card object if present (common in /api/v3/offer/product/list)
    const card = obj.batch_item_for_item_card_full || obj.item_card || obj.item || obj.product || obj;

    const itemId = String(
      obj.item_id || obj.itemId || obj.itemid || card.itemid || card.item_id || card.itemId || ""
    ).trim();
    const shopId = String(
      obj.shop_id || obj.shopId || obj.shopid || card.shopid || card.shop_id || card.shopId || ""
    ).trim();

    const title = String(
      obj.product_name ||
        obj.productName ||
        obj.item_name ||
        obj.itemName ||
        obj.name ||
        obj.title ||
        card.name ||
        card.item_name ||
        card.productName ||
        card.title ||
        ""
    ).trim();

    // Must have at least a title and either itemId or product/offer link
    if (!title || title.length < 2) return null;
    if (!itemId && !obj.product_link && !obj.productLink && !obj.offer_link && !obj.offerLink) {
      return null;
    }

    const rawImg =
      obj.image_url ||
      obj.imageUrl ||
      obj.image ||
      obj.cover ||
      card.image ||
      card.image_url ||
      card.imageUrl ||
      (Array.isArray(card.images) && card.images[0]) ||
      "";
    const imageUrl = normalizeImageUrl(rawImg);

    const gallery = [];
    const rawImages = obj.images || card.images || [];
    if (Array.isArray(rawImages)) {
      for (const img of rawImages.slice(0, 8)) {
        const u = normalizeImageUrl(img);
        if (u && !gallery.includes(u)) gallery.push(u);
      }
    }
    if (imageUrl && !gallery.includes(imageUrl)) {
      gallery.unshift(imageUrl);
    }

    const price =
      normalizeShopeePrice(obj.price) ??
      normalizeShopeePrice(obj.price_min) ??
      normalizeShopeePrice(obj.priceMin) ??
      normalizeShopeePrice(card.price) ??
      normalizeShopeePrice(card.price_min);

    const originalPrice =
      normalizeShopeePrice(obj.price_before_discount) ??
      normalizeShopeePrice(obj.origin_price) ??
      normalizeShopeePrice(card.price_before_discount) ??
      normalizeShopeePrice(card.price_max);

    const discount =
      obj.discount ||
      obj.raw_discount ||
      card.discount ||
      card.raw_discount ||
      (originalPrice && price && originalPrice > price
        ? `${Math.round(((originalPrice - price) / originalPrice) * 100)}%`
        : "");

    const commissionRate =
      normalizeCommissionRate(obj.commission_rate) ??
      normalizeCommissionRate(obj.commissionRate) ??
      normalizeCommissionRate(obj.max_commission_rate) ??
      normalizeCommissionRate(obj.default_commission_rate) ??
      normalizeCommissionRate(obj.seller_commission_rate) ??
      normalizeCommissionRate(obj. sellerCommissionRate) ??
      normalizeCommissionRate(obj.shopee_commission_rate) ??
      normalizeCommissionRate(obj.shopeeCommissionRate);

    let commissionAmount =
      normalizeShopeePrice(obj.commission) ??
      normalizeShopeePrice(obj.commission_amount) ??
      normalizeShopeePrice(obj.commissionAmount) ??
      normalizeShopeePrice(obj.expected_commission);

    if ((commissionAmount === null || commissionAmount === 0) && price && commissionRate) {
      commissionAmount = +((price * commissionRate) / 100).toFixed(2);
    }

    const sold =
      obj.sales ??
      obj.historical_sold ??
      obj.sold ??
      card.historical_sold ??
      card.sold ??
      obj.sales_volume ??
      null;

    const ratingRaw =
      obj.rating_star ??
      obj.ratingStar ??
      card.item_rating?.rating_star ??
      obj.item_rating?.rating_star ??
      null;
    const rating = typeof ratingRaw === "number" ? +ratingRaw.toFixed(2) : ratingRaw;

    const shopName = String(
      obj.shop_name || obj.shopName || card.shop_name || card.shopName || ""
    ).trim();

    const isMall = Boolean(
      obj.is_official_shop ||
        card.is_official_shop ||
        obj.shop_type === 1 ||
        (Array.isArray( obj.shop_type ) && obj.shop_type.includes(1))
    );
    const isPreferred = Boolean(obj.shopee_verified || card.shopee_verified);

    const productLink =
      obj.product_link ||
      obj.productLink ||
      obj.long_link ||
      obj.longLink ||
      (shopId && itemId ? `https://shopee.co.th/product/${shopId}/${itemId}` : "");

    const affiliateLink =
      obj.short_link ||
      obj.shortLink ||
      obj.offer_link ||
      obj.offerLink ||
      obj.custom_link ||
      "";

    return {
      id: itemId || `${shopId}_${title.slice(0, 24)}`,
      item_id: itemId,
      shop_id: shopId,
      title,
      price,
      original_price: originalPrice,
      discount: typeof discount === "number" ? `${discount}%` : String(discount || ""),
      commission_rate: commissionRate,
      commission_amount: commissionAmount,
      sold,
      rating,
      shop_name: shopName,
      shop_badge: isMall ? "Shopee Mall" : isPreferred ? "ร้านแนะนำ" : "",
      image_url: imageUrl,
      images: gallery,
      product_url: productLink,
      affiliate_url: affiliateLink,
      source: "api",
      captured_at: new Date().toISOString()
    };
  }

  function scanPayloadForProducts(payload, url = "") {
    if (!payload || typeof payload !== "object") return;
    const foundProducts = [];
    const seenObjects = new WeakSet();

    function walk(node, depth = 0) {
      if (!node || typeof node !== "object" || depth > 9 || seenObjects.has(node)) return;
      seenObjects.add(node);

      if (Array.isArray(node)) {
        for (const el of node) {
          const maybeProd = extractProductFromRawObject(el);
          if (maybeProd) {
            foundProducts.push(maybeProd);
          } else {
            walk(el, depth + 1);
          }
        }
        return;
      }

      // Check if node has batchCustomLink response
      if (Array.isArray(node.batchCustomLink)) {
        window.postMessage(
          {
            type: "SHOPEE_EXT_CUSTOM_LINKS_CAPTURED",
            links: node.batchCustomLink
          },
          "*"
        );
      }

      const single = extractProductFromRawObject(node);
      if (single && (single.item_id || single.price !== null)) {
        foundProducts.push(single);
        return;
      }

      for (const key of Object.keys(node)) {
        const child = node[key];
        if (child && typeof child === "object") {
          walk(child, depth + 1);
        }
      }
    }

    try {
      walk(payload, 0);
      if (foundProducts.length > 0) {
        window.postMessage(
          {
            type: "SHOPEE_EXT_API_PRODUCTS",
            url,
            products: foundProducts
          },
          "*"
        );
      }
    } catch (err) {
      // Ignore recursive walk errors
    }
  }

  // 1. Hook window.fetch
  const originalFetch = window.fetch;
  window.fetch = async function (...args) {
    const response = await originalFetch.apply(this, args);
    try {
      const reqUrl = typeof args[0] === "string" ? args[0] : (args[0] && args[0].url) || "";
      const clone = response.clone();
      const contentType = clone.headers.get("content-type") || "";
      if (
        contentType.includes("application/json") ||
        reqUrl.includes("/api/") ||
        reqUrl.includes("gql") ||
        reqUrl.includes("graphql") ||
        reqUrl.includes("offer")
      ) {
        clone
          .json()
          .then((data) => scanPayloadForProducts(data, reqUrl))
          .catch(() => {});
      }
    } catch (e) {}
    return response;
  };

  // 2. Hook XMLHttpRequest
  const origOpen = XMLHttpRequest.prototype.open;
  const origSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function (method, url, ...rest) {
    this.__shopeeExtUrl = typeof url === "string" ? url : String(url || "");
    return origOpen.call(this, method, url, ...rest);
  };

  XMLHttpRequest.prototype.send = function (...args) {
    this.addEventListener("load", function () {
      try {
        const reqUrl = this.__shopeeExtUrl || "";
        if (
          this.responseType === "" ||
          this.responseType === "text" ||
          this.responseType === "json"
        ) {
          const data =
            this.responseType === "json"
              ? this.response
              : JSON.parse(this.responseText);
          scanPayloadForProducts(data, reqUrl);
        }
      } catch (e) {}
    });
    return origSend.apply(this, args);
  };

  // 3. RPC Bridge: Generate Affiliate Short Links via Shopee Affiliate's batchCustomLink GraphQL endpoint
  function getCookieValue(name) {
    const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return match ? decodeURIComponent(match[2]) : "";
  }

  async function generateBatchAffiliateLinks(urls, subIds = []) {
    // Shopee Affiliate batchCustomLink strictly requires alphanumeric-only SubIDs (^[a-zA-Z0-9]{1,50}$)
    // Underscores (e.g. 'youtube_shorts' / 'reel_post') cause failCode rejection and empty shortLink!
    const cleanSubIds = (Array.isArray(subIds) ? subIds : [])
      .map((s) => String(s || "").replace(/[^a-zA-Z0-9]/g, "").slice(0, 50))
      .filter(Boolean)
      .slice(0, 5);

    const advancedLinkParams = {};
    if (cleanSubIds[0]) advancedLinkParams.subId1 = cleanSubIds[0];
    if (cleanSubIds[1]) advancedLinkParams.subId2 = cleanSubIds[1];
    if (cleanSubIds[2]) advancedLinkParams.subId3 = cleanSubIds[2];
    if (cleanSubIds[3]) advancedLinkParams.subId4 = cleanSubIds[3];
    if (cleanSubIds[4]) advancedLinkParams.subId5 = cleanSubIds[4];

    const hasSubIds = Object.keys(advancedLinkParams).length > 0;

    const query = `
      query batchCustomLink($linkParams: [CustomLinkParam!], $sourceCaller: SourceCaller){
        batchCustomLink(linkParams: $linkParams, sourceCaller: $sourceCaller){
          shortLink
          longLink
          failCode
        }
      }
    `;

    const csrfToken =
      getCookieValue("csrftoken") ||
      getCookieValue("SPC_EC") ||
      getCookieValue("aff_csrf") ||
      "";

    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json"
    };
    if (csrfToken) {
      headers["x-csrftoken"] = csrfToken;
      headers["csrf-token"] = csrfToken;
    }

    async function callBatchGql(withSubIds) {
      const linkParams = urls.map((rawUrl) => {
        const originalLink = String(rawUrl || "").trim().split("?")[0];
        return withSubIds && hasSubIds
          ? { originalLink, advancedLinkParams }
          : { originalLink };
      });
      const resp = await originalFetch(
        "https://affiliate.shopee.co.th/api/v3/gql?q=batchCustomLink",
        {
          method: "POST",
          credentials: "include",
          headers,
          body: JSON.stringify({
            operationName: "batchCustomLink",
            query,
            variables: {
              linkParams,
              sourceCaller: "CUSTOM_LINK_CALLER"
            }
          })
        }
      );
      const data = await resp.json();
      return (data && data.data && data.data.batchCustomLink) || [];
    }

    let results = await callBatchGql(true);
    const hasAnyShortLink = results.some((r) => r && (r.shortLink || r.longLink));
    if (!hasAnyShortLink && hasSubIds && urls.length > 0) {
      // Fallback retry without advancedLinkParams if SubID validation failed
      results = await callBatchGql(false);
    }
    return results;
  }

  // 4. Scan React Fiber / Vue state on DOM elements for already-rendered product cards
  function scanDomFrameworkState() {
    const allEls = document.querySelectorAll(
      "[class*='product'], [class*='offer'], [class*='item'], tr, li, a[href*='shopee']"
    );
    const collected = [];
    const visited = new WeakSet();

    function extractFromObj(obj, depth = 0) {
      if (!obj || typeof obj !== "object" || depth > 5 || visited.has(obj)) return;
      visited.add(obj);
      const maybe = extractProductFromRawObject(obj);
      if (maybe && (maybe.item_id || maybe.product_url || maybe.affiliate_url)) {
        collected.push(maybe);
        return;
      }
      for (const k of Object.keys(obj)) {
        if (k.startsWith("_") && k !== "__v_raw") continue;
        if (k === "children" || k === "stateNode" || k === "return" || k === "sibling") continue;
        const val = obj[k];
        if (val && typeof val === "object") {
          extractFromObj(val, depth + 1);
        }
      }
    }

    allEls.forEach((el) => {
      for (const key of Object.keys(el)) {
        if (
          key.startsWith("__reactProps$") ||
          key.startsWith("__reactFiber$") ||
          key.startsWith("__vue")
        ) {
          const internal = el[key];
          if (internal && typeof internal === "object") {
            extractFromObj(internal.memoizedProps || internal.pendingProps || internal.props || internal, 0);
          }
        }
      }
    });

    if (collected.length > 0) {
      window.postMessage(
        {
          type: "SHOPEE_EXT_API_PRODUCTS",
          url: "dom_framework_state",
          products: collected
        },
        "*"
      );
    }
    return collected;
  }

  window.addEventListener("message", async (event) => {
    if (event.source !== window || !event.data) return;

    if (event.data.type === "SHOPEE_EXT_SCAN_MEMORY") {
      scanDomFrameworkState();
      return;
    }

    if (event.data.type === "SHOPEE_EXT_REQUEST_SHORT_LINKS") {
      const { requestId, urls, subIds } = event.data;
      try {
        const results = await generateBatchAffiliateLinks(urls || [], subIds || []);
        window.postMessage(
          {
            type: "SHOPEE_EXT_RESPONSE_SHORT_LINKS",
            requestId,
            success: true,
            results
          },
          "*"
        );
      } catch (err) {
        window.postMessage(
          {
            type: "SHOPEE_EXT_RESPONSE_SHORT_LINKS",
            requestId,
            success: false,
            error: String(err && err.message ? err.message : err)
          },
          "*"
        );
      }
    }
  });
})();
