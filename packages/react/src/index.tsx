/**
 * tether-mail-react —— MailForge 的 React 适配
 *
 * 三种用法：
 * 1. <MailEmail document={doc} data={data} />  客户端直接渲染完整邮件（iframe 友好）
 * 2. <BlockRenderer type="hero" props={...} />  渲染单个块
 * 3. renderEmail(doc, opts)                     SSR/Node 输出完整 HTML 字符串
 *
 * 另外导出语义化邮件组件（Column/Row/Button/HtmlBlock），
 * 它们与 tether-mail-core 输出相同的邮件安全 table 结构。
 */
import React, { useMemo } from 'react';
import {
  renderDocument,
  renderBlock,
  createRegistry,
  builtinBlocks,
  type BlockRegistry,
  type EmailDocument,
  type RenderOptions,
  type RenderResult,
  type EmailTheme,
  type MailForgePlugin
} from 'tether-mail-core';

export interface MailEmailProps {
  document: EmailDocument;
  data?: Record<string, unknown>;
  options?: RenderOptions;
  registry?: BlockRegistry;
  plugins?: MailForgePlugin[];
  className?: string;
  style?: React.CSSProperties;
  /** 是否包裹沙箱 iframe（预览邮件时隔离样式）。默认 false，直接内联。 */
  iframe?: boolean;
  title?: string;
}

function useRegistry(registry?: BlockRegistry, plugins?: MailForgePlugin[]): BlockRegistry {
  return useMemo(() => {
    if (registry) return registry;
    const r = createRegistry(builtinBlocks);
    plugins?.forEach((p) => r.use(p));
    return r;
  }, [registry, plugins]);
}

/** 渲染完整邮件 HTML（SSR 安全） */
export function renderEmail(
  document: EmailDocument,
  options?: RenderOptions,
  registry?: BlockRegistry
): RenderResult {
  return renderDocument(document, options, registry);
}

/** 完整邮件组件：默认用 div + dangerouslySetInnerHTML；iframe 模式用于预览隔离 */
export function MailEmail({ document, data, options, registry, plugins, className, style, iframe, title }: MailEmailProps) {
  const reg = useRegistry(registry, plugins);
  const result = useMemo(
    () => renderDocument(document, { ...options, data: { ...(options?.data ?? {}), ...(data ?? {}) } }, reg),
    [document, options, data, reg]
  );

  if (iframe) {
    return (
      <iframe
        title={title ?? result.subject}
        className={className}
        style={{ width: '100%', border: 0, minHeight: 600, ...style }}
        srcDoc={result.html}
        sandbox=""
      />
    );
  }
  return <div className={className} style={style} dangerouslySetInnerHTML={{ __html: result.html }} />;
}

export interface BlockRendererProps {
  type: string;
  props?: Record<string, any>;
  theme?: EmailTheme;
  data?: Record<string, unknown>;
  registry?: BlockRegistry;
  plugins?: MailForgePlugin[];
  className?: string;
}

/** 单块渲染器（输出 <tr> 级 HTML，适合嵌入邮件 table 或实时预览） */
export function BlockRenderer({ type, props, theme, data, registry, plugins, className }: BlockRendererProps) {
  const reg = useRegistry(registry, plugins);
  const html = useMemo(
    () =>
      renderBlock(
        type,
        props ?? {},
        theme ?? ({} as EmailTheme),
        data ?? {},
        reg
      ),
    [type, props, theme, data, reg]
  );
  return (
    <table className={className} role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0}
      dangerouslySetInnerHTML={{ __html: html }} />
  );
}

/* ------------------------------------------------------------------ */
/* 语义化邮件组件（手写邮件模板时使用，输出邮件安全结构）                 */
/* ------------------------------------------------------------------ */

export interface EmailHtmlProps {
  html: string;
  className?: string;
}

/** 直接插入一段邮件行 HTML（<tr>…</tr>） */
export function HtmlBlock({ html, className }: EmailHtmlProps) {
  return <table className={className} role="presentation" width="100%" cellPadding={0} cellSpacing={0} border={0}
    dangerouslySetInnerHTML={{ __html: html }} />;
}

export interface RowProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
}

/** 邮件行：对应 <tr>，需放在 <EmailTable> 内 */
export function Row({ children, style, className }: RowProps) {
  return <tr className={className} style={style}>{children}</tr>;
}

export interface ColumnProps {
  children: React.ReactNode;
  width?: number | string;
  align?: 'left' | 'center' | 'right';
  valign?: 'top' | 'middle' | 'bottom';
  style?: React.CSSProperties;
  className?: string;
}

/** 邮件列：对应 <td>，移动端可配合 className="mf-card-cell" 堆叠 */
export function Column({ children, width, align, valign = 'top', style, className }: ColumnProps) {
  return (
    <td
      className={className}
      width={width}
      align={align}
      valign={valign}
      style={{ width: typeof width === 'number' ? `${width}px` : width, verticalAlign: valign, ...style }}
    >
      {children}
    </td>
  );
}

export interface EmailTableProps {
  children: React.ReactNode;
  width?: number | string;
  className?: string;
  style?: React.CSSProperties;
  bgColor?: string;
}

/** 邮件 table 容器 */
export function EmailTable({ children, width = '100%', className, style, bgColor }: EmailTableProps) {
  return (
    <table
      className={className}
      role="presentation"
      width={width}
      cellPadding={0}
      cellSpacing={0}
      border={0}
      {...(bgColor ? { bgColor } : {})}
      style={{ borderCollapse: 'collapse', width: typeof width === 'number' ? `${width}px` : width, ...style }}
    >
      <tbody>{children}</tbody>
    </table>
  );
}

export interface MailButtonProps {
  href: string;
  children: React.ReactNode;
  theme?: EmailTheme;
  align?: 'left' | 'center' | 'right';
  full?: boolean;
}

/** 邮件按钮（React 声明式版本，带 MSO VML 兜底由 core 的 bulletproof 渲染更完整；此处为轻量内联版） */
export function MailButton({ href, children, theme, align = 'center', full }: MailButtonProps) {
  const brand = theme?.brand ?? '#4f46e5';
  const contrast = theme?.brandContrast ?? '#ffffff';
  const radius = theme?.radius ?? 14;
  return (
    <EmailTable>
      <Row>
        <Column align={align}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            style={{
              display: 'inline-block',
              padding: '15px 34px',
              backgroundColor: brand,
              color: contrast,
              borderRadius: radius,
              fontWeight: 700,
              fontSize: 16,
              lineHeight: 1.2,
              textDecoration: 'none',
              width: full ? '100%' : undefined,
              textAlign: 'center'
            }}
          >
            {children}
          </a>
        </Column>
      </Row>
    </EmailTable>
  );
}

export * from 'tether-mail-core';
