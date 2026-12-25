import { themes } from '../theme';
import { block, createTemplate, commonVariables } from './factory';

/** 7. 产品通知 / 系统提醒（通知类） */
export const productNotification = createTemplate({
  id: 'notification-product-update',
  name: '产品通知 · 动态提醒',
  description: '产品内事件触发的通知邮件：清晰的状态图标、变更摘要、详情按钮，适合评论、审批、告警、账单等。',
  category: 'notification',
  tags: ['通知', '提醒', '系统', '动态'],
  theme: themes.fresh,
  subject: '{{actor}} 回复了你的评论：「{{excerpt}}」',
  preheader: '点击查看完整对话并回复。',
  variables: [
    ...commonVariables,
    { key: 'actor', label: '触发者', type: 'text', defaultValue: '李设计' },
    { key: 'excerpt', label: '内容摘要', type: 'text', defaultValue: '这个邮件模板的暗色版本太棒了…' },
    { key: 'context', label: '所属对象', type: 'text', defaultValue: '《Q1 增长方案》评审' }
  ],
  blocks: [
    block('header', { brandName: '{{brand_name}}' }),
    block('spacer', { height: 12 }),
    block('html', {
      html: `<tr><td align="center" style="padding:16px 40px 0;">
        <div style="width:64px;height:64px;border-radius:50%;background:#d1fae5;text-align:center;line-height:64px;font-size:30px;">💬</div>
      </td></tr>`
    }),
    block('heading', { text: '{{actor}} 回复了你', level: 1, align: 'center' }),
    block('paragraph', {
      text: '在「{{context}}」中，{{actor}} 写道：',
      align: 'center'
    }),
    block('html', {
      html: `<tr><td style="padding:4px 40px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="background:#ecfdf5;border-left:4px solid #059669;border-radius:0 12px 12px 0;padding:18px 22px;font-family:Arial,'Microsoft YaHei',sans-serif;font-size:15px;line-height:1.8;color:#06281c;font-style:italic;">“{{excerpt}}”</td></tr></table>
      </td></tr>`
    }),
    block('button', { label: '查看并回复', url: '{{action_url}}', align: 'center' }),
    block('divider', {}),
    block('paragraph', {
      text: '你收到此邮件，是因为你关注了「{{context}}」。可在通知设置中管理提醒频率。',
      size: 13,
      align: 'center',
      color: '#047857'
    }),
    block('footer', { company: '{{brand_name}}', showUnsubscribe: false })
  ]
});

/** 8. 活动邀请（生命周期/营销） */
export const eventInvitation = createTemplate({
  id: 'lifecycle-event-invite',
  name: '活动邀请 · 峰会/直播',
  description: '线下峰会或线上直播邀请：嘉宾、时间地点、议程亮点与日历/报名 CTA。',
  category: 'lifecycle',
  tags: ['活动', '邀请', '直播', '峰会'],
  theme: themes.corporate,
  subject: '邀请函｜2026 邮件增长峰会 · 与 2000 位增长负责人相见',
  preheader: '1 月 18 日 · 上海 · 早鸟票限时免费领取。',
  variables: commonVariables,
  blocks: [
    block('header', { brandName: 'GROWTH SUMMIT 2026', align: 'center', background: '#0f172a' }),
    block('hero', {
      background: '#0f172a',
      titleColor: '#ffffff',
      eyebrow: 'INVITATION ONLY',
      title: '2026 邮件增长峰会',
      subtitle: '1 月 18 日 · 上海国际会议中心 + 全球同步直播。一天时间，重新理解邮件、自动化与客户生命周期。',
      align: 'center',
      ctaLabel: '立即领取免费门票',
      ctaUrl: '{{action_url}}',
      imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1100&q=80&auto=format&fit=crop',
      imageAlt: '峰会现场'
    }),
    block('features', {
      columns: 3,
      items: [
        { icon: '🎤', title: '40+ 行业嘉宾', text: '来自头部品牌与 SaaS 的增长操盘手' },
        { icon: 'chart', title: '独家数据报告', text: '《2026 邮件营销基准报告》现场首发' },
        { icon: 'gift', title: '参会礼包', text: '价值 ¥699 的模板库与工具年卡' }
      ]
    }),
    block('heading', { text: '议程亮点', level: 2 }),
    block('cards', {
      columns: 2,
      items: [
        { title: '09:30 · 主题演讲', text: 'AI 时代，邮件如何成为最高效的个性化渠道' },
        { title: '11:00 · 实战工作坊', text: '从 0 搭建组件化邮件设计系统（带电脑实操）' },
        { title: '14:00 · 圆桌对话', text: '电商、SaaS、媒体三方对谈生命周期运营' },
        { title: '16:30 · 社交酒会', text: '与 2000 位同行建立真实连接' }
      ]
    }),
    block('button', { label: '确认出席 / 添加日历', url: '{{action_url}}', align: 'center' }),
    block('footer', { company: '邮件增长峰会组委会', note: '本邀请函仅限本人使用，转赠请联系组委会。' })
  ]
});
