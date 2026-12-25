// src/theme.ts
var FONT_SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif";
var FONT_SERIF = "Georgia,'Times New Roman','Songti SC','SimSun',serif";
var lightTheme = {
  brand: "#4f46e5",
  brandContrast: "#ffffff",
  page: "#f3f4f6",
  surface: "#ffffff",
  text: "#111827",
  muted: "#6b7280",
  border: "#e5e7eb",
  radius: 14,
  fontFamily: FONT_SANS,
  contentWidth: 600,
  dark: false
};
var darkTheme = {
  brand: "#818cf8",
  brandContrast: "#0b1020",
  page: "#0b1020",
  surface: "#151b31",
  text: "#e8eaf2",
  muted: "#9aa3bf",
  border: "#28304f",
  radius: 16,
  fontFamily: FONT_SANS,
  contentWidth: 600,
  dark: true
};
var themes = {
  light: lightTheme,
  dark: darkTheme,
  /** 暖色电商 */
  sunset: {
    ...lightTheme,
    brand: "#ea580c",
    brandContrast: "#fff7ed",
    page: "#fff7ed",
    surface: "#ffffff",
    text: "#431407",
    muted: "#9a3412",
    border: "#fed7aa",
    radius: 18
  },
  /** 清新交易 */
  ocean: {
    ...lightTheme,
    brand: "#0e7490",
    brandContrast: "#ecfeff",
    page: "#ecfeff",
    surface: "#ffffff",
    text: "#083344",
    muted: "#0e7490",
    border: "#a5f3fc",
    radius: 10
  },
  /** 极简编辑风 */
  mono: {
    ...lightTheme,
    brand: "#111111",
    brandContrast: "#ffffff",
    page: "#ffffff",
    surface: "#ffffff",
    text: "#111111",
    muted: "#666666",
    border: "#e5e5e5",
    radius: 0
  },
  /** 轻奢黑金 */
  noir: {
    ...darkTheme,
    brand: "#d4af37",
    brandContrast: "#111111",
    page: "#0c0c0d",
    surface: "#1a1a1d",
    text: "#f5f1e6",
    muted: "#b8ad93",
    border: "#3a352a",
    radius: 4
  },
  /** 商务蓝 */
  corporate: {
    ...lightTheme,
    brand: "#1d4ed8",
    brandContrast: "#ffffff",
    page: "#eef2ff",
    surface: "#ffffff",
    text: "#0f172a",
    muted: "#475569",
    border: "#dbe3f0",
    radius: 8
  },
  /** 健康绿 */
  fresh: {
    ...lightTheme,
    brand: "#059669",
    brandContrast: "#ecfdf5",
    page: "#ecfdf5",
    surface: "#ffffff",
    text: "#06281c",
    muted: "#047857",
    border: "#a7f3d0",
    radius: 20
  }
};
function defineTheme(theme) {
  return { ...lightTheme, ...theme };
}

// src/registry.ts
function createRegistry(initial = []) {
  const blocks = /* @__PURE__ */ new Map();
  const registry = {
    register(definition) {
      if (!definition?.type) throw new Error("[MailForge] BlockDefinition.type is required");
      blocks.set(definition.type, definition);
    },
    get(type) {
      return blocks.get(type);
    },
    list() {
      return [...blocks.values()];
    },
    has(type) {
      return blocks.has(type);
    },
    use(plugin) {
      plugin.install?.(registry);
      plugin.blocks?.forEach((b) => registry.register(b));
    }
  };
  initial.forEach((b) => registry.register(b));
  return registry;
}

