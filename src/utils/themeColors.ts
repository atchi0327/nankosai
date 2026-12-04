export type PortalThemeColor = 'coral' | 'indigo' | 'emerald' | 'amber' | 'rose';

export interface ThemePalette {
  /** メインのボタン・選択中フィルター背景 */
  primaryBg: string;
  primaryHoverBg: string;
  primaryText: string;
  primaryBorder: string;
  /** 薄いアクセント背景（バッジ・選択枠内など） */
  softBg: string;
  softText: string;
  softBorder: string;
  /** グラデーションヘッダー（スタンプラリー・ホームヒーロー等） */
  heroGradient: string;
  /** グラデーションボタン（サイドバーアクティブ等） */
  buttonGradient: string;
  /** プログレスバー・アクセントリング */
  progressFill: string;
  ringColor: string;
}

export const THEME_HEX_MAP: Record<PortalThemeColor, string> = {
  coral: '#FF6B6B',
  indigo: '#4F46E5',
  emerald: '#059669',
  amber: '#D97706',
  rose: '#E11D48',
};

export function resolveThemeHex(themeColor?: string): string {
  if (!themeColor) return '#1E293B';
  if (themeColor in THEME_HEX_MAP) {
    return THEME_HEX_MAP[themeColor as PortalThemeColor];
  }
  return themeColor;
}

export const THEME_PALETTES: Record<PortalThemeColor, ThemePalette> = {
  coral: {
    primaryBg: 'bg-[#FF6B6B]',
    primaryHoverBg: 'hover:bg-[#ff5252]',
    primaryText: 'text-[#FF6B6B]',
    primaryBorder: 'border-[#FF6B6B]',
    softBg: 'bg-rose-50',
    softText: 'text-rose-700',
    softBorder: 'border-rose-200',
    heroGradient: 'from-[#FF6B6B] via-rose-500 to-amber-500',
    buttonGradient: 'from-[#FF6B6B] to-[#FF8E53]',
    progressFill: 'bg-[#FF6B6B]',
    ringColor: 'ring-[#FF6B6B]',
  },
  indigo: {
    primaryBg: 'bg-indigo-600',
    primaryHoverBg: 'hover:bg-indigo-700',
    primaryText: 'text-indigo-600',
    primaryBorder: 'border-indigo-600',
    softBg: 'bg-indigo-50',
    softText: 'text-indigo-700',
    softBorder: 'border-indigo-200',
    heroGradient: 'from-indigo-600 via-blue-600 to-sky-500',
    buttonGradient: 'from-indigo-600 to-sky-500',
    progressFill: 'bg-indigo-600',
    ringColor: 'ring-indigo-600',
  },
  emerald: {
    primaryBg: 'bg-emerald-600',
    primaryHoverBg: 'hover:bg-emerald-700',
    primaryText: 'text-emerald-600',
    primaryBorder: 'border-emerald-600',
    softBg: 'bg-emerald-50',
    softText: 'text-emerald-700',
    softBorder: 'border-emerald-200',
    heroGradient: 'from-emerald-600 via-teal-600 to-cyan-600',
    buttonGradient: 'from-emerald-600 to-teal-500',
    progressFill: 'bg-emerald-600',
    ringColor: 'ring-emerald-600',
  },
  amber: {
    primaryBg: 'bg-amber-600',
    primaryHoverBg: 'hover:bg-amber-700',
    primaryText: 'text-amber-700',
    primaryBorder: 'border-amber-600',
    softBg: 'bg-amber-50',
    softText: 'text-amber-800',
    softBorder: 'border-amber-200',
    heroGradient: 'from-amber-600 via-orange-500 to-yellow-500',
    buttonGradient: 'from-amber-500 to-orange-500',
    progressFill: 'bg-amber-500',
    ringColor: 'ring-amber-500',
  },
  rose: {
    primaryBg: 'bg-pink-600',
    primaryHoverBg: 'hover:bg-pink-700',
    primaryText: 'text-pink-600',
    primaryBorder: 'border-pink-600',
    softBg: 'bg-pink-50',
    softText: 'text-pink-700',
    softBorder: 'border-pink-200',
    heroGradient: 'from-pink-600 via-fuchsia-600 to-purple-600',
    buttonGradient: 'from-pink-600 to-purple-500',
    progressFill: 'bg-pink-600',
    ringColor: 'ring-pink-600',
  },
};

const CUSTOM_CSS_VAR_PALETTE: ThemePalette = {
  primaryBg: 'bg-theme',
  primaryHoverBg: 'hover:bg-theme-dark',
  primaryText: 'text-theme',
  primaryBorder: 'border-theme',
  softBg: 'bg-theme-soft',
  softText: 'text-theme',
  softBorder: 'border-theme-soft',
  heroGradient: 'from-[var(--theme-color)] to-[var(--theme-color)]',
  buttonGradient: 'from-[var(--theme-color)] to-[var(--theme-color)]',
  progressFill: 'bg-theme',
  ringColor: 'ring-theme',
};

export function getThemePalette(themeColor?: string): ThemePalette {
  if (themeColor && themeColor in THEME_PALETTES) {
    return THEME_PALETTES[themeColor as PortalThemeColor];
  }
  return CUSTOM_CSS_VAR_PALETTE;
}
/**
 * 管理画面の設定（showDecorativeEmojis）に応じて装飾絵文字を出し分ける
 * OFF（false / 未設定）の場合は空文字を返し、文字とドットだけのシンプル表示にする
 */
export function decorEmoji(emoji: string, showDecorativeEmojis?: boolean): string {
  return showDecorativeEmojis ? `${emoji} ` : '';
}
