# tether-mail-react

MailForge 的 React 适配（支持 React 17 / 18）：完整邮件组件、沙箱预览、块渲染器与 SSR `renderEmail`。

## 安装

```bash
npm install tether-mail-core tether-mail-react
# 可选：电商插件
npm install tether-mail-plugin-ecommerce
```

## 使用

```tsx
import { MailEmail, renderEmail } from 'tether-mail-react';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';

// 直接内联渲染（SSR 安全）
<MailEmail document={doc} data={data} plugins={[ecommercePlugin]} />

// iframe 沙箱预览，与宿主应用样式隔离
<MailEmail document={doc} data={data} iframe title="邮件预览" />

// 只要 HTML 字符串（后端邮件发送）
const { html, text, subject } = renderEmail(doc, { data });
```

导出组件：`MailEmail`、`BlockRenderer`、`HtmlBlock`、`Row`、`Column`、`EmailTable`、`MailButton`。

完整 API 与示例见根 [README](../../README.md#2-react)。

## License

MIT