// src/interpolate.ts
var HTML_ESCAPE = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
function escapeHtml(value) {
  if (value === null || value === void 0) return "";
  return String(value).replace(/[&<>"']/g, (ch) => HTML_ESCAPE[ch]);
}
function escapeUrl(value) {
  const str = value === null || value === void 0 ? "" : String(value);
  if (!str) return "";
  if (/^\s*(javascript|data|vbscript):/i.test(str)) return "#";
  return escapeHtml(str);
}
function getPath(data, path) {
  const clean = path.trim();
  if (!clean || clean === ".") return data;
  return clean.split(".").reduce((acc, key) => {
    if (acc === null || acc === void 0) return void 0;
    return acc[key];
  }, data);
}
var SECTION_RE = /\{\{([#^])([\w.]+)\}\}([\s\S]*?)\{\{\/\2\}\}/g;
var UNESCAPED_RE = /\{\{\{\s*([\w.]+)\s*\}\}\}/g;
var VAR_RE = /\{\{\s*([\w.]+)\s*\}\}/g;
function renderTemplate(tpl, data) {
  let out = tpl;
  out = out.replace(SECTION_RE, (_m, sigil, key, inner) => {
    const value = getPath(data, key);
    if (sigil === "#") {
      if (Array.isArray(value)) {
        return value.map((item) => renderTemplate(inner, asContext(item, data))).join("");
      }
      if (value && typeof value === "object") {
        return renderTemplate(inner, { ...data, ...value });
      }
      if (value) return renderTemplate(inner, data);
      return "";
    }
    const empty = value === void 0 || value === null || value === false || value === "" || Array.isArray(value) && value.length === 0;
    return empty ? renderTemplate(inner, data) : "";
  });
  out = out.replace(UNESCAPED_RE, (_m, key) => {
    const v = getPath(data, key);
    return v === void 0 || v === null ? "" : String(v);
  });
  out = out.replace(VAR_RE, (_m, key) => escapeHtml(getPath(data, key)));
  return out;
}
function asContext(item, parent) {
  if (item && typeof item === "object" && !Array.isArray(item)) return { ...parent, ...item };
  return { ...parent, ".": item, this: item };
}
function interpolate(template, data = {}) {
  return renderTemplate(template, data);
}
function resolveDeep(value, data) {
  if (typeof value === "string") return interpolate(value, data);
  if (Array.isArray(value)) return value.map((v) => resolveDeep(v, data));
  if (value && typeof value === "object") {
    const result = {};
    for (const [k, v] of Object.entries(value)) {
      result[k] = resolveDeep(v, data);
    }
    return result;
  }
  return value;
}

// src/utils.ts
function safeHref(href) {
  const str = href === null || href === void 0 ? "" : String(href);
  if (!str) return "#";
  if (/^\s*(javascript|data|vbscript):/i.test(str)) return "#";
  return str;
}
function bulletproofButton(label, href, theme, opts = {}) {
  const align = opts.align ?? "center";
  const py = opts.paddingY ?? 15;
  const pxv = opts.paddingX ?? 34;
  const radius = theme.radius;
  const bg = theme.brand;
  const color = theme.brandContrast;
  const msoWidth = opts.full ? theme.contentWidth - 80 : void 0;
  const inner = `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="${align}" style="margin:0 ${align === "center" ? "auto" : "0"};">
    <tr>
      <td align="${align}" bgcolor="${bg}" style="border-radius:${radius}px;background-color:${bg};">
        <!--[if mso]>
        <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word"
          href="${safeHref(href)}" style="height:${py * 2 + 22}px;v-text-anchor:middle;width:${msoWidth ?? 200}px;" arcsize="${Math.min(50, Math.round(radius / 22 * 100))}%" stroke="f" fillcolor="${bg}">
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
function imageBlock(src, alt, theme, opts = {}) {
  const width = opts.width ?? theme.contentWidth - 80;
  const radius = opts.radius ?? theme.radius;
  const img = `<img src="${safeHref(src)}" alt="${alt ?? ""}" width="${width}" style="display:block;width:100%;max-width:${width}px;height:auto;border:0;border-radius:${radius}px;outline:none;text-decoration:none;" />`;
  if (opts.href) {
    return `<a href="${safeHref(opts.href)}" target="_blank" style="text-decoration:none;">${img}</a>`;
  }
  return img;
}
function minifyHtml(html) {
  return html.replace(/<!--(?!\[if|<!\[endif)[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").trim();
}
function stripTags(html) {
  return html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
}

// src/blocks/index.ts
var wrapper = (inner, padding = "24px 40px") => `<tr><td align="left" style="padding:${padding};">${inner}</td></tr>`;
var headerBlock = {
  type: "header",
  label: "\u9876\u90E8\u54C1\u724C\u680F",
  icon: "masthead",
  category: "structure",
  defaultProps: { brandName: "MailForge", align: "left", logoWidth: 150 },
  fields: [
    { key: "brandName", label: "\u54C1\u724C\u540D\u79F0\uFF08\u65E0 Logo \u65F6\u663E\u793A\uFF09", type: "text" },
    { key: "logoUrl", label: "Logo \u56FE\u7247", type: "image" },
    { key: "logoWidth", label: "Logo \u5BBD\u5EA6", type: "number", min: 60, max: 320, step: 10 },
    { key: "brandUrl", label: "\u70B9\u51FB\u8DF3\u8F6C\u94FE\u63A5", type: "url" },
    { key: "align", label: "\u5BF9\u9F50", type: "align" },
    { key: "background", label: "\u80CC\u666F\u8272\uFF08\u7559\u7A7A\u8DDF\u968F\u4E3B\u9898\u5361\u7247\uFF09", type: "color" }
  ],
  render: (p, { theme, esc }) => {
    const align = p.align ?? "left";
    const bg = p.background ?? theme.surface;
    const content = p.logoUrl ? imageBlock(p.logoUrl, p.brandName ?? "logo", theme, { width: p.logoWidth ?? 150, radius: 0 }) : `<span style="font-family:${theme.fontFamily};font-size:22px;font-weight:800;letter-spacing:.5px;color:${theme.text};">${esc(p.brandName ?? "")}</span>`;
    const linked = p.brandUrl ? `<a href="${p.brandUrl}" target="_blank" style="text-decoration:none;">${content}</a>` : content;
    return `<tr><td bgcolor="${bg}" style="padding:22px 40px;background-color:${bg};border-bottom:1px solid ${theme.border};">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr>
        <td align="${align}" style="font-size:0;line-height:0;">${linked}</td>
      </tr></table>
    </td></tr>`;
  },
  toText: (p) => p.brandName ?? ""
};
var heroBlock = {
  type: "hero",
  label: "\u4E3B\u89C6\u89C9 Hero",
  icon: "hero",
  category: "content",
  defaultProps: {
    eyebrow: "",
    title: "\u7528\u4E00\u5C01\u597D\u90AE\u4EF6\uFF0C\u6253\u52A8\u4F60\u7684\u7528\u6237",
    subtitle: "\u53EF\u89C6\u5316\u7F16\u8F91\u3001\u5168\u7AEF\u517C\u5BB9\u3001\u4E00\u5957\u6A21\u677F\u9002\u914D\u6240\u6709\u90AE\u4EF6\u7C7B\u578B\u3002",
    ctaLabel: "\u7ACB\u5373\u5F00\u59CB",
    ctaUrl: "https://example.com",
    align: "center"
  },
  fields: [
    { key: "eyebrow", label: "\u7709\u6807\uFF08\u5C0F\u6807\u7B7E\uFF09", type: "text" },
    { key: "title", label: "\u4E3B\u6807\u9898", type: "textarea" },
    { key: "subtitle", label: "\u526F\u6807\u9898", type: "textarea" },
    { key: "imageUrl", label: "\u4E3B\u56FE\uFF08\u53EF\u9009\uFF09", type: "image" },
    { key: "imageAlt", label: "\u56FE\u7247\u66FF\u4EE3\u6587\u672C", type: "text" },
    { key: "ctaLabel", label: "\u6309\u94AE\u6587\u6848", type: "text" },
    { key: "ctaUrl", label: "\u6309\u94AE\u94FE\u63A5", type: "url" },
    { key: "align", label: "\u5BF9\u9F50", type: "align" },
    { key: "background", label: "\u80CC\u666F\u8272", type: "color" },
    { key: "titleColor", label: "\u6807\u9898\u989C\u8272", type: "color" }
  ],
  render: (p, { theme, esc, url }) => {
    const align = p.align ?? "center";
    const bg = p.background ?? theme.surface;
    const titleColor = p.titleColor ?? theme.text;
    const eyebrow = p.eyebrow ? `<div style="display:inline-block;padding:5px 12px;border-radius:999px;background:${theme.brand}1a;color:${theme.brand};font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:16px;">${esc(p.eyebrow)}</div>` : "";
    const image = p.imageUrl ? `<tr><td align="center" style="padding:8px 0 22px;">${imageBlock(url(p.imageUrl), p.imageAlt ?? "", theme, { width: theme.contentWidth - 80, radius: theme.radius })}</td></tr>` : "";
    const btn = p.ctaLabel ? `<tr><td align="${align}" style="padding-top:22px;">${bulletproofButton(esc(p.ctaLabel), url(p.ctaUrl), theme, { align })}</td></tr>` : "";
    return `<tr><td bgcolor="${bg}" style="padding:48px 40px 40px;background-color:${bg};">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
        ${image}
        <tr><td align="${align}">
          ${eyebrow ? `<div align="${align}">${eyebrow}</div>` : ""}
          <h1 style="margin:0 0 14px;font-family:${theme.fontFamily};font-size:34px;line-height:1.25;font-weight:800;color:${titleColor};text-align:${align};">${esc(p.title)}</h1>
          ${p.subtitle ? `<p style="margin:0;font-family:${theme.fontFamily};font-size:17px;line-height:1.7;color:${theme.muted};text-align:${align};">${esc(p.subtitle)}</p>` : ""}
        </td></tr>
        ${btn}
      </table>
    </td></tr>`;
  },
  toText: (p) => [p.eyebrow, p.title, p.subtitle, p.ctaLabel].filter(Boolean).join("\n")
};
var headingBlock = {
  type: "heading",
  label: "\u6807\u9898",
  icon: "heading",
  category: "content",
  defaultProps: { text: "\u7AE0\u8282\u6807\u9898", level: 2, align: "left" },
  fields: [
    { key: "text", label: "\u6807\u9898\u6587\u672C", type: "textarea" },
    { key: "level", label: "\u5C42\u7EA7", type: "select", options: [
      { label: "H1 \u5927\u6807\u9898", value: "1" },
      { label: "H2 \u7AE0\u8282", value: "2" },
      { label: "H3 \u5C0F\u8282", value: "3" }
    ] },
    { key: "align", label: "\u5BF9\u9F50", type: "align" },
    { key: "color", label: "\u989C\u8272", type: "color" }
  ],
  render: (p, { theme, esc }) => {
    const level = Number(p.level ?? 2);
    const size = level === 1 ? 30 : level === 3 ? 19 : 24;
    const color = p.color ?? theme.text;
    return wrapper(
      `<h${level} style="margin:0;font-family:${theme.fontFamily};font-size:${size}px;line-height:1.35;font-weight:800;color:${color};text-align:${p.align ?? "left"};">${esc(p.text)}</h${level}>`,
      "28px 40px 8px"
    );
  },
  toText: (p) => p.text
};
var paragraphBlock = {
  type: "paragraph",
  label: "\u6B63\u6587\u6BB5\u843D",
  icon: "paragraph",
  category: "content",
  defaultProps: { text: "\u5728\u8FD9\u91CC\u4E66\u5199\u90AE\u4EF6\u6B63\u6587\uFF0C\u652F\u6301 {{\u53D8\u91CF}} \u63D2\u503C\u3002", align: "left", size: 16 },
  fields: [
    { key: "text", label: "\u6BB5\u843D\u5185\u5BB9\uFF08\u652F\u6301 {{\u53D8\u91CF}} \u4E0E\u7B80\u5355\u6362\u884C\uFF09", type: "richtext" },
    { key: "align", label: "\u5BF9\u9F50", type: "align" },
    { key: "size", label: "\u5B57\u53F7", type: "number", min: 12, max: 24, step: 1 },
    { key: "color", label: "\u989C\u8272", type: "color" }
  ],
  render: (p, { theme }) => {
    const html = escapeHtml(p.text ?? "").replace(/\n/g, "<br/>");
    return wrapper(
      `<p style="margin:0;font-family:${theme.fontFamily};font-size:${p.size ?? 16}px;line-height:1.75;color:${p.color ?? theme.text};text-align:${p.align ?? "left"};">${html}</p>`,
      "10px 40px"
    );
  },
  toText: (p) => p.text ?? ""
};
var buttonBlock = {
  type: "button",
  label: "\u884C\u52A8\u6309\u94AE",
  icon: "button",
  category: "content",
  defaultProps: { label: "\u786E\u8BA4\u64CD\u4F5C", url: "https://example.com", align: "center", full: false },
  fields: [
    { key: "label", label: "\u6309\u94AE\u6587\u6848", type: "text" },
    { key: "url", label: "\u94FE\u63A5", type: "url" },
    { key: "align", label: "\u5BF9\u9F50", type: "align" },
    { key: "full", label: "\u6574\u884C\u5BBD\u5EA6\uFF08\u79FB\u52A8\u7AEF\u53CB\u597D\uFF09", type: "toggle" }
  ],
  render: (p, ctx) => wrapper(bulletproofButton(ctx.esc(p.label), ctx.url(p.url), ctx.theme, { align: p.align ?? "center", full: p.full }), "18px 40px"),
  toText: (p) => `${p.label ?? ""} -> ${p.url ?? ""}`
};
var imageBlockDef = {
  type: "image",
  label: "\u56FE\u7247",
  icon: "image",
  category: "content",
  defaultProps: { src: "", alt: "", radius: 12 },
  fields: [
    { key: "src", label: "\u56FE\u7247\u5730\u5740", type: "image" },
    { key: "alt", label: "\u66FF\u4EE3\u6587\u672C", type: "text" },
    { key: "href", label: "\u70B9\u51FB\u8DF3\u8F6C\uFF08\u53EF\u9009\uFF09", type: "url" },
    { key: "width", label: "\u5BBD\u5EA6\uFF08\u7559\u7A7A\u81EA\u9002\u5E94\uFF09", type: "number", min: 80, max: 600, step: 10 },
    { key: "radius", label: "\u5706\u89D2", type: "number", min: 0, max: 40, step: 2 }
  ],
  render: (p, ctx) => wrapper(
    p.src ? imageBlock(ctx.url(p.src), p.alt ?? "", ctx.theme, {
      width: p.width ?? ctx.theme.contentWidth - 80,
      radius: p.radius ?? 12,
      href: p.href ? ctx.url(p.href) : void 0
    }) : `<div style="border:2px dashed ${ctx.theme.border};border-radius:12px;padding:36px;text-align:center;color:${ctx.theme.muted};font-family:${ctx.theme.fontFamily};font-size:14px;">\u56FE\u7247\u5360\u4F4D \xB7 \u8BF7\u586B\u5199\u56FE\u7247\u5730\u5740</div>`,
    "16px 40px"
  )
};
var dividerBlock = {
  type: "divider",
  label: "\u5206\u5272\u7EBF",
  icon: "divider",
  category: "structure",
  defaultProps: { style: "solid", width: 1 },
  fields: [
    { key: "color", label: "\u989C\u8272", type: "color" },
    { key: "width", label: "\u7C97\u7EC6(px)", type: "number", min: 1, max: 8, step: 1 },
    { key: "style", label: "\u7EBF\u578B", type: "select", options: [
      { label: "\u5B9E\u7EBF", value: "solid" },
      { label: "\u865A\u7EBF", value: "dashed" },
      { label: "\u70B9\u7EBF", value: "dotted" }
    ] }
  ],
  render: (p, { theme }) => `<tr><td style="padding:18px 40px;"><div style="border-top:${p.width ?? 1}px ${p.style ?? "solid"} ${p.color ?? theme.border};font-size:0;line-height:0;">&nbsp;</div></td></tr>`
};
var spacerBlock = {
  type: "spacer",
  label: "\u95F4\u8DDD",
  icon: "spacer",
  category: "structure",
  defaultProps: { height: 24 },
  fields: [{ key: "height", label: "\u9AD8\u5EA6(px)", type: "number", min: 4, max: 120, step: 4 }],
  render: (p) => `<tr><td style="height:${p.height ?? 24}px;font-size:${p.height ?? 24}px;line-height:${p.height ?? 24}px;">&nbsp;</td></tr>`
};
var FEATURE_ICONS = {
  bolt: "\u26A1",
  shield: "\u{1F6E1}\uFE0F",
  gift: "\u{1F381}",
  chart: "\u{1F4C8}",
  heart: "\u2764\uFE0F",
  star: "\u2B50",
  check: "\u2705",
  rocket: "\u{1F680}"
};
var featuresBlock = {
  type: "features",
  label: "\u7279\u6027\u5217\u8868",
  icon: "features",
  category: "content",
  defaultProps: {
    columns: 2,
    items: [
      { icon: "bolt", title: "\u6781\u901F", text: "\u6BEB\u79D2\u7EA7\u6E32\u67D3\uFF0C\u6253\u5F00\u5373\u8BFB\u3002" },
      { icon: "shield", title: "\u517C\u5BB9", text: "Gmail / Outlook / Apple Mail \u5168\u9002\u914D\u3002" }
    ]
  },
  fields: [
    { key: "columns", label: "\u5217\u6570", type: "select", options: [
      { label: "\u5355\u5217", value: "1" },
      { label: "\u53CC\u5217", value: "2" }
    ] },
    {
      key: "items",
      label: "\u7279\u6027\u9879",
      type: "list",
      itemFields: [
        { key: "icon", label: "\u56FE\u6807\uFF08bolt/shield/gift/chart/heart/star/check/rocket \u6216 emoji\uFF09", type: "text" },
        { key: "title", label: "\u6807\u9898", type: "text" },
        { key: "text", label: "\u63CF\u8FF0", type: "textarea" }
      ]
    }
  ],
  render: (p, { theme, esc }) => {
    const items = p.items ?? [];
    const cols = Number(p.columns ?? 2);
    const cellW = Math.floor((theme.contentWidth - 80) / cols);
    const rows = [];
    for (let i = 0; i < items.length; i += cols) {
      const cells = items.slice(i, i + cols).map((item) => {
        const icon = FEATURE_ICONS[item.icon ?? ""] ?? (item.icon ? esc(item.icon) : "");
        return `<td width="${cellW}" valign="top" class="mf-feature-cell" style="padding:12px;width:${cellW}px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr><td style="padding:0 0 8px;font-size:26px;line-height:1;">${icon}</td></tr>
            <tr><td style="padding:0 0 6px;font-family:${theme.fontFamily};font-size:16px;font-weight:700;color:${theme.text};">${esc(item.title)}</td></tr>
            <tr><td style="font-family:${theme.fontFamily};font-size:14px;line-height:1.65;color:${theme.muted};">${esc(item.text ?? "")}</td></tr>
          </table>
        </td>`;
      });
      while (cells.length < cols) cells.push(`<td width="${cellW}" style="width:${cellW}px;"></td>`);
      rows.push(`<tr>${cells.join("")}</tr>`);
    }
    return wrapper(`<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${rows.join("")}</table>`, "20px 28px");
  },
  toText: (p) => (p.items ?? []).map((i) => `\u2022 ${i.title} ${i.text ?? ""}`).join("\n")
};
var cardsBlock = {
  type: "cards",
  label: "\u56FE\u6587\u5361\u7247\u7EC4",
  icon: "cards",
  category: "content",
  defaultProps: {
    columns: 3,
    items: [
      { title: "\u5361\u7247\u4E00", text: "\u63CF\u8FF0\u4F60\u7684\u4EA7\u54C1\u6216\u5185\u5BB9\u3002", ctaLabel: "\u4E86\u89E3\u66F4\u591A", ctaUrl: "https://example.com" },
      { title: "\u5361\u7247\u4E8C", text: "\u652F\u6301\u56FE\u7247\u3001\u6807\u9898\u4E0E\u884C\u52A8\u94FE\u63A5\u3002", ctaLabel: "\u4E86\u89E3\u66F4\u591A", ctaUrl: "https://example.com" },
      { title: "\u5361\u7247\u4E09", text: "\u5728\u79FB\u52A8\u7AEF\u81EA\u52A8\u5806\u53E0\u4E3A\u5355\u5217\u3002", ctaLabel: "\u4E86\u89E3\u66F4\u591A", ctaUrl: "https://example.com" }
    ]
  },
  fields: [
    { key: "columns", label: "\u684C\u9762\u7AEF\u5217\u6570", type: "select", options: [
      { label: "1 \u5217", value: "1" },
      { label: "2 \u5217", value: "2" },
      { label: "3 \u5217", value: "3" }
    ] },
    {
      key: "items",
      label: "\u5361\u7247",
      type: "list",
      itemFields: [
        { key: "image", label: "\u56FE\u7247", type: "image" },
        { key: "title", label: "\u6807\u9898", type: "text" },
        { key: "text", label: "\u63CF\u8FF0", type: "textarea" },
        { key: "ctaLabel", label: "\u6309\u94AE\u6587\u6848", type: "text" },
        { key: "ctaUrl", label: "\u6309\u94AE\u94FE\u63A5", type: "url" }
      ]
    }
  ],
  render: (p, { theme, esc, url }) => {
    const items = p.items ?? [];
    const cols = Number(p.columns ?? 3);
    const gap = 12;
    const cellW = Math.floor((theme.contentWidth - 80 - gap * (cols - 1) * 2) / cols);
    const rows = [];
    for (let i = 0; i < items.length; i += cols) {
      const cells = items.slice(i, i + cols).map((item) => {
        const img = item.image ? `<tr><td style="padding:0;font-size:0;line-height:0;border-radius:${theme.radius}px ${theme.radius}px 0 0;overflow:hidden;"><img src="${url(item.image)}" alt="${esc(item.title)}" width="${cellW}" style="display:block;width:100%;max-width:${cellW}px;height:auto;border:0;" /></td></tr>` : "";
        const cta = item.ctaLabel ? `<tr><td style="padding:12px 0 0;"><a href="${url(item.ctaUrl)}" target="_blank" style="font-family:${theme.fontFamily};font-size:14px;font-weight:700;color:${theme.brand};text-decoration:none;">${esc(item.ctaLabel)} \u2192</a></td></tr>` : "";
        return `<td valign="top" width="${cellW}" class="mf-card-cell" style="width:${cellW}px;padding:${gap}px;display:inline-block;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${theme.surface};border:1px solid ${theme.border};border-radius:${theme.radius}px;overflow:hidden;">
            ${img}
            <tr><td style="padding:18px;">
              <div style="font-family:${theme.fontFamily};font-size:16px;font-weight:700;color:${theme.text};margin-bottom:8px;">${esc(item.title)}</div>
              <div style="font-family:${theme.fontFamily};font-size:14px;line-height:1.65;color:${theme.muted};">${esc(item.text ?? "")}</div>
              ${cta}
            </td></tr>
          </table>
        </td>`;
      });
      while (cells.length < cols) cells.push(`<td width="${cellW}" class="mf-card-cell" style="width:${cellW}px;padding:${gap}px;"></td>`);
      rows.push(`<tr>${cells.join("")}</tr>`);
    }
    return wrapper(`<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">${rows.join("")}</table>`, "16px 28px");
  },
  toText: (p) => (p.items ?? []).map((i) => `${i.title}
${i.text ?? ""}${i.ctaLabel ? `
${i.ctaLabel}: ${i.ctaUrl}` : ""}`).join("\n\n")
};
var SOCIAL_META = [
  { key: "twitter", label: "X / Twitter", char: "\u{1D54F}", color: "#111111" },
  { key: "facebook", label: "Facebook", char: "f", color: "#1877f2" },
  { key: "instagram", label: "Instagram", char: "\u25CE", color: "#e4405f" },
  { key: "linkedin", label: "LinkedIn", char: "in", color: "#0a66c2" },
  { key: "youtube", label: "YouTube", char: "\u25B6", color: "#ff0000" },
  { key: "github", label: "GitHub", char: "\u2325", color: "#181717" },
  { key: "website", label: "\u7F51\u7AD9", char: "\u2197", color: "#4f46e5" }
];
var socialBlock = {
  type: "social",
  label: "\u793E\u4EA4\u94FE\u63A5",
  icon: "social",
  category: "social",
  defaultProps: { align: "center" },
  fields: [
    { key: "align", label: "\u5BF9\u9F50", type: "align" },
    ...SOCIAL_META.map((m) => ({ key: m.key, label: m.label, type: "url" }))
  ],
  render: (p, { theme }) => {
    const align = p.align ?? "center";
    const links = SOCIAL_META.filter((m) => p[m.key]).map((m) => {
      return `<a href="${p[m.key]}" target="_blank" title="${m.label}" style="display:inline-block;width:38px;height:38px;margin:0 5px;border-radius:50%;background:${m.color};color:#ffffff;text-align:center;line-height:38px;font-size:16px;font-weight:700;text-decoration:none;font-family:Arial,sans-serif;">${m.char}</a>`;
    }).join("");
    return `<tr><td align="${align}" style="padding:18px 40px 6px;"><div style="font-size:0;">${links}</div></td></tr>`;
  }
};
var footerBlock = {
  type: "footer",
  label: "\u9875\u811A / \u5408\u89C4\u4FE1\u606F",
  icon: "footer",
  category: "structure",
  defaultProps: {
    company: "MailForge Inc.",
    address: "\u4E2D\u56FD \xB7 \u4E0A\u6D77\u5E02\u6D66\u4E1C\u65B0\u533A\u793A\u4F8B\u8DEF 88 \u53F7",
    note: "\u4F60\u6536\u5230\u8FD9\u5C01\u90AE\u4EF6\uFF0C\u662F\u56E0\u4E3A\u4F60\u8BA2\u9605\u4E86\u6211\u4EEC\u7684\u4EA7\u54C1\u66F4\u65B0\u3002",
    showUnsubscribe: true,
    unsubscribeLabel: "\u53D6\u6D88\u8BA2\u9605"
  },
  fields: [
    { key: "company", label: "\u516C\u53F8/\u54C1\u724C\u540D", type: "text" },
    { key: "address", label: "\u90AE\u5BC4\u5730\u5740\uFF08\u53CD\u5783\u573E\u90AE\u4EF6\u5408\u89C4\u9700\u8981\uFF09", type: "textarea" },
    { key: "note", label: "\u8BA2\u9605\u8BF4\u660E", type: "textarea" },
    { key: "showUnsubscribe", label: "\u663E\u793A\u53D6\u6D88\u8BA2\u9605\u94FE\u63A5", type: "toggle" },
    { key: "unsubscribeLabel", label: "\u53D6\u6D88\u8BA2\u9605\u6587\u6848", type: "text" }
  ],
  render: (p, { theme, esc, unsubscribeUrl }) => {
    const unsub = p.showUnsubscribe ? `<a href="${unsubscribeUrl ?? "{{unsubscribe_url}}"}" target="_blank" style="color:${theme.muted};text-decoration:underline;font-size:12px;">${esc(p.unsubscribeLabel ?? "\u53D6\u6D88\u8BA2\u9605")}</a>` : "";
    return `<tr><td style="padding:28px 40px 36px;border-top:1px solid ${theme.border};">
      <div style="font-family:${theme.fontFamily};font-size:13px;line-height:1.8;color:${theme.muted};text-align:center;">
        <div style="font-weight:700;color:${theme.text};margin-bottom:6px;">${esc(p.company ?? "")}</div>
        <div>${esc(p.address ?? "")}</div>
        <div style="margin-top:10px;">${esc(p.note ?? "")}</div>
        <div style="margin-top:10px;">${unsub}${unsub ? '<span style="margin:0 8px;opacity:.5;">|</span>' : ""}<a href="mailto:hello@example.com" style="color:${theme.muted};text-decoration:underline;font-size:12px;">\u8054\u7CFB\u6211\u4EEC</a></div>
        <div style="margin-top:14px;font-size:11px;opacity:.75;">\xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} ${esc(p.company ?? "")}. All rights reserved.</div>
      </div>
    </td></tr>`;
  },
  toText: (p) => [p.company, p.address, p.note, p.showUnsubscribe ? p.unsubscribeLabel ?? "\u53D6\u6D88\u8BA2\u9605" : ""].filter(Boolean).join("\n")
};
var htmlBlock = {
  type: "html",
  label: "\u81EA\u5B9A\u4E49 HTML",
  icon: "code",
  category: "advanced",
  defaultProps: { html: '<tr><td style="padding:20px 40px;">\u81EA\u5B9A\u4E49\u90AE\u4EF6 HTML\u2026</td></tr>' },
  fields: [{ key: "html", label: "\u539F\u59CB HTML\uFF08\u53EF\u4F7F\u7528 {{\u53D8\u91CF}}\uFF09", type: "textarea" }],
  render: (p) => p.html ?? "",
  toText: () => ""
};
var builtinBlocks = [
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

// src/render.ts
function responsiveCss(doc) {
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
function buildContext(doc, data, opts) {
  return {
    theme: doc.theme,
    data,
    resolve: (v) => resolveDeep(v, data),
    esc: (v) => escapeHtml(v),
    url: (v) => {
      const resolved = resolveDeep(v, data);
      const s = resolved === null || resolved === void 0 ? "" : String(resolved);
      if (/^\s*(javascript|data|vbscript):/i.test(s)) return "#";
      return s;
    },
    unsubscribeUrl: opts.unsubscribeUrl ? interpolate(opts.unsubscribeUrl, data) : void 0
  };
}
function renderDocument(doc, options = {}, registry) {
  const reg = registry ?? createRegistry(builtinBlocks);
  const data = {
    ...doc.variables ?? {},
    ...options.data ?? {}
  };
  const ctx = buildContext(doc, data, options);
  const blocksHtml = doc.blocks.map((block2) => {
    const def = reg.get(block2.type);
    if (!def) {
      return `<!-- MailForge: \u672A\u6CE8\u518C\u7684\u5757\u7C7B\u578B "${block2.type}"\uFF0C\u8BF7\u5B89\u88C5\u5BF9\u5E94\u63D2\u4EF6 -->`;
    }
    const merged = { ...structuredCloneSafe(def.defaultProps ?? {}), ...structuredCloneSafe(block2.props ?? {}) };
    const props = ctx.resolve(merged);
    try {
      return def.render(props, ctx);
    } catch (err) {
      return `<!-- MailForge: \u5757 "${block2.type}" \u6E32\u67D3\u5931\u8D25: ${err.message} -->`;
    }
  });
  const subject = interpolate(doc.subject ?? "", data);
  const preheader = doc.preheader ? interpolate(doc.preheader, data) : "";
  const preheaderHtml = preheader ? `<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</div>` : "";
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
    ${blocksHtml.join("\n    ")}
  </table>
</td></tr>
</table>
${options.trackingHtml ?? ""}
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
function structuredCloneSafe(value) {
  if (value === void 0 || value === null) return value;
  return JSON.parse(JSON.stringify(value));
}
function documentToText(doc, data, registry, ctx) {
  const reg = registry ?? createRegistry(builtinBlocks);
  const d = data ?? { ...doc.variables ?? {} };
  const c = ctx ?? buildContext(doc, d, {});
  const lines = [];
  const subject = interpolate(doc.subject ?? "", d);
  lines.push(subject, "=".repeat(Math.min(48, Math.max(10, subject.length * 2))), "");
  for (const block2 of doc.blocks) {
    const def = reg.get(block2.type);
    const merged = { ...def?.defaultProps ?? {}, ...block2.props ?? {} };
    const props = c.resolve(merged);
    let chunk = "";
    if (def?.toText) {
      chunk = def.toText(props, c);
    } else if (def?.render) {
      chunk = stripTags(interpolate(def.render(props, c), d));
    }
    if (chunk && chunk.trim()) lines.push(chunk.trim(), "");
  }
  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
function renderBlock(type, props, theme, data = {}, registry) {
  const reg = registry ?? createRegistry(builtinBlocks);
  const def = reg.get(type);
  if (!def) return `<!-- \u672A\u6CE8\u518C\u5757: ${type} -->`;
  const ctx = buildContext({ theme }, data, {});
  const merged = { ...structuredCloneSafe(def.defaultProps ?? {}), ...structuredCloneSafe(props ?? {}) };
  return def.render(ctx.resolve(merged), ctx);
}

// src/templates/factory.ts
var seq = 0;
function bid(prefix = "b") {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${seq.toString(36)}`;
}
function block(type, props = {}, id) {
  return { id: id ?? bid(type), type, props };
}
function createDocument(theme, partial = {}) {
  return {
    version: 1,
    subject: partial.subject ?? "MailForge \u90AE\u4EF6",
    preheader: partial.preheader ?? "",
    theme,
    blocks: partial.blocks ?? [],
    variables: partial.variables ?? {}
  };
}
function createTemplate(t) {
  return {
    id: t.id,
    name: t.name,
    description: t.description,
    category: t.category,
    tags: t.tags,
    thumbnail: t.thumbnail,
    source: t.source ?? "builtin",
    variables: t.variables ?? [],
    document: createDocument(t.theme, {
      subject: t.subject,
      preheader: t.preheader,
      blocks: t.blocks
    })
  };
}
var commonVariables = [
  { key: "brand_name", label: "\u54C1\u724C\u540D\u79F0", type: "text", defaultValue: "MailForge" },
  { key: "user_name", label: "\u7528\u6237\u79F0\u547C", type: "text", required: true, placeholder: "\u5F20\u4E09" },
  { key: "action_url", label: "\u4E3B\u884C\u52A8\u94FE\u63A5", type: "url", defaultValue: "https://example.com/action" },
  { key: "support_email", label: "\u5BA2\u670D\u90AE\u7BB1", type: "text", defaultValue: "support@example.com" }
];

// src/templates/auth.ts
var verifyEmail = createTemplate({
  id: "auth-verify",
  name: "\u8D26\u53F7\u9A8C\u8BC1 \xB7 \u9A8C\u8BC1\u7801",
  description: "\u6CE8\u518C/\u767B\u5F55\u9A8C\u8BC1\u7801\u90AE\u4EF6\uFF0C\u5927\u5B57\u53F7\u9A8C\u8BC1\u7801\u4E0E\u4E00\u952E\u9A8C\u8BC1\u6309\u94AE\uFF0C\u9002\u5408\u6240\u6709\u4E8B\u52A1\u573A\u666F\u3002",
  category: "transactional",
  tags: ["\u9A8C\u8BC1", "\u9A8C\u8BC1\u7801", "\u767B\u5F55", "\u5B89\u5168"],
  theme: themes.ocean,
  subject: "\u3010{{brand_name}}\u3011\u4F60\u7684\u9A8C\u8BC1\u7801\u662F {{code}}",
  preheader: "5 \u5206\u949F\u5185\u6709\u6548\uFF0C\u8BF7\u52FF\u6CC4\u9732\u7ED9\u4ED6\u4EBA\u3002",
  variables: [
    ...commonVariables,
    { key: "code", label: "\u9A8C\u8BC1\u7801", type: "text", required: true, defaultValue: "483920" },
    { key: "expire_minutes", label: "\u6709\u6548\u671F(\u5206\u949F)", type: "number", defaultValue: 5 }
  ],
  blocks: [
    block("header", { brandName: "{{brand_name}}", align: "center", brandUrl: "https://example.com" }),
    block("hero", {
      eyebrow: "Security Verification",
      title: "\u9A8C\u8BC1\u4F60\u7684\u90AE\u7BB1",
      subtitle: "\u4F60\u597D {{user_name}}\uFF0C\u8BF7\u4F7F\u7528\u4E0B\u65B9\u9A8C\u8BC1\u7801\u5B8C\u6210\u64CD\u4F5C\uFF0C\u6216\u70B9\u51FB\u6309\u94AE\u4E00\u952E\u9A8C\u8BC1\u3002\u9A8C\u8BC1\u7801 {{expire_minutes}} \u5206\u949F\u5185\u6709\u6548\u3002",
      align: "center",
      ctaLabel: "\u4E00\u952E\u9A8C\u8BC1\u90AE\u7BB1",
      ctaUrl: "{{action_url}}"
    }),
    block("spacer", { height: 8 }),
    block("html", {
      html: `<tr><td align="center" style="padding:8px 40px 4px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center"><tr>
          <td style="background:#ecfeff;border:1px dashed #0e7490;border-radius:14px;padding:22px 44px;">
            <div style="font-family:Arial,sans-serif;font-size:40px;font-weight:800;letter-spacing:12px;color:#0e7490;text-indent:12px;">{{code}}</div>
          </td>
        </tr></table>
      </td></tr>`
    }),
    block("paragraph", {
      text: "\u5982\u679C\u8FD9\u4E0D\u662F\u4F60\u672C\u4EBA\u7684\u64CD\u4F5C\uFF0C\u8BF7\u5FFD\u7565\u6B64\u90AE\u4EF6\uFF0C\u4F60\u7684\u8D26\u53F7\u5B89\u5168\u4E0D\u4F1A\u53D7\u5230\u5F71\u54CD\u3002",
      align: "center",
      size: 14,
      color: "#6b7280"
    }),
    block("divider", {}),
    block("features", {
      columns: 2,
      items: [
        { icon: "shield", title: "\u5B98\u65B9\u52A0\u5BC6\u901A\u9053", text: "\u9A8C\u8BC1\u7801\u4EC5\u901A\u8FC7\u672C\u90AE\u4EF6\u9001\u8FBE" },
        { icon: "bolt", title: "\u5373\u65F6\u751F\u6548", text: "\u9A8C\u8BC1\u540E\u7ACB\u5373\u89E3\u9501\u5168\u90E8\u529F\u80FD" }
      ]
    }),
    block("footer", { company: "{{brand_name}}", showUnsubscribe: false, note: "\u6B64\u90AE\u4EF6\u7531\u7CFB\u7EDF\u81EA\u52A8\u53D1\u9001\uFF0C\u8BF7\u52FF\u76F4\u63A5\u56DE\u590D\u3002" })
  ]
});
var passwordReset = createTemplate({
  id: "auth-reset-password",
  name: "\u627E\u56DE\u5BC6\u7801 \xB7 \u91CD\u7F6E\u94FE\u63A5",
  description: "\u5BC6\u7801\u627E\u56DE\u90AE\u4EF6\uFF0C\u5F3A\u8C03\u94FE\u63A5\u6709\u6548\u671F\u4E0E\u5B89\u5168\u63D0\u9192\uFF0C\u9002\u914D\u98CE\u63A7/\u8D26\u53F7\u5B89\u5168\u7C7B\u901A\u77E5\u3002",
  category: "transactional",
  tags: ["\u5BC6\u7801", "\u91CD\u7F6E", "\u5B89\u5168"],
  theme: themes.corporate,
  subject: "\u91CD\u7F6E\u4F60\u7684 {{brand_name}} \u5BC6\u7801",
  preheader: "\u70B9\u51FB\u8BBE\u7F6E\u65B0\u5BC6\u7801\uFF0C\u94FE\u63A5 30 \u5206\u949F\u5185\u6709\u6548\u3002",
  variables: commonVariables,
  blocks: [
    block("header", { brandName: "{{brand_name}}" }),
    block("heading", { text: "\u91CD\u7F6E\u5BC6\u7801\u8BF7\u6C42", level: 1, align: "left" }),
    block("paragraph", {
      text: "\u4F60\u597D {{user_name}}\uFF1A\n\u6211\u4EEC\u6536\u5230\u4E86\u91CD\u7F6E\u4F60\u8D26\u6237\u5BC6\u7801\u7684\u8BF7\u6C42\u3002\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\u5373\u53EF\u8BBE\u7F6E\u65B0\u5BC6\u7801\uFF0C\u94FE\u63A5\u5C06\u5728 30 \u5206\u949F\u540E\u5931\u6548\u3002"
    }),
    block("button", { label: "\u8BBE\u7F6E\u65B0\u5BC6\u7801", url: "{{action_url}}", align: "left" }),
    block("paragraph", {
      text: "\u5982\u679C\u6309\u94AE\u65E0\u6CD5\u70B9\u51FB\uFF0C\u8BF7\u590D\u5236\u4EE5\u4E0B\u94FE\u63A5\u5230\u6D4F\u89C8\u5668\uFF1A\n{{action_url}}",
      size: 13,
      color: "#6b7280"
    }),
    block("divider", {}),
    block("paragraph", {
      text: "\u{1F512} \u5B89\u5168\u63D0\u9192\uFF1A{{brand_name}} \u5DE5\u4F5C\u4EBA\u5458\u7EDD\u4E0D\u4F1A\u901A\u8FC7\u90AE\u4EF6\u3001\u7535\u8BDD\u5411\u4F60\u7D22\u53D6\u5BC6\u7801\u6216\u9A8C\u8BC1\u7801\u3002\u82E5\u975E\u672C\u4EBA\u64CD\u4F5C\uFF0C\u8BF7\u7ACB\u5373\u8054\u7CFB {{support_email}}\u3002",
      size: 13
    }),
    block("footer", { company: "{{brand_name}}", showUnsubscribe: false })
  ]
});

// src/templates/welcome.ts
var welcomeOnboarding = createTemplate({
  id: "lifecycle-welcome",
  name: "\u65B0\u7528\u6237\u6B22\u8FCE \xB7 \u65B0\u624B\u5F15\u5BFC",
  description: "SaaS / App \u6CE8\u518C\u540E\u7684\u6B22\u8FCE\u90AE\u4EF6\uFF1A\u54C1\u724C\u6545\u4E8B\u3001\u4E09\u6B65\u4E0A\u624B\u6307\u5F15\u3001\u4E3B CTA \u4E0E\u793E\u4EA4\u77E9\u9635\u3002",
  category: "lifecycle",
  tags: ["\u6B22\u8FCE", "Onboarding", "SaaS"],
  theme: themes.light,
  subject: "\u6B22\u8FCE\u52A0\u5165 {{brand_name}}\uFF0C{{user_name}}\uFF01\u{1F680}",
  preheader: "\u4E09\u6B65\u5B8C\u6210\u914D\u7F6E\uFF0C\u4ECA\u5929\u5C31\u91CA\u653E\u4F60\u7684\u751F\u4EA7\u529B\u3002",
  variables: commonVariables,
  blocks: [
    block("header", { brandName: "{{brand_name}}", align: "center" }),
    block("hero", {
      eyebrow: "Welcome Aboard",
      title: "{{user_name}}\uFF0C\u6B22\u8FCE\u6765\u5230 {{brand_name}}",
      subtitle: "\u6211\u4EEC\u82B1\u4E86\u4E09\u5E74\u6253\u78E8\u4EA7\u54C1\u4F53\u9A8C\uFF0C\u53EA\u4E3A\u8BA9\u4F60\u7684\u6BCF\u4E00\u6B21\u4F7F\u7528\u90FD\u7B80\u5355\u3001\u4F18\u96C5\u3001\u9AD8\u6548\u3002\u73B0\u5728\uFF0C\u82B1 2 \u5206\u949F\u5B8C\u6210\u65B0\u624B\u914D\u7F6E\u5427\u3002",
      ctaLabel: "\u5F00\u59CB\u65B0\u624B\u5F15\u5BFC",
      ctaUrl: "{{action_url}}",
      imageUrl: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=1100&q=80&auto=format&fit=crop",
      imageAlt: "\u56E2\u961F\u534F\u4F5C",
      align: "center"
    }),
    block("heading", { text: "\u4E09\u6B65\u5FEB\u901F\u4E0A\u624B", level: 2, align: "center" }),
    block("features", {
      columns: 3,
      items: [
        { icon: "rocket", title: "1. \u521B\u5EFA\u5DE5\u4F5C\u533A", text: "\u547D\u540D\u4F60\u7684\u56E2\u961F\u7A7A\u95F4\uFF0C\u9080\u8BF7\u6210\u5458\u52A0\u5165\u3002" },
        { icon: "bolt", title: "2. \u8FDE\u63A5\u6570\u636E\u6E90", text: "\u652F\u6301 40+ \u4E3B\u6D41\u5DE5\u5177\uFF0C\u4E00\u952E\u6388\u6743\u540C\u6B65\u3002" },
        { icon: "chart", title: "3. \u5F00\u542F\u81EA\u52A8\u5316", text: "\u7528\u6A21\u677F\u642D\u5EFA\u7B2C\u4E00\u6761\u81EA\u52A8\u5316\u6D41\u7A0B\u3002" }
      ]
    }),
    block("button", { label: "\u514D\u8D39\u5F00\u59CB\u4F7F\u7528", url: "{{action_url}}", align: "center" }),
    block("cards", {
      columns: 2,
      items: [
        { title: "\u{1F4D8} \u9605\u8BFB\u5FEB\u901F\u6307\u5357", text: "10 \u5206\u949F\u4E86\u89E3\u6838\u5FC3\u6982\u5FF5\u4E0E\u6700\u4F73\u5B9E\u8DF5\u3002", ctaLabel: "\u67E5\u770B\u6587\u6863", ctaUrl: "https://example.com/docs" },
        { title: "\u{1F3AC} \u89C2\u770B\u6F14\u793A\u89C6\u9891", text: "\u4EA7\u54C1\u4E13\u5BB6\u624B\u628A\u624B\u6F14\u793A\u5B8C\u6574\u5DE5\u4F5C\u6D41\u3002", ctaLabel: "\u89C2\u770B\u89C6\u9891", ctaUrl: "https://example.com/demo" }
      ]
    }),
    block("social", {
      align: "center",
      twitter: "https://twitter.com/",
      github: "https://github.com/",
      linkedin: "https://linkedin.com/",
      website: "https://example.com"
    }),
    block("footer", { company: "{{brand_name}}" })
  ]
});

// src/templates/newsletter.ts
var newsletter = createTemplate({
  id: "marketing-newsletter",
  name: "\u7CBE\u9009\u5468\u520A \xB7 \u5185\u5BB9\u8D44\u8BAF",
  description: "\u5A92\u4F53/\u535A\u5BA2/\u54C1\u724C\u5468\u520A\uFF1A\u7F16\u8F91\u63A8\u8350\u5934\u56FE\u3001\u5934\u6761\u3001\u4E09\u6761\u6458\u8981\u5361\u7247\u4E0E\u8BA2\u9605\u7BA1\u7406\uFF0C\u9002\u5408\u5B9A\u671F\u63A8\u9001\u3002",
  category: "marketing",
  tags: ["\u5468\u520A", "Newsletter", "\u5185\u5BB9"],
  theme: themes.mono,
  subject: "\u300A\u524D\u6CBF\u5468\u520A\u300B#42\uFF1AAI \u539F\u751F\u7684\u90AE\u4EF6\u8BBE\u8BA1",
  preheader: "\u672C\u5468\u7CBE\u9009\uFF1A\u7EC4\u4EF6\u5316\u90AE\u4EF6\u3001\u6697\u8272\u6A21\u5F0F\u4E0E\u8F6C\u5316\u7387\u7FFB\u500D\u7684\u79D8\u5BC6\u3002",
  variables: [
    { key: "issue", label: "\u671F\u53F7", type: "text", defaultValue: "42" },
    { key: "user_name", label: "\u8BA2\u9605\u8005\u79F0\u547C", type: "text", defaultValue: "\u670B\u53CB" }
  ],
  blocks: [
    block("header", { brandName: "\u524D\u6CBF\u5468\u520A", align: "center", background: "#111111" }),
    block("hero", {
      background: "#111111",
      titleColor: "#ffffff",
      eyebrow: "ISSUE #{{issue}} \xB7 \u6BCF\u5468\u65E5\u9001\u8FBE",
      title: "AI \u539F\u751F\u7684\u90AE\u4EF6\u8BBE\u8BA1\uFF1A\u4ECE\u6A21\u677F\u5230\u667A\u80FD\u88C5\u914D",
      subtitle: "\u672C\u671F\u6211\u4EEC\u62C6\u89E3\u4E86 30 \u5C01\u9AD8\u8F6C\u5316\u90AE\u4EF6\uFF0C\u603B\u7ED3\u51FA\u7EC4\u4EF6\u5316\u3001\u4E3B\u9898\u4EE4\u724C\u4E0E\u5168\u7AEF\u517C\u5BB9\u7684\u65B0\u8303\u5F0F\u3002",
      align: "left",
      ctaLabel: "\u9605\u8BFB\u5168\u6587",
      ctaUrl: "https://example.com/issue/42",
      imageUrl: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1100&q=80&auto=format&fit=crop",
      imageAlt: "\u5468\u520A\u5C01\u9762"
    }),
    block("heading", { text: "\u672C\u671F\u7CBE\u9009", level: 2 }),
    block("cards", {
      columns: 1,
      items: [
        {
          image: "https://images.unsplash.com/photo-1557838923-2985c318be48?w=800&q=80&auto=format&fit=crop",
          title: "\u4E3A\u4EC0\u4E48 2026 \u5E74\u90AE\u4EF6\u4ECD\u7136\u662F ROI \u6700\u9AD8\u7684\u6E20\u9053\uFF1F",
          text: "\u5728\u7B97\u6CD5\u4FE1\u606F\u6D41\u4E4B\u5916\uFF0C\u90AE\u4EF6\u4FDD\u6301\u7740\u6BCF\u7F8E\u5143 36 \u7F8E\u5143\u7684\u5E73\u5747\u56DE\u62A5\u3002\u5173\u952E\u5728\u4E8E\uFF1A\u628A\u6BCF\u4E00\u5C01\u90AE\u4EF6\u505A\u6210\u53EF\u590D\u7528\u7684\u4EA7\u54C1\u3002",
          ctaLabel: "\u7EE7\u7EED\u9605\u8BFB",
          ctaUrl: "https://example.com/a"
        },
        {
          image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80&auto=format&fit=crop",
          title: "Gmail \u6269\u5C55\u5B9E\u6218\uFF1A\u5728\u64B0\u5199\u7A97\u53E3\u91CC\u62D6\u5165\u7CBE\u7F8E\u6A21\u677F",
          text: "\u4ECE Chrome MV3 \u5230 content script \u6CE8\u5165\uFF0C\u6211\u4EEC\u5F00\u6E90\u4E86\u4E00\u5957\u53EF\u76F4\u63A5\u4E0A\u67B6\u7684\u63D2\u4EF6\u65B9\u6848\u3002",
          ctaLabel: "\u67E5\u770B\u6559\u7A0B",
          ctaUrl: "https://example.com/b"
        },
        {
          image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80&auto=format&fit=crop",
          title: "\u6570\u636E\uFF1A\u6697\u8272\u6A21\u5F0F\u90AE\u4EF6\u7684\u70B9\u51FB\u7387\u63D0\u5347\u4E86 18%",
          text: "\u4E3B\u9898\u4EE4\u724C\u8BA9\u4E00\u5C01\u90AE\u4EF6\u540C\u65F6\u9002\u914D\u4EAE\u8272\u4E0E\u6697\u8272\uFF0C\u672C\u6587\u7ED9\u51FA\u5B8C\u6574\u7684\u8BBE\u8BA1\u53D8\u91CF\u6E05\u5355\u3002",
          ctaLabel: "\u67E5\u770B\u6570\u636E",
          ctaUrl: "https://example.com/c"
        }
      ]
    }),
    block("divider", {}),
    block("paragraph", {
      text: "\u{1F48C} {{user_name}}\uFF0C\u5982\u679C\u4F60\u559C\u6B22\u672C\u671F\u5185\u5BB9\uFF0C\u6B22\u8FCE\u8F6C\u53D1\u7ED9\u540C\u6837\u70ED\u7231\u4EA7\u54C1\u4E0E\u8BBE\u8BA1\u7684\u670B\u53CB\u3002",
      align: "center"
    }),
    block("social", { align: "center", twitter: "https://twitter.com/", github: "https://github.com/", website: "https://example.com" }),
    block("footer", { company: "\u524D\u6CBF\u5468\u520A\u7F16\u8F91\u90E8", note: "\u4F60\u8BA2\u9605\u4E86\u300A\u524D\u6CBF\u5468\u520A\u300B\uFF0C\u6BCF\u5468\u65E5\u4E0A\u5348\u9001\u8FBE\u3002" })
  ]
});

// src/templates/ecommerce.ts
var orderConfirmation = createTemplate({
  id: "ecommerce-order-confirmed",
  name: "\u8BA2\u5355\u786E\u8BA4 \xB7 \u7535\u5546\u6536\u636E",
  description: "\u4ED8\u6B3E\u6210\u529F/\u8BA2\u5355\u6536\u636E\uFF1A\u8BA2\u5355\u72B6\u6001\u3001\u5546\u54C1\u660E\u7EC6\u3001\u91D1\u989D\u6C47\u603B\u3001\u7269\u6D41\u4E0E\u5E2E\u52A9\u5165\u53E3\uFF1B\u5B89\u88C5\u7535\u5546\u63D2\u4EF6\u540E\u53EF\u66FF\u6362\u4E3A\u5B9E\u65F6\u8BA2\u5355\u5757\u3002",
  category: "ecommerce",
  tags: ["\u8BA2\u5355", "\u6536\u636E", "\u652F\u4ED8", "\u7535\u5546"],
  theme: themes.sunset,
  subject: "\u8BA2\u5355 {{order_no}} \u5DF2\u786E\u8BA4\uFF0C\u6211\u4EEC\u6B63\u5728\u4E3A\u4F60\u5907\u8D27 \u{1F4E6}",
  preheader: "\u9884\u8BA1 {{delivery_date}} \u9001\u8FBE\uFF0C\u53EF\u968F\u65F6\u67E5\u770B\u7269\u6D41\u3002",
  variables: [
    ...commonVariables,
    { key: "order_no", label: "\u8BA2\u5355\u53F7", type: "text", required: true, defaultValue: "MF20261225001" },
    { key: "order_date", label: "\u4E0B\u5355\u65E5\u671F", type: "text", defaultValue: "2026-12-25" },
    { key: "delivery_date", label: "\u9884\u8BA1\u9001\u8FBE", type: "text", defaultValue: "12 \u6708 28 \u65E5" },
    { key: "total", label: "\u8BA2\u5355\u603B\u989D", type: "text", defaultValue: "\xA51,299.00" }
  ],
  blocks: [
    block("header", { brandName: "\u6696\u7269\u7CBE\u9009 WARMGOODS", align: "center" }),
    block("hero", {
      eyebrow: "Order Confirmed",
      title: "\u8C22\u8C22\u4F60\uFF0C{{user_name}}\uFF01\u8BA2\u5355\u5DF2\u786E\u8BA4",
      subtitle: "\u8BA2\u5355\u53F7 {{order_no}} \xB7 \u4E0B\u5355\u4E8E {{order_date}} \xB7 \u9884\u8BA1 {{delivery_date}} \u9001\u8FBE",
      align: "center",
      ctaLabel: "\u67E5\u770B\u8BA2\u5355\u4E0E\u7269\u6D41",
      ctaUrl: "{{action_url}}"
    }),
    block("heading", { text: "\u5546\u54C1\u660E\u7EC6", level: 3 }),
    block("html", {
      html: `<tr><td style="padding:8px 40px 0;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #fed7aa;border-radius:14px;overflow:hidden;">
        <tr>
          <td style="padding:16px 20px;border-bottom:1px solid #fed7aa;width:72px;">
            <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=160&q=80&auto=format&fit=crop" width="64" alt="\u8033\u673A" style="width:64px;height:64px;border-radius:10px;object-fit:cover;display:block;"/>
          </td>
          <td style="padding:16px 12px;border-bottom:1px solid #fed7aa;font-family:Arial,'Microsoft YaHei',sans-serif;">
            <div style="font-size:15px;font-weight:700;color:#431407;">\u9759\u566A\u65E0\u7EBF\u8033\u673A Pro</div>
            <div style="font-size:13px;color:#9a3412;margin-top:4px;">\u989C\u8272\uFF1A\u66AE\u8272\u6A59 \xB7 \u6570\u91CF \xD71</div>
          </td>
          <td align="right" style="padding:16px 20px;border-bottom:1px solid #fed7aa;font-family:Arial,sans-serif;font-size:15px;font-weight:700;color:#431407;white-space:nowrap;">\xA5899.00</td>
        </tr>
        <tr>
          <td style="padding:16px 20px;border-bottom:1px solid #fed7aa;width:72px;">
            <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=160&q=80&auto=format&fit=crop" width="64" alt="\u624B\u8868" style="width:64px;height:64px;border-radius:10px;object-fit:cover;display:block;"/>
          </td>
          <td style="padding:16px 12px;border-bottom:1px solid #fed7aa;font-family:Arial,'Microsoft YaHei',sans-serif;">
            <div style="font-size:15px;font-weight:700;color:#431407;">\u6781\u7B80\u673A\u68B0\u8155\u8868</div>
            <div style="font-size:13px;color:#9a3412;margin-top:4px;">\u8868\u5E26\uFF1A\u610F\u5927\u5229\u690D\u97A3\u76AE \xB7 \u6570\u91CF \xD71</div>
          </td>
          <td align="right" style="padding:16px 20px;border-bottom:1px solid #fed7aa;font-family:Arial,sans-serif;font-size:15px;font-weight:700;color:#431407;white-space:nowrap;">\xA5400.00</td>
        </tr>
        <tr>
          <td colspan="2" align="right" style="padding:12px 20px 4px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:13px;color:#9a3412;">\u5546\u54C1\u5C0F\u8BA1</td>
          <td align="right" style="padding:12px 20px 4px;font-family:Arial,sans-serif;font-size:14px;color:#431407;">\xA51,299.00</td>
        </tr>
        <tr>
          <td colspan="2" align="right" style="padding:4px 20px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:13px;color:#9a3412;">\u8FD0\u8D39</td>
          <td align="right" style="padding:4px 20px;font-family:Arial,sans-serif;font-size:14px;color:#059669;font-weight:700;">\u514D\u90AE</td>
        </tr>
        <tr>
          <td colspan="2" align="right" style="padding:8px 20px 16px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:16px;font-weight:800;color:#431407;">\u5E94\u4ED8\u603B\u989D</td>
          <td align="right" style="padding:8px 20px 16px;font-family:Arial,sans-serif;font-size:20px;font-weight:800;color:#ea580c;">{{total}}</td>
        </tr>
      </table>
      </td></tr>`
    }),
    block("features", {
      columns: 3,
      items: [
        { icon: "shield", title: "\u6B63\u54C1\u4FDD\u969C", text: "\u5B98\u65B9\u81EA\u8425\uFF0C\u5047\u4E00\u8D54\u5341" },
        { icon: "bolt", title: "\u6781\u901F\u53D1\u8D27", text: "24 \u5C0F\u65F6\u5185\u51FA\u5E93" },
        { icon: "heart", title: "7 \u5929\u65E0\u7406\u7531", text: "\u9000\u6362\u65E0\u5FE7\uFF0C\u4E0A\u95E8\u53D6\u4EF6" }
      ]
    }),
    block("button", { label: "\u67E5\u770B\u8BA2\u5355\u8BE6\u60C5", url: "{{action_url}}", align: "center" }),
    block("footer", { company: "\u6696\u7269\u7CBE\u9009 WARMGOODS", note: "\u5982\u9700\u5E2E\u52A9\uFF0C\u56DE\u590D\u672C\u90AE\u4EF6\u6216\u8BBF\u95EE\u5E2E\u52A9\u4E2D\u5FC3\u3002" })
  ]
});
var promoSale = createTemplate({
  id: "marketing-flash-sale",
  name: "\u5927\u4FC3\u95EA\u8D2D \xB7 \u9650\u65F6\u4F18\u60E0",
  description: "\u9ED1\u4E94/\u53CC 11/\u8282\u65E5\u5927\u4FC3\uFF1A\u5F3A\u5BF9\u6BD4\u4E3B\u89C6\u89C9\u3001\u5012\u8BA1\u65F6\u8BDD\u672F\u3001\u4F18\u60E0\u7801\u3001\u7206\u6B3E\u5361\u7247\u4E0E\u591A CTA\u3002",
  category: "marketing",
  tags: ["\u4FC3\u9500", "\u5927\u4FC3", "\u4F18\u60E0\u5238", "\u8F6C\u5316"],
  theme: themes.noir,
  subject: "\u6700\u540E 24 \u5C0F\u65F6\uFF5C\u5168\u573A 5 \u6298\u8D77\uFF0C\u518D\u51CF \xA5100",
  preheader: "\u4E13\u5C5E\u4F18\u60E0\u7801 MF2026\uFF0C\u4EC5\u9650\u672C\u90AE\u4EF6\u6536\u4EF6\u4EBA\u3002",
  variables: [
    ...commonVariables,
    { key: "coupon_code", label: "\u4F18\u60E0\u7801", type: "text", defaultValue: "MF2026" },
    { key: "discount", label: "\u6298\u6263\u6587\u6848", type: "text", defaultValue: "5 \u6298\u8D77" }
  ],
  blocks: [
    block("header", { brandName: "NOIR \xB7 \u9ED1\u91D1\u7504\u9009", align: "center", background: "#0c0c0d" }),
    block("hero", {
      background: "#0c0c0d",
      titleColor: "#f5f1e6",
      eyebrow: "BLACK FRIDAY \xB7 \u9650\u65F6 72 \u5C0F\u65F6",
      title: "\u5168\u573A {{discount}}\uFF0C\u4F1A\u5458\u518D\u4EAB 9 \u6298",
      subtitle: "\u5E74\u5EA6\u6700\u4F4E\u4EF7\u5C31\u5728\u6B64\u523B\u3002\u4F7F\u7528\u4E13\u5C5E\u4F18\u60E0\u7801\uFF0C\u7ED3\u7B97\u65F6\u7ACB\u51CF \xA5100\uFF0C\u9519\u8FC7\u518D\u7B49\u4E00\u5E74\u3002",
      align: "center",
      ctaLabel: "\u7ACB\u5373\u62A2\u8D2D",
      ctaUrl: "{{action_url}}",
      imageUrl: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1100&q=80&auto=format&fit=crop",
      imageAlt: "\u5927\u4FC3\u4E3B\u89C6\u89C9"
    }),
    block("html", {
      html: `<tr><td align="center" style="padding:10px 40px 4px;background:#0c0c0d;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center"><tr>
          <td style="border:1.5px dashed #d4af37;border-radius:12px;padding:16px 36px;text-align:center;">
            <div style="font-family:Arial,'Microsoft YaHei',sans-serif;font-size:12px;letter-spacing:3px;color:#b8ad93;">YOUR CODE</div>
            <div style="font-family:Arial,sans-serif;font-size:30px;font-weight:800;letter-spacing:6px;color:#d4af37;margin-top:6px;">{{coupon_code}}</div>
          </td>
        </tr></table>
      </td></tr>`
    }),
    block("cards", {
      columns: 3,
      items: [
        { image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80&auto=format&fit=crop", title: "\u7ECF\u5178\u8DD1\u978B", text: '\xA5599 <span style="text-decoration:line-through;opacity:.6;">\xA51199</span>', ctaLabel: "\u62A2\u8D2D", ctaUrl: "{{action_url}}" },
        { image: "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&q=80&auto=format&fit=crop", title: "\u590D\u53E4\u76F8\u673A", text: '\xA52,499 <span style="text-decoration:line-through;opacity:.6;">\xA53999</span>', ctaLabel: "\u62A2\u8D2D", ctaUrl: "{{action_url}}" },
        { image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80&auto=format&fit=crop", title: "\u592A\u9633\u955C", text: '\xA5329 <span style="text-decoration:line-through;opacity:.6;">\xA5699</span>', ctaLabel: "\u62A2\u8D2D", ctaUrl: "{{action_url}}" }
      ]
    }),
    block("button", { label: "\u8FDB\u5165\u4E3B\u4F1A\u573A", url: "{{action_url}}", align: "center" }),
    block("paragraph", { text: "* \u6D3B\u52A8\u622A\u81F3 12 \u6708 26 \u65E5 24:00\uFF0C\u4F18\u60E0\u7801\u4E0D\u53EF\u4E0E\u5176\u4ED6\u5238\u53E0\u52A0\uFF0C\u90E8\u5206\u5546\u54C1\u9664\u5916\u3002", size: 12, align: "center" }),
    block("footer", { company: "NOIR \u9ED1\u91D1\u7504\u9009", note: "\u4F60\u662F NOIR \u5C0A\u4EAB\u4F1A\u5458\uFF0C\u672C\u90AE\u4EF6\u542B\u4E13\u5C5E\u4F18\u60E0\u4FE1\u606F\u3002" })
  ]
});

// src/templates/notification.ts
var productNotification = createTemplate({
  id: "notification-product-update",
  name: "\u4EA7\u54C1\u901A\u77E5 \xB7 \u52A8\u6001\u63D0\u9192",
  description: "\u4EA7\u54C1\u5185\u4E8B\u4EF6\u89E6\u53D1\u7684\u901A\u77E5\u90AE\u4EF6\uFF1A\u6E05\u6670\u7684\u72B6\u6001\u56FE\u6807\u3001\u53D8\u66F4\u6458\u8981\u3001\u8BE6\u60C5\u6309\u94AE\uFF0C\u9002\u5408\u8BC4\u8BBA\u3001\u5BA1\u6279\u3001\u544A\u8B66\u3001\u8D26\u5355\u7B49\u3002",
  category: "notification",
  tags: ["\u901A\u77E5", "\u63D0\u9192", "\u7CFB\u7EDF", "\u52A8\u6001"],
  theme: themes.fresh,
  subject: "{{actor}} \u56DE\u590D\u4E86\u4F60\u7684\u8BC4\u8BBA\uFF1A\u300C{{excerpt}}\u300D",
  preheader: "\u70B9\u51FB\u67E5\u770B\u5B8C\u6574\u5BF9\u8BDD\u5E76\u56DE\u590D\u3002",
  variables: [
    ...commonVariables,
    { key: "actor", label: "\u89E6\u53D1\u8005", type: "text", defaultValue: "\u674E\u8BBE\u8BA1" },
    { key: "excerpt", label: "\u5185\u5BB9\u6458\u8981", type: "text", defaultValue: "\u8FD9\u4E2A\u90AE\u4EF6\u6A21\u677F\u7684\u6697\u8272\u7248\u672C\u592A\u68D2\u4E86\u2026" },
    { key: "context", label: "\u6240\u5C5E\u5BF9\u8C61", type: "text", defaultValue: "\u300AQ1 \u589E\u957F\u65B9\u6848\u300B\u8BC4\u5BA1" }
  ],
  blocks: [
    block("header", { brandName: "{{brand_name}}" }),
    block("spacer", { height: 12 }),
    block("html", {
      html: `<tr><td align="center" style="padding:16px 40px 0;">
        <div style="width:64px;height:64px;border-radius:50%;background:#d1fae5;text-align:center;line-height:64px;font-size:30px;">\u{1F4AC}</div>
      </td></tr>`
    }),
    block("heading", { text: "{{actor}} \u56DE\u590D\u4E86\u4F60", level: 1, align: "center" }),
    block("paragraph", {
      text: "\u5728\u300C{{context}}\u300D\u4E2D\uFF0C{{actor}} \u5199\u9053\uFF1A",
      align: "center"
    }),
    block("html", {
      html: `<tr><td style="padding:4px 40px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="background:#ecfdf5;border-left:4px solid #059669;border-radius:0 12px 12px 0;padding:18px 22px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:15px;line-height:1.8;color:#06281c;font-style:italic;">\u201C{{excerpt}}\u201D</td></tr></table>
      </td></tr>`
    }),
    block("button", { label: "\u67E5\u770B\u5E76\u56DE\u590D", url: "{{action_url}}", align: "center" }),
    block("divider", {}),
    block("paragraph", {
      text: "\u4F60\u6536\u5230\u6B64\u90AE\u4EF6\uFF0C\u662F\u56E0\u4E3A\u4F60\u5173\u6CE8\u4E86\u300C{{context}}\u300D\u3002\u53EF\u5728\u901A\u77E5\u8BBE\u7F6E\u4E2D\u7BA1\u7406\u63D0\u9192\u9891\u7387\u3002",
      size: 13,
      align: "center",
      color: "#047857"
    }),
    block("footer", { company: "{{brand_name}}", showUnsubscribe: false })
  ]
});
var eventInvitation = createTemplate({
  id: "lifecycle-event-invite",
  name: "\u6D3B\u52A8\u9080\u8BF7 \xB7 \u5CF0\u4F1A/\u76F4\u64AD",
  description: "\u7EBF\u4E0B\u5CF0\u4F1A\u6216\u7EBF\u4E0A\u76F4\u64AD\u9080\u8BF7\uFF1A\u5609\u5BBE\u3001\u65F6\u95F4\u5730\u70B9\u3001\u8BAE\u7A0B\u4EAE\u70B9\u4E0E\u65E5\u5386/\u62A5\u540D CTA\u3002",
  category: "lifecycle",
  tags: ["\u6D3B\u52A8", "\u9080\u8BF7", "\u76F4\u64AD", "\u5CF0\u4F1A"],
  theme: themes.corporate,
  subject: "\u9080\u8BF7\u51FD\uFF5C2026 \u90AE\u4EF6\u589E\u957F\u5CF0\u4F1A \xB7 \u4E0E 2000 \u4F4D\u589E\u957F\u8D1F\u8D23\u4EBA\u76F8\u89C1",
  preheader: "1 \u6708 18 \u65E5 \xB7 \u4E0A\u6D77 \xB7 \u65E9\u9E1F\u7968\u9650\u65F6\u514D\u8D39\u9886\u53D6\u3002",
  variables: commonVariables,
  blocks: [
    block("header", { brandName: "GROWTH SUMMIT 2026", align: "center", background: "#0f172a" }),
    block("hero", {
      background: "#0f172a",
      titleColor: "#ffffff",
      eyebrow: "INVITATION ONLY",
      title: "2026 \u90AE\u4EF6\u589E\u957F\u5CF0\u4F1A",
      subtitle: "1 \u6708 18 \u65E5 \xB7 \u4E0A\u6D77\u56FD\u9645\u4F1A\u8BAE\u4E2D\u5FC3 + \u5168\u7403\u540C\u6B65\u76F4\u64AD\u3002\u4E00\u5929\u65F6\u95F4\uFF0C\u91CD\u65B0\u7406\u89E3\u90AE\u4EF6\u3001\u81EA\u52A8\u5316\u4E0E\u5BA2\u6237\u751F\u547D\u5468\u671F\u3002",
      align: "center",
      ctaLabel: "\u7ACB\u5373\u9886\u53D6\u514D\u8D39\u95E8\u7968",
      ctaUrl: "{{action_url}}",
      imageUrl: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1100&q=80&auto=format&fit=crop",
      imageAlt: "\u5CF0\u4F1A\u73B0\u573A"
    }),
    block("features", {
      columns: 3,
      items: [
        { icon: "\u{1F3A4}", title: "40+ \u884C\u4E1A\u5609\u5BBE", text: "\u6765\u81EA\u5934\u90E8\u54C1\u724C\u4E0E SaaS \u7684\u589E\u957F\u64CD\u76D8\u624B" },
        { icon: "chart", title: "\u72EC\u5BB6\u6570\u636E\u62A5\u544A", text: "\u300A2026 \u90AE\u4EF6\u8425\u9500\u57FA\u51C6\u62A5\u544A\u300B\u73B0\u573A\u9996\u53D1" },
        { icon: "gift", title: "\u53C2\u4F1A\u793C\u5305", text: "\u4EF7\u503C \xA5699 \u7684\u6A21\u677F\u5E93\u4E0E\u5DE5\u5177\u5E74\u5361" }
      ]
    }),
    block("heading", { text: "\u8BAE\u7A0B\u4EAE\u70B9", level: 2 }),
    block("cards", {
      columns: 2,
      items: [
        { title: "09:30 \xB7 \u4E3B\u9898\u6F14\u8BB2", text: "AI \u65F6\u4EE3\uFF0C\u90AE\u4EF6\u5982\u4F55\u6210\u4E3A\u6700\u9AD8\u6548\u7684\u4E2A\u6027\u5316\u6E20\u9053" },
        { title: "11:00 \xB7 \u5B9E\u6218\u5DE5\u4F5C\u574A", text: "\u4ECE 0 \u642D\u5EFA\u7EC4\u4EF6\u5316\u90AE\u4EF6\u8BBE\u8BA1\u7CFB\u7EDF\uFF08\u5E26\u7535\u8111\u5B9E\u64CD\uFF09" },
        { title: "14:00 \xB7 \u5706\u684C\u5BF9\u8BDD", text: "\u7535\u5546\u3001SaaS\u3001\u5A92\u4F53\u4E09\u65B9\u5BF9\u8C08\u751F\u547D\u5468\u671F\u8FD0\u8425" },
        { title: "16:30 \xB7 \u793E\u4EA4\u9152\u4F1A", text: "\u4E0E 2000 \u4F4D\u540C\u884C\u5EFA\u7ACB\u771F\u5B9E\u8FDE\u63A5" }
      ]
    }),
    block("button", { label: "\u786E\u8BA4\u51FA\u5E2D / \u6DFB\u52A0\u65E5\u5386", url: "{{action_url}}", align: "center" }),
    block("footer", { company: "\u90AE\u4EF6\u589E\u957F\u5CF0\u4F1A\u7EC4\u59D4\u4F1A", note: "\u672C\u9080\u8BF7\u51FD\u4EC5\u9650\u672C\u4EBA\u4F7F\u7528\uFF0C\u8F6C\u8D60\u8BF7\u8054\u7CFB\u7EC4\u59D4\u4F1A\u3002" })
  ]
});

// src/templates/index.ts
var builtinTemplates = [
  verifyEmail,
  passwordReset,
  welcomeOnboarding,
  newsletter,
  orderConfirmation,
  promoSale,
  productNotification,
  eventInvitation
];
function getTemplate(id, extra = []) {
  return [...extra, ...builtinTemplates].find((t) => t.id === id);
}

// src/index.ts
var MailForge = class {
  constructor(options = {}) {
    this.registry = createRegistry(builtinBlocks);
    options.blocks?.forEach((b) => this.registry.register(b));
    options.plugins?.forEach((p) => this.registry.use(p));
    const pluginTemplates = options.plugins?.flatMap((p) => p.templates ?? []) ?? [];
    this.templates = [...pluginTemplates, ...options.templates ?? [], ...builtinTemplates];
  }
  use(plugin) {
    this.registry.use(plugin);
    if (plugin.templates?.length) this.templates.unshift(...plugin.templates);
    return this;
  }
  render(document, options) {
    return renderDocument(document, options, this.registry);
  }
  renderTemplate(templateOrId, options) {
    const tpl = typeof templateOrId === "string" ? this.templates.find((t) => t.id === templateOrId) : templateOrId;
    if (!tpl) throw new Error(`[MailForge] \u6A21\u677F\u4E0D\u5B58\u5728: ${String(templateOrId)}`);
    return this.render(tpl.document, options);
  }
  getTemplate(id) {
    return this.templates.find((t) => t.id === id);
  }
};
function renderEmail(document, options) {
  return renderDocument(document, options);
}
function renderTemplateById(id, options, extraTemplates = []) {
  const tpl = getTemplate(id, extraTemplates);
  if (!tpl) throw new Error(`[MailForge] \u6A21\u677F\u4E0D\u5B58\u5728: ${id}`);
  return renderDocument(tpl.document, options);
}
export {
  FONT_SANS,
  FONT_SERIF,
  MailForge,
  bid,
  block,
  builtinBlocks,
  builtinTemplates,
  bulletproofButton,
  commonVariables,
  createDocument,
  createRegistry,
  createTemplate,
  darkTheme,
  defineTheme,
  documentToText,
  escapeHtml,
  escapeUrl,
  eventInvitation,
  getPath,
  getTemplate,
  imageBlock,
  interpolate,
  lightTheme,
  minifyHtml,
  newsletter,
  orderConfirmation,
  passwordReset,
  productNotification,
  promoSale,
  renderBlock,
  renderDocument,
  renderEmail,
  renderTemplateById,
  resolveDeep,
  responsiveCss,
  stripTags,
  themes,
  verifyEmail,
  welcomeOnboarding
};
//# sourceMappingURL=index.js.map