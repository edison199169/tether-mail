import { createApp, reactive, ref, computed, watch } from 'vue';
import { MailForge, MailEmail, renderEmail } from 'tether-mail-vue';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';
import './styles.css';

const mf = new MailForge({ plugins: [ecommercePlugin] });

function buildDefaultData(tpl) {
  const data = { user_name: '小明', brand_name: 'MailForge', action_url: 'https://example.com/action' };
  for (const v of tpl.variables ?? []) {
    if (v.defaultValue !== undefined && data[v.key] === undefined) data[v.key] = v.defaultValue;
  }
  const re = /\{\{\s*([\w.]+)\s*\}\}/g;
  const json = JSON.stringify(tpl.document);
  let m;
  while ((m = re.exec(json))) {
    const key = m[1].split('.')[0];
    if (data[key] === undefined) data[key] = '';
  }
  return data;
}

const CATS = { transactional: '事务', marketing: '营销', ecommerce: '电商', notification: '通知', lifecycle: '生命周期' };

const App = {
  components: { MailEmail },
  setup() {
    const templateId = ref(mf.templates[0].id);
    const tpl = computed(() => mf.templates.find((t) => t.id === templateId.value));
    const doc = ref(structuredClone(tpl.value.document));
    const data = reactive(buildDefaultData(tpl.value));
    const device = ref('desktop');
    const tab = ref('preview');
    const toast = ref('');
    let toastTimer;

    watch(templateId, (id) => {
      const t = mf.templates.find((x) => x.id === id);
      doc.value = structuredClone(t.document);
      const d = buildDefaultData(t);
      Object.keys(data).forEach((k) => delete data[k]);
      Object.assign(data, d);
    });

    const result = computed(() => mf.render(doc.value, { data }));
    const varKeys = computed(() => Array.from(new Set([...(tpl.value.variables ?? []).map((v) => v.key), ...Object.keys(data)])));
    const varMeta = (key) => (tpl.value.variables ?? []).find((v) => v.key === key);

    function flash(msg) {
      toast.value = msg;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => (toast.value = ''), 2000);
    }
    async function copyHtml() {
      await navigator.clipboard.writeText(result.value.html);
      flash('✅ HTML 已复制');
    }
    function download() {
      const blob = new Blob([result.value.html], { type: 'text/html;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${tpl.value.id}.html`;
      a.click();
      URL.revokeObjectURL(a.href);
    }
    function setTheme(key, value) {
      doc.value.theme = { ...doc.value.theme, [key]: value };
    }
    function toHex(c) {
      return /^#[0-9a-f]{6}$/i.test(c ?? '') ? c : '#000000';
    }

    return { mf, templateId, tpl, doc, data, device, tab, toast, result, varKeys, varMeta, CATS, copyHtml, download, setTheme, toHex };
  },
  template: `
  <div class="app">
    <header class="topbar">
      <div class="brand">
        <div class="logo">M</div>
        <div>
          <div class="name">MailForge <span class="badge">Vue 3</span></div>
          <div class="sub">&lt;MailEmail /&gt; 组件 · app.use(MailForgeVue) · 响应式数据驱动</div>
        </div>
      </div>
      <div class="actions">
        <div class="seg">
          <button :class="{on: device==='desktop'}" @click="device='desktop'">🖥️</button>
          <button :class="{on: device==='mobile'}" @click="device='mobile'">📱</button>
        </div>
        <button class="btn ghost" @click="copyHtml">复制 HTML</button>
        <button class="btn primary" @click="download">导出 HTML</button>
      </div>
    </header>

    <div class="layout">
      <aside class="side">
        <div class="panel-title">📨 模板（{{ mf.templates.length }}）</div>
        <div class="tpl-list">
          <button v-for="t in mf.templates" :key="t.id" class="tpl" :class="{active: t.id===templateId}" @click="templateId=t.id">
            <span class="dotc" :style="{background: t.document.theme.brand}"></span>
            <span><b>{{ t.name }}</b><small>{{ CATS[t.category] ?? t.category }}{{ t.source==='plugin-ecommerce' ? ' · 🧩插件' : '' }}</small></span>
          </button>
        </div>

        <div class="panel-title mt">🎨 主题令牌</div>
        <div class="theme">
          <label class="tc" v-for="k in [['brand','主色'],['surface','卡片'],['page','底色'],['text','文字'],['muted','次要'],['border','描边']]" :key="k[0]">
            <input type="color" :value="toHex(doc.theme[k[0]])" @input="setTheme(k[0], $event.target.value)" />
            <span>{{ k[1] }}</span>
          </label>
        </div>
        <label class="range">圆角 {{ doc.theme.radius }}px
          <input type="range" min="0" max="28" :value="doc.theme.radius" @input="setTheme('radius', Number($event.target.value))" />
        </label>
      </aside>

      <main class="stage">
        <div class="tabs">
          <button class="tab" :class="{active: tab==='preview'}" @click="tab='preview'">📧 预览</button>
          <button class="tab" :class="{active: tab==='data'}" @click="tab='data'">🔤 变量</button>
          <button class="tab" :class="{active: tab==='code'}" @click="tab='code'">&lt;/&gt; HTML</button>
          <button class="tab" :class="{active: tab==='text'}" @click="tab='text'">📄 纯文本</button>
        </div>
        <div class="subject">主题：<b>{{ result.subject }}</b></div>

        <div v-if="tab==='preview'" class="preview" :class="device">
          <MailEmail :document="doc" :data="data" iframe :title="result.subject" />
        </div>

        <div v-else-if="tab==='data'" class="data-panel">
          <p class="hint">修改数据，<code>&lt;MailEmail :data="data" /&gt;</code> 会响应式重新渲染：</p>
          <label class="field" v-for="key in varKeys" :key="key">
            <span>{{ varMeta(key)?.label ?? key }} <code>{{ '{{' + key + '}}' }}</code></span>
            <textarea rows="2" v-model="data[key]"></textarea>
          </label>
        </div>

        <pre v-else-if="tab==='code'" class="code">{{ result.html }}</pre>
        <pre v-else class="code">{{ result.text }}</pre>
      </main>
    </div>

    <transition name="fade">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </transition>
  </div>`
};

createApp(App).mount('#app');

// 同时演示 SSR 风格的纯函数导出（在浏览器控制台可用）
window.MailForgeSSR = { renderEmail };
