import type { BlockDefinition, EmailTemplate, MailForgePlugin } from 'tether-mail-core';
import { createTemplate, block, themes } from 'tether-mail-core';

export interface OrderItem {
  image?: string;
  name: string;
  variant?: string;
  qty: number;
  price: string;
  total?: string;
}

export interface OrderSummaryProps {
  orderNo?: string;
  items: OrderItem[];
  subtotal?: string;
  shipping?: string;
  discount?: string;
  total: string;
  currency?: string;
  align?: 'left' | 'center';
}

function money(v: unknown): string {
  return v === undefined || v === null || v === '' ? '' : String(v);
}

/** 订单明细块：图片 + 规格 + 数量 + 单价 + 汇总行，全部 table 内联样式 */
export const orderSummaryBlock: BlockDefinition<OrderSummaryProps> = {
  type: 'order-summary',
  label: '电商 · 订单明细',
  icon: 'order',
  category: 'commerce',
  defaultProps: {
    orderNo: '{{order_no}}',
    currency: '¥',
    subtotal: '{{subtotal}}',
    shipping: '免邮',
    discount: '',
    total: '{{total}}',
    items: [
      { image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=160&q=80&auto=format&fit=crop', name: '静噪无线耳机 Pro', variant: '暮色橙', qty: 1, price: '¥899.00', total: '¥899.00' }
    ]
  },
  fields: [
    { key: 'orderNo', label: '订单号（可使用变量）', type: 'text' },
    { key: 'currency', label: '货币符号', type: 'text' },
    {
      key: 'items', label: '商品列表', type: 'list',
      itemFields: [
        { key: 'image', label: '商品图片', type: 'image' },
        { key: 'name', label: '商品名称', type: 'text' },
        { key: 'variant', label: '规格', type: 'text' },
        { key: 'qty', label: '数量', type: 'number', min: 1 },
        { key: 'price', label: '单价', type: 'text' },
        { key: 'total', label: '小计', type: 'text' }
      ]
    },
    { key: 'subtotal', label: '商品小计', type: 'text' },
    { key: 'shipping', label: '运费', type: 'text' },
    { key: 'discount', label: '优惠（留空不显示）', type: 'text' },
    { key: 'total', label: '应付总额', type: 'text' }
  ],
  render: (p, { theme, esc, url }) => {
    const items = p.items ?? [];
    const rows = items
      .map((it) => {
        const img = it.image
          ? `<img src="${url(it.image)}" width="64" alt="${esc(it.name)}" style="width:64px;height:64px;border-radius:10px;object-fit:cover;display:block;border:1px solid ${theme.border};"/>`
          : `<div style="width:64px;height:64px;border-radius:10px;background:${theme.page};"></div>`;
        return `<tr>
          <td width="80" valign="middle" style="padding:14px 12px 14px 20px;width:80px;border-bottom:1px solid ${theme.border};">${img}</td>
          <td valign="middle" style="padding:14px 8px;border-bottom:1px solid ${theme.border};font-family:${theme.fontFamily};">
            <div style="font-size:15px;font-weight:700;color:${theme.text};">${esc(it.name)}</div>
            ${it.variant ? `<div style="font-size:13px;color:${theme.muted};margin-top:3px;">${esc(it.variant)}</div>` : ''}
            <div style="font-size:12px;color:${theme.muted};margin-top:3px;">× ${Number(it.qty ?? 1)}</div>
          </td>
          <td align="right" valign="middle" style="padding:14px 20px 14px 8px;border-bottom:1px solid ${theme.border};font-family:Arial,sans-serif;font-size:14px;font-weight:700;color:${theme.text};white-space:nowrap;">${esc(it.total ?? it.price ?? '')}</td>
        </tr>`;
      })
      .join('');

    const summaryRow = (label: string, value: string, strong = false, accent = false) =>
      value === '' || value === undefined || value === null
        ? ''
        : `<tr>
            <td colspan="2" align="right" style="padding:${strong ? '10px' : '5px'} 20px ${strong ? '4px' : '5px'};font-family:${theme.fontFamily};font-size:${strong ? 16 : 13}px;font-weight:${strong ? 800 : 400};color:${accent ? theme.brand : strong ? theme.text : theme.muted};">${esc(label)}</td>
            <td align="right" style="padding:${strong ? '10px' : '5px'} 20px ${strong ? '4px' : '5px'};font-family:Arial,sans-serif;font-size:${strong ? 20 : 14}px;font-weight:${strong ? 800 : 600};color:${accent ? theme.brand : theme.text};white-space:nowrap;">${esc(value)}</td>
          </tr>`;

    return `<tr><td style="padding:18px 40px 6px;">
      ${p.orderNo ? `<div style="font-family:${theme.fontFamily};font-size:13px;color:${theme.muted};margin-bottom:10px;">订单号 <b style="color:${theme.text};">${esc(p.orderNo)}</b></div>` : ''}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid ${theme.border};border-radius:${theme.radius}px;overflow:hidden;background:${theme.surface};">
        ${rows}
        ${summaryRow('商品小计', money(p.subtotal))}
        ${summaryRow('运费', money(p.shipping))}
        ${summaryRow('优惠', money(p.discount), false, true)}
        ${summaryRow('应付总额', money(p.total), true, true)}
      </table>
    </td></tr>`;
  },
  toText: (p) =>
    [
      p.orderNo ? `订单号: ${p.orderNo}` : '',
      ...(p.items ?? []).map((i) => `${i.name}${i.variant ? ` (${i.variant})` : ''} ×${i.qty}  ${i.total ?? i.price ?? ''}`),
      p.subtotal ? `小计: ${p.subtotal}` : '',
      p.shipping ? `运费: ${p.shipping}` : '',
      p.discount ? `优惠: ${p.discount}` : '',
      `总额: ${p.total}`
    ]
      .filter(Boolean)
      .join('\n')
};

export interface ProductGridProps {
  heading?: string;
  items: Array<{ image: string; name: string; price?: string; badge?: string; url?: string }>;
  ctaLabel?: string;
}

/** 商品推荐网格：用于营销邮件的「猜你喜欢」 */
export const productGridBlock: BlockDefinition<ProductGridProps> = {
  type: 'product-grid',
  label: '电商 · 推荐商品网格',
  icon: 'grid',
  category: 'commerce',
  defaultProps: {
    heading: '为你推荐',
    ctaLabel: '查看详情',
    items: [
      { image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80&auto=format&fit=crop', name: '极简腕表', price: '¥1,299', badge: '新品', url: 'https://example.com/p/1' },
      { image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80&auto=format&fit=crop', name: '经典跑鞋', price: '¥599', badge: '热销', url: 'https://example.com/p/2' },
      { image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80&auto=format&fit=crop', name: '偏光太阳镜', price: '¥329', url: 'https://example.com/p/3' }
    ]
  },
  fields: [
    { key: 'heading', label: '区块标题', type: 'text' },
    { key: 'ctaLabel', label: '按钮文案', type: 'text' },
    {
      key: 'items', label: '商品', type: 'list',
      itemFields: [
        { key: 'image', label: '商品图', type: 'image' },
        { key: 'name', label: '名称', type: 'text' },
        { key: 'price', label: '价格', type: 'text' },
        { key: 'badge', label: '角标（如 新品/5折）', type: 'text' },
        { key: 'url', label: '商品链接', type: 'url' }
      ]
    }
  ],
  render: (p, { theme, esc, url }) => {
    const items = p.items ?? [];
    const cellW = Math.floor((theme.contentWidth - 80 - 24) / 3);
    const cells = items
      .slice(0, 3)
      .map((it) => {
        const badge = it.badge
          ? `<div style="position:absolute;top:10px;left:10px;"><span style="display:inline-block;padding:3px 9px;border-radius:999px;background:${theme.brand};color:${theme.brandContrast};font-size:11px;font-weight:700;font-family:${theme.fontFamily};">${esc(it.badge)}</span></div>`
          : '';
        const inner = `
          <div style="position:relative;">
            ${badge}
            <img src="${url(it.image)}" width="${cellW}" alt="${esc(it.name)}" style="display:block;width:100%;max-width:${cellW}px;height:auto;border-radius:${theme.radius}px ${theme.radius}px 0 0;border:0;"/>
          </div>
          <div style="padding:14px 14px 16px;font-family:${theme.fontFamily};">
            <div style="font-size:14px;font-weight:700;color:${theme.text};line-height:1.4;">${esc(it.name)}</div>
            ${it.price ? `<div style="font-size:16px;font-weight:800;color:${theme.brand};margin-top:6px;font-family:Arial,sans-serif;">${esc(it.price)}</div>` : ''}
            ${p.ctaLabel && it.url ? `<div style="margin-top:10px;font-size:13px;font-weight:700;color:${theme.brand};">${esc(p.ctaLabel)} →</div>` : ''}
          </div>`;
        const content = it.url ? `<a href="${url(it.url)}" target="_blank" style="text-decoration:none;color:inherit;display:block;">${inner}</a>` : inner;
        return `<td valign="top" width="${cellW}" class="mf-card-cell" style="width:${cellW}px;padding:8px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${theme.surface};border:1px solid ${theme.border};border-radius:${theme.radius}px;overflow:hidden;">${content}</table>
        </td>`;
      })
      .join('');
    return `<tr><td style="padding:22px 32px 8px;">
      ${p.heading ? `<h2 style="margin:0 8px 6px;font-family:${theme.fontFamily};font-size:20px;font-weight:800;color:${theme.text};">${esc(p.heading)}</h2>` : ''}
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>${cells}</tr></table>
    </td></tr>`;
  },
  toText: (p) => [p.heading, ...(p.items ?? []).map((i) => `· ${i.name} ${i.price ?? ''}`)].filter(Boolean).join('\n')
};

/** 插件自带模板：弃购挽回（使用 order-summary + product-grid 扩展块） */
const abandonedCart: EmailTemplate = createTemplate({
  id: 'ecommerce-abandoned-cart',
  name: '弃购挽回 · 购物车召回',
  description: '电商插件模板：提醒未完成订单，内嵌订单明细块与推荐商品网格，配合优惠券提升挽回率。',
  category: 'ecommerce',
  tags: ['弃购', '挽回', '自动化', '电商插件'],
  theme: themes.sunset,
  source: 'plugin-ecommerce',
  subject: '{{user_name}}，你的购物车还留着这些好物 🛒',
  preheader: '现在结算，输入优惠码 COMEBACK 再减 10%。',
  variables: [
    { key: 'user_name', label: '用户称呼', type: 'text', defaultValue: '朋友' },
    { key: 'action_url', label: '返回购物车链接', type: 'url', defaultValue: 'https://example.com/cart' },
    { key: 'total', label: '购物车金额', type: 'text', defaultValue: '¥1,299.00' }
  ],
  blocks: [
    block('header', { brandName: '暖物精选 WARMGOODS', align: 'center' }),
    block('hero', {
      eyebrow: 'Your Cart is Waiting',
      title: '别让心仪好物等太久',
      subtitle: '{{user_name}}，你购物车里的商品仍为你保留。现在回来完成结算，使用优惠码 <b>COMEBACK10</b> 额外享 9 折。',
      ctaLabel: '返回购物车结算',
      ctaUrl: '{{action_url}}'
    }),
    block('order-summary', {
      orderNo: '',
      total: '{{total}}',
      shipping: '免邮',
      items: [
        { image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=160&q=80&auto=format&fit=crop', name: '静噪无线耳机 Pro', variant: '暮色橙', qty: 1, price: '¥899.00', total: '¥899.00' },
        { image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=160&q=80&auto=format&fit=crop', name: '极简机械腕表', variant: '植鞣皮表带', qty: 1, price: '¥400.00', total: '¥400.00' }
      ]
    }),
    block('product-grid', {
      heading: '买了又买的搭配推荐',
      items: [
        { image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=600&q=80&auto=format&fit=crop', name: '香薰蜡烛礼盒', price: '¥199', badge: '搭配', url: 'https://example.com/p/4' },
        { image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80&auto=format&fit=crop', name: '智能手表 S2', price: '¥1,599', badge: '新品', url: 'https://example.com/p/5' },
        { image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&q=80&auto=format&fit=crop', name: '通勤双肩包', price: '¥459', url: 'https://example.com/p/6' }
      ]
    }),
    block('footer', { company: '暖物精选 WARMGOODS', note: '这是一封自动发送的购物车提醒邮件。' })
  ]
});

export const ecommercePlugin: MailForgePlugin = {
  name: 'tether-mail-plugin-ecommerce',
  version: '1.0.0',
  blocks: [orderSummaryBlock, productGridBlock],
  templates: [abandonedCart]
};

export default ecommercePlugin;
