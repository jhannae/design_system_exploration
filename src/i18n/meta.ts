export interface LocaleMeta {
  id: string;
  direction: 'ltr' | 'rtl';
  script: 'latin' | 'cjk' | 'arabic' | 'korean' | 'mixed';
  defaultFontStack: string;
  spacingAdjust?: number; // multiplier applied to spacing tokens (optional)
  lineHeightAdjust?: number; // multiplier for baseline line-height (optional)
}

export const localeMeta: Record<string, LocaleMeta> = {
  en: {
    id: 'en',
    direction: 'ltr',
    script: 'latin',
    defaultFontStack: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
  },
  ja: {
    id: 'ja',
    direction: 'ltr',
    script: 'cjk',
    defaultFontStack: '"Hiragino Kaku Gothic ProN", "Noto Sans JP", system-ui, sans-serif',
    spacingAdjust: 0.92,
    lineHeightAdjust: 1.08
  },
  ar: {
    id: 'ar',
    direction: 'rtl',
    script: 'arabic',
    defaultFontStack: '"Noto Kufi Arabic", "Segoe UI", system-ui, sans-serif',
    lineHeightAdjust: 1.12
  }
};

export function getLocaleMeta(locale: string): LocaleMeta {
  return localeMeta[locale] || localeMeta.en;
}
