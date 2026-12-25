import React, { useMemo, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MailEmail, MailForge } from 'tether-mail-react';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';
import './styles.css';

const mf = new MailForge({ plugins: [ecommercePlugin] });

function buildDefaultData(tpl) {
  const data = { user_name: '张三', brand_name: 'MailForge', action_url: 'https://example.com/action' };
  for (const v of tpl.variables ?? []) {
    if (v.defaultValue !== undefined && data[v.key] === undefined) data[v.key] = v.defaultValue;
  }
  const json = JSON.stringify(tpl.document);
  const re = /\{\{\s*([\w.]+)\s*\}\}/g;
  let m;
  while ((m = re.exec(json))) {
    const key = m[1].split('.')[0];
    if (data[key] === undefined) data[key] = '';
  }
  return data;
}

const CATS = { transactional: '事务', marketing: '营销', ecommerce: '电商', notification: '通知', lifecycle: '生命周期' };

function App() {
  const [templateId, setTemplateId] = useState(mf.templates[0].id);
  const tpl = useMemo(() => mf.templates.find((t) => t.id === templateId), [templateId]);
  const [doc, setDoc] = useState(() => structuredClone(tpl.document));
  const [data, setData] = useState(() => buildDefaultData(tpl));
  const [device, setDevice] = useState('desktop');
  const [tab, setTab] = useState('preview');
  const [toast, setToast] = useState('');

  useEffect(() => {
    const t = mf.templates.find((x) => x.id === templateId);
    setDoc(structuredClone(t.document));
    setData(buildDefaultData(t));
  }, [templateId]);

  const result = useMemo(() => mf.render(doc, { data }), [doc, data]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2000);
  };

  const copyHtml = async () => {
    await navigator.clipboard.writeText(result.html);
    showToast('✅ HTML 已复制到剪贴板');
  };

  const download = () => {
    const blob = new Blob([result.html], { type: 'text/html;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${tpl.id}.html`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const setVar = (key, value) => setData((d) => ({ ...d, [key]: value }));
  const setTheme = (patch) => setDoc((d) => ({ ...d, theme: { ...d.theme, ...patch } }));

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="logo">M</div>
          <div>
            <div className="name">MailForge <span className="badge">React 18</span></div>
            <div className="sub">&lt;MailEmail /&gt; 声明式渲染 · SSR renderEmail · 插件生态</div>
          </div>
        </div>
        <div className="actions">
          <div className="seg">
            <button className={device === 'desktop' ? 'on' : ''} onClick={() => setDevice('desktop')}>🖥️</button>
            <button className={device === 'mobile' ? 'on' : ''} onClick={() => setDevice('mobile')}>📱</button>
          </div>
          <button className="btn ghost" onClick={copyHtml}>复制 HTML</button>
          <button className="btn primary" onClick={download}>导出 HTML</button>
        </div>
      </header>

      <div className="layout">
        <aside className="side">
          <div className="panel-title">📨 模板（{mf.templates.length}）</div>
          <div className="tpl-list">
            {mf.templates.map((t) => (
              <button key={t.id} className={`tpl ${t.id === templateId ? 'active' : ''}`} onClick={() => setTemplateId(t.id)}>
                <span className="dotc" style={{ background: t.document.theme.brand }} />
                <span><b>{t.name}</b><small>{CATS[t.category] ?? t.category}{t.source === 'plugin-ecommerce' ? ' · 🧩插件' : ''}</small></span>
              </button>
            ))}
          </div>

          <div className="panel-title mt">🎨 主题令牌</div>
          <div className="theme">
            {[
              ['brand', '主色'], ['surface', '卡片'], ['page', '底色'], ['text', '文字'], ['muted', '次要'], ['border', '描边']
            ].map(([k, label]) => (
              <label key={k} className="tc">
                <input type="color" value={toHex(doc.theme[k])} onChange={(e) => setTheme({ [k]: e.target.value })} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <label className="range">圆角 {doc.theme.radius}px
            <input type="range" min="0" max="28" value={doc.theme.radius}
              onChange={(e) => setTheme({ radius: Number(e.target.value) })} />
          </label>
        </aside>

        <main className="stage">
          <div className="tabs">
            {[['preview', '📧 预览'], ['data', '🔤 变量'], ['code', '</> HTML'], ['text', '📄 纯文本']].map(([k, label]) => (
              <button key={k} className={`tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{label}</button>
            ))}
          </div>
          <div className="subject">主题：<b>{result.subject}</b></div>

          {tab === 'preview' && (
            <div className={`preview ${device}`}>
              {/* 核心 React 组件：iframe 沙箱隔离完整邮件文档 */}
              <MailEmail document={doc} data={data} iframe title={result.subject} />
            </div>
          )}
          {tab === 'data' && (
            <div className="data-panel">
              <p className="hint">修改下方数据，预览通过 <code>{'<MailEmail data={...} />'}</code> 实时更新：</p>
              {Array.from(new Set([...(tpl.variables ?? []).map((v) => v.key), ...Object.keys(data)])).map((key) => {
                const meta = (tpl.variables ?? []).find((v) => v.key === key);
                return (
                  <label key={key} className="field">
                    <span>{meta?.label ?? key} <code>{`{{${key}}}`}</code></span>
                    <textarea rows="2" value={data[key] ?? ''} onChange={(e) => setVar(key, e.target.value)} />
                  </label>
                );
              })}
            </div>
          )}
          {tab === 'code' && <pre className="code">{result.html}</pre>}
          {tab === 'text' && <pre className="code">{result.text}</pre>}
        </main>
      </div>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function toHex(c) {
  return /^#[0-9a-f]{6}$/i.test(c ?? '') ? c : '#000000';
}

createRoot(document.getElementById('root')).render(<App />);
