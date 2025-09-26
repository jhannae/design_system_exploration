/**
 * Typography Report Schema
 * Defines TypeScript types & interfaces returned by the analytics engine.
 * This layer is UI-agnostic; React components consume these structures to render
 * summaries, detailed tables, and export bundles.
 */

/** Semantic role identifiers used across report. */
export type TypographyRole =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'subtitle'
  | 'body1'
  | 'body2'
  | 'caption';

/** Basic style token (resolved current custom or suggested value). */
export interface RoleStyle {
  role: TypographyRole;
  fontSizePx: number;          // Active (evaluated) font size at reference viewport
  lineHeightPx: number;        // Resolved line-height in px (after any multiplier)
  minFontSizePx?: number;      // Fluid lower bound if fluid scaling enabled
  maxFontSizePx?: number;      // Fluid upper bound if fluid scaling enabled
  letterSpacing?: number;      // Optional tracking adjustments (em or px depending on implementation)
  notes?: string;              // Optional inline annotation (e.g., overridden)
  overridden?: boolean;        // True if user override diverges from generated ramp
}

/** Raw ramp context used by metrics (harmonic interval parameters etc.). */
export interface RampContext {
  baseFontSizePx: number;
  intervalLabel: string;           // e.g., 'Perfect Fifth'
  intervalRatio: number;           // numeric ratio used for upward steps
  steps: number;                   // total steps generated
  viewportMinPx: number;           // fluid min viewport width
  viewportMaxPx: number;           // fluid max viewport width
  generationMode: 'suggested' | 'custom';
  timestamp: string;               // ISO generation timestamp
}

/** Generic score band labeling. */
export interface QualitativeBand {
  label: string;       // e.g., 'Strong hierarchy'
  level: 'excellent' | 'good' | 'ok' | 'caution' | 'problem';
  rationale?: string;  // Short explanatory phrase
}

/** Base shape for metric modules. */
export interface BaseMetric<TDetails = any> {
  id: 'hci' | 'ics' | 'lhh' | 'lrs' | 'fsc' | 'dis';
  label: string;                 // Human-friendly label
  score?: number;                // 0–1 normalized if applicable
  qualitative: QualitativeBand;  // Band result
  details: TDetails;             // Metric-specific detail payload
  recommendations?: string[];    // Actionable suggestions (short imperative phrases)
  debug?: Record<string, any>;   // Optional internal values (only in debug/export modes)
}

/** Hierarchy Contrast Index details. */
export interface HierarchyContrastDetails {
  stepRatios: number[];                 // Adjacent ratios largest→smallest
  weightedScores: number[];             // Per-step contribution after weighting
  weakestLinks: Array<{
    from: TypographyRole;
    to: TypographyRole;
    ratio: number;
    targetBand: string;                 // e.g., '1.20–1.33'
  }>;
  fragmentationFlags?: Array<{ index: number; ratio: number }>; // Large leaps > threshold
}

/** Interval Consistency Score details. */
export interface IntervalConsistencyDetails {
  ratios: number[];
  geometricMean: number;
  deviations: number[];                // ln-space absolute deviations
  largestOutlier?: { index: number; ratio: number; deltaFromMeanPct: number };
  suggestedAdjustments?: Array<{ index: number; current: number; suggested: number }>; // Nudge toward mean
}

/** Line Height Harmony details. */
export interface LineHeightHarmonyDetails {
  stylesEvaluated: Array<{
    role: TypographyRole;
    fontSizePx: number;
    lineHeightPx: number;
    gridResidualPx: number;
    bodyRatio: number;                  // lineHeight / body line-height
    styleScore: number;                 // 0–1 per style
    issues?: string[];                  // e.g., ['tight','off-grid']
  }>;
  gridUnit: number;
}

/** Legibility Risk Score details. */
export interface LegibilityRiskDetails {
  styleRisks: Array<{
    role: TypographyRole;
    fontSizePx: number;
    tier: 'critical' | 'elevated' | 'watch' | 'safe';
    adjustedWeight: number;            // After role weighting (e.g., caption half weight)
  }>;
  criticalCount: number;
  elevatedCount: number;
}

/** Fluid Slope Classification details. */
export interface FluidSlopeDetails {
  styleSlopes: Array<{
    role: TypographyRole;
    minSizePx?: number;
    maxSizePx?: number;
    slopePer100vw?: number;            // (max-min) per 100vw basis
    relativeSlope?: number;            // slope / body1 slope
    classification?: 'subtle' | 'balanced' | 'emphatic' | 'volatile';
  }>;
  envelopeScore: number;               // Smoothness aggregate (0–1 scaled later to band)
  volatileRoles?: TypographyRole[];
}

