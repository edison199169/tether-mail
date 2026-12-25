import type { BlockDefinition, SocialLinks } from '../types';
import { bulletproofButton, imageBlock } from '../utils';
import { escapeHtml } from '../interpolate';

/**
 * 内置块集合 —— 每个块都是「定义即渲染器」。
 * 输出遵循邮件 HTML 铁律：table 布局、宽度属性、内联样式、bulletproof 按钮。
 */

const wrapper = (inner: string, padding = '24px 40px') =>
  `<tr><td align="left" style="padding:${padding};">${inner}</td></tr>`;

export const headerBlock: BlockDefinition<{
  logoUrl?: string;
  brandName?: string;
  brandUrl?: string;
  align?: 'left' | 'center' | 'right';
  background?: string;
  logoWidth?: number;
}> = {
  type: 'header',
  label: '顶部品牌栏',
  icon: 'masthead',
  category: 'structure',
  defaultProps: { brandName: 'MailForge', align: 'left', logoWidth: 150 },
  fields: [
    { key: 'brandName', label: '品牌名称（无 Logo 时显示）', type: 'text' },
    { key: 'logoUrl', label: 'Logo 图片', type: 'image' },
    { key: 'logoWidth', label: 'Logo 宽度', type: 'number', min: 60, max: 320, step: 10 },
    { key: 'brandUrl', label: '点击跳转链接', type: 'url' },
    { key: 'align', label: '对齐', type: 'align' },
    { key: 'background', label: '背景色（留空跟随主题卡片）', type: 'color' }
  ],
  render: (p, { theme, esc }) => {
    const align = p.align ?? 'left';
    const bg = p.background ?? theme.surface;
    const content = p.logoUrl
      ? imageBlock(p.logoUrl, p.brandName ?? 'logo', theme, { width: p.logoWidth ?? 150, radius: 0 })
      : `<span style="font-family:${theme.fontFamily};font-size:22px;font-weight:800;letter-spacing:.5px;color:${theme.text};">${esc(p.brandName ?? '')}</span>`;
    const linked = p.brandUrl
      ? `<a href="${p.brandUrl}" target="_blank" style="text-decoration:none;">${content}</a>`
      : content;
    return `<tr><td bgcolor="${bg}" style="padding:22px 40px;background-color:${bg};border-bottom:1px solid ${theme.border};">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
        <td align="${align}" style="font-size:0;line-height:0;">${linked}</td>
      </tr></table>
    </td></tr>`;
  },
  toText: (p) => p.brandName ?? ''
};

