import { themes } from '../theme';
import { block, createTemplate, commonVariables } from './factory';

/** 1. 验证邮件（事务类）—— 验证码 + 主按钮 + 安全提示 */
export const verifyEmail = createTemplate({
  id: 'auth-verify',
  name: '账号验证 · 验证码',
  description: '注册/登录验证码邮件，大字号验证码与一键验证按钮，适合所有事务场景。',
  category: 'transactional',
  tags: ['验证', '验证码', '登录', '安全'],
  theme: themes.ocean,
  subject: '【{{brand_name}}】你的验证码是 {{code}}',
  preheader: '5 分钟内有效，请勿泄露给他人。',
  variables: [
    ...commonVariables,
    { key: 'code', label: '验证码', type: 'text', required: true, defaultValue: '483920' },
    { key: 'expire_minutes', label: '有效期(分钟)', type: 'number', defaultValue: 5 }
  ],
  blocks: [
    block('header', { brandName: '{{brand_name}}', align: 'center', brandUrl: 'https://example.com' }),
    block('hero', {
      eyebrow: 'Security Verification',
      title: '验证你的邮箱',
      subtitle: '你好 {{user_name}}，请使用下方验证码完成操作，或点击按钮一键验证。验证码 {{expire_minutes}} 分钟内有效。',
      align: 'center',
      ctaLabel: '一键验证邮箱',
      ctaUrl: '{{action_url}}'
    }),
    block('spacer', { height: 8 }),
    block('html', {
      html: `<tr><td align="center" style="padding:8px 40px 4px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center"><tr>
          <td style="background:#ecfeff;border:1px dashed #0e7490;border-radius:14px;padding:22px 44px;">
            <div style="font-family:Arial,sans-serif;font-size:40px;font-weight:800;letter-spacing:12px;color:#0e7490;text-indent:12px;">{{code}}</div>
          </td>
        </tr></table>
      </td></tr>`
    }),
    block('paragraph', {
      text: '如果这不是你本人的操作，请忽略此邮件，你的账号安全不会受到影响。',
      align: 'center',
      size: 14,
      color: '#6b7280'
    }),
    block('divider', {}),
    block('features', {
      columns: 2,
      items: [
        { icon: 'shield', title: '官方加密通道', text: '验证码仅通过本邮件送达' },
        { icon: 'bolt', title: '即时生效', text: '验证后立即解锁全部功能' }
      ]
    }),
    block('footer', { company: '{{brand_name}}', showUnsubscribe: false, note: '此邮件由系统自动发送，请勿直接回复。' })
  ]
});

/** 2. 密码重置（事务类） */
export const passwordReset = createTemplate({
  id: 'auth-reset-password',
  name: '找回密码 · 重置链接',
  description: '密码找回邮件，强调链接有效期与安全提醒，适配风控/账号安全类通知。',
  category: 'transactional',
  tags: ['密码', '重置', '安全'],
  theme: themes.corporate,
  subject: '重置你的 {{brand_name}} 密码',
  preheader: '点击设置新密码，链接 30 分钟内有效。',
  variables: commonVariables,
  blocks: [
    block('header', { brandName: '{{brand_name}}' }),
    block('heading', { text: '重置密码请求', level: 1, align: 'left' }),
    block('paragraph', {
      text: '你好 {{user_name}}：\n我们收到了重置你账户密码的请求。点击下方按钮即可设置新密码，链接将在 30 分钟后失效。'
    }),
    block('button', { label: '设置新密码', url: '{{action_url}}', align: 'left' }),
    block('paragraph', {
      text: '如果按钮无法点击，请复制以下链接到浏览器：\n{{action_url}}',
      size: 13,
      color: '#6b7280'
    }),
    block('divider', {}),
    block('paragraph', {
      text: '🔒 安全提醒：{{brand_name}} 工作人员绝不会通过邮件、电话向你索取密码或验证码。若非本人操作，请立即联系 {{support_email}}。',
      size: 13
    }),
    block('footer', { company: '{{brand_name}}', showUnsubscribe: false })
  ]
});
