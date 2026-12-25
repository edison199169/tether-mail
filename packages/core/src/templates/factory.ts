import type { EmailBlock, EmailDocument, EmailTemplate, EmailTheme, TemplateVariable } from '../types';

let seq = 0;
export function bid(prefix = 'b'): string {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${seq.toString(36)}`;
}

export function block(type: string, props: Record<string, any> = {}, id?: string): EmailBlock {
  return { id: id ?? bid(type), type, props };
}

export function createDocument(
  theme: EmailTheme,
  partial: Partial<Omit<EmailDocument, 'version' | 'theme' | 'blocks'>> & { blocks?: EmailBlock[] } = {}
): EmailDocument {
  return {
    version: 1,
    subject: partial.subject ?? 'MailForge 邮件',
    preheader: partial.preheader ?? '',
    theme,
    blocks: partial.blocks ?? [],
    variables: partial.variables ?? {}
  };
}

export function createTemplate(t: {
  id: string;
  name: string;
  description: string;
  category: EmailTemplate['category'];
  tags?: string[];
  thumbnail?: string;
  theme: EmailTheme;
  subject: string;
  preheader?: string;
  blocks: EmailBlock[];
  variables?: TemplateVariable[];
  source?: string;
}): EmailTemplate {
  return {
    id: t.id,
    name: t.name,
    description: t.description,
    category: t.category,
    tags: t.tags,
    thumbnail: t.thumbnail,
    source: t.source ?? 'builtin',
    variables: t.variables ?? [],
    document: createDocument(t.theme, {
      subject: t.subject,
      preheader: t.preheader,
      blocks: t.blocks
    })
  };
}

export const commonVariables: TemplateVariable[] = [
  { key: 'brand_name', label: '品牌名称', type: 'text', defaultValue: 'MailForge' },
  { key: 'user_name', label: '用户称呼', type: 'text', required: true, placeholder: '张三' },
  { key: 'action_url', label: '主行动链接', type: 'url', defaultValue: 'https://example.com/action' },
  { key: 'support_email', label: '客服邮箱', type: 'text', defaultValue: 'support@example.com' }
];
