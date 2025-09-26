// Typography adaptation utilities per script / language.
// Provides modest, data-informed adjustments for line-height and letter-spacing.

export interface ScriptTypographyAdjust {
  lineHeightMultiplier?: number;
  letterSpacing?: string;
  wordSpacing?: string;
  notes?: string;
}

const scriptAdjustMap: Record<string, ScriptTypographyAdjust> = {
  latin: { lineHeightMultiplier: 1.0, letterSpacing: '0em', notes: 'Baseline reference' },
  japanese: { lineHeightMultiplier: 1.06, letterSpacing: '0em', notes: '+6% to ease dense vertical rhythm' },
  chinese: { lineHeightMultiplier: 1.05, letterSpacing: '0em', notes: '+5% readability expansion' },
  korean: { lineHeightMultiplier: 1.04, letterSpacing: '0em', notes: '+4% modest expansion' },
  arabic: { lineHeightMultiplier: 1.07, letterSpacing: '0em', notes: '+7% for cursive baseline complexity' },
};

export function getScriptTypographyAdjust(script: string): ScriptTypographyAdjust {
  const key = script.toLowerCase();
  return scriptAdjustMap[key] || scriptAdjustMap['latin'];
}

// Adapt a numeric font size + base line-height (unitless) to final unitless multiplier after script modulation.
export function adaptLineHeight(role: string, _fontSizePx: number, baseLineHeightUnitless: number, script: string): number {
  const { lineHeightMultiplier = 1 } = getScriptTypographyAdjust(script);
  const headingRoles = new Set(['display','h1','h2','h3']);
  const effectiveMult = headingRoles.has(role) ? 1 + (lineHeightMultiplier - 1) * 0.5 : lineHeightMultiplier;
  return +(baseLineHeightUnitless * effectiveMult).toFixed(3);
}

export function adaptLetterSpacing(_role: string, script: string): string | undefined {
  const { letterSpacing } = getScriptTypographyAdjust(script);
  return letterSpacing;
}

