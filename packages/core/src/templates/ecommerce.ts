import { themes } from '../theme';
import { block, createTemplate, commonVariables } from './factory';

/** 5. 电商订单确认（交易 + 电商明细块由电商插件增强，这里用通用 HTML 明细兜底） */
export const orderConfirmation = createTemplate({
  id: 'ecommerce-order-confirmed',
  name: '订单确认 · 电商收据',
  description: '付款成功/订单收据：订单状态、商品明细、金额汇总、物流与帮助入口；安装电商插件后可替换为实时订单块。',
  category: 'ecommerce',
  tags: ['订单', '收据', '支付', '电商'],
  theme: themes.sunset,
  subject: '订单 {{order_no}} 已确认，我们正在为你备货 📦',
  preheader: '预计 {{delivery_date}} 送达，可随时查看物流。',
  variables: [
    ...commonVariables,
    { key: 'order_no', label: '订单号', type: 'text', required: true, defaultValue: 'MF20261225001' },
    { key: 'order_date', label: '下单日期', type: 'text', defaultValue: '2026-12-25' },
    { key: 'delivery_date', label: '预计送达', type: 'text', defaultValue: '12 月 28 日' },
    { key: 'total', label: '订单总额', type: 'text', defaultValue: '¥1,299.00' }
  ],
  blocks: [
    block('header', { brandName: '暖物精选 WARMGOODS', align: 'center' }),
    block('hero', {
      eyebrow: 'Order Confirmed',
      title: '谢谢你，{{user_name}}！订单已确认',
      subtitle: '订单号 {{order_no}} · 下单于 {{order_date}} · 预计 {{delivery_date}} 送达',
      align: 'center',
      ctaLabel: '查看订单与物流',
      ctaUrl: '{{action_url}}'
    }),
    block('heading', { text: '商品明细', level: 3 }),
    block('html', {
      html: `<tr><td style="padding:8px 40px 0;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #fed7aa;border-radius:14px;overflow:hidden;">
        <tr>
          <td style="padding:16px 20px;border-bottom:1px solid #fed7aa;width:72px;">
            <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=160&q=80&auto=format&fit=crop" width="64" alt="耳机" style="width:64px;height:64px;border-radius:10px;object-fit:cover;display:block;"/>
          </td>
          <td style="padding:16px 12px;border-bottom:1px solid #fed7aa;font-family:Arial,'Microsoft YaHei',sans-serif;">
            <div style="font-size:15px;font-weight:700;color:#431407;">静噪无线耳机 Pro</div>
            <div style="font-size:13px;color:#9a3412;margin-top:4px;">颜色：暮色橙 · 数量 ×1</div>
          </td>
          <td align="right" style="padding:16px 20px;border-bottom:1px solid #fed7aa;font-family:Arial,sans-serif;font-size:15px;font-weight:700;color:#431407;white-space:nowrap;">¥899.00</td>
        </tr>
        <tr>
          <td style="padding:16px 20px;border-bottom:1px solid #fed7aa;width:72px;">
            <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=160&q=80&auto=format&fit=crop" width="64" alt="手表" style="width:64px;height:64px;border-radius:10px;object-fit:cover;display:block;"/>
          </td>
          <td style="padding:16px 12px;border-bottom:1px solid #fed7aa;font-family:Arial,'Microsoft YaHei',sans-serif;">
            <div style="font-size:15px;font-weight:700;color:#431407;">极简机械腕表</div>
            <div style="font-size:13px;color:#9a3412;margin-top:4px;">表带：意大利植鞣皮 · 数量 ×1</div>
          </td>
          <td align="right" style="padding:16px 20px;border-bottom:1px solid #fed7aa;font-family:Arial,sans-serif;font-size:15px;font-weight:700;color:#431407;white-space:nowrap;">¥400.00</td>
        </tr>
        <tr>
          <td colspan="2" align="right" style="padding:12px 20px 4px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:13px;color:#9a3412;">商品小计</td>
          <td align="right" style="padding:12px 20px 4px;font-family:Arial,sans-serif;font-size:14px;color:#431407;">¥1,299.00</td>
        </tr>
        <tr>
          <td colspan="2" align="right" style="padding:4px 20px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:13px;color:#9a3412;">运费</td>
          <td align="right" style="padding:4px 20px;font-family:Arial,sans-serif;font-size:14px;color:#059669;font-weight:700;">免邮</td>
        </tr>
        <tr>
          <td colspan="2" align="right" style="padding:8px 20px 16px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:16px;font-weight:800;color:#431407;">应付总额</td>
          <td align="right" style="padding:8px 20px 16px;font-family:Arial,sans-serif;font-size:20px;font-weight:800;color:#ea580c;">{{total}}</td>
        </tr>
      </table>
      </td></tr>`
    }),
    block('features', {
      columns: 3,
      items: [
        { icon: 'shield', title: '正品保障', text: '官方自营，假一赔十' },
        { icon: 'bolt', title: '极速发货', text: '24 小时内出库' },
        { icon: 'heart', title: '7 天无理由', text: '退换无忧，上门取件' }
      ]
    }),
    block('button', { label: '查看订单详情', url: '{{action_url}}', align: 'center' }),
    block('footer', { company: '暖物精选 WARMGOODS', note: '如需帮助，回复本邮件或访问帮助中心。' })
  ]
});

