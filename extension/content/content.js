/* MailForge Gmail content script —— 负责在 Gmail 撰写窗口注入模板按钮与选择面板，
 * 并把渲染好的邮件 HTML 写入 Gmail 富文本编辑器。 */
(() => {
  if (window.__mailforgeInjected) return;
  window.__mailforgeInjected = true;

  const MF = window.MailForge;
  if (!MF) {
    console.warn('[MailForge] bundle 未加载');
    return;
  }

  const mf = new MF.MailForge({ plugins: [MF.ecommercePlugin] });
  const HOST_ID = 'mailforge-root';
  let activeCompose = null;

  /* ---------------- 样式与 Shadow DOM ---------------- */
  const PANEL_CSS = `
  :host { all: initial; }
  * { box-sizing: border-box; font-family: -apple-system, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif; }
  .mf-fab {
    position: fixed; right: 26px; bottom: 96px; z-index: 2147483646;
    width: 52px; height: 52px; border-radius: 16px; border: 0; cursor: pointer;
    background: linear-gradient(135deg,#6366f1,#a855f7 55%,#ec4899);
    color: #fff; font-size: 22px; font-weight: 900;
    box-shadow: 0 12px 30px rgba(99,102,241,.5);
    display: grid; place-items: center; transition: transform .15s;
  }
  .mf-fab:hover { transform: translateY(-2px) scale(1.04); }
  .mf-fab .tip {
    position: absolute; right: 60px; white-space: nowrap; background: #1f2340; color: #fff;
    font-size: 12px; font-weight: 600; padding: 7px 11px; border-radius: 8px; opacity: 0; pointer-events: none; transition: opacity .15s;
  }
  .mf-fab:hover .tip { opacity: 1; }
  .mf-overlay {
    position: fixed; inset: 0; z-index: 2147483645; background: rgba(10,12,28,.45);
    display: none; align-items: center; justify-content: center; backdrop-filter: blur(2px);
  }
  .mf-overlay.show { display: flex; }
  .mf-modal {
    width: min(880px, 94vw); height: min(640px, 88vh); background: #fff; border-radius: 18px; overflow: hidden;
    display: grid; grid-template-rows: auto 1fr; box-shadow: 0 30px 90px rgba(0,0,0,.45); color: #1b1f3b;
  }
  .mf-head { display: flex; align-items: center; gap: 12px; padding: 14px 18px; background: linear-gradient(120deg,#171a2b,#2a2150); color: #fff; }
  .mf-head .logo { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; font-weight: 900; background: linear-gradient(135deg,#6366f1,#ec4899); }
  .mf-head h1 { font-size: 15px; margin: 0; }
  .mf-head p { font-size: 11.5px; margin: 2px 0 0; color: #b9c0e8; }
  .mf-head .spacer { flex: 1; }
  .mf-head button { border: 1px solid rgba(255,255,255,.25); background: rgba(255,255,255,.08); color: #fff; border-radius: 9px; padding: 7px 13px; font-size: 12.5px; font-weight: 700; cursor: pointer; }
  .mf-head button.primary { background: #fff; color: #4f46e5; border-color: #fff; }
  .mf-body { display: grid; grid-template-columns: 250px 1fr; min-height: 0; }
  .mf-list { overflow-y: auto; border-right: 1px solid #e8eaf6; background: #f6f7ff; padding: 10px; }
  .mf-cat { font-size: 10.5px; font-weight: 800; letter-spacing: .8px; color: #8a90b8; padding: 10px 8px 5px; text-transform: uppercase; }
  .mf-tpl { display: flex; gap: 9px; width: 100%; text-align: left; align-items: center; padding: 9px 10px; margin-bottom: 4px; border: 1px solid transparent; background: transparent; border-radius: 11px; cursor: pointer; }
  .mf-tpl:hover { background: #eceefe; }
  .mf-tpl.active { background: #e7e9ff; border-color: #6366f1; }
  .mf-tpl .sw { width: 26px; height: 26px; border-radius: 8px; flex: none; box-shadow: inset 0 0 0 1px rgba(0,0,0,.06); }
  .mf-tpl b { font-size: 12.5px; color: #1b1f3b; display: block; }
  .mf-tpl small { font-size: 10.5px; color: #7a80a8; }
  .mf-main { display: grid; grid-template-rows: auto 1fr auto; min-width: 0; }
  .mf-vars { padding: 12px 18px; border-bottom: 1px solid #eef0fb; display: flex; gap: 10px; flex-wrap: wrap; max-height: 132px; overflow-y: auto; }
  .mf-var { display: flex; flex-direction: column; gap: 4px; min-width: 150px; flex: 1; }
  .mf-var span { font-size: 11px; font-weight: 700; color: #5a608a; }
  .mf-var input { border: 1px solid #d9def5; border-radius: 8px; padding: 7px 9px; font-size: 12.5px; outline: none; width: 100%; }
  .mf-var input:focus { border-color: #6366f1; }
  .mf-preview { overflow: auto; background: #e9ebf8; padding: 14px; }
  .mf-preview iframe { width: 100%; height: 100%; min-height: 320px; border: 0; border-radius: 12px; background: #fff; box-shadow: 0 10px 30px rgba(30,35,80,.18); }
  .mf-foot { display: flex; gap: 10px; justify-content: flex-end; align-items: center; padding: 12px 18px; border-top: 1px solid #e8eaf6; background: #fafbff; }
  .mf-foot .hint { margin-right: auto; font-size: 11.5px; color: #8a90b8; }
  .mf-btn { border-radius: 10px; padding: 9px 18px; font-size: 13px; font-weight: 700; cursor: pointer; border: 1px solid #d4d9f5; background: #fff; color: #3a4070; }
  .mf-btn.primary { background: linear-gradient(135deg,#6366f1,#8b5cf6); color: #fff; border: 0; box-shadow: 0 8px 20px rgba(99,102,241,.35); }
  .mf-toast { position: fixed; left: 50%; bottom: 30px; transform: translateX(-50%) translateY(16px); background: #161a33; color: #fff; padding: 10px 20px; border-radius: 999px; font-size: 13px; font-weight: 700; opacity: 0; transition: all .25s; z-index: 2147483647; }
  .mf-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
  .mf-empty { padding: 40px; text-align: center; color: #8a90b8; font-size: 13px; }
  `;

  /* ---------------- 注入宿主 ---------------- */
  function ensureHost() {
    let host = document.getElementById(HOST_ID);
    if (host) return host.shadowRoot;
    host = document.createElement('div');
    host.id = HOST_ID;
    host.style.all = 'initial';
    document.documentElement.appendChild(host);
    const root = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = PANEL_CSS;
    root.appendChild(style);

    const fab = document.createElement('button');
    fab.className = 'mf-fab';
    fab.innerHTML = `M<span class="tip">插入 MailForge 邮件模板</span>`;
    fab.addEventListener('click', () => openPanel());
    root.appendChild(fab);

    const overlay = document.createElement('div');
    overlay.className = 'mf-overlay';
    overlay.innerHTML = `
      <div class="mf-modal" role="dialog" aria-label="MailForge 模板库">
        <div class="mf-head">
          <div class="logo">M</div>
          <div><h1>MailForge 邮件模板</h1><p>选择精美模板 → 修改变量 → 一键写入 Gmail 撰写窗口</p></div>
          <div class="spacer"></div>
          <button id="mfOptions">⚙️ 配制</button>
          <button id="mfClose">✕ 关闭</button>
        </div>
        <div class="mf-body">
          <div class="mf-list" id="mfList"></div>
          <div class="mf-main">
            <div class="mf-vars" id="mfVars"></div>
            <div class="mf-preview"><iframe id="mfFrame" title="模板预览" sandbox=""></iframe></div>
            <div class="mf-foot">
              <span class="hint">模板使用邮件安全 table 布局，兼容 Gmail / Outlook / Apple Mail</span>
              <button class="mf-btn" id="mfCopy">复制 HTML</button>
              <button class="mf-btn primary" id="mfInsert">插入到邮件 ✨</button>
            </div>
          </div>
        </div>
      </div>`;
    root.appendChild(overlay);

    const toast = document.createElement('div');
    toast.className = 'mf-toast';
    root.appendChild(toast);

    overlay.addEventListener('click', (e) => { if (e.target === overlay) closePanel(); });
    root.getElementById('mfClose').addEventListener('click', closePanel);
    root.getElementById('mfOptions').addEventListener('click', () => chrome.runtime.openOptionsPage());
    root.getElementById('mfInsert').addEventListener('click', insertIntoGmail);
    root.getElementById('mfCopy').addEventListener('click', copyHtml);

    state.root = root;
    state.overlay = overlay;
    state.frame = root.getElementById('mfFrame');
    state.varsBox = root.getElementById('mfVars');
    state.listBox = root.getElementById('mfList');
    state.toast = toast;
    renderList();
    return root;
  }

  const state = {
    root: null, overlay: null, frame: null, varsBox: null, listBox: null, toast: null,
    templateId: mf.templates[0].id,
    data: {},
    settings: { brandName: 'MailForge', userName: '' }
  };

  function toast(msg) {
    state.toast.textContent = msg;
    state.toast.classList.add('show');
    clearTimeout(state._t);
    state._t = setTimeout(() => state.toast.classList.remove('show'), 2400);
  }

  async function loadSettings() {
    try {
      const saved = await chrome.storage.sync.get(['brandName', 'defaultUserName', 'favoriteTemplate']);
      state.settings.brandName = saved.brandName || 'MailForge';
      state.settings.userName = saved.defaultUserName || '';
      if (saved.favoriteTemplate && mf.templates.some((t) => t.id === saved.favoriteTemplate)) {
        state.templateId = saved.favoriteTemplate;
      }
    } catch (e) { /* 非扩展环境忽略 */ }
  }

  function currentTemplate() {
    return mf.templates.find((t) => t.id === state.templateId) ?? mf.templates[0];
  }

  function defaultData(tpl) {
    const data = {
      brand_name: state.settings.brandName,
      user_name: state.settings.userName || '朋友',
      action_url: 'https://example.com/action',
      support_email: 'support@example.com',
      unsubscribe_url: 'https://example.com/unsubscribe'
    };
    for (const v of tpl.variables ?? []) {
      if (v.defaultValue !== undefined && data[v.key] === undefined) data[v.key] = v.defaultValue;
    }
    const re = /\{\{\s*([\w.]+)\s*\}\}/g;
    let m;
    const json = JSON.stringify(tpl.document);
    while ((m = re.exec(json))) {
      const key = m[1].split('.')[0];
      if (data[key] === undefined) data[key] = '';
    }
    return data;
  }

  function renderList() {
    const groups = {};
    mf.templates.forEach((t) => {
      const c = t.category || 'general';
      (groups[c] ||= []).push(t);
    });
    const labels = { transactional: '事务邮件', marketing: '营销邮件', ecommerce: '电商邮件', notification: '通知邮件', lifecycle: '生命周期', general: '通用' };
    state.listBox.innerHTML = Object.entries(groups)
      .map(([cat, list]) => `
        <div class="mf-cat">${labels[cat] ?? cat} · ${list.length}</div>
        ${list.map((t) => `
          <button class="mf-tpl ${t.id === state.templateId ? 'active' : ''}" data-id="${t.id}">
            <span class="sw" style="background:linear-gradient(135deg,${t.document.theme.brand},${t.document.theme.brand}99)"></span>
            <span><b>${t.name}</b><small>${(t.tags ?? []).slice(0, 2).join(' · ') || t.description.slice(0, 18)}</small></span>
          </button>`).join('')}
      `).join('');
    state.listBox.querySelectorAll('.mf-tpl').forEach((btn) =>
      btn.addEventListener('click', () => selectTemplate(btn.dataset.id))
    );
  }

  function selectTemplate(id) {
    state.templateId = id;
    const tpl = currentTemplate();
    state.data = defaultData(tpl);
    renderList();
    renderVars();
    renderPreview();
  }

  function renderVars() {
    const tpl = currentTemplate();
    const keys = Array.from(new Set([...(tpl.variables ?? []).map((v) => v.key), ...Object.keys(state.data)]));
    state.varsBox.innerHTML = keys
      .slice(0, 12)
      .map((key) => {
        const meta = (tpl.variables ?? []).find((v) => v.key === key);
        return `<label class="mf-var"><span>${meta?.label ?? key}</span>
          <input data-key="${key}" value="${escapeAttr(state.data[key] ?? '')}" placeholder="${escapeAttr(meta?.placeholder ?? '')}"/></label>`;
      })
      .join('');
    state.varsBox.querySelectorAll('input').forEach((input) =>
      input.addEventListener('input', () => {
        state.data[input.dataset.key] = input.value;
        renderPreview();
      })
    );
  }

  function renderPreview() {
    const tpl = currentTemplate();
    const result = mf.render(tpl.document, { data: state.data });
    state.frame.srcdoc = result.html;
    state._lastHtml = result.html;
    state._lastSubject = result.subject;
  }

  async function openPanel() {
    ensureHost();
    await loadSettings();
    selectTemplate(state.templateId);
    state.overlay.classList.add('show');
  }
  function closePanel() {
    state.overlay.classList.remove('show');
  }

  async function copyHtml() {
    try {
      await navigator.clipboard.writeText(state._lastHtml ?? '');
      toast('✅ 邮件 HTML 已复制');
    } catch {
      toast('复制失败，请使用预览框全选复制');
    }
  }

  /* ---------------- Gmail 编辑器写入 ---------------- */
  function findComposeBody() {
    // Gmail 新版撰写窗口：contenteditable div[aria-label="邮件正文"] / [g_editable="true"]
    const candidates = Array.from(
      document.querySelectorAll('div[contenteditable="true"][g_editable="true"], div[contenteditable="true"][role="textbox"]')
    ).filter((el) => el.offsetParent !== null);
    if (!candidates.length) return null;
    // 选择最后一个可见的撰写正文（通常最新打开的在最上层）
    return candidates[candidates.length - 1];
  }

  function findSubjectInput() {
    return document.querySelector('input[name="subjectbox"]:not([readonly])') ||
      document.querySelector('input[aria-label="主题"]');
  }

  function insertIntoGmail() {
    const body = findComposeBody();
    if (!body) {
      toast('未找到 Gmail 撰写窗口，请先点击「撰写」');
      return;
    }
    const html = state._lastHtml;
    body.focus();

    // 方案 1：paste 事件注入（Gmail 对 paste 的 HTML 清洗最友好）
    let inserted = false;
    try {
      const dt = new DataTransfer();
      dt.setData('text/html', html);
      dt.setData('text/plain', stripHtml(html));
      const pasteEvent = new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt });
      body.dispatchEvent(pasteEvent);
      inserted = true;
    } catch (err) {
      console.warn('[MailForge] paste 注入失败，回退 execCommand', err);
    }

    // 方案 2：execCommand insertHTML 兜底
    setTimeout(() => {
      if (!inserted || !body.innerHTML.trim()) {
        body.focus();
        document.execCommand('insertHTML', false, html);
      }
      body.dispatchEvent(new InputEvent('input', { bubbles: true }));
      body.dispatchEvent(new Event('change', { bubbles: true }));
    }, 30);

    // 同步主题
    const subjectEl = findSubjectInput();
    if (subjectEl && state._lastSubject) {
      setNativeValue(subjectEl, state._lastSubject);
    }

    // 记录最近使用
    chrome.storage?.sync?.set?.({ lastTemplate: state.templateId });

    toast('✅ 模板已插入邮件，可继续编辑或发送');
    closePanel();
  }

  function setNativeValue(el, value) {
    const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    setter?.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function stripHtml(html) {
    const d = document.createElement('div');
    d.innerHTML = html;
    return d.textContent ?? '';
  }
  function escapeAttr(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Gmail 是 SPA，监听撰写窗口出现；同时暴露消息通道给 popup
  const observer = new MutationObserver(() => {
    const compose = document.querySelector('div[role="dialog"] form div[contenteditable="true"]');
    if (compose && compose !== activeCompose) activeCompose = compose;
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });

  chrome.runtime?.onMessage?.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === 'MF_OPEN_PANEL') {
      openPanel().then(() => sendResponse({ ok: true, templates: mf.templates.length }));
      return true;
    }
    if (msg?.type === 'MF_PING') {
      sendResponse({ ok: true, templates: mf.templates.length, gmail: location.host });
    }
  });
})();
