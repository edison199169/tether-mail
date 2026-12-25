# @mailforge/vue

MailForge 的 Vue 3 适配：`MailEmail` / `MailBlock` 组件、插件安装函数与 SSR `renderEmail`。

## 安装

```bash
npm install @mailforge/core @mailforge/vue
# 可选：电商插件
npm install @mailforge/plugin-ecommerce
```

## 使用

```vue
<script setup>
import { MailEmail } from '@mailforge/vue';
import { ecommercePlugin } from '@mailforge/plugin-ecommerce';
</script>

<template>
  <MailEmail :document="doc" :data="data" :plugins="[ecommercePlugin]" iframe />
</template>
```

全局注册（供 `MailBlock` 与 provide/inject 的注册表使用）：

```ts
import { createApp } from 'vue';
import { MailForgeVue } from '@mailforge/vue';
import { ecommercePlugin } from '@mailforge/plugin-ecommerce';

createApp(App).use(MailForgeVue, { plugins: [ecommercePlugin] }).mount('#app');
```

SSR / 纯字符串：

```ts
import { renderEmail } from '@mailforge/vue';
const { html, text } = renderEmail(doc, { data });
```

完整说明见根 [README](../../README.md#3-vue-3)。

## License

MIT