export const heroBlock: BlockDefinition<{
  eyebrow?: string;
  title: string;
  subtitle?: string;
  imageUrl?: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  align?: 'left' | 'center';
  background?: string;
  titleColor?: string;
}> = {
  type: 'hero',
  label: '主视觉 Hero',
  icon: 'hero',
  category: 'content',
  defaultProps: {
    eyebrow: '',
    title: '用一封好邮件，打动你的用户',
    subtitle: '可视化编辑、全端兼容、一套模板适配所有邮件类型。',
    ctaLabel: '立即开始',
    ctaUrl: 'https://example.com',
    align: 'center'
  },
  fields: [
    { key: 'eyebrow', label: '眉标（小标签）', type: 'text' },
    { key: 'title', label: '主标题', type: 'textarea' },
    { key: 'subtitle', label: '副标题', type: 'textarea' },
    { key: 'imageUrl', label: '主图（可选）', type: 'image' },
    { key: 'imageAlt', label: '图片替代文本', type: 'text' },
    { key: 'ctaLabel', label: '按钮文案', type: 'text' },
    { key: 'ctaUrl', label: '按钮链接', type: 'url' },
    { key: 'align', label: '对齐', type: 'align' },
    { key: 'background', label: '背景色', type: 'color' },
    { key: 'titleColor', label: '标题颜色', type: 'color' }
  ],
  render: (p, { theme, esc, url }) => {
    const align = p.align ?? 'center';
    const bg = p.background ?? theme.surface;
    const titleColor = p.titleColor ?? theme.text;
    const eyebrow = p.eyebrow
      ? `<div style="display:inline-block;padding:5px 12px;border-radius:999px;background:${theme.brand}1a;color:${theme.brand};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:16px;">${esc(p.eyebrow)}</div>`
      : '';
    const image = p.imageUrl
      ? `<tr><td align="center" style="padding:8px 0 22px;">${imageBlock(url(p.imageUrl), p.imageAlt ?? '', theme, { width: theme.contentWidth - 80, radius: theme.radius })}</td></tr>`
      : '';
    const btn = p.ctaLabel
      ? `<tr><td align="${align}" style="padding-top:22px;">${bulletproofButton(esc(p.ctaLabel), url(p.ctaUrl), theme, { align })}</td></tr>`
      : '';
    return `<tr><td bgcolor="${bg}" style="padding:48px 40px 40px;background-color:${bg};">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        ${image}
        <tr><td align="${align}">
          ${eyebrow ? `<div align="${align}">${eyebrow}</div>` : ''}
          <h1 style="margin:0 0 14px;font-family:${theme.fontFamily};font-size:34px;line-height:1.25;font-weight:800;color:${titleColor};text-align:${align};">${esc(p.title)}</h1>
          ${p.subtitle ? `<p style="margin:0;font-family:${theme.fontFamily};font-size:17px;line-height:1.7;color:${theme.muted};text-align:${align};">${esc(p.subtitle)}</p>` : ''}
        </td></tr>
        ${btn}
      </table>
    </td></tr>`;
  },
  toText: (p) => [p.eyebrow, p.title, p.subtitle, p.ctaLabel].filter(Boolean).join('\n')
};

export const headingBlock: BlockDefinition<{
  text: string;
  level?: 1 | 2 | 3 | string;
  align?: 'left' | 'center' | 'right';
  color?: string;
}> = {
  type: 'heading',
  label: '标题',
  icon: 'heading',
  category: 'content',
  defaultProps: { text: '章节标题', level: 2, align: 'left' },
  fields: [
    { key: 'text', label: '标题文本', type: 'textarea' },
    { key: 'level', label: '层级', type: 'select', options: [
      { label: 'H1 大标题', value: '1' }, { label: 'H2 章节', value: '2' }, { label: 'H3 小节', value: '3' }
    ] },
    { key: 'align', label: '对齐', type: 'align' },
    { key: 'color', label: '颜色', type: 'color' }
  ],
  render: (p, { theme, esc }) => {
    const level = Number(p.level ?? 2);
    const size = level === 1 ? 30 : level === 3 ? 19 : 24;
    const color = p.color ?? theme.text;
    return wrapper(
      `<h${level} style="margin:0;font-family:${theme.fontFamily};font-size:${size}px;line-height:1.35;font-weight:800;color:${color};text-align:${p.align ?? 'left'};">${esc(p.text)}</h${level}>`,
      '28px 40px 8px'
    );
  },
  toText: (p) => p.text
};

export const paragraphBlock: BlockDefinition<{
  text: string;
  align?: 'left' | 'center' | 'right';
  size?: number;
  color?: string;
}> = {
  type: 'paragraph',
  label: '正文段落',
  icon: 'paragraph',
  category: 'content',
  defaultProps: { text: '在这里书写邮件正文，支持 {{变量}} 插值。', align: 'left', size: 16 },
  fields: [
    { key: 'text', label: '段落内容（支持 {{变量}} 与简单换行）', type: 'richtext' },
    { key: 'align', label: '对齐', type: 'align' },
    { key: 'size', label: '字号', type: 'number', min: 12, max: 24, step: 1 },
    { key: 'color', label: '颜色', type: 'color' }
  ],
  render: (p, { theme }) => {
    const html = escapeHtml(p.text ?? '').replace(/\n/g, '<br/>');
    return wrapper(
      `<p style="margin:0;font-family:${theme.fontFamily};font-size:${p.size ?? 16}px;line-height:1.75;color:${p.color ?? theme.text};text-align:${p.align ?? 'left'};">${html}</p>`,
      '10px 40px'
    );
  },
  toText: (p) => p.text ?? ''
};

