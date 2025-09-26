// Reusable spacing dynamics helper extracted from chat scenario logic
// Provides consistent, ratio-aware and density-modulated spacing primitives across scenarios.

export type Density = 'compact' | 'standard' | 'comfortable';

export interface SpacingDynamicsParams {
  baseToken: number;        // canonical base spacing unit (e.g. space.base or derived midpoint)
  estRatio: number;         // estimated spacing ratio (growth factor) ~1.1–2.0
  density: Density;
}

interface GapResult {
  threadGap: number;   // larger vertical separation (e.g., cluster / thread / section)
  itemGap: number;     // smaller inner separation (e.g., message gap / row gap)
}

// Normalize ratio into [0,1] across expected min/max boundaries.
function ratioT(estRatio: number, minR=1.1, maxR=2.0) {
  return Math.min(1, Math.max(0, (estRatio - minR) / (maxR - maxR + (maxR - minR))));
}

// Snap to even pixels for crisp rendering; optional clamp.
function snapEven(v: number) {
  const r = Math.round(v);
  return r % 2 ? r + 1 : r;
}

export function computeGaps(p: SpacingDynamicsParams, opts?: { maxThread?: number; maxItem?: number; }): GapResult {
  const { baseToken, estRatio, density } = p;
  const t = ratioT(estRatio);
  // Derived from original chat formula:
  // thread: 1.15→2.75 scalar window, item: 0.60→1.60
  const rawThread = baseToken * (1.15 + t * 1.6);
  const rawItem = baseToken * (0.60 + t * 1.0);

  const densityThreadMul = density==='compact'? 0.82 : density==='comfortable'? 1.20 : 1.0;
  const densityItemMul = density==='compact'? 0.78 : density==='comfortable'? 1.15 : 1.0;

  const threadGap = snapEven(Math.min(opts?.maxThread ?? 160, Math.max(8, rawThread * densityThreadMul)));
  const itemGap = snapEven(Math.min(opts?.maxItem ?? 96, Math.max(4, rawItem * densityItemMul)));
  return { threadGap, itemGap };
}

export interface InsetParams {
  baseToken: number;
  density: Density;
  scale?: number; // multiplier to adjust overall inset weight (default 1)
}

export function computeInset(p: InsetParams) {
  const { baseToken, density, scale=1 } = p;
  const yMul = density==='compact'? 0.90 : density==='comfortable'? 1.15 : 1.0;
  const xMul = density==='compact'? 1.05 : density==='comfortable'? 1.20 : 1.10;
  const padY = Math.max(2, Math.round(baseToken * 0.95 * yMul * scale));
  const padX = Math.max(4, Math.round(baseToken * 1.50 * xMul * scale));
  return { padY, padX, padding: `${padY}px ${padX}px` };
}

// Convenience aggregator useful for scenarios with stacked sections & items.
export function buildSpacingDynamics(p: SpacingDynamicsParams) {
  const gaps = computeGaps(p);
  const inset = computeInset({ baseToken: p.baseToken, density: p.density });
  return { ...gaps, ...inset };
}
