import './styles.css';
import { MailForge, builtinTemplates, themes } from 'tether-mail-core';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';

const mf = new MailForge({ plugins: [ecommercePlugin] });

const state = {
  templateId: mf.templates[0].id,
  doc: structuredClone(mf.templates[0].document),
  data: {},
  selectedBlockId: null,
  device: 'desktop',
  tab: 'design',
  themePreset: 'light',
  toastTimer: null
};

const $ = (sel) => document.querySelector(sel);
const app = $('#app');

/* ---------------- 工具 ---------------- */
function toast(msg) {
  let el = $('.toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function currentTemplate() {
  return mf.templates.find((t) => t.id === state.templateId);
}

function defaultDataFor(tpl) {
  const data = {};
  [...(tpl.variables ?? []), ...commonFallbackVars()].forEach((v) => {
    if (v.defaultValue !== undefined && data[v.key] === undefined) data[v.key] = v.defaultValue;
  });
  // 从文档字符串中扫描 {{var}}，补空
  const json = JSON.stringify(tpl.document);
  const re = /\{\{\s*([\w.]+)\s*\}\}/g;
  let m;
  while ((m = re.exec(json))) {
    const key = m[1].split('.')[0];
    if (data[key] === undefined) data[key] = '';
  }
  return data;
}

function commonFallbackVars() {
  return [
    { key: 'brand_name', defaultValue: 'MailForge' },
    { key: 'user_name', defaultValue: '张三' },
    { key: 'action_url', defaultValue: 'https://example.com/action' },
    { key: 'support_email', defaultValue: 'support@example.com' },
    { key: 'unsubscribe_url', defaultValue: 'https://example.com/unsubscribe' }
  ];
}

function renderResult() {
  return mf.render(state.doc, {
    data: state.data,
    unsubscribeUrl: state.data.unsubscribe_url || 'https://example.com/unsubscribe'
  });
}

/* ---------------- 渲染：整体骨架 ---------------- */
function renderShell() {
  app.innerHTML = `
  <div class="mf-app">
    <header class="topbar">
      <div class="brand">
        <div class="logo">M</div>
        <div>
          <div class="brand-name">MailForge <span class="badge">Vanilla JS</span></div>
          <div class="brand-sub">可自定义精美邮件模板 · 全邮件类型 · 框架无关 · 插件化</div>
        </div>
      </div>
      <div class="top-actions">
        <div class="seg" id="deviceSeg">
          <button data-device="desktop" class="${state.device === 'desktop' ? 'on' : ''}" title="桌面预览">🖥️ 桌面</button>
          <button data-device="mobile" class="${state.device === 'mobile' ? 'on' : ''}" title="手机预览">📱 手机</button>
        </div>
        <button class="btn ghost" id="copyHtmlBtn">复制 HTML</button>
        <button class="btn ghost" id="downloadBtn">下载 .html</button>
        <button class="btn primary" id="sendGmailBtn">在 Gmail 中使用 ↗</button>
      </div>
    </header>

    <div class="layout">
      <aside class="sidebar left">
        <section class="panel">
          <div class="panel-title">📨 模板库 <small>${mf.templates.length} 套（含电商插件）</small></div>
          <div class="tpl-grid" id="tplGrid"></div>
        </section>
      </aside>

      <main class="stage">
        <div class="stage-toolbar">
          <div class="tabs">
            <button data-tab="design" class="tab ${state.tab === 'design' ? 'active' : ''}">🎨 设计</button>
            <button data-tab="blocks" class="tab ${state.tab === 'blocks' ? 'active' : ''}">🧩 内容块</button>
            <button data-tab="data" class="tab ${state.tab === 'data' ? 'active' : ''}">🔤 变量数据</button>
            <button data-tab="code" class="tab ${state.tab === 'code' ? 'active' : ''}">&lt;/&gt; HTML 源码</button>
            <button data-tab="text" class="tab ${state.tab === 'text' ? 'active' : ''}">📄 纯文本</button>
          </div>
          <div class="subject-line" id="subjectLine"></div>
        </div>
        <div class="preview-wrap ${state.device}" id="previewWrap">
          <iframe id="previewFrame" title="邮件预览" sandbox=""></iframe>
        </div>
        <pre class="code-view hidden" id="codeView"></pre>
        <pre class="code-view hidden" id="textView"></pre>
      </main>

      <aside class="sidebar right">
        <section class="panel" id="inspector"></section>
      </aside>
    </div>
  </div>`;

  bindShell();
  renderTemplateGrid();
  renderInspector();
  refreshPreview();
}

function bindShell() {
  $('#deviceSeg').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-device]');
    if (!btn) return;
    state.device = btn.dataset.device;
    renderShell();
  });
  document.querySelectorAll('.tab').forEach((t) =>
    t.addEventListener('click', () => {
      state.tab = t.dataset.tab;
      document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === t));
      const showPreview = state.tab === 'design' || state.tab === 'blocks' || state.tab === 'data';
      $('#previewWrap').classList.toggle('hidden', !showPreview);
      $('#codeView').classList.toggle('hidden', state.tab !== 'code');
      $('#textView').classList.toggle('hidden', state.tab !== 'text');
      if (state.tab === 'code') $('#codeView').textContent = renderResult().html;
      if (state.tab === 'text') $('#textView').textContent = renderResult().text;
      renderInspector();
    })
  );
  $('#copyHtmlBtn').addEventListener('click', async () => {
    await navigator.clipboard.writeText(renderResult().html);
    toast('✅ 邮件 HTML 已复制，可直接粘贴到 Gmail/Outlook');
  });
  $('#downloadBtn').addEventListener('click', () => {
    const blob = new Blob([renderResult().html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${currentTemplate().id}.html`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('✅ 已导出 HTML 文件');
  });
  $('#sendGmailBtn').addEventListener('click', () => {
    // 打开 Gmail，由 MailForge Chrome 扩展接管注入；未装扩展时提示
    window.open('https://mail.google.com/mail/u/0/#inbox?compose=new', '_blank', 'noopener');
    toast('若已安装 MailForge Chrome 扩展，可在 Gmail 撰写窗口直接插入');
  });
}

/* ---------------- 模板网格 ---------------- */
const CATEGORY_LABEL = {
  transactional: '事务', marketing: '营销', ecommerce: '电商',
  notification: '通知', lifecycle: '生命周期', general: '通用'
};

function renderTemplateGrid() {
  const grid = $('#tplGrid');
  grid.innerHTML = mf.templates
    .map((t) => {
      const active = t.id === state.templateId ? 'active' : '';
      const cat = CATEGORY_LABEL[t.category] ?? t.category;
      const colors = t.document.theme;
      return `
      <button class="tpl-card ${active}" data-id="${t.id}">
        <span class="tpl-thumb" style="background:${colors.page};">
          <span class="tpl-thumb-bar" style="background:${colors.surface};border-radius:8px;">
            <i style="background:${colors.brand};width:42%;"></i>
            <i style="background:${colors.border};width:82%;"></i>
            <i style="background:${colors.border};width:64%;"></i>
            <em style="background:${colors.brand};"></em>
          </span>
        </span>
        <span class="tpl-meta">
          <strong>${t.name}</strong>
          <small><span class="cat">${cat}</span>${(t.tags ?? []).slice(0, 2).join(' · ')}</small>
        </span>
        ${t.source && t.source !== 'builtin' ? '<span class="plugin-dot" title="插件提供">🧩</span>' : ''}
      </button>`;
    })
    .join('');
  grid.querySelectorAll('.tpl-card').forEach((card) =>
    card.addEventListener('click', () => loadTemplate(card.dataset.id))
  );
}

function loadTemplate(id) {
  const tpl = mf.templates.find((t) => t.id === id);
  state.templateId = id;
  state.doc = structuredClone(tpl.document);
  state.data = defaultDataFor(tpl);
  state.selectedBlockId = null;
  state.themePreset = 'custom';
  renderShell();
  toast(`已载入模板：${tpl.name}`);
}

/* ---------------- 预览 ---------------- */
function refreshPreview() {
  const frame = $('#previewFrame');
  if (!frame) return;
  const result = renderResult();
  frame.srcdoc = result.html;
  const sub = $('#subjectLine');
  if (sub) sub.innerHTML = `<span class="dot"></span> 主题：<b>${result.subject || '（无主题）'}</b>`;
}

/* ---------------- 右侧检查器 ---------------- */
function renderInspector() {
  const box = $('#inspector');
  if (state.tab === 'data') {
    renderDataEditor();
    return;
  }
  const block = state.doc.blocks.find((b) => b.id === state.selectedBlockId);
  if (block) {
    box.innerHTML = renderBlockEditor(block);
    bindBlockEditor(block);
  } else {
    box.innerHTML = renderGlobalEditor();
    bindGlobalEditor();
  }
}

function fieldInput(field, value, path) {
  const fid = `f_${Math.random().toString(36).slice(2, 8)}`;
  const v = value ?? field.defaultValue ?? '';
  switch (field.type) {
    case 'textarea':
    case 'richtext':
      return `<label class="fld"><span>${field.label}</span>
        <textarea rows="${field.type === 'richtext' ? 5 : 3}" data-path="${path}" data-type="text">${escapeAttr(v)}</textarea></label>`;
    case 'number':
      return `<label class="fld"><span>${field.label}</span>
        <input type="number" data-path="${path}" data-type="number" value="${escapeAttr(v)}" min="${field.min ?? ''}" max="${field.max ?? ''}" step="${field.step ?? 1}"/></label>`;
    case 'color':
      return `<label class="fld row"><span>${field.label}</span>
        <span class="color-wrap"><input type="color" data-path="${path}" data-type="text" value="${normalizeColor(v)}"/><input type="text" class="color-text" data-path="${path}" data-type="text" value="${escapeAttr(v)}"/></span></label>`;
    case 'select':
      return `<label class="fld"><span>${field.label}</span>
        <select data-path="${path}" data-type="text">${(field.options ?? []).map((o) => `<option value="${o.value}" ${String(v) === String(o.value) ? 'selected' : ''}>${o.label}</option>`).join('')}</select></label>`;
    case 'align':
      return `<label class="fld"><span>${field.label}</span>
        <div class="seg mini">${['left', 'center', 'right'].map((a) => `<button type="button" data-path="${path}" data-type="text" data-value="${a}" class="${v === a ? 'on' : ''}">${{ left: '左', center: '中', right: '右' }[a]}</button>`).join('')}</div></label>`;
    case 'toggle':
      return `<label class="fld switch"><span>${field.label}</span>
        <input type="checkbox" data-path="${path}" data-type="boolean" ${v ? 'checked' : ''}/><i></i></label>`;
    case 'image':
      return `<label class="fld"><span>${field.label}</span>
        <input type="url" placeholder="https://…" data-path="${path}" data-type="text" value="${escapeAttr(v)}"/>
        ${v ? `<img class="img-preview" src="${escapeAttr(v)}" alt=""/>` : ''}</label>`;
    case 'url':
      return `<label class="fld"><span>${field.label}</span><input type="url" placeholder="https://…" data-path="${path}" data-type="text" value="${escapeAttr(v)}"/></label>`;
    case 'list':
      return renderListEditor(field, v ?? [], path);
    default:
      return `<label class="fld"><span>${field.label}</span><input type="text" data-path="${path}" data-type="text" value="${escapeAttr(v)}" placeholder="${escapeAttr(field.placeholder ?? '')}"/></label>`;
  }
}

function renderListEditor(field, list, path) {
  const items = list
    .map((item, i) => {
      const inner = (field.itemFields ?? [])
        .map((sub) => fieldInput(sub, item[sub.key], `${path}.${i}.${sub.key}`))
        .join('');
      return `<div class="list-item" data-index="${i}">
        <div class="list-item-head"><b>#${i + 1}</b><button type="button" class="link-danger" data-list-remove="${path}" data-index="${i}">删除</button></div>
        ${inner}
      </div>`;
    })
    .join('');
  return `<div class="fld"><span>${field.label}</span>
    <div class="list-editor" data-list-path="${path}" data-item-fields='${escapeAttr(JSON.stringify(field.itemFields ?? []))}'>${items}</div>
    <button type="button" class="btn mini" data-list-add="${path}">＋ 添加一项</button></div>`;
}

function renderBlockEditor(block) {
  const def = mf.registry.get(block.type);
  const fields = def?.fields ?? [];
  return `
    <div class="inspector-head">
      <button class="back-btn" id="backGlobal">← 全局</button>
      <span class="block-icon">${def?.icon ?? '🧱'}</span>
      <div><strong>${def?.label ?? block.type}</strong><small>${def?.description ?? ''}</small></div>
      <button class="link-danger" id="deleteBlock">删除</button>
    </div>
    <div class="inspector-body">
      ${fields.map((f) => fieldInput(f, block.props?.[f.key], `props.${f.key}`)).join('')}
      <div class="inspector-tip">所有修改实时写入 JSON 文档并重新渲染；可切换到「HTML 源码」导出。</div>
    </div>`;
}

function renderGlobalEditor() {
  const tpl = currentTemplate();
  const themeOptions = Object.keys(themes)
    .map((k) => `<option value="${k}" ${state.themePreset === k ? 'selected' : ''}>${themeLabel(k)}</option>`)
    .join('');
  const blocksList = state.doc.blocks
    .map((b, i) => {
      const def = mf.registry.get(b.type);
      return `<div class="block-row ${state.selectedBlockId === b.id ? 'active' : ''}" data-block-id="${b.id}">
        <span class="drag">⋮⋮</span>
        <span class="b-icon">${def?.icon ?? '🧱'}</span>
        <span class="b-label">${def?.label ?? b.type}</span>
        <span class="b-index">${i + 1}</span>
      </div>`;
    })
    .join('');

  const addMenu = mf.registry
    .list()
    .map((d) => `<button class="add-item" data-add-type="${d.type}"><span>${d.icon ?? '🧱'}</span>${d.label}</button>`)
    .join('');

  return `
  <div class="inspector-head"><span class="block-icon">⚙️</span><div><strong>模板与主题</strong><small>${tpl.name}</small></div></div>
  <div class="inspector-body">
    <label class="fld"><span>邮件主题（支持 {{变量}}）</span>
      <input type="text" id="subjectInput" value="${escapeAttr(state.doc.subject)}"/></label>
    <label class="fld"><span>收件箱预览文案</span>
      <textarea rows="2" id="preheaderInput">${escapeAttr(state.doc.preheader ?? '')}</textarea></label>

    <div class="fld"><span>主题预设（设计令牌）</span>
      <select id="themePreset">${themeOptions}<option value="custom" ${state.themePreset === 'custom' ? 'selected' : ''}>自定义</option></select>
    </div>
    <div class="theme-grid">
      ${themeColorField('brand', '主色')}
      ${themeColorField('brandContrast', '主色文字')}
      ${themeColorField('page', '页面底色')}
      ${themeColorField('surface', '卡片底色')}
      ${themeColorField('text', '正文颜色')}
      ${themeColorField('muted', '次要文字')}
      ${themeColorField('border', '描边颜色')}
    </div>
    <label class="fld"><span>圆角 ${state.doc.theme.radius}px</span>
      <input type="range" id="radiusRange" min="0" max="28" value="${state.doc.theme.radius}"/></label>
    <label class="fld"><span>内容宽度 ${state.doc.theme.contentWidth}px</span>
      <input type="range" id="widthRange" min="480" max="680" step="10" value="${state.doc.theme.contentWidth}"/></label>

    <div class="fld"><span>内容块（点击编辑 / 调整顺序）</span>
      <div class="blocks-list" id="blocksList">${blocksList}</div>
      <div class="block-order-actions">
        <button class="btn mini" id="moveUp">↑ 上移</button>
        <button class="btn mini" id="moveDown">↓ 下移</button>
        <button class="btn mini danger" id="removeSelected">删除选中</button>
      </div>
    </div>

    <div class="fld"><span>＋ 添加内容块（含插件块）</span>
      <div class="add-menu">${addMenu}</div>
    </div>

    <button class="btn ghost block-btn" id="openDataTab">🔤 编辑模板变量数据</button>
    <button class="btn primary block-btn" id="resetTpl">↺ 恢复模板初始状态</button>
  </div>`;
}

function themeLabel(k) {
  return { light: '明亮 Indigo', dark: '深邃暗夜', sunset: '暖阳电商', ocean: '海洋交易', mono: '极简黑白', noir: '轻奢黑金', corporate: '商务蓝', fresh: '清新绿' }[k] ?? k;
}
function themeColorField(key, label) {
  return `<label class="theme-color" title="${label}">
    <input type="color" data-theme-key="${key}" value="${normalizeColor(state.doc.theme[key])}"/>
    <span>${label}</span>
  </label>`;
}
function normalizeColor(c) {
  if (!c || typeof c !== 'string') return '#000000';
  if (/^#[0-9a-f]{6}$/i.test(c)) return c;
  if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map((x) => x + x).join('');
  return '#000000';
}

/* ---------------- 检查器事件 ---------------- */
function bindGlobalEditor() {
  $('#subjectInput')?.addEventListener('input', (e) => { state.doc.subject = e.target.value; refreshPreview(); updateSubjectOnly(); });
  $('#preheaderInput')?.addEventListener('input', (e) => { state.doc.preheader = e.target.value; refreshPreview(); });

  $('#themePreset')?.addEventListener('change', (e) => {
    state.themePreset = e.target.value;
    if (e.target.value !== 'custom' && themes[e.target.value]) {
      state.doc.theme = structuredClone(themes[e.target.value]);
      renderInspector();
      refreshPreview();
    }
  });
  document.querySelectorAll('[data-theme-key]').forEach((input) =>
    input.addEventListener('input', (e) => {
      state.doc.theme[e.target.dataset.themeKey] = e.target.value;
      state.themePreset = 'custom';
      refreshPreview();
    })
  );
  $('#radiusRange')?.addEventListener('input', (e) => {
    state.doc.theme.radius = Number(e.target.value);
    e.target.previousElementSibling.textContent = `圆角 ${e.target.value}px`;
    refreshPreview();
  });
  $('#widthRange')?.addEventListener('input', (e) => {
    state.doc.theme.contentWidth = Number(e.target.value);
    e.target.previousElementSibling.textContent = `内容宽度 ${e.target.value}px`;
    refreshPreview();
  });

  document.querySelectorAll('[data-block-id]').forEach((row) =>
    row.addEventListener('click', () => {
      state.selectedBlockId = row.dataset.blockId;
      renderInspector();
    })
  );
  document.querySelectorAll('[data-add-type]').forEach((btn) =>
    btn.addEventListener('click', () => addBlock(btn.dataset.addType))
  );
  $('#moveUp')?.addEventListener('click', () => moveBlock(-1));
  $('#moveDown')?.addEventListener('click', () => moveBlock(1));
  $('#removeSelected')?.addEventListener('click', () => removeSelected());
  $('#resetTpl')?.addEventListener('click', () => loadTemplate(state.templateId));
  $('#openDataTab')?.addEventListener('click', () => {
    state.tab = 'data';
    document.querySelector('[data-tab="data"]').click();
    renderDataEditor();
  });
}

function bindBlockEditor(block) {
  $('#backGlobal')?.addEventListener('click', () => { state.selectedBlockId = null; renderInspector(); });
  $('#deleteBlock')?.addEventListener('click', () => removeBlock(block.id));

  document.querySelectorAll('[data-path]').forEach((el) => {
    const handler = () => {
      const path = el.dataset.path;
      let value;
      if (el.dataset.type === 'boolean') value = el.checked;
      else if (el.dataset.type === 'number') value = el.value === '' ? '' : Number(el.value);
      else value = el.value;
      setPath(block, path, value);
      refreshPreview();
      // 图片输入时刷新缩略图
      if (el.matches('input[type="url"]') && el.closest('.fld')?.querySelector('.img-preview')) {
        const img = el.closest('.fld').querySelector('.img-preview');
        if (value) img.src = value;
      }
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  });

  document.querySelectorAll('[data-list-add]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const path = btn.dataset.listAdd;
      const list = getPath(block, path) ?? [];
      const fields = JSON.parse(btn.parentElement.querySelector('.list-editor').dataset.itemFields);
      const item = {};
      fields.forEach((f) => { item[f.key] = f.defaultValue ?? (f.type === 'number' ? 0 : f.type === 'toggle' ? false : ''); });
      list.push(item);
      setPath(block, path, list);
      renderInspector();
      refreshPreview();
    })
  );
  document.querySelectorAll('[data-list-remove]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const path = btn.dataset.listRemove;
      const idx = Number(btn.dataset.index);
      const list = getPath(block, path) ?? [];
      list.splice(idx, 1);
      setPath(block, path, list);
      renderInspector();
      refreshPreview();
    })
  );
}

/* ---------------- 数据变量 Tab ---------------- */
function renderDataEditor() {
  const box = $('#inspector');
  const tpl = currentTemplate();
  const vars = tpl.variables ?? [];
  const allKeys = new Set([...Object.keys(state.data), ...vars.map((v) => v.key)]);
  box.innerHTML = `
    <div class="inspector-head"><span class="block-icon">🔤</span><div><strong>模板变量数据</strong><small>模拟后端/用户数据，实时注入邮件</small></div></div>
    <div class="inspector-body">
      ${[...allKeys].map((key) => {
        const meta = vars.find((v) => v.key === key);
        const val = state.data[key] ?? '';
        if (meta?.type === 'number') {
          return `<label class="fld"><span>${meta.label ?? key} <code>{{${key}}}</code></span>
            <input type="number" data-var-key="${key}" value="${escapeAttr(val)}"/></label>`;
        }
        return `<label class="fld"><span>${meta?.label ?? key} <code>{{${key}}}</code>${meta?.required ? ' <em class="req">*</em>' : ''}</span>
          <textarea rows="2" data-var-key="${key}">${escapeAttr(val)}</textarea></label>`;
      }).join('')}
      <button class="btn primary block-btn" id="applyData">应用并刷新</button>
      <button class="btn ghost block-btn" id="exportJson">导出文档 JSON</button>
    </div>`;
  box.querySelectorAll('[data-var-key]').forEach((el) =>
    el.addEventListener('input', () => { state.data[el.dataset.varKey] = el.value; refreshPreview(); })
  );
  $('#applyData').addEventListener('click', () => { refreshPreview(); toast('✅ 数据已应用'); });
  $('#exportJson').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ templateId: state.templateId, document: state.doc, data: state.data }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${state.templateId}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  });
}

/* ---------------- 文档操作 ---------------- */
function addBlock(type) {
  const def = mf.registry.get(type);
  const id = `b_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  state.doc.blocks.push({ id, type, props: structuredClone(def.defaultProps ?? {}) });
  state.selectedBlockId = id;
  renderInspector();
  refreshPreview();
  toast(`已添加「${def.label}」`);
}
function removeBlock(id) {
  const i = state.doc.blocks.findIndex((b) => b.id === id);
  if (i >= 0) state.doc.blocks.splice(i, 1);
  state.selectedBlockId = null;
  renderInspector();
  refreshPreview();
}
function removeSelected() { if (state.selectedBlockId) removeBlock(state.selectedBlockId); }
function moveBlock(dir) {
  const i = state.doc.blocks.findIndex((b) => b.id === state.selectedBlockId);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= state.doc.blocks.length) return;
  const [b] = state.doc.blocks.splice(i, 1);
  state.doc.blocks.splice(j, 0, b);
  renderInspector();
  refreshPreview();
}

/* 顶部主题行局部更新（避免输入时整树重绘导致失焦） */
function updateSubjectOnly() {
  const sub = $('#subjectLine b');
  if (sub) sub.textContent = renderResult().subject;
}

/* ---------------- 路径工具 ---------------- */
function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);
}
function setPath(root, path, value) {
  const keys = path.split('.');
  let o = root;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    if (o[k] == null || typeof o[k] !== 'object') o[k] = /^\d+$/.test(keys[i + 1]) ? [] : {};
    o = o[k];
  }
  o[keys[keys.length - 1]] = value;
}
function escapeAttr(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* ---------------- Tab 切换时挂载数据面板 ---------------- */
const origRenderShell = renderShell;
document.addEventListener('click', (e) => {
  const tab = e.target.closest('.tab[data-tab="data"]');
  if (tab) setTimeout(renderDataEditor, 0);
});

/* ---------------- 启动 ---------------- */
state.data = defaultDataFor(mf.templates[0]);
renderShell();