export const buttonBlock: BlockDefinition<{
  label: string;
  url: string;
  align?: 'left' | 'center' | 'right';
  full?: boolean;
}> = {
  type: 'button',
  label: '行动按钮',
  icon: 'button',
  category: 'content',
  defaultProps: { label: '确认操作', url: 'https://example.com', align: 'center', full: false },
  fields: [
    { key: 'label', label: '按钮文案', type: 'text' },
    { key: 'url', label: '链接', type: 'url' },
    { key: 'align', label: '对齐', type: 'align' },
    { key: 'full', label: '整行宽度（移动端友好）', type: 'toggle' }
  ],
  render: (p, ctx) =>
    wrapper(bulletproofButton(ctx.esc(p.label), ctx.url(p.url), ctx.theme, { align: p.align ?? 'center', full: p.full }), '18px 40px'),
  toText: (p) => `${p.label ?? ''} -> ${p.url ?? ''}`
};

export const imageBlockDef: BlockDefinition<{
  src: string;
  alt?: string;
  href?: string;
  width?: number;
  radius?: number;
}> = {
  type: 'image',
  label: '图片',
  icon: 'image',
  category: 'content',
  defaultProps: { src: '', alt: '', radius: 12 },
  fields: [
    { key: 'src', label: '图片地址', type: 'image' },
    { key: 'alt', label: '替代文本', type: 'text' },
    { key: 'href', label: '点击跳转（可选）', type: 'url' },
    { key: 'width', label: '宽度（留空自适应）', type: 'number', min: 80, max: 600, step: 10 },
    { key: 'radius', label: '圆角', type: 'number', min: 0, max: 40, step: 2 }
  ],
  render: (p, ctx) =>
    wrapper(
      p.src
        ? imageBlock(ctx.url(p.src), p.alt ?? '', ctx.theme, {
            width: p.width ?? ctx.theme.contentWidth - 80,
            radius: p.radius ?? 12,
            href: p.href ? ctx.url(p.href) : undefined
          })
        : `<div style="border:2px dashed ${ctx.theme.border};border-radius:12px;padding:36px;text-align:center;color:${ctx.theme.muted};font-family:${ctx.theme.fontFamily};font-size:14px;">图片占位 · 请填写图片地址</div>`,
      '16px 40px'
    )
};

export const dividerBlock: BlockDefinition<{ color?: string; width?: number; style?: 'solid' | 'dashed' | 'dotted' }> = {
  type: 'divider',
  label: '分割线',
  icon: 'divider',
  category: 'structure',
  defaultProps: { style: 'solid', width: 1 },
  fields: [
    { key: 'color', label: '颜色', type: 'color' },
    { key: 'width', label: '粗细(px)', type: 'number', min: 1, max: 8, step: 1 },
    { key: 'style', label: '线型', type: 'select', options: [
      { label: '实线', value: 'solid' }, { label: '虚线', value: 'dashed' }, { label: '点线', value: 'dotted' }
    ] }
  ],
  render: (p, { theme }) =>
    `<tr><td style="padding:18px 40px;"><div style="border-top:${p.width ?? 1}px ${p.style ?? 'solid'} ${p.color ?? theme.border};font-size:0;line-height:0;">&nbsp;</div></td></tr>`
};

export const spacerBlock: BlockDefinition<{ height?: number }> = {
  type: 'spacer',
  label: '间距',
  icon: 'spacer',
  category: 'structure',
  defaultProps: { height: 24 },
  fields: [{ key: 'height', label: '高度(px)', type: 'number', min: 4, max: 120, step: 4 }],
  render: (p) => `<tr><td style="height:${p.height ?? 24}px;font-size:${p.height ?? 24}px;line-height:${p.height ?? 24}px;">&nbsp;</td></tr>`
};

