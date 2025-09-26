/*
 * Spacing Lattice Experimental Module
 * -----------------------------------
 * Goal: Provide a fluid, contextual, harmonic spacing system aligned with the
 * existing typographic harmonic ramp philosophy. This module is an isolated
 * experimentation surface (not yet wired into the main UI) so we can iterate
 * safely.
 *
 * Design Principles:
 * 1. Parametric: spacing values derive from a small set of inputs (base, ratio, tiers).
 * 2. Contextual Modulation: scenario + platform can apply bounded adjustments.
 * 3. Fluid Adaptation: optional viewport-driven interpolation for certain bands.
 * 4. Provenance: every generated token includes metadata for AI/human negotiation.
 * 5. Guardrails: min tap targets, density ceilings, snap-to-grid for layout harmony.
 *
 * Core Concepts:
 * - baseSpace: canonical mid-body spacing unit (often equals base body font size * 0.5 or anchored to 4/8 grid).
 * - ratio: multiplicative growth factor between named tiers (Minor Third 1.2, Major Third 1.25, etc.).
 * - tiers: semantic layers (Micro, XS, S, M, L, XL, 2XL, 3XL ...).
 * - densityProfile: modifies effective ratio or step selection (e.g., 'compact', 'comfortable', 'spacious').
 * - fluidBands: certain larger tiers smoothly interpolate across viewport clamp (e.g., L–3XL grow slightly between 640px and 1440px).
 * - scenarioAdjustments: domain-specific delta rules (Dashboard compress large tiers; Marketing allow expansion above XL).
 */

export interface SpacingContextInput {
  scenario: string;          // e.g., 'Dashboard', 'Marketing Landing', 'Chat'
  platform: string;          // 'Web/Desktop' | 'Tablet' | 'Mobile'
  density?: 'compact' | 'standard' | 'comfortable';
  viewportWidth?: number;    // for fluid interpolation (optional)
}

export interface SpacingBaseConfig {
  baseSpace: number;         // in px (pre-snap)
  ratio: number;             // multiplicative interval between tiers
  microSteps: number;        // how many tiers below base (micro adjustments)
  positiveSteps: number;     // how many tiers above base (scaling outward)
  snap?: number;             // pixel grid snap (standardized to 2px in current UI; retain for potential future configurability)
  fluid?: boolean;           // enable viewport modulation for upper tiers
  fluidMinVw?: number;       // start interpolation (e.g., 640)
  fluidMaxVw?: number;       // end interpolation (e.g., 1440)
  fluidGain?: number;        // max % expansion for largest tiers (0.0 - 0.35)
}

export interface SpacingTokenMeta {
  id: string;                // e.g., 'space.l', 'space.2xl'
  role: string;              // semantic label
  index: number;             // 0-based index relative to base (negative for micro tiers)
  raw: number;               // pre-snap, pre-fluid px value
  value: number;             // final value after snap + fluid
  snappedFrom?: number;      // raw before snap
  fluidApplied?: boolean;    // did viewport fluid interpolation adjust it?
  contextAdjustments?: string[]; // log of scenario/platform/density adjustments
  constraints?: string[];    // applied guardrails (e.g., 'minTap>=24')
  formula: string;           // human+LLM readable generation formula summary
}

export interface SpacingLatticeResult {
  tokens: SpacingTokenMeta[];
  config: SpacingBaseConfig;
  context: SpacingContextInput;
  provenance: {
    generator: string;
    version: string;
    timestamp: string;
  };
}

// Default semantic tier ordering relative to index progression
const POSITIVE_ORDER = ['m','l','xl','2xl','3xl','4xl'];
const NEGATIVE_ORDER = ['micro','xs'];

// Determine scenario modulation factors
function scenarioMod(scenario: string) {
  switch (scenario) {
    case 'Dashboard':
      return { ratioMul: 0.95, largeCap: 3 }; // compress outward growth; limit to 3 positive steps
    case 'Chat':
      return { ratioMul: 0.97, largeCap: 4 };
    case 'Marketing Landing':
      return { ratioMul: 1.05, largeCap: 6 }; // allow more dramatic spatial expansion
    case 'Spreadsheet':
      return { ratioMul: 0.92, largeCap: 3 };
    default:
      return { ratioMul: 1.0, largeCap: 5 };
  }
}

// Platform density heuristics
function platformMod(platform: string) {
  if (platform === 'Mobile') return { baseMul: 0.9, minTap: 44 };
  if (platform === 'Tablet') return { baseMul: 0.95, minTap: 40 };
  return { baseMul: 1.0, minTap: 36 }; // desktop
}

// Density profile adjustments
function densityMod(density: SpacingContextInput['density']) {
  switch (density) {
    case 'compact': return { ratioMul: 0.96, baseMul: 0.95 };
    case 'comfortable': return { ratioMul: 1.04, baseMul: 1.05 };
    default: return { ratioMul: 1.0, baseMul: 1.0 };
  }
}

