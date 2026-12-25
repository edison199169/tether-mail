/* MailForge MV3 service worker
 * 负责：首次安装写入默认设置；在 Gmail 标签页间中转打开面板的消息。 */

const DEFAULTS = {
  brandName: 'MailForge',
  defaultUserName: '',
  favoriteTemplate: 'auth-verify'
};

chrome.runtime.onInstalled.addListener(async (details) => {
  const stored = await chrome.storage.sync.get(Object.keys(DEFAULTS));
  const patch = {};
  for (const [key, value] of Object.entries(DEFAULTS)) {
    if (stored[key] === undefined) patch[key] = value;
  }
  if (Object.keys(patch).length) await chrome.storage.sync.set(patch);

  if (details.reason === 'install') {
    // 安装后打开选项页，引导用户配置品牌信息。
    chrome.runtime.openOptionsPage().catch(() => {});
  }
});

// 点击扩展图标时若已有 Gmail 标签页，直接在该标签页打开模板面板；
// 否则由 popup 自行展示引导（popup 是 default_popup，action 点击不会触发此事件，
// 这里仅处理来自页面/其他扩展的消息中转）。
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg?.type === 'MF_OPEN_ACTIVE_TAB') {
    (async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id || !/^https:\/\/(mail|inbox)\.google\.com\//.test(tab.url || '')) {
        sendResponse({ ok: false, reason: 'not-gmail' });
        return;
      }
      try {
        const res = await chrome.tabs.sendMessage(tab.id, { type: 'MF_OPEN_PANEL' });
        sendResponse(res || { ok: true });
      } catch (err) {
        // content script 尚未注入（如扩展刚安装后未刷新 Gmail），尝试程序化注入后重试一次。
        try {
          await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            files: ['lib/mailforge.js', 'content/content.js']
          });
          await chrome.scripting.insertCSS({
            target: { tabId: tab.id },
            files: ['content/content.css']
          });
          const res = await chrome.tabs.sendMessage(tab.id, { type: 'MF_OPEN_PANEL' });
          sendResponse(res || { ok: true });
        } catch (injectErr) {
          sendResponse({ ok: false, reason: 'inject-failed', error: String(injectErr) });
        }
      }
    })();
    return true; // 异步响应
  }

  if (msg?.type === 'MF_PING_CONTENT') {
    (async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return sendResponse({ ok: false });
      try {
        const res = await chrome.tabs.sendMessage(tab.id, { type: 'MF_PING' });
        sendResponse(res || { ok: false });
      } catch {
        sendResponse({ ok: false });
      }
    })();
    return true;
  }
});