/** Delta Impact Score details (custom vs suggested). */
export interface DeltaImpactDetails {
  styleDeltas: Array<{
    role: TypographyRole;
    baselineSizePx: number;
    customSizePx: number;
    sizeDeltaPct: number;
    baselineLineHeightPx?: number;
    customLineHeightPx?: number;
    lineHeightDeltaPct?: number;
    magnitude: number;                 // Weighted magnitude used in raw average
  }>;
  structuralChanges?: {
    addedRoles?: TypographyRole[];
    removedRoles?: TypographyRole[];
  };
}

export type HierarchyContrastMetric = BaseMetric<HierarchyContrastDetails> & { id: 'hci' };
export type IntervalConsistencyMetric = BaseMetric<IntervalConsistencyDetails> & { id: 'ics' };
export type LineHeightHarmonyMetric = BaseMetric<LineHeightHarmonyDetails> & { id: 'lhh' };
export type LegibilityRiskMetric = BaseMetric<LegibilityRiskDetails> & { id: 'lrs' };
export type FluidSlopeMetric = BaseMetric<FluidSlopeDetails> & { id: 'fsc' };
export type DeltaImpactMetric = BaseMetric<DeltaImpactDetails> & { id: 'dis' };

export type AnyMetric =
  | HierarchyContrastMetric
  | IntervalConsistencyMetric
  | LineHeightHarmonyMetric
  | LegibilityRiskMetric
  | FluidSlopeMetric
  | DeltaImpactMetric;

/** Executive summary distills key narrative points. */
export interface ExecutiveSummary {
  headline: string;               // Primary single-sentence takeaway
  subpoints: string[];            // 2–5 supporting bullets
  riskLevel: 'low' | 'moderate' | 'high';
  priorityActions: string[];      // Ordered top recommendations
}

/** Overrides audit entry. */
export interface OverrideAuditItem {
  role: TypographyRole;
  originalSizePx: number;
  newSizePx: number;
  deltaPct: number;
  reason?: string;                // Optional user-specified annotation
}

/** Accessibility audit (future expansion for color contrast integration). */
export interface AccessibilityAudit {
  minFontSizePx: number;          // Smallest text style encountered
  criticalCount: number;          // From LRS reuse
  notes?: string[];               // Additional contextual messages
}

/** Export token bundle shapes. */
export interface TokenFontSize {
  role: TypographyRole;
  valuePx: number;
  fluid?: { min: number; max: number; clampExpression?: string };
}
export interface TokenLineHeight {
  role: TypographyRole;
  valuePx: number;
}
export interface ExportTokens {
  fontSizes: TokenFontSize[];
  lineHeights: TokenLineHeight[];
  metadata: {
    interval: string;
    base: number;
    generated: string;             // timestamp
    source: 'suggested' | 'custom';
  };
  // Future: letterSpacing, scaleRatios, semanticMappings
}

/** Full report root object. */
export interface TypographyReport {
  version: string;                 // Schema version e.g., '1.0.0'
  context: RampContext;
  styles: RoleStyle[];             // Active styles at reference viewport
  metrics: AnyMetric[];            // All computed metric modules
  executiveSummary: ExecutiveSummary;
  overrides?: OverrideAuditItem[];
  accessibility: AccessibilityAudit;
  exportTokens: ExportTokens;      // Ready-to-serialize design token bundle
  recommendations: string[];       // Consolidated curated list (max ~5)
  debug?: Record<string, any>;     // Engine-level diagnostics (excluded by default in UI)
}

/** Factory helper placeholders (implementations to follow in analytics engine). */
export const createEmptyReport = (): TypographyReport => ({
  version: '1.0.0',
  context: {
    baseFontSizePx: 16,
    intervalLabel: 'Unknown',
    intervalRatio: 1.25,
    steps: 0,
    viewportMinPx: 360,
    viewportMaxPx: 1440,
    generationMode: 'suggested',
    timestamp: new Date().toISOString(),
  },
  styles: [],
  metrics: [],
  executiveSummary: {
    headline: 'No data',
    subpoints: [],
    riskLevel: 'low',
    priorityActions: [],
  },
  overrides: [],
  accessibility: {
    minFontSizePx: 0,
    criticalCount: 0,
    notes: ['Report not yet generated'],
  },
  exportTokens: {
    fontSizes: [],
    lineHeights: [],
    metadata: {
      interval: 'Unknown',
      base: 16,
      generated: new Date().toISOString(),
      source: 'suggested',
    },
  },
  recommendations: [],
  debug: {},
});

export type { TypographyReport as DefaultReportExport };
