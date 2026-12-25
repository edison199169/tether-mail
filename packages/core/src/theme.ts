import type { EmailTheme } from './types';

/** 邮件安全字体栈（Outlook / Gmail / Apple Mail 全兼容） */
export const FONT_SANS =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif";
export const FONT_SERIF = "Georgia,'Times New Roman','Songti SC','SimSun',serif";

export const lightTheme: EmailTheme = {
  brand: '#4f46e5',
  brandContrast: '#ffffff',
  page: '#f3f4f6',
  surface: '#ffffff',
  text: '#111827',
  muted: '#6b7280',
  border: '#e5e7eb',
  radius: 14,
  fontFamily: FONT_SANS,
  contentWidth: 600,
  dark: false
};

export const darkTheme: EmailTheme = {
  brand: '#818cf8',
  brandContrast: '#0b1020',
  page: '#0b1020',
  surface: '#151b31',
  text: '#e8eaf2',
  muted: '#9aa3bf',
  border: '#28304f',
  radius: 16,
  fontFamily: FONT_SANS,
  contentWidth: 600,
  dark: true
};

export const themes: Record<string, EmailTheme> = {
  light: lightTheme,
  dark: darkTheme,
  /** 暖色电商 */
  sunset: {
    ...lightTheme,
    brand: '#ea580c',
    brandContrast: '#fff7ed',
    page: '#fff7ed',
    surface: '#ffffff',
    text: '#431407',
    muted: '#9a3412',
    border: '#fed7aa',
    radius: 18
  },
  /** 清新交易 */
  ocean: {
    ...lightTheme,
    brand: '#0e7490',
    brandContrast: '#ecfeff',
    page: '#ecfeff',
    surface: '#ffffff',
    text: '#083344',
    muted: '#0e7490',
    border: '#a5f3fc',
    radius: 10
  },
  /** 极简编辑风 */
  mono: {
    ...lightTheme,
    brand: '#111111',
    brandContrast: '#ffffff',
    page: '#ffffff',
    surface: '#ffffff',
    text: '#111111',
    muted: '#666666',
    border: '#e5e5e5',
    radius: 0
  },
  /** 轻奢黑金 */
  noir: {
    ...darkTheme,
    brand: '#d4af37',
    brandContrast: '#111111',
    page: '#0c0c0d',
    surface: '#1a1a1d',
    text: '#f5f1e6',
    muted: '#b8ad93',
    border: '#3a352a',
    radius: 4
  },
  /** 商务蓝 */
  corporate: {
    ...lightTheme,
    brand: '#1d4ed8',
    brandContrast: '#ffffff',
    page: '#eef2ff',
    surface: '#ffffff',
    text: '#0f172a',
    muted: '#475569',
    border: '#dbe3f0',
    radius: 8
  },
  /** 健康绿 */
  fresh: {
    ...lightTheme,
    brand: '#059669',
    brandContrast: '#ecfdf5',
    page: '#ecfdf5',
    surface: '#ffffff',
    text: '#06281c',
    muted: '#047857',
    border: '#a7f3d0',
    radius: 20
  }
};

export function defineTheme(theme: Partial<EmailTheme> & { brand: string }): EmailTheme {
  return { ...lightTheme, ...theme };
}