const FEATURE_ICONS: Record<string, string> = {
  bolt: '⚡', shield: '🛡️', gift: '🎁', chart: '📈', heart: '❤️', star: '⭐', check: '✅', rocket: '🚀'
};

export const featuresBlock: BlockDefinition<{
  items: Array<{ icon?: string; title: string; text?: string }>;
  columns?: number | string;
}> = {
  type: 'features',
  label: '特性列表',
  icon: 'features',
  category: 'content',
  defaultProps: {
    columns: 2,
    items: [
      { icon: 'bolt', title: '极速', text: '毫秒级渲染，打开即读。' },
      { icon: 'shield', title: '兼容', text: 'Gmail / Outlook / Apple Mail 全适配。' }
    ]
  },
  fields: [
    { key: 'columns', label: '列数', type: 'select', options: [
      { label: '单列', value: '1' }, { label: '双列', value: '2' }
    ] },
    {
      key: 'items', label: '特性项', type: 'list',
      itemFields: [
        { key: 'icon', label: '图标（bolt/shield/gift/chart/heart/star/check/rocket 或 emoji）', type: 'text' },
        { key: 'title', label: '标题', type: 'text' },
        { key: 'text', label: '描述', type: 'textarea' }
      ]
    }
  ],
  render: (p, { theme, esc }) => {
    const items = p.items ?? [];
    const cols = Number(p.columns ?? 2);
    const cellW = Math.floor((theme.contentWidth - 80) / cols);
    const rows: string[] = [];
    for (let i = 0; i < items.length; i += cols) {
      const cells = items.slice(i, i + cols).map((item) => {
        const icon = FEATURE_ICONS[item.icon ?? ''] ?? (item.icon ? esc(item.icon) : '');
        return `<td width="${cellW}" valign="top" class="mf-feature-cell" style="padding:12px;width:${cellW}px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr><td style="padding:0 0 8px;font-size:26px;line-height:1;">${icon}</td></tr>
            <tr><td style="padding:0 0 6px;font-family:${theme.fontFamily};font-size:16px;font-weight:700;color:${theme.text};">${esc(item.title)}</td></tr>
            <tr><td style="font-family:${theme.fontFamily};font-size:14px;line-height:1.65;color:${theme.muted};">${esc(item.text ?? '')}</td></tr>
          </table>
        </td>`;
      });
      while (cells.length < cols) cells.push(`<td width="${cellW}" style="width:${cellW}px;"></td>`);
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return wrapper(`<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${rows.join('')}</table>`, '20px 28px');
  },
  toText: (p) => (p.items ?? []).map((i) => `• ${i.title} ${i.text ?? ''}`).join('\n')
};

export const cardsBlock: BlockDefinition<{
  items: Array<{ image?: string; title: string; text?: string; ctaLabel?: string; ctaUrl?: string }>;
  columns?: number | string;
}> = {
  type: 'cards',
  label: '图文卡片组',
  icon: 'cards',
  category: 'content',
  defaultProps: {
    columns: 3,
    items: [
      { title: '卡片一', text: '描述你的产品或内容。', ctaLabel: '了解更多', ctaUrl: 'https://example.com' },
      { title: '卡片二', text: '支持图片、标题与行动链接。', ctaLabel: '了解更多', ctaUrl: 'https://example.com' },
      { title: '卡片三', text: '在移动端自动堆叠为单列。', ctaLabel: '了解更多', ctaUrl: 'https://example.com' }
    ]
  },
  fields: [
    { key: 'columns', label: '桌面端列数', type: 'select', options: [
      { label: '1 列', value: '1' }, { label: '2 列', value: '2' }, { label: '3 列', value: '3' }
    ] },
    {
      key: 'items', label: '卡片', type: 'list',
      itemFields: [
        { key: 'image', label: '图片', type: 'image' },
        { key: 'title', label: '标题', type: 'text' },
        { key: 'text', label: '描述', type: 'textarea' },
        { key: 'ctaLabel', label: '按钮文案', type: 'text' },
        { key: 'ctaUrl', label: '按钮链接', type: 'url' }
      ]
    }
  ],
  render: (p, { theme, esc, url }) => {
    const items = p.items ?? [];
    const cols = Number(p.columns ?? 3);
    const gap = 12;
    const cellW = Math.floor((theme.contentWidth - 80 - gap * (cols - 1) * 2) / cols);
    const rows: string[] = [];
    for (let i = 0; i < items.length; i += cols) {
      const cells = items.slice(i, i + cols).map((item) => {
        const img = item.image
          ? `<tr><td style="padding:0;font-size:0;line-height:0;border-radius:${theme.radius}px ${theme.radius}px 0 0;overflow:hidden;"><img src="${url(item.image)}" alt="${esc(item.title)}" width="${cellW}" style="display:block;width:100%;max-width:${cellW}px;height:auto;border:0;" /></td></tr>`
          : '';
        const cta = item.ctaLabel
          ? `<tr><td style="padding:12px 0 0;"><a href="${url(item.ctaUrl)}" target="_blank" style="font-family:${theme.fontFamily};font-size:14px;font-weight:700;color:${theme.brand};text-decoration:none;">${esc(item.ctaLabel)} →</a></td></tr>`
          : '';
        return `<td valign="top" width="${cellW}" class="mf-card-cell" style="width:${cellW}px;padding:${gap}px;display:inline-block;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${theme.surface};border:1px solid ${theme.border};border-radius:${theme.radius}px;overflow:hidden;">
            ${img}
            <tr><td style="padding:18px;">
              <div style="font-family:${theme.fontFamily};font-size:16px;font-weight:700;color:${theme.text};margin-bottom:8px;">${esc(item.title)}</div>
              <div style="font-family:${theme.fontFamily};font-size:14px;line-height:1.65;color:${theme.muted};">${esc(item.text ?? '')}</div>
              ${cta}
            </td></tr>
          </table>
        </td>`;
      });
      while (cells.length < cols) cells.push(`<td width="${cellW}" class="mf-card-cell" style="width:${cellW}px;padding:${gap}px;"></td>`);
      rows.push(`<tr>${cells.join('')}</tr>`);
    }
    return wrapper(`<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${rows.join('')}</table>`, '16px 28px');
  },
  toText: (p) => (p.items ?? []).map((i) => `${i.title}\n${i.text ?? ''}${i.ctaLabel ? `\n${i.ctaLabel}: ${i.ctaUrl}` : ''}`).join('\n\n')
};

const SOCIAL_META: Array<{ key: keyof SocialLinks; label: string; char: string; color: string }> = [
  { key: 'twitter', label: 'X / Twitter', char: '𝕏', color: '#111111' },
  { key: 'facebook', label: 'Facebook', char: 'f', color: '#1877f2' },
  { key: 'instagram', label: 'Instagram', char: '◎', color: '#e4405f' },
  { key: 'linkedin', label: 'LinkedIn', char: 'in', color: '#0a66c2' },
  { key: 'youtube', label: 'YouTube', char: '▶', color: '#ff0000' },
  { key: 'github', label: 'GitHub', char: '⌥', color: '#181717' },
  { key: 'website', label: '网站', char: '↗', color: '#4f46e5' }
];

export const socialBlock: BlockDefinition<SocialLinks & { align?: 'left' | 'center' | 'right' }> = {
  type: 'social',
  label: '社交链接',
  icon: 'social',
  category: 'social',
  defaultProps: { align: 'center' },
  fields: [
    { key: 'align', label: '对齐', type: 'align' },
    ...SOCIAL_META.map((m) => ({ key: m.key, label: m.label, type: 'url' as const }))
  ],
  render: (p, { theme }) => {
    const align = p.align ?? 'center';
    const links = SOCIAL_META.filter((m) => p[m.key]).map((m) => {
      return `<a href="${p[m.key]}" target="_blank" title="${m.label}" style="display:inline-block;width:38px;height:38px;margin:0 5px;border-radius:50%;background:${m.color};color:#ffffff;text-align:center;line-height:38px;font-size:16px;font-weight:700;text-decoration:none;font-family:Arial,sans-serif;">${m.char}</a>`;
    }).join('');
    return `<tr><td align="${align}" style="padding:18px 40px 6px;"><div style="font-size:0;">${links}</div></td></tr>`;
  }
};

export const footerBlock: BlockDefinition<{
  company?: string;
  address?: string;
  note?: string;
  showUnsubscribe?: boolean;
  unsubscribeLabel?: string;
}> = {
  type: 'footer',
  label: '页脚 / 合规信息',
  icon: 'footer',
  category: 'structure',
  defaultProps: {
    company: 'MailForge Inc.',
    address: '中国 · 上海市浦东新区示例路 88 号',
    note: '你收到这封邮件，是因为你订阅了我们的产品更新。',
    showUnsubscribe: true,
    unsubscribeLabel: '取消订阅'
  },
  fields: [
    { key: 'company', label: '公司/品牌名', type: 'text' },
    { key: 'address', label: '邮寄地址（反垃圾邮件合规需要）', type: 'textarea' },
    { key: 'note', label: '订阅说明', type: 'textarea' },
    { key: 'showUnsubscribe', label: '显示取消订阅链接', type: 'toggle' },
    { key: 'unsubscribeLabel', label: '取消订阅文案', type: 'text' }
  ],
  render: (p, { theme, esc, unsubscribeUrl }) => {
    const unsub = p.showUnsubscribe
      ? `<a href="${unsubscribeUrl ?? '{{unsubscribe_url}}'}" target="_blank" style="color:${theme.muted};text-decoration:underline;font-size:12px;">${esc(p.unsubscribeLabel ?? '取消订阅')}</a>`
      : '';
    return `<tr><td style="padding:28px 40px 36px;border-top:1px solid ${theme.border};">
      <div style="font-family:${theme.fontFamily};font-size:13px;line-height:1.8;color:${theme.muted};text-align:center;">
        <div style="font-weight:700;color:${theme.text};margin-bottom:6px;">${esc(p.company ?? '')}</div>
        <div>${esc(p.address ?? '')}</div>
        <div style="margin-top:10px;">${esc(p.note ?? '')}</div>
        <div style="margin-top:10px;">${unsub}${unsub ? '<span style="margin:0 8px;opacity:.5;">|</span>' : ''}<a href="mailto:hello@example.com" style="color:${theme.muted};text-decoration:underline;font-size:12px;">联系我们</a></div>
        <div style="margin-top:14px;font-size:11px;opacity:.75;">© ${new Date().getFullYear()} ${esc(p.company ?? '')}. All rights reserved.</div>
      </div>
    </td></tr>`;
  },
  toText: (p) => [p.company, p.address, p.note, p.showUnsubscribe ? p.unsubscribeLabel ?? '取消订阅' : ''].filter(Boolean).join('\n')
};

export const htmlBlock: BlockDefinition<{ html: string }> = {
  type: 'html',
  label: '自定义 HTML',
  icon: 'code',
  category: 'advanced',
  defaultProps: { html: '<tr><td style="padding:20px 40px;">自定义邮件 HTML…</td></tr>' },
  fields: [{ key: 'html', label: '原始 HTML（可使用 {{变量}}）', type: 'textarea' }],
  render: (p) => p.html ?? '',
  toText: () => ''
};

export const builtinBlocks: BlockDefinition<any>[] = [
  headerBlock,
  heroBlock,
  headingBlock,
  paragraphBlock,
  buttonBlock,
  imageBlockDef,
  dividerBlock,
  spacerBlock,
  featuresBlock,
  cardsBlock,
  socialBlock,
  footerBlock,
  htmlBlock
];

export { escapeHtml };