/** 6. 促销大促（营销） */
export const promoSale = createTemplate({
  id: 'marketing-flash-sale',
  name: '大促闪购 · 限时优惠',
  description: '黑五/双 11/节日大促：强对比主视觉、倒计时话术、优惠码、爆款卡片与多 CTA。',
  category: 'marketing',
  tags: ['促销', '大促', '优惠券', '转化'],
  theme: themes.noir,
  subject: '最后 24 小时｜全场 5 折起，再减 ¥100',
  preheader: '专属优惠码 MF2026，仅限本邮件收件人。',
  variables: [
    ...commonVariables,
    { key: 'coupon_code', label: '优惠码', type: 'text', defaultValue: 'MF2026' },
    { key: 'discount', label: '折扣文案', type: 'text', defaultValue: '5 折起' }
  ],
  blocks: [
    block('header', { brandName: 'NOIR · 黑金甄选', align: 'center', background: '#0c0c0d' }),
    block('hero', {
      background: '#0c0c0d',
      titleColor: '#f5f1e6',
      eyebrow: 'BLACK FRIDAY · 限时 72 小时',
      title: '全场 {{discount}}，会员再享 9 折',
      subtitle: '年度最低价就在此刻。使用专属优惠码，结算时立减 ¥100，错过再等一年。',
      align: 'center',
      ctaLabel: '立即抢购',
      ctaUrl: '{{action_url}}',
      imageUrl: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1100&q=80&auto=format&fit=crop',
      imageAlt: '大促主视觉'
    }),
    block('html', {
      html: `<tr><td align="center" style="padding:10px 40px 4px;background:#0c0c0d;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center"><tr>
          <td style="border:1.5px dashed #d4af37;border-radius:12px;padding:16px 36px;text-align:center;">
            <div style="font-family:Arial,'Microsoft YaHei',sans-serif;font-size:12px;letter-spacing:3px;color:#b8ad93;">YOUR CODE</div>
            <div style="font-family:Arial,sans-serif;font-size:30px;font-weight:800;letter-spacing:6px;color:#d4af37;margin-top:6px;">{{coupon_code}}</div>
          </td>
        </tr></table>
      </td></tr>`
    }),
    block('cards', {
      columns: 3,
      items: [
        { image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80&auto=format&fit=crop', title: '经典跑鞋', text: '¥599 <span style="text-decoration:line-through;opacity:.6;">¥1199</span>', ctaLabel: '抢购', ctaUrl: '{{action_url}}' },
        { image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&q=80&auto=format&fit=crop', title: '复古相机', text: '¥2,499 <span style="text-decoration:line-through;opacity:.6;">¥3999</span>', ctaLabel: '抢购', ctaUrl: '{{action_url}}' },
        { image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80&auto=format&fit=crop', title: '太阳镜', text: '¥329 <span style="text-decoration:line-through;opacity:.6;">¥699</span>', ctaLabel: '抢购', ctaUrl: '{{action_url}}' }
      ]
    }),
    block('button', { label: '进入主会场', url: '{{action_url}}', align: 'center' }),
    block('paragraph', { text: '* 活动截至 12 月 26 日 24:00，优惠码不可与其他券叠加，部分商品除外。', size: 12, align: 'center' }),
    block('footer', { company: 'NOIR 黑金甄选', note: '你是 NOIR 尊享会员，本邮件含专属优惠信息。' })
  ]
});
