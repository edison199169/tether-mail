import { themes } from '../theme';
import { block, createTemplate } from './factory';

/** 4. 精选周刊 / 新闻邮件（营销/内容） */
export const newsletter = createTemplate({
  id: 'marketing-newsletter',
  name: '精选周刊 · 内容资讯',
  description: '媒体/博客/品牌周刊：编辑推荐头图、头条、三条摘要卡片与订阅管理，适合定期推送。',
  category: 'marketing',
  tags: ['周刊', 'Newsletter', '内容'],
  theme: themes.mono,
  subject: '《前沿周刊》#42：AI 原生的邮件设计',
  preheader: '本周精选：组件化邮件、暗色模式与转化率翻倍的秘密。',
  variables: [
    { key: 'issue', label: '期号', type: 'text', defaultValue: '42' },
    { key: 'user_name', label: '订阅者称呼', type: 'text', defaultValue: '朋友' }
  ],
  blocks: [
    block('header', { brandName: '前沿周刊', align: 'center', background: '#111111' }),
    block('hero', {
      background: '#111111',
      titleColor: '#ffffff',
      eyebrow: 'ISSUE #{{issue}} · 每周日送达',
      title: 'AI 原生的邮件设计：从模板到智能装配',
      subtitle: '本期我们拆解了 30 封高转化邮件，总结出组件化、主题令牌与全端兼容的新范式。',
      align: 'left',
      ctaLabel: '阅读全文',
      ctaUrl: 'https://example.com/issue/42',
      imageUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1100&q=80&auto=format&fit=crop',
      imageAlt: '周刊封面'
    }),
    block('heading', { text: '本期精选', level: 2 }),
    block('cards', {
      columns: 1,
      items: [
        {
          image: 'https://images.unsplash.com/photo-1557838923-2985c318be48?w=800&q=80&auto=format&fit=crop',
          title: '为什么 2026 年邮件仍然是 ROI 最高的渠道？',
          text: '在算法信息流之外，邮件保持着每美元 36 美元的平均回报。关键在于：把每一封邮件做成可复用的产品。',
          ctaLabel: '继续阅读', ctaUrl: 'https://example.com/a'
        },
        {
          image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80&auto=format&fit=crop',
          title: 'Gmail 扩展实战：在撰写窗口里拖入精美模板',
          text: '从 Chrome MV3 到 content script 注入，我们开源了一套可直接上架的插件方案。',
          ctaLabel: '查看教程', ctaUrl: 'https://example.com/b'
        },
        {
          image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80&auto=format&fit=crop',
          title: '数据：暗色模式邮件的点击率提升了 18%',
          text: '主题令牌让一封邮件同时适配亮色与暗色，本文给出完整的设计变量清单。',
          ctaLabel: '查看数据', ctaUrl: 'https://example.com/c'
        }
      ]
    }),
    block('divider', {}),
    block('paragraph', {
      text: '💌 {{user_name}}，如果你喜欢本期内容，欢迎转发给同样热爱产品与设计的朋友。',
      align: 'center'
    }),
    block('social', { align: 'center', twitter: 'https://twitter.com/', github: 'https://github.com/', website: 'https://example.com' }),
    block('footer', { company: '前沿周刊编辑部', note: '你订阅了《前沿周刊》，每周日上午送达。' })
  ]
});
