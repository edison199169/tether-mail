/**
 * MailForge Core — 框架无关的邮件模板类型系统
 * 所有邮件（事务 / 营销 / 电商 / 通知）都归一化为：
 *   EmailDocument = 主题 + 主题令牌(Theme) + 内容块(blocks) + 全局变量(variables)
 */

export type ID = string;

/** 主题设计令牌：所有内置/第三方模板都从令牌派生，保证品牌一致性 */
export interface EmailTheme {
  /** 品牌主色（按钮、强调线、链接） */
  brand: string;
  /** 主色上的文字色 */
  brandContrast: string;
  /** 页面底色 */
  page: string;
  /** 卡片/内容区底色 */
  surface: string;
  /** 正文颜色 */
  text: string;
  /** 次要文字颜色 */
  muted: string;
  /** 分割线/描边色 */
  border: string;
  /** 圆角（像素，邮件中通过属性+样式双重兼容） */
  radius: number;
  /** 正文字体栈（必须是邮件安全字体） */
  fontFamily: string;
  /** 内容最大宽度 */
  contentWidth: number;
  /** 深色邮件（只影响少量语义，颜色全部内联） */
  dark?: boolean;
}

export type BlockType =
  | 'header'
  | 'hero'
  | 'heading'
  | 'paragraph'
  | 'button'
  | 'image'
  | 'divider'
  | 'spacer'
  | 'features'
  | 'cards'
  | 'social'
  | 'footer'
  | 'html'
  | (string & {});

export type Alignment = 'left' | 'center' | 'right';

export interface FeatureItem {
  icon?: string;
  title: string;
  text?: string;
}

export interface CardItem {
  image?: string;
  title: string;
  text?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

export interface SocialLinks {
  twitter?: string;
  facebook?: string;
  instagram?: string;
  linkedin?: string;
  youtube?: string;
  github?: string;
  website?: string;
}

/** 内容块：type 决定 props 结构；插件可以通过 BlockDefinition 扩展自定义 type */
export interface EmailBlock {
  id: ID;
  type: BlockType;
  props?: Record<string, any>;
}

export interface EmailDocument {
  /** 文档结构版本，用于未来迁移 */
  version: 1;
  /** 邮件主题（同时写入 <title>），支持 {{var}} */
  subject: string;
  /** 预览文案（收件箱预览） */
  preheader?: string;
  theme: EmailTheme;
  blocks: EmailBlock[];
  /** 模板级默认变量，渲染时被调用方 data 覆盖 */
  variables?: Record<string, unknown>;
}

export interface RenderOptions {
  /** 模板变量，覆盖 document.variables */
  data?: Record<string, unknown>;
  /** 压缩输出（去除注释与多余空白） */
  minify?: boolean;
  /** 自定义 Unsubscribe 链接（页脚占位） */
  unsubscribeUrl?: string;
  /** 在 </body> 前注入的额外 HTML（统计像素等） */
  trackingHtml?: string;
}

export interface RenderResult {
  html: string;
  text: string;
  subject: string;
}

/** 可视化编辑器字段 Schema（自动生成属性面板 / Chrome 扩展表单） */
export interface FieldOption {
  label: string;
  value: string;
}

export type FieldType =
  | 'text'
  | 'textarea'
  | 'richtext'
  | 'url'
  | 'image'
  | 'color'
  | 'number'
  | 'select'
  | 'align'
  | 'toggle'
  | 'list'
  | 'json';

export interface FieldSchema {
  /** 对应 block.props 的键；list 类型使用 itemFields 描述数组元素 */
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  help?: string;
  options?: FieldOption[];
  min?: number;
  max?: number;
  step?: number;
  itemFields?: FieldSchema[];
  defaultValue?: unknown;
}

/** 块定义：渲染器 + 编辑器元数据，是插件化的核心契约 */
export interface BlockDefinition<P = Record<string, any>> {
  type: string;
  label: string;
  icon?: string;
  description?: string;
  category?: 'structure' | 'content' | 'commerce' | 'social' | 'advanced' | string;
  defaultProps: P;
  fields: FieldSchema[];
  /** 返回块内部 HTML（使用 table 布局 + 内联样式） */
  render: (props: P, ctx: RenderContext) => string;
  /** 纯文本版本（可选，默认按字段抽取） */
  toText?: (props: P, ctx: RenderContext) => string;
}

export interface RenderContext {
  theme: EmailTheme;
  data: Record<string, unknown>;
  resolve: (value: unknown) => any;
  esc: (value: unknown) => string;
  url: (value: unknown) => string;
  unsubscribeUrl?: string;
}

/** 模板：一份可直接使用的精美邮件 */
export interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  category: 'transactional' | 'marketing' | 'ecommerce' | 'notification' | 'lifecycle' | 'general' | string;
  tags?: string[];
  thumbnail?: string;
  document: EmailDocument;
  /** 模板特有的变量说明 */
  variables?: TemplateVariable[];
  /** 来源：builtin / 插件 id / custom */
  source?: string;
}

export interface TemplateVariable {
  key: string;
  label: string;
  type: FieldType | 'date';
  required?: boolean;
  defaultValue?: unknown;
  placeholder?: string;
}

export interface MailForgePlugin {
  name: string;
  version?: string;
  blocks?: BlockDefinition<any>[];
  templates?: EmailTemplate[];
  themes?: EmailTheme[];
  install?: (registry: BlockRegistry) => void;
}

export interface BlockRegistry {
  register: (definition: BlockDefinition) => void;
  get: (type: string) => BlockDefinition | undefined;
  list: () => BlockDefinition[];
  has: (type: string) => boolean;
  use: (plugin: MailForgePlugin) => void;
}
