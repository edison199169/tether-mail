import { themes } from '../theme';
import { block, createTemplate, commonVariables } from './factory';

/** 3. 欢迎 / 新手引导（生命周期） */
export const welcomeOnboarding = createTemplate({
  id: 'lifecycle-welcome',
  name: '新用户欢迎 · 新手引导',
  description: 'SaaS / App 注册后的欢迎邮件：品牌故事、三步上手指引、主 CTA 与社交矩阵。',
  category: 'lifecycle',
  tags: ['欢迎', 'Onboarding', 'SaaS'],
  theme: themes.light,
  subject: '欢迎加入 {{brand_name}}，{{user_name}}！🚀',
  preheader: '三步完成配置，今天就释放你的生产力。',
  variables: commonVariables,
  blocks: [
    block('header', { brandName: '{{brand_name}}', align: 'center' }),
    block('hero', {
      eyebrow: 'Welcome Aboard',
      title: '{{user_name}}，欢迎来到 {{brand_name}}',
      subtitle: '我们花了三年打磨产品体验，只为让你的每一次使用都简单、优雅、高效。现在，花 2 分钟完成新手配置吧。',
      ctaLabel: '开始新手引导',
      ctaUrl: '{{action_url}}',
      imageUrl: 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=1100&q=80&auto=format&fit=crop',
      imageAlt: '团队协作',
      align: 'center'
    }),
    block('heading', { text: '三步快速上手', level: 2, align: 'center' }),
    block('features', {
      columns: 3,
      items: [
        { icon: 'rocket', title: '1. 创建工作区', text: '命名你的团队空间，邀请成员加入。' },
        { icon: 'bolt', title: '2. 连接数据源', text: '支持 40+ 主流工具，一键授权同步。' },
        { icon: 'chart', title: '3. 开启自动化', text: '用模板搭建第一条自动化流程。' }
      ]
    }),
    block('button', { label: '免费开始使用', url: '{{action_url}}', align: 'center' }),
    block('cards', {
      columns: 2,
      items: [
        { title: '📘 阅读快速指南', text: '10 分钟了解核心概念与最佳实践。', ctaLabel: '查看文档', ctaUrl: 'https://example.com/docs' },
        { title: '🎬 观看演示视频', text: '产品专家手把手演示完整工作流。', ctaLabel: '观看视频', ctaUrl: 'https://example.com/demo' }
      ]
    }),
    block('social', {
      align: 'center',
      twitter: 'https://twitter.com/',
      github: 'https://github.com/',
      linkedin: 'https://linkedin.com/',
      website: 'https://example.com'
    }),
    block('footer', { company: '{{brand_name}}' })
  ]
});
