import type { EmailTheme } from './types';

export function px(value: number | string | undefined, fallback = 0): string {
  if (value === undefined || value === null || value === '') return `${fallback}px`;
  if (typeof value === 'number') return `${value}px`;
  return /^\d+$/.test(value) ? `${value}px` : value;
}

export function safeHref(href: unknown): string {
  const str = href === null || href === undefined ? '' : String(href);
  if (!str) return '#';
  if (/^\s*(javascript|data|vbscript):/i.test(str)) return '#';
  return str;
}

/** 按钮的 bulletproof 写法：VML + table + a，Outlook 也可点击 */
export function bulletproofButton(
  label: string,
  href: string,
  theme: EmailTheme,
  opts: { align?: 'left' | 'center' | 'right'; full?: boolean; paddingY?: number; paddingX?: number } = {}
): string {
  const align = opts.align ?? 'center';
  const py = opts.paddingY ?? 15;
  const pxv = opts.paddingX ?? 34;
  const radius = theme.radius;
  const bg = theme.brand;
  const color = theme.brandContrast;
  const msoWidth = opts.full ? theme.contentWidth - 80 : undefined;

  const inner = `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="${align}" style="margin:0 ${align === 'center' ? 'auto' : '0'};">
    <tr>
      <td align="${align}" bgcolor="${bg}" style="border-radius:${radius}px;background-color:${bg};">
        <!--[if mso]>
        <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word"
          href="${safeHref(href)}" style="height:${py * 2 + 22}px;v-text-anchor:middle;width:${msoWidth ?? 200}px;" arcsize="${Math.min(50, Math.round((radius / 22) * 100))}%" stroke="f" fillcolor="${bg}">
          <w:anchorlock/>
          <center style="color:${color};font-family:Arial,sans-serif;font-size:16px;font-weight:bold;">${label}</center>
        </v:roundrect>
        <![endif]-->
        <!--[if !mso]><!-->
        <a href="${safeHref(href)}" target="_blank"
          style="display:inline-block;padding:${py}px ${pxv}px;font-family:${theme.fontFamily};font-size:16px;line-height:1.2;text-decoration:none;font-weight:700;color:${color};background-color:${bg};border-radius:${radius}px;mso-hide:all;">
          ${label}
        </a>
        <!--<![endif]-->
      </td>
    </tr>
  </table>`;
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="${align}" style="padding:4px 0;">${inner}</td></tr></table>`;
}

export function imageBlock(
  src: string,
  alt: string,
  theme: EmailTheme,
  opts: { width?: number; radius?: number; href?: string; fluid?: boolean } = {}
): string {
  const width = opts.width ?? theme.contentWidth - 80;
  const radius = opts.radius ?? theme.radius;
  const img = `<img src="${safeHref(src)}" alt="${alt ?? ''}" width="${width}" style="display:block;width:100%;max-width:${width}px;height:auto;border:0;border-radius:${radius}px;outline:none;text-decoration:none;" />`;
  if (opts.href) {
    return `<a href="${safeHref(opts.href)}" target="_blank" style="text-decoration:none;">${img}</a>`;
  }
  return img;
}

/** 极简 HTML 压缩：仅移除标签间的换行/冗余空白，保留 pre/内容 */
export function minifyHtml(html: string): string {
  return html
    .replace(/<!--(?!\[if|<!\[endif)[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function stripTags(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
