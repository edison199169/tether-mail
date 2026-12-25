/**
 * tether-mail-core —— 框架无关的精美邮件模板引擎
 *
 * @example
 * ```ts
 * import { renderEmail, builtinTemplates } from 'tether-mail-core';
 * const tpl = builtinTemplates[0];
 * const result = renderEmail(tpl.document, { data: { code: '123456' } });
 * console.log(result.html, result.text);
 * ```
 */

export * from './types';
export { themes, lightTheme, darkTheme, defineTheme, FONT_SANS, FONT_SERIF } from './theme';
export { createRegistry } from './registry';
export { interpolate, escapeHtml, escapeUrl, getPath, resolveDeep } from './interpolate';
export { renderDocument, renderBlock, documentToText, responsiveCss } from './render';
export { builtinBlocks } from './blocks';
export {
  builtinTemplates,
  getTemplate,
  createTemplate,
  createDocument,
  block,
  bid,
  commonVariables,
  verifyEmail,
  passwordReset,
  welcomeOnboarding,
  newsletter,
  orderConfirmation,
  promoSale,
  productNotification,
  eventInvitation
} from './templates';
export { bulletproofButton, imageBlock, minifyHtml, stripTags } from './utils';

import type { BlockDefinition, EmailDocument, EmailTemplate, MailForgePlugin, RenderOptions, RenderResult, BlockRegistry } from './types';
import { createRegistry } from './registry';
import { builtinBlocks } from './blocks';
import { renderDocument } from './render';
import { builtinTemplates, getTemplate } from './templates';

export interface MailForgeOptions {
  /** 额外插件（块 + 模板） */
  plugins?: MailForgePlugin[];
  /** 额外自定义块 */
  blocks?: BlockDefinition[];
  /** 额外模板 */
  templates?: EmailTemplate[];
}

export class MailForge {
  readonly registry: BlockRegistry;
  readonly templates: EmailTemplate[];

  constructor(options: MailForgeOptions = {}) {
    this.registry = createRegistry(builtinBlocks);
    options.blocks?.forEach((b) => this.registry.register(b));
    options.plugins?.forEach((p) => this.registry.use(p));
    const pluginTemplates = options.plugins?.flatMap((p) => p.templates ?? []) ?? [];
    this.templates = [...pluginTemplates, ...(options.templates ?? []), ...builtinTemplates];
  }

  use(plugin: MailForgePlugin): this {
    this.registry.use(plugin);
    if (plugin.templates?.length) this.templates.unshift(...plugin.templates);
    return this;
  }

  render(document: EmailDocument, options?: RenderOptions): RenderResult {
    return renderDocument(document, options, this.registry);
  }

  renderTemplate(templateOrId: EmailTemplate | string, options?: RenderOptions): RenderResult {
    const tpl =
      typeof templateOrId === 'string'
        ? this.templates.find((t) => t.id === templateOrId)
        : templateOrId;
    if (!tpl) throw new Error(`[MailForge] 模板不存在: ${String(templateOrId)}`);
    return this.render(tpl.document, options);
  }

  getTemplate(id: string): EmailTemplate | undefined {
    return this.templates.find((t) => t.id === id);
  }
}

/** 一步渲染：文档 -> { html, text, subject } */
export function renderEmail(document: EmailDocument, options?: RenderOptions): RenderResult {
  return renderDocument(document, options);
}

/** 一步渲染内置/传入模板 */
export function renderTemplateById(
  id: string,
  options?: RenderOptions,
  extraTemplates: EmailTemplate[] = []
): RenderResult {
  const tpl = getTemplate(id, extraTemplates);
  if (!tpl) throw new Error(`[MailForge] 模板不存在: ${id}`);
  return renderDocument(tpl.document, options);
}
