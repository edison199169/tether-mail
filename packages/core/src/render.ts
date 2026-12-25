import type {
  BlockDefinition,
  BlockRegistry,
  EmailBlock,
  EmailDocument,
  RenderContext,
  RenderOptions,
  RenderResult
} from './types';
import { createRegistry } from './registry';
import { builtinBlocks } from './blocks';
import { interpolate, resolveDeep, escapeHtml } from './interpolate';
import { minifyHtml, stripTags } from './utils';

/** 邮件客户端兼容的响应式样式（class 选择器在 <style> 中可用，内联样式保底） */
export function responsiveCss(doc: EmailDocument): string {
  const w = doc.theme.contentWidth;
  return `
  body{margin:0;padding:0;}
  table{border-collapse:collapse;mso-table-lspace:0pt;mso-table-rspace:0pt;}
  td,a,span{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;}
  img{-ms-interpolation-mode:bicubic;border:0;height:auto;line-height:100%;outline:none;text-decoration:none;}
  #mf-body{margin:0!important;padding:24px 0!important;background-color:${doc.theme.page};}
  #mf-wrapper{width:100%;max-width:${w}px;margin:0 auto;}
  #mf-container{width:100%;max-width:${w}px;background-color:${doc.theme.surface};border-radius:${doc.theme.radius}px;overflow:hidden;box-shadow:0 12px 40px rgba(15,23,42,.10);}
  .mf-card-cell{vertical-align:top;}
  @media only screen and (max-width:640px){
    #mf-body{padding:0!important;}
    #mf-container{border-radius:0!important;box-shadow:none!important;}
    .mf-px{padding-left:20px!important;padding-right:20px!important;}
    .mf-h1{font-size:28px!important;line-height:1.3!important;}
    .mf-card-cell,.mf-feature-cell{display:block!important;width:100%!important;max-width:100%!important;padding-left:0!important;padding-right:0!important;}
    .mf-stack{display:block!important;width:100%!important;}
    .mf-hide-sm{display:none!important;}
  }
  @media (prefers-color-scheme: dark){
    .mf-force-light{color-scheme:light only;}
  }`;
}

function buildContext(doc: EmailDocument, data: Record<string, unknown>, opts: RenderOptions): RenderContext {
  return {
    theme: doc.theme,
    data,
    resolve: (v) => resolveDeep(v, data),
    esc: (v) => escapeHtml(v),
    url: (v) => {
      const resolved = resolveDeep(v, data);
      const s = resolved === null || resolved === undefined ? '' : String(resolved);
      if (/^\s*(javascript|data|vbscript):/i.test(s)) return '#';
      return s;
    },
    unsubscribeUrl: opts.unsubscribeUrl ? interpolate(opts.unsubscribeUrl, data) : undefined
  };
}

/** 将文档渲染为完整邮件 HTML（含 DOCTYPE / head / 兼容注释） */
export function renderDocument(
  doc: EmailDocument,
  options: RenderOptions = {},
  registry?: BlockRegistry
): RenderResult {
  const reg = registry ?? createRegistry(builtinBlocks);
  const data: Record<string, unknown> = {
    ...(doc.variables ?? {}),
    ...(options.data ?? {})
  };
  const ctx = buildContext(doc, data, options);

  const blocksHtml = doc.blocks.map((block: EmailBlock) => {
    const def: BlockDefinition | undefined = reg.get(block.type);
    if (!def) {
      return `<!-- MailForge: 未注册的块类型 "${block.type}"，请安装对应插件 -->`;
    }
    const merged = { ...structuredCloneSafe(def.defaultProps ?? {}), ...structuredCloneSafe(block.props ?? {}) };
    const props = ctx.resolve(merged);
    try {
      return def.render(props, ctx);
    } catch (err) {
      return `<!-- MailForge: 块 "${block.type}" 渲染失败: ${(err as Error).message} -->`;
    }
  });

  const subject = interpolate(doc.subject ?? '', data);
  const preheader = doc.preheader ? interpolate(doc.preheader, data) : '';
  const preheaderHtml = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>`
    : '';

  const html = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" lang="zh-CN">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<meta http-equiv="X-UA-Compatible" content="IE=edge"/>
<meta name="x-apple-disable-message-reformatting"/>
<meta name="color-scheme" content="light"/>
<meta name="supported-color-schemes" content="light"/>
<title>${escapeHtml(subject)}</title>
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<style type="text/css">${responsiveCss(doc)}</style>
</head>
<body id="mf-body" style="margin:0;padding:24px 0;background-color:${doc.theme.page};">
${preheaderHtml}
<center role="article" aria-roledescription="email" lang="zh-CN" style="width:100%;background-color:${doc.theme.page};">
<table role="presentation" id="mf-wrapper" width="${doc.theme.contentWidth}" cellspacing="0" cellpadding="0" border="0" align="center" style="width:100%;max-width:${doc.theme.contentWidth}px;margin:0 auto;">
<tr><td>
  <table role="presentation" id="mf-container" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:${doc.theme.surface};border-radius:${doc.theme.radius}px;overflow:hidden;box-shadow:0 12px 40px rgba(15,23,42,.10);">
    ${blocksHtml.join('\n    ')}
  </table>
</td></tr>
</table>
${options.trackingHtml ?? ''}
</center>
</body>
</html>`;

  const text = documentToText(doc, data, reg, ctx);

  return {
    html: options.minify ? minifyHtml(html) : html,
    text,
    subject
  };
}

function structuredCloneSafe<T>(value: T): T {
  if (value === undefined || value === null) return value;
  return JSON.parse(JSON.stringify(value));
}

/** 生成纯文本版本（多部分邮件 / 无障碍 / 预览） */
export function documentToText(
  doc: EmailDocument,
  data?: Record<string, unknown>,
  registry?: BlockRegistry,
  ctx?: RenderContext
): string {
  const reg = registry ?? createRegistry(builtinBlocks);
  const d = data ?? { ...(doc.variables ?? {}) };
  const c = ctx ?? buildContext(doc, d, {});
  const lines: string[] = [];
  const subject = interpolate(doc.subject ?? '', d);
  lines.push(subject, '='.repeat(Math.min(48, Math.max(10, subject.length * 2))), '');

  for (const block of doc.blocks) {
    const def = reg.get(block.type);
    const merged = { ...(def?.defaultProps ?? {}), ...(block.props ?? {}) };
    const props = c.resolve(merged);
    let chunk = '';
    if (def?.toText) {
      chunk = def.toText(props, c);
    } else if (def?.render) {
      chunk = stripTags(interpolate(def.render(props, c), d));
    }
    if (chunk && chunk.trim()) lines.push(chunk.trim(), '');
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

/** 仅渲染片段（React/Vue 组件与扩展插入编辑器时使用），输出 <tr>…</tr> 或片段 */
export function renderBlock(
  type: string,
  props: Record<string, any>,
  theme: EmailDocument['theme'],
  data: Record<string, unknown> = {},
  registry?: BlockRegistry
): string {
  const reg = registry ?? createRegistry(builtinBlocks);
  const def = reg.get(type);
  if (!def) return `<!-- 未注册块: ${type} -->`;
  const ctx = buildContext({ theme } as EmailDocument, data, {});
  const merged = { ...structuredCloneSafe(def.defaultProps ?? {}), ...structuredCloneSafe(props ?? {}) };
  return def.render(ctx.resolve(merged), ctx);
}
