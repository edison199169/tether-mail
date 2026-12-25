# tether-mail-core

框架无关的精美 HTML 邮件模板引擎：主题令牌 + 内容块 DSL + 邮件客户端兼容渲染 + 变量插值 + 插件体系。

- 13 个内置块、8 套精美模板、8 组主题预设
- table 布局 / 内联样式 / bulletproof 按钮 / MSO 条件注释 / 响应式堆叠
- `{{var}}` 转义插值、`{{#list}}…{{/list}}` 循环、URL 协议守卫
- ESM + CJS + TypeScript 类型声明

## 安装

```bash
npm install tether-mail-core
```

## 快速使用

```ts
import { MailForge, renderEmail, builtinTemplates } from 'tether-mail-core';

const mf = new MailForge(); // 可传 { plugins, blocks, templates }
const { html, text, subject } = mf.renderTemplate('auth-verify', {
  data: { user_name: '小明', code: '483920', action_url: 'https://example.com' }
});

// 或直接渲染文档
const result = renderEmail(builtinTemplates[0].document, { data: {} });
```

## 插件

```ts
import type { MailForgePlugin, BlockDefinition } from 'tether-mail-core';

const plugin: MailForgePlugin = {
  name: 'my-plugin',
  blocks: [/* BlockDefinition[]：type / fields / render / toText */],
  templates: [/* EmailTemplate[] */]
};

new MailForge({ plugins: [plugin] });
```

完整文档、模板与块清单见仓库根 [README](../../README.md)。

## License

MIT
