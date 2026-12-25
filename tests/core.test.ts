import { describe, it, expect } from 'vitest';
import {
  MailForge,
  renderEmail,
  builtinTemplates,
  themes,
  interpolate,
  escapeHtml,
  createRegistry,
  type EmailDocument
} from 'tether-mail-core';
import { ecommercePlugin } from 'tether-mail-plugin-ecommerce';

describe('interpolate', () => {
  it('替换普通变量并做 HTML 转义', () => {
    expect(interpolate('Hi {{name}}', { name: '<b>A</b>' })).toBe('Hi &lt;b&gt;A&lt;/b&gt;');
  });
  it('支持循环区块', () => {
    const tpl = '{{#items}}<li>{{name}}</li>{{/items}}';
    const out = interpolate(tpl, { items: [{ name: 'a' }, { name: 'b' }] });
    expect(out).toBe('<li>a</li><li>b</li>');
  });
  it('缺失变量渲染为空，不泄漏花括号', () => {
    expect(interpolate('{{missing}}!', {})).toBe('!');
  });
});

describe('builtin templates', () => {
  it('内置至少 8 套模板且每套都能渲染', () => {
    expect(builtinTemplates.length).toBeGreaterThanOrEqual(8);
    for (const tpl of builtinTemplates) {
      const result = renderEmail(tpl.document, {
        data: {
          user_name: '测试用户',
          brand_name: 'MailForge',
          code: '123456',
          action_url: 'https://example.com/x',
          order_no: 'T1',
          total: '¥100'
        }
      });
      expect(result.html.toLowerCase()).toContain('<!doctype');
      expect(result.html).toContain('<table');
      expect(result.text.length).toBeGreaterThan(40);
      expect(result.subject).not.toContain('{{');
      // 不允许未解析的顶层变量残留（块内示例变量除外，这里仅检查 subject）
      expect(result.html).toContain('</html>');
    }
  });

  it('渲染结果包含邮件兼容关键结构', () => {
    const tpl = builtinTemplates[0];
    const { html } = renderEmail(tpl.document);
    expect(html).toContain('xmlns:v="urn:schemas-microsoft-com:vml"');
    expect(html).toContain('@media only screen');
    expect(html).toContain('charset="utf-8"');
  });

  it('变量注入到主题与正文', () => {
    const doc: EmailDocument = {
      version: 1,
      subject: 'Hello {{who}}',
      theme: themes.light,
      blocks: [{ id: '1', type: 'paragraph', props: { text: 'Dear {{who}}' } }]
    };
    const r = renderEmail(doc, { data: { who: 'World' } });
    expect(r.subject).toBe('Hello World');
    expect(r.html).toContain('Dear World');
  });
});

describe('plugin system', () => {
  it('注册电商插件后可渲染自定义块与插件模板', () => {
    const mf = new MailForge({ plugins: [ecommercePlugin] });
    expect(mf.registry.has('order-summary')).toBe(true);
    expect(mf.registry.has('product-grid')).toBe(true);
    expect(mf.templates.some((t) => t.id === 'ecommerce-abandoned-cart')).toBe(true);

    const result = mf.renderTemplate('ecommerce-abandoned-cart', {
      data: { user_name: '小明', total: '¥1,299.00' }
    });
    expect(result.html).toContain('静噪无线耳机');
    expect(result.html).toContain('通勤双肩包');
    expect(result.html).toContain('搭配推荐');
    expect(result.html).toContain('¥1,299.00');
  });

  it('未注册块类型时输出注释而不是抛错', () => {
    const doc: EmailDocument = {
      version: 1,
      subject: 'x',
      theme: themes.light,
      blocks: [{ id: 'x', type: 'not-exists', props: {} }]
    };
    const r = renderEmail(doc, {}, createRegistry());
    expect(r.html).toContain('未注册的块类型');
  });
});

describe('security', () => {
  it('escapeHtml 转义危险字符', () => {
    expect(escapeHtml(`<script>alert('x')</script>`)).toContain('&lt;script&gt;');
  });
});
