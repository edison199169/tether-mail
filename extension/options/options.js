/* MailForge 选项页：品牌信息与默认模板，持久化到 chrome.storage.sync。 */

const FALLBACK_TEMPLATES = [
  { id: 'auth-verify', name: '账号验证 · 验证码' },
  { id: 'auth-reset-password', name: '找回密码 · 重置链接' },
  { id: 'lifecycle-welcome', name: '新用户欢迎 · 新手引导' },
  { id: 'marketing-newsletter', name: '精选周刊 · 内容资讯' },
  { id: 'ecommerce-order-confirmed', name: '订单确认 · 电商收据' },
  { id: 'marketing-flash-sale', name: '大促闪购 · 限时优惠' },
  { id: 'notification-product-update', name: '产品通知 · 动态提醒' },
  { id: 'lifecycle-event-invite', name: '活动邀请 · 峰会/直播' },
  { id: 'ecommerce-abandoned-cart', name: '电商插件 · 弃购挽回' }
];

const DEFAULTS = {
  brandName: 'MailForge',
  defaultUserName: '',
  favoriteTemplate: 'auth-verify'
};

const form = document.getElementById('form');
const brandInput = document.getElementById('brandName');
const userInput = document.getElementById('defaultUserName');
const tplSelect = document.getElementById('favoriteTemplate');
const savedTip = document.getElementById('savedTip');

function fillTemplateOptions(templates, selected) {
  tplSelect.innerHTML = '';
  for (const tpl of templates) {
    const opt = document.createElement('option');
    opt.value = tpl.id;
    opt.textContent = tpl.name ? `${tpl.name}（${tpl.id}）` : tpl.id;
    if (tpl.id === selected) opt.selected = true;
    tplSelect.appendChild(opt);
  }
  if (!templates.some((t) => t.id === selected)) {
    const opt = document.createElement('option');
    opt.value = selected;
    opt.textContent = selected;
    opt.selected = true;
    tplSelect.appendChild(opt);
  }
}

async function loadTemplates() {
  // 优先使用与 content script 相同的 bundle，保证插件模板也出现在下拉中。
  try {
    await new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = chrome.runtime.getURL('lib/mailforge.js');
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
    const MF = window.MailForge;
    if (MF?.MailForge) {
      const mf = new MF.MailForge({ plugins: [MF.ecommercePlugin].filter(Boolean) });
      if (mf.templates?.length) return mf.templates.map((t) => ({ id: t.id, name: t.name }));
    }
  } catch (e) {
    console.warn('[MailForge options] bundle 加载失败，使用内置清单', e);
  }
  return FALLBACK_TEMPLATES;
}

async function load() {
  const saved = await chrome.storage.sync.get(Object.keys(DEFAULTS));
  const values = { ...DEFAULTS, ...saved };
  brandInput.value = values.brandName || '';
  userInput.value = values.defaultUserName || '';
  const templates = await loadTemplates();
  fillTemplateOptions(templates, values.favoriteTemplate);
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const brandName = brandInput.value.trim() || DEFAULTS.brandName;
  const settings = {
    brandName,
    defaultUserName: userInput.value.trim(),
    favoriteTemplate: tplSelect.value
  };
  await chrome.storage.sync.set(settings);
  brandInput.value = brandName;
  savedTip.classList.add('show');
  clearTimeout(savedTip._timer);
  savedTip._timer = setTimeout(() => savedTip.classList.remove('show'), 2000);
});

document.getElementById('reset').addEventListener('click', async () => {
  await chrome.storage.sync.set(DEFAULTS);
  brandInput.value = DEFAULTS.brandName;
  userInput.value = DEFAULTS.defaultUserName;
  tplSelect.value = DEFAULTS.favoriteTemplate;
});

load();
