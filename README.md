# MailForge · 可自定义的精美邮件模板引擎

> 一套 JSON 文档驱动、框架无关的邮件模板系统：**主题令牌 + 内容块 DSL + 邮件兼容 HTML + 变量插值 + 插件生态**，同时提供 **React / Vue / 无框架** 适配、三个可运行 Demo，以及一个在 **Gmail 撰写窗口一键插入模板** 的 Chrome MV3 扩展。

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D20-brightgreen.svg)]()
[![Tests](https://img.shields.io/badge/tests-9%20passed-success.svg)]()

> **命名说明**：产品/引擎代号为 **MailForge**（代码中的 `MailForge` 类、Chrome 扩展品牌名）；GitHub 仓库与 npm 发行包使用 **Tether Mail / `tether-mail-*`** 命名（仓库 [edison199169/tether-mail](https://github.com/edison199169/tether-mail)）。二者是同一个项目。

---

## ✨ 特性

- **精美且兼容**：全部输出 `<table role="presentation">` 布局 + 全内联样式 + bulletproof 按钮 + MSO 条件注释 + 移动端响应式堆叠，兼容 Gmail / Outlook / Apple Mail 等主流客户端。
- **8 套开箱模板 + 1 套电商插件模板**：账号验证、找回密码、欢迎引导、周刊资讯、订单确认、限时大促、产品通知、活动邀请、弃购挽回。
- **13 个内置内容块**：`header / hero / heading / paragraph / button / image / divider / spacer / features / cards / social / footer / html`，外加电商插件的 `order-summary / product-grid`。
- **可视化配制**：每个块自带字段 Schema（`text / textarea / richtext / url / image / color / number / select / align / toggle / list / json`），自动生成属性面板，Demo 与 Chrome 扩展共用同一套 Schema。
- **主题令牌**：品牌色、页面/卡片底色、圆角、字体栈、内容宽度一处修改全局生效；内置 `light / dark / sunset / ocean / mono / noir / corporate / fresh` 8 组预设。
- **安全模板变量**：`{{key}}` 默认 HTML 转义，支持 `a.b` 嵌套路径与 `{{#items}}…{{/items}}` 循环；URL 拦截 `javascript:` / `data:` / `vbscript:` 危险协议。
- **框架无关**：核心是纯 TypeScript 库；React、Vue 3 组件封装，也可在 Node、浏览器、非框架页面直接使用。
- **插件化**：通过 `MailForgePlugin` 分发自定义块、模板与主题，电商插件就是官方样板。
- **Gmail 扩展**：Manifest V3，Shadow DOM 面板（模板列表 / 变量表单 / 实时预览 / 一键插入），品牌设置通过 `chrome.storage.sync` 同步。

## 🗺 架构总览

```mermaid
flowchart TB
    subgraph Core["tether-mail-core（框架无关渲染引擎）"]
        T[主题令牌 Theme] --> R[renderDocument 邮件 HTML 骨架]
        D[EmailDocument 块 DSL] --> REG[BlockRegistry]
        REG --> B[13 内置块]
        REG --> P[插件块]
        I[变量插值 / 转义 / 循环] --> R
        B --> R
        P --> R
        R --> H[html + text + subject]
    end

    PLG[tether-mail-plugin-ecommerce<br/>2 块 + 弃购模板] --> REG

    H --> R1[tether-mail-react<br/>MailEmail / MailBlock / SSR]
    H --> V1[tether-mail-vue<br/>MailEmail / MailBlock / 插件]
    H --> W[无框架 Vanilla Demo<br/>可视化工作台]
    H --> E[Chrome MV3 扩展<br/>Gmail 插入]
```

**Monorepo 结构（npm workspaces）**

```text
Email Lib/
├─ packages/
│  ├─ core/                 # tether-mail-core 渲染引擎、块、模板、主题、插件契约
│  ├─ plugin-ecommerce/     # tether-mail-plugin-ecommerce 电商插件（官方插件样板）
│  ├─ react/                # tether-mail-react React 17/18 适配
│  └─ vue/                  # tether-mail-vue Vue 3 适配
├─ demos/
│  ├─ vanilla/              # 无框架可视化邮件工作台（端口 4180，功能最全）
│  ├─ react/                # React 版 Demo（4181）
│  └─ vue/                  # Vue 版 Demo（4182）
├─ extension/               # Chrome Manifest V3 扩展（Gmail 助手）
│  ├─ manifest.json
│  ├─ background.js         # Service Worker：默认设置 / 注入兜底 / 消息中转
│  ├─ content/content.js    # Shadow DOM 面板 + Gmail 写入
│  ├─ popup/                # 工具栏弹窗（状态检测 / 打开面板）
│  ├─ options/              # 品牌设置页（storage.sync）
│  ├─ icons/  _locales/  lib/mailforge.js
├─ scripts/                 # 扩展 bundle / 图标生成脚本
└─ tests/core.test.ts       # Vitest 契约与回归测试（9 用例）
```

## 🚀 快速开始

环境要求 **Node.js ≥ 20**（开发使用 npm workspaces）。

```bash
# 1. 安装全部依赖
npm install

# 2. 构建四个库（core / 电商插件 / react / vue），并同步扩展 bundle
npm run build:libs

# 3. 运行测试
npm test

# 4. 启动任意 Demo（先确保执行过 build:libs，Demo 通过 dist 消费库）
npm run dev:vanilla   # http://127.0.0.1:4180  可视化工作台（推荐先玩这个）
npm run dev:react     # http://127.0.0.1:4181
npm run dev:vue       # http://127.0.0.1:4182
```

其他常用命令：

| 命令 | 作用 |
| --- | --- |
| `npm run build` | 构建所有库 + 三个 Demo |
| `npm run build:demos` | 仅构建三个 Demo 到各自 `dist/` |
| `npm test` / `npm run test:watch` | 单次 / 监听模式运行 Vitest |
| `npm run preview:vanilla`（react/vue） | 预览 Demo 的生产构建 |
| `node scripts/sync-extension-lib.mjs` | 单独重新打包扩展用的 `extension/lib/mailforge.js` |

> ⚠️ **修改 core / 插件源码后**，由于 workspace 包的 `exports` 指向 `dist`，需要重新执行 `npm run build:libs`（或对应包的 `npm run build -w tether-mail-core`），测试与 Demo 才能看到改动。

## 📦 在自己的项目中使用

包已发布到 npm（无 scope 命名，与仓库 [edison199169/tether-mail](https://github.com/edison199169/tether-mail) 一致）；在本 monorepo 内则通过 npm workspaces 直接软链：

```bash
npm install tether-mail-core
# 可选框架适配
npm install tether-mail-react      # React 17/18
npm install tether-mail-vue        # Vue 3
# 可选电商插件
npm install tether-mail-plugin-ecommerce
```

也可安装聚合包 `tether-mail`（包含本仓库全部源码与扩展资源）。各包之间的依赖关系：`tether-mail-react` / `tether-mail-vue` / `tether-mail-plugin-ecommerce` 都依赖 `tether-mail-core`。

### 1. 纯 TypeScript / Node / 任意框架

```ts
import { MailForge, builtinTemplates } from 'tether-mail-core';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';

// 推荐：实例化一次，注册插件（自定义块 + 插件模板）
const mf = new MailForge({ plugins: [ecommercePlugin] });

// 方式 A：按模板 id 渲染内置/插件模板，并注入数据
const result = mf.renderTemplate('auth-verify', {
  data: {
    brand_name: 'Acme',
    user_name: '小明',
    code: '483920',
    action_url: 'https://acme.com/verify?token=xxx',
    support_email: 'help@acme.com'
  },
  unsubscribeUrl: 'https://acme.com/unsubscribe?u=1' // 可选
});

result.html;    // 完整、内联样式、邮件客户端兼容的 HTML（含 DOCTYPE 与 MSO 条件注释）
result.text;    // 自动生成的纯文本版本
result.subject; // 插值后的邮件主题

// 方式 B：一步渲染任意 EmailDocument
import { renderEmail } from 'tether-mail-core';
const { html } = renderEmail(myDocument, { data: { name: 'Ada' }, minify: true });
```

### 2. React

```tsx
import { MailEmail } from 'tether-mail-react';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';

export function VerifyEmail({ doc, data }) {
  return (
    <>
      {/* 直接内联渲染（适合后端 SSR 输出邮件 HTML） */}
      <MailEmail document={doc} data={data} plugins={[ecommercePlugin]} />

      {/* 或用沙箱 iframe 预览，样式与宿主应用完全隔离 */}
      <MailEmail document={doc} data={data} iframe title="邮件预览" style={{ minHeight: 720 }} />
    </>
  );
}
```

SSR / 只取 HTML 字符串：

```tsx
import { renderEmail } from 'tether-mail-react';
const { html, text } = renderEmail(doc, { data });
```

React 包还导出邮件原语组件 `HtmlBlock / Row / Column / EmailTable / MailButton` 与 `BlockRenderer`，便于在 React 中搭建自定义块渲染器。

### 3. Vue 3

```vue
<script setup>
import { MailEmail } from 'tether-mail-vue';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';

const doc = /* EmailDocument */;
const data = { user_name: '小明' };
</script>

<template>
  <MailEmail :document="doc" :data="data" :plugins="[ecommercePlugin]" iframe />
</template>
```

全局安装（注入注册表，供 `MailBlock` 使用）：

```ts
import { createApp } from 'vue';
import { MailForgeVue } from 'tether-mail-vue';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';
import App from './App.vue';

createApp(App)
  .use(MailForgeVue, { plugins: [ecommercePlugin] })
  .mount('#app');
```

### 4. 非框架页面（浏览器 CDN / 原生 JS）

扩展使用的 IIFE bundle 也可以直接在普通网页中通过 `<script>` 引入（由 `scripts/sync-extension-lib.mjs` 产出）：

```html
<script src="./mailforge.js"></script>
<script>
  const mf = new window.MailForge.MailForge({
    plugins: [window.MailForge.ecommercePlugin]
  });
  const { html } = mf.renderTemplate('marketing-newsletter', { data: { /* ... */ } });
  document.getElementById('preview').srcdoc = html; // 建议放入 iframe 隔离样式
</script>
```

## 🧱 核心概念

### EmailDocument：一切皆 JSON

```ts
interface EmailDocument {
  version: 1;
  subject: string;            // 支持 {{var}}
  preheader?: string;         // 收件箱预览文案（隐藏文本）
  theme: EmailTheme;          // 主题令牌
  blocks: EmailBlock[];        // 有序内容块
  variables?: Record<string, unknown>;
}

interface EmailBlock {
  id: string;                 // 文档内唯一，编辑器选中/排序用
  type: string;               // 内置块或插件块 type
  props?: Record<string, any>;
}
```

### 主题令牌（EmailTheme）

| 键 | 含义 |
| --- | --- |
| `brand` / `brandContrast` | 品牌主色 / 主色上的文字色 |
| `page` / `surface` | 页面底色 / 卡片底色 |
| `text` / `muted` / `border` | 正文 / 次要文字 / 描边色 |
| `radius` | 圆角（像素，width/height 属性 + style 双写兼容 Outlook） |
| `fontFamily` | 邮件安全字体栈 |
| `contentWidth` | 内容最大宽度（默认 600） |

```ts
import { themes } from 'tether-mail-core';
const myTheme = { ...themes.ocean, brand: '#0ea5e9', radius: 18 };
```

### 变量语法

- `{{key}}`：HTML 转义输出；`{{a.b}}` 读取嵌套路径；未命中渲染为空串。
- `{{#items}} ... {{/items}}`：数组循环，块内以当前元素为上下文。
- `{{{rawHtml}}}` 不提供——所有输出默认转义；确实需要原生 HTML 时使用受控的 `html` 块（仅限受信任内容）。
- 链接经过 `url()` 守卫，`javascript:` / `data:` / `vbscript:` 协议会被置为 `#`。

### 内置模板与块清单

**模板 id（稳定契约，请勿随意改名）**

| id | 名称 | 分类 |
| --- | --- | --- |
| `auth-verify` | 账号验证 · 验证码 | transactional |
| `auth-reset-password` | 找回密码 · 重置链接 | transactional |
| `lifecycle-welcome` | 新用户欢迎 · 新手引导 | lifecycle |
| `marketing-newsletter` | 精选周刊 · 内容资讯 | marketing |
| `ecommerce-order-confirmed` | 订单确认 · 电商收据 | ecommerce |
| `marketing-flash-sale` | 大促闪购 · 限时优惠 | marketing |
| `notification-product-update` | 产品通知 · 动态提醒 | notification |
| `lifecycle-event-invite` | 活动邀请 · 峰会/直播 | lifecycle |
| `ecommerce-abandoned-cart` | 弃购挽回（**电商插件**） | ecommerce |

**内置块 type**：`header` `hero` `heading` `paragraph` `button` `image` `divider` `spacer` `features` `cards` `social` `footer` `html`
**电商插件块 type**：`order-summary`（订单明细行 + 合计）、`product-grid`（商品推荐网格）。

## 🔌 插件开发

插件是一个对象，可以携带自定义块、模板、主题与安装钩子。完整范例见 [`packages/plugin-ecommerce/src/index.ts`](./packages/plugin-ecommerce/src/index.ts)。

```ts
import type { MailForgePlugin, BlockDefinition } from 'tether-mail-core';

const countdownBlock: BlockDefinition<{ title: string; seconds: number }> = {
  type: 'countdown',
  label: '倒计时',
  icon: '⏱',
  category: 'content',
  defaultProps: { title: '距离结束还有', seconds: 86400 },
  // fields 会被 Vanilla Demo 与 Chrome 扩展自动渲染成编辑表单
  fields: [
    { key: 'title', label: '标题', type: 'text' },
    { key: 'seconds', label: '秒数', type: 'number', min: 0 }
  ],
  render: (props, ctx) => `
    <tr><td align="center" style="padding:24px;">
      <div style="font:700 28px ${ctx.theme.fontFamily};color:${ctx.theme.brand};">
        ${ctx.esc(props.title)}：${props.seconds}s
      </div>
    </td></tr>`,
  toText: (props) => `${props.title}：${props.seconds}s`
};

export const myPlugin: MailForgePlugin = {
  name: 'my-plugin',
  version: '1.0.0',
  blocks: [countdownBlock],
  templates: [
    /* 可用 createTemplate({ id, name, category, document }) 构造 */
  ],
  install(registry) {
    // 也可以在这里用 registry.register(...) 做条件注册
  }
};
```

使用：

```ts
const mf = new MailForge({ plugins: [myPlugin] });
mf.registry.get('countdown');      // 已注册
mf.templates.find(t => t.source);  // 插件模板排在内置模板之前
```

### 自定义模板

```ts
import { createTemplate, createDocument, block, themes } from 'tether-mail-core';

const tpl = createTemplate({
  id: 'my-welcome',
  name: '我的欢迎邮件',
  category: 'lifecycle',
  description: '品牌专属欢迎序列第一封',
  document: createDocument({
    subject: '欢迎加入，{{user_name}}！',
    preheader: '三步快速上手',
    theme: { ...themes.light, brand: '#7c3aed' },
    blocks: [
      block('header', { logoText: 'Acme' }),
      block('hero', { title: '你好，{{user_name}} 👋', subtitle: '一分钟完成入门' }),
      block('button', { label: '立即开始', href: '{{action_url}}' }),
      block('footer', { company: 'Acme Inc.', unsubscribeUrl: '{{unsubscribe_url}}' })
    ]
  }),
  variables: [
    { key: 'user_name', label: '用户名', type: 'text', required: true },
    { key: 'action_url', label: '行动链接', type: 'url', required: true }
  ]
});

const { html } = new MailForge({ templates: [tpl] }).renderTemplate('my-welcome', { data });
```

## 🧩 Chrome 扩展：Gmail 模板助手

### 以「已解压的扩展程序」加载

1. 先构建扩展依赖的 bundle（仓库中已附产物；改动 core/plugin 后需重跑）：
   ```bash
   npm install
   npm run build:libs   # 末尾会自动执行 scripts/sync-extension-lib.mjs
   ```
2. 打开 Chrome，地址栏进入 `chrome://extensions`。
3. 打开右上角 **开发者模式**。
4. 点击 **加载已解压的扩展程序**，选择本仓库的 **`extension/`** 目录。
5. （可选）安装后会自动打开选项页，填写默认品牌名、称呼与收藏模板；设置保存在 `chrome.storage.sync`。

### 在 Gmail 中使用

1. 打开 [Gmail](https://mail.google.com/mail/u/0/#inbox)，点击 **撰写**。
2. 撰写窗口右下角出现渐变 **M** 悬浮按钮，点击打开 MailForge 面板；也可以点击工具栏的扩展图标 → **在 Gmail 中打开模板面板**。
3. 左侧按分类选择模板（含电商插件模板），中间填写变量并查看实时预览（iframe 沙箱）。
4. 点击 **插入到邮件**：扩展优先通过 `DataTransfer` + `ClipboardEvent('paste')` 把富文本写入 Gmail 编辑器，失败时自动用 `execCommand('insertHTML')` 兜底；模板带主题时会同步填充主题输入框。
5. 插入后可继续在 Gmail 中自由编辑，然后正常发送。

### 扩展组成与权限说明

| 文件 | 职责 |
| --- | --- |
| [`extension/manifest.json`](./extension/manifest.json) | MV3 清单；仅申请 `storage / activeTab / scripting / clipboardWrite`，主机权限限定 `mail.google.com` 与 `inbox.google.com` |
| `extension/content/content.js` | Shadow DOM 悬浮按钮、模板面板、变量表单、预览与 Gmail 写入；监听 `MF_OPEN_PANEL / MF_PING` |
| `extension/background.js` | 首次安装写入默认设置并打开选项页；消息中转与 content script 注入兜底 |
| `extension/popup/` | 工具栏弹窗：检测当前标签页是否为 Gmail、探测 content script、一键打开面板 |
| `extension/options/` | 品牌名 / 默认称呼 / 收藏模板设置 |
| `extension/lib/mailforge.js` | esbuild 打包的 IIFE（core 全量导出 + 电商插件），由脚本生成，**不要手改** |

> 扩展安装或更新后，**已经打开的 Gmail 标签页需要刷新一次**，content script 才会注入；popup 与 background 也提供了程序化注入兜底。
>
> Gmail 的 DOM 结构可能随其改版而变化；写入逻辑带有 paste 事件与 `insertHTML` 双兜底，但若 Gmail 再次大改编辑器，可能需要更新 [`content.js`](./extension/content/content.js) 中的选择器（`div[contenteditable][g_editable]`、`input[name="subjectbox"]`）。

## 🧪 测试与质量

```bash
npm test
```

[`tests/core.test.ts`](./tests/core.test.ts) 覆盖：变量插值 / HTML 转义 / 循环、8 套内置模板全部可渲染且包含 `<!DOCTYPE`、`<table>` 与响应式 CSS、渲染选项注入、电商插件块与模板注册、未注册块的兜底注释、XSS 危险协议与脚本转义等。

库使用 TypeScript 严格模式（继承 [`tsconfig.base.json`](./tsconfig.base.json)），通过 tsup 输出 ESM + CJS + `.d.ts`；Demo 使用 Vite 6 构建，三个 Demo 的生产构建均通过。

## 🚀 CI / CD 与发布

仓库使用 GitHub Actions（[`.github/workflows/`](./.github/workflows/)）：

- **CI**（`ci.yml`）：向 `main` 推送或提 PR 时，在 Node 20 / 22 矩阵上执行 `npm ci → build:libs → test → build:demos → npm pack` 校验。
- **Release**（`release.yml`）：推送 `v*` 语义化 tag 时自动：
  1. 校验 tag 版本与全部发布包的 `version` 一致（`scripts/check-versions.mjs`）；
  2. 构建库、跑测试、构建 Demo；
  3. 打包 Chrome 扩展为 zip（`scripts/pack-extension.mjs`）；
  4. 按 `core → plugin-ecommerce / react / vue → 聚合包 tether-mail` 的拓扑顺序发布到 npm，已存在的版本自动跳过，可安全重跑（`scripts/publish-packages.mjs`）；
  5. 创建 GitHub Release 并附加扩展 zip。

仓库需在 **Settings → Secrets and variables → Actions** 配置 `NPM_TOKEN`（拥有发布权限的 npm Automation/Publish token；亦兼容名为 `NPM_TOKENS` 的 secret）。

发布新版本：

```bash
# 1. 统一修改 5 个可发布包的 version（根包与 packages/*），更新 CHANGELOG
# 2. 提交并打 tag
git commit -am "chore(release): v1.1.0"
git tag -a v1.1.0 -m "Tether Mail v1.1.0"
git push origin main && git push origin v1.1.0
# 3. Release workflow 自动构建、发布 npm 并创建 GitHub Release
```

> 提示：npm 对新账号的部分新包可能先返回 `0.0.0-stage` 占位（“awaiting a staged release”），真实版本通常在数分钟内处理完成，属正常审核/传播延迟，无需重复发布。

## 🎨 Demo 导览

- **Vanilla 工作台**（`demos/vanilla`，4180）：功能最全——模板网格、桌面/手机预览、Schema 驱动的全字段检查器（含 list 嵌套增删）、主题色板与圆角/宽度调节、块选中/上移/下移/删除/新增、变量数据编辑、HTML/纯文本视图、复制 HTML、导出 JSON/HTML、跳转 Gmail。
- **React Demo**（`demos/react`，4181）：演示 `<MailEmail iframe>`、模板列表、主题令牌切换、变量编辑与代码视图。
- **Vue Demo**（`demos/vue`，4182）：演示 Vue 3 响应式表单驱动 `<MailEmail>` 与 SSR `renderEmail` 文本输出。

## 📐 邮件兼容性与安全模型

- 使用 table 布局、固定 `width` 属性与内联 style 双写、VML/bulletproof 按钮、MSO 条件注释、`@media (max-width: 640px)` 下的 `.mf-card-cell / .mf-feature-cell { display:block; width:100% }` 堆叠、隐藏 preheader 文本与 `color-scheme: light`。
- 所有动态变量默认 HTML 转义；URL 协议白名单；预览统一使用 `sandbox=""` 的 iframe；扩展面板位于 open Shadow DOM 中，与 Gmail 样式双向隔离。
- 扩展不收集、不上传任何邮件内容；品牌设置仅保存在本地浏览器的 `chrome.storage.sync`（由 Chrome 同步）。

## 🗺 路线图

- [ ] 更多邮件客户端的可视化截图回归（Litmus / Playwright 邮件预览）
- [ ] 模板 JSON 的导入 / 导出与 CLI 渲染（`mailforge render tpl.json`）
- [ ] 更多插件：倒计时、评价星级、日历邀请（`.ics`）、AMP 邮件组件
- [ ] 拖拽式块排序画布与撤销/重做
- [x] 发布 `tether-mail-core / -react / -vue / -plugin-ecommerce` 到 npm（v1.0.0）并补充各包独立 README

## 📄 License

[MIT © MailForge Contributors](./LICENSE)
