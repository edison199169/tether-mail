import type { EmailTemplate } from '../types';
import { verifyEmail, passwordReset } from './auth';
import { welcomeOnboarding } from './welcome';
import { newsletter } from './newsletter';
import { orderConfirmation, promoSale } from './ecommerce';
import { productNotification, eventInvitation } from './notification';

export * from './factory';
export { verifyEmail, passwordReset, welcomeOnboarding, newsletter, orderConfirmation, promoSale, productNotification, eventInvitation };

/** 内置模板注册表（顺序即展示顺序） */
export const builtinTemplates: EmailTemplate[] = [
  verifyEmail,
  passwordReset,
  welcomeOnboarding,
  newsletter,
  orderConfirmation,
  promoSale,
  productNotification,
  eventInvitation
];

export function getTemplate(id: string, extra: EmailTemplate[] = []): EmailTemplate | undefined {
  return [...extra, ...builtinTemplates].find((t) => t.id === id);
}
