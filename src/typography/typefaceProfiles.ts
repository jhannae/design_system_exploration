// Lightweight, hardcoded typeface metric profiles to enable perceived size normalization.
// These are approximate ratios derived from published metrics / empirical measurement.
// Baseline profile (inter) uses sizeScale = 1.

export interface TypefaceProfile {
  id: string;
  label: string;
  fontStack?: string; // Preferred CSS font-family stack (Latin contexts)
  // Core metric ratios relative to 1em
  xHeightRatio: number;        // x-height / em
  capHeightRatio: number;      // cap height / em
  ascenderRatio: number;       // ascender / em
  descenderRatio: number;      // |descender| / em
  averageGlyphWidthRatio: number; // heuristic average width / em (used later for line-length tuning)
  adjustments?: {
    sizeScale?: number;        // coarse manual multiplier
    ratioDamping?: number;     // fractional max reduction of hierarchy ratio at top end
    lineHeightTweak?: number;  // additive percentage (e.g. 0.02 = +2%) applied to final line-height
  };
  notes?: string;
}

// Baseline uses Inter (modern, neutral, open metrics similar to Segoe/SF midpoint).
export const typefaceProfiles: TypefaceProfile[] = [
  {
    id: 'inter',
    label: 'Inter (Baseline)',
    fontStack: "'Inter','Segoe UI',system-ui,sans-serif",
    xHeightRatio: 0.528,
    capHeightRatio: 0.728,
    ascenderRatio: 0.742,
    descenderRatio: 0.21,
    averageGlyphWidthRatio: 0.505,
    adjustments: { sizeScale: 1 },
    notes: 'Baseline; used for normalization reference.'
  },
  {
    id: 'segoe',
    label: 'Segoe UI',
    fontStack: "'Segoe UI','Inter',system-ui,sans-serif",
    xHeightRatio: 0.52,
    capHeightRatio: 0.72,
    ascenderRatio: 0.74,
    descenderRatio: 0.205,
    averageGlyphWidthRatio: 0.50,
    adjustments: { sizeScale: 1 },
    notes: 'Very close to baseline; minimal adjustment expected.'
  },
  {
    id: 'sfpro',
    label: 'SF Pro',
    fontStack: "-apple-system,'SF Pro Text','SF Pro Display','Helvetica Neue','Helvetica','Arial',sans-serif",
    xHeightRatio: 0.56, // slightly taller perceived lowercase
    capHeightRatio: 0.73,
    ascenderRatio: 0.75,
    descenderRatio: 0.215,
    averageGlyphWidthRatio: 0.502,
    adjustments: { sizeScale: 1 },
    notes: 'Slightly larger perceived lowercase → mild down-scale may apply.'
  },
  {
    id: 'roboto',
    label: 'Roboto',
    fontStack: "'Roboto','Helvetica','Arial',sans-serif",
    xHeightRatio: 0.524,
    capHeightRatio: 0.72,
    ascenderRatio: 0.735,
    descenderRatio: 0.205,
    averageGlyphWidthRatio: 0.49, // a touch narrower
    adjustments: { sizeScale: 1 },
    notes: 'Narrower average width may slightly extend line length; later we can compensate.'
  }
];

export const typefaceProfileMap: Record<string, TypefaceProfile> = Object.fromEntries(typefaceProfiles.map(p => [p.id, p]));

export const BASE_TYPEFACE_ID = 'inter';

// Compute a perceived size normalization scalar based on x-height differences.
// We raise ratio to a fractional exponent to soften reaction, and clamp to avoid big swings.
export function computeTypefaceScale(profile: TypefaceProfile, baseline: TypefaceProfile): number {
  const alpha = 0.6; // softening exponent
  const ratio = (baseline.xHeightRatio / profile.xHeightRatio) ** alpha;
  const raw = ratio * (profile.adjustments?.sizeScale || 1);
  return Math.min(1.06, Math.max(0.94, raw));
}
