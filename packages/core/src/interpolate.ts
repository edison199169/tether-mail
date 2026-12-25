/**
 * 轻量 Mustache 风格变量插值：
 *   {{name}}            取值（HTML 转义）
 *   {{#items}}...{{/items}}  数组循环 / 布尔区块
 *   {{{html}}}          不转义
 * 缺失变量统一渲染为空字符串，保证邮件不会把 {{xxx}} 泄漏给用户。
 */

const HTML_ESCAPE: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE[ch]);
}

export function escapeUrl(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (!str) return '';
  // 仅允许安全协议，阻断 javascript: 等
  if (/^\s*(javascript|data|vbscript):/i.test(str)) return '#';
  return escapeHtml(str);
}

/** 按 a.b.c 路径取值 */
export function getPath(data: Record<string, any>, path: string): any {
  const clean = path.trim();
  if (!clean || clean === '.') return data;
  return clean.split('.').reduce((acc, key) => {
    if (acc === null || acc === undefined) return undefined;
    return acc[key];
  }, data);
}

const SECTION_RE = /\{\{([#^])([\w.]+)\}\}([\s\S]*?)\{\{\/\2\}\}/g;
const UNESCAPED_RE = /\{\{\{\s*([\w.]+)\s*\}\}\}/g;
const VAR_RE = /\{\{\s*([\w.]+)\s*\}\}/g;

function renderTemplate(tpl: string, data: Record<string, any>): string {
  let out = tpl;

  // 先处理区块（支持递归，使嵌套数组/对象可用）
  out = out.replace(SECTION_RE, (_m, sigil: string, key: string, inner: string) => {
    const value = getPath(data, key);
    if (sigil === '#') {
      if (Array.isArray(value)) {
        return value.map((item) => renderTemplate(inner, asContext(item, data))).join('');
      }
      if (value && typeof value === 'object') {
        return renderTemplate(inner, { ...data, ...value });
      }
      if (value) return renderTemplate(inner, data);
      return '';
    }
    // ^ 空值反转区块
    const empty =
      value === undefined || value === null || value === false || value === '' ||
      (Array.isArray(value) && value.length === 0);
    return empty ? renderTemplate(inner, data) : '';
  });

  out = out.replace(UNESCAPED_RE, (_m, key: string) => {
    const v = getPath(data, key);
    return v === undefined || v === null ? '' : String(v);
  });

  out = out.replace(VAR_RE, (_m, key: string) => escapeHtml(getPath(data, key)));

  return out;
}

function asContext(item: any, parent: Record<string, any>): Record<string, any> {
  if (item && typeof item === 'object' && !Array.isArray(item)) return { ...parent, ...item };
  return { ...parent, '.': item, this: item };
}

export function interpolate(template: string, data: Record<string, unknown> = {}): string {
  return renderTemplate(template, data as Record<string, any>);
}

/** 递归解析任意 JSON 结构中字符串里的变量 */
export function resolveDeep<T>(value: T, data: Record<string, unknown>): T {
  if (typeof value === 'string') return interpolate(value, data) as unknown as T;
  if (Array.isArray(value)) return value.map((v) => resolveDeep(v, data)) as unknown as T;
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      result[k] = resolveDeep(v, data);
    }
    return result as T;
  }
  return value;
}