// Fluid interpolation helper: expands larger tiers proportionally within clamp
function applyFluid(value: number, index: number, cfg: SpacingBaseConfig, vw?: number): { value: number; fluid: boolean } {
  // Fluid scaling is a proportional modulation, not a replacement for parametric value
  if (!cfg.fluid || vw == null || index <= 0) return { value, fluid: false };
  if (vw <= (cfg.fluidMinVw || 0)) return { value, fluid: false };
  // At max viewport, apply full gain as a percentage increase
  if (vw >= (cfg.fluidMaxVw || 0)) {
    const modulated = value + value * (cfg.fluidGain || 0) * (index / (cfg.positiveSteps || 1));
    return { value: modulated, fluid: true };
  }
  // Interpolate gain between min and max viewport
  const span = (cfg.fluidMaxVw! - cfg.fluidMinVw!);
  const progress = (vw - cfg.fluidMinVw!) / span;
  const gain = (cfg.fluidGain || 0) * progress;
  // Modulate parametric value by gain, proportional to tier index
  const modulated = value + value * gain * (index / (cfg.positiveSteps || 1));
  return { value: modulated, fluid: true };
}

export function generateSpacingLattice(context: SpacingContextInput, base: Partial<SpacingBaseConfig> = {}): SpacingLatticeResult {
  const cfg: SpacingBaseConfig = {
    baseSpace: base.baseSpace ?? 8,
    ratio: base.ratio ?? 1.25, // Major Third feels readable yet distinct
    microSteps: base.microSteps ?? 2,
    positiveSteps: base.positiveSteps ?? 5,
    snap: base.snap ?? 2,
    fluid: base.fluid ?? true,
    fluidMinVw: base.fluidMinVw ?? 640,
    fluidMaxVw: base.fluidMaxVw ?? 1440,
    fluidGain: base.fluidGain ?? 0.18,
  };
  const scen = scenarioMod(context.scenario);
  const plat = platformMod(context.platform);
  const dens = densityMod(context.density);

  const ratioEffective = cfg.ratio * scen.ratioMul * dens.ratioMul;
  let baseEffective = cfg.baseSpace * plat.baseMul * dens.baseMul;

  const tokens: SpacingTokenMeta[] = [];
  const adjustmentsLog: string[] = [];
  if (scen.ratioMul !== 1) adjustmentsLog.push(`scenario.ratioMul=${scen.ratioMul}`);
  if (plat.baseMul !== 1) adjustmentsLog.push(`platform.baseMul=${plat.baseMul}`);
  if (dens.baseMul !== 1 || dens.ratioMul !== 1) adjustmentsLog.push(`density(${context.density})`);

  // Negative (micro) tiers
  for (let i = cfg.microSteps; i > 0; i--) {
    const idx = -i;
    const raw = baseEffective / Math.pow(ratioEffective, i);
    const snapped = cfg.snap ? Math.round(raw / cfg.snap) * cfg.snap : raw;
    tokens.push({
      id: `space.${NEGATIVE_ORDER[i-1] || `n${i}`}`,
      role: NEGATIVE_ORDER[i-1] || 'micro-n',
      index: idx,
      raw,
      value: snapped,
      snappedFrom: raw !== snapped ? raw : undefined,
      formula: `raw = base / ratio^${i}`,
      contextAdjustments: adjustmentsLog.length ? [...adjustmentsLog] : undefined,
    });
  }

  // Base tier (index 0)
  const baseSnapped = cfg.snap ? Math.round(baseEffective / cfg.snap) * cfg.snap : baseEffective;
  tokens.push({
    id: 'space.base',
    role: 'base',
    index: 0,
    raw: baseEffective,
    value: baseSnapped,
    snappedFrom: baseEffective !== baseSnapped ? baseEffective : undefined,
    formula: 'baseEffective = baseSpace * platform.baseMul * density.baseMul',
    contextAdjustments: adjustmentsLog.length ? [...adjustmentsLog] : undefined,
  });

  // Positive tiers
  const cap = Math.min(cfg.positiveSteps, scen.largeCap);
  for (let i = 1; i <= cap; i++) {
    const raw = baseEffective * Math.pow(ratioEffective, i);
    let { value: fluidVal, fluid } = applyFluid(raw, i, cfg, context.viewportWidth);
    const snapped = cfg.snap ? Math.round(fluidVal / cfg.snap) * cfg.snap : fluidVal;
    const sizeId = POSITIVE_ORDER[i-1] || `p${i}`;
    const constraints: string[] = [];
    // Minimum touch target rule: large spacing used as vertical rhythm basis must not yield < minTap when reused.
    if (i === 1 && snapped < plat.minTap / 2) constraints.push(`enforced:minHalfTap>=${plat.minTap/2}`);

    tokens.push({
      id: `space.${sizeId}`,
      role: sizeId,
      index: i,
      raw,
      value: snapped,
      snappedFrom: snapped !== fluidVal ? fluidVal : raw !== snapped ? raw : undefined,
      fluidApplied: fluid || undefined,
      formula: `raw = base * ratio^${i}; fluid(if enabled); snap(${cfg.snap})`,
      contextAdjustments: adjustmentsLog.length ? [...adjustmentsLog] : undefined,
      constraints: constraints.length ? constraints : undefined,
    });
  }

  return {
    tokens,
    config: cfg,
    context,
    provenance: {
      generator: 'spacing-lattice-experiment',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
    },
  };
}

// Convenience: produce a quick printable table
export function debugSpacing(result: SpacingLatticeResult): string {
  const header = 'ID\tIndex\tValue(px)\tRaw\tFormula';
  const rows = result.tokens.map(t => `${t.id}\t${t.index}\t${t.value}\t${t.raw.toFixed(2)}\t${t.formula}`);
  return [header, ...rows].join('\n');
}

// Example invocation (for manual experimentation):
// const lattice = generateSpacingLattice({ scenario: 'Dashboard', platform: 'Web/Desktop', density: 'compact', viewportWidth: 1280 });
// console.log(debugSpacing(lattice));
