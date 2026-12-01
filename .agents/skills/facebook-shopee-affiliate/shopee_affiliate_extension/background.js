/**
 * background.js (Manifest V3 Service Worker)
 * Syncs badge count with stored Shopee Affiliate products and handles utility actions.
 */
const STORAGE_KEY = "shopee_affiliate_products";

function updateBadgeCount(count) {
  const text = count > 0 ? (count > 999 ? "999+" : String(count)) : "";
  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color: "#EE4D2D" });
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get([STORAGE_KEY], (res) => {
    const list = Array.isArray(res[STORAGE_KEY]) ? res[STORAGE_KEY] : [];
    updateBadgeCount(list.length);
  });
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes[STORAGE_KEY]) {
    const newList = Array.isArray(changes[STORAGE_KEY].newValue)
      ? changes[STORAGE_KEY].newValue
      : [];
    updateBadgeCount(newList.length);
  }
});
