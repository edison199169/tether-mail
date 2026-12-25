# tether-mail-plugin-ecommerce

MailForge 官方电商插件：订单明细块 `order-summary`、商品推荐网格块 `product-grid`，以及「弃购挽回」模板 `ecommerce-abandoned-cart`。

## 安装

```bash
npm install tether-mail-core tether-mail-plugin-ecommerce
```

## 使用

```ts
import { MailForge } from 'tether-mail-core';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';

const mf = new MailForge({ plugins: [ecommercePlugin] });

const { html } = mf.renderTemplate('ecommerce-abandoned-cart', {
  data: {
    user_name: '小明',
    cart_items: [
      { name: '机械键盘', qty: 1, price: '¥399', image: 'https://…/k.jpg', url: 'https://…' }
    ],
    checkout_url: 'https://shop.example.com/cart',
    discount_code: 'COMEBACK10'
  }
});
```

在 React / Vue 适配包中同样通过 `plugins={[ecommercePlugin]}` / `:plugins="[ecommercePlugin]"` 传入。

字段 Schema 会被 Vanilla Demo 与 Chrome 扩展自动渲染为编辑表单。开发自定义插件可参考本包源码与根 [README 的插件章节](../../README.md#-插件开发)。

## License

MIT
