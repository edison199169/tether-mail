/* MailForge 工具栏弹窗：检测 Gmail 标签页并中转打开模板面板。 */

const statusText = document.getElementById('statusText');
const statusDot = document.getElementById('statusDot');
const openPanelBtn = document.getElementById('openPanel');
const openGmailBtn = document.getElementById('openGmail');
const openOptionsBtn = document.getElementById('openOptions');

function setStatus(kind, text) {
  statusDot.className = 'dot ' + kind;
  statusText.textContent = text;
}

async function activeGmailTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && /^https:\/\/(mail|inbox)\.google\.com\//.test(tab.url || '')) return tab;
  return null;
}

async function detect() {
  const tab = await activeGmailTab();
  if (!tab) {
    setStatus('bad', '当前标签页不是 Gmail。请先打开 Gmail 并撰写邮件。');
    openPanelBtn.disabled = true;
    return;
  }
  try {
    const res = await chrome.tabs.sendMessage(tab.id, { type: 'MF_PING' });
    if (res?.ok) {
      setStatus('ok', `已连接 Gmail · ${res.templates ?? ''} 套模板可用，点击下方按钮打开。`);
      openPanelBtn.disabled = false;
    } else {
      throw new Error('no response');
    }
  } catch {
    // content script 可能因扩展安装/更新后尚未刷新页面而未注入，尝试主动注入。
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['lib/mailforge.js', 'content/content.js']
      });
      await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ['content/content.css'] });
      const res = await chrome.tabs.sendMessage(tab.id, { type: 'MF_PING' });
      if (res?.ok) {
        setStatus('ok', '已重新注入 MailForge，点击按钮即可打开。');
        openPanelBtn.disabled = false;
      } else {
        throw new Error('ping failed');
      }
    } catch (err) {
      setStatus('bad', '请刷新 Gmail 页面后再试（扩展刚安装或更新时需要）。');
      openPanelBtn.disabled = false; // 点击时 background 还会再尝试一次注入
    }
  }
}

openPanelBtn.addEventListener('click', async () => {
  openPanelBtn.disabled = true;
  try {
    const tab = await activeGmailTab();
    if (!tab) {
      await chrome.tabs.create({ url: 'https://mail.google.com/mail/u/0/#inbox?compose=new' });
      window.close();
      return;
    }
    let res;
    try {
      res = await chrome.tabs.sendMessage(tab.id, { type: 'MF_OPEN_PANEL' });
    } catch {
      res = await chrome.runtime.sendMessage({ type: 'MF_OPEN_ACTIVE_TAB' });
    }
    if (res?.ok) {
      window.close();
    } else {
      setStatus('bad', '无法打开面板：请刷新 Gmail 页面后重试。');
      openPanelBtn.disabled = false;
    }
  } catch (err) {
    setStatus('bad', '打开失败：' + (err?.message || err));
    openPanelBtn.disabled = false;
  }
});

openGmailBtn.addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://mail.google.com/mail/u/0/#inbox' });
  window.close();
});

openOptionsBtn.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

detect();
