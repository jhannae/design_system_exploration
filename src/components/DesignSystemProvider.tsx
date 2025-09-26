import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import type { ReactNode } from 'react';
import { generateSpacingLattice } from '../utils/spacingLattice';
import type { SpacingLatticeResult } from '../utils/spacingLattice';

export interface SpacingParams {
  baseSpace: number; // current effective base (derived if fluid)
  ratio: number;     // current effective ratio (derived if fluid)
  microSteps: number;
  positiveSteps: number;
  snap: number;
  fluid: boolean;
  fluidMinVw: number;
  fluidMaxVw: number;
  fluidGain: number; // 0-0.35
  baseMin?: number;
  baseMax?: number;
  ratioMin?: number;
  ratioMax?: number;
  fluidBaseEnabled?: boolean;
  fluidRatioEnabled?: boolean;
}

export interface SpacingState {
  params: SpacingParams;
  mode: 'suggested' | 'custom' | 'compare';
  suggestedParams: SpacingParams; // immutable snapshot captured at first render / when switching back to suggested
  customParams: SpacingParams; // last known custom parameter set (survives toggling back to suggested)
  lattice: SpacingLatticeResult | null;
  setParams: (p: Partial<SpacingParams>) => void;
  setMode: (m: SpacingState['mode']) => void;
  regenerate: (viewportWidth?: number) => void;
}

interface DesignSystemContextShape {
  spacing: SpacingState;
  density: string; // read-only mirror from typography selection
  setDensity?: (d: string) => void; // optional for future
  viewportWidth: number;
  setViewportWidth: (n: number) => void;
}

const DesignSystemContext = createContext<DesignSystemContextShape | null>(null);

export const DesignSystemProvider: React.FC<{
  children: ReactNode;
  density: string;
  scenario: string;
  platform: string;
  initialViewport?: number;
}> = ({ children, density, scenario, platform, initialViewport = 1280 }) => {
  const [viewportWidth, setViewportWidth] = useState(initialViewport);
  const [params, setParamsState] = useState<SpacingParams>({
    baseSpace: 8,
    ratio: 1.25,
    microSteps: 2,
    positiveSteps: 5,
    snap: 2,
    fluid: true,
    fluidMinVw: 640,
    fluidMaxVw: 1600,
    fluidGain: 0.18,
    baseMin: 8,
  baseMax: 20,
  ratioMin: 1.18,
  ratioMax: 1.35,
  fluidBaseEnabled: false,
  fluidRatioEnabled: false,
  });
  // Capture initial suggested snapshot (acts like the typography suggested ramp baseline)
  const [suggestedParams] = useState<SpacingParams>(() => ({ ...{
    baseSpace: 8,
    ratio: 1.25,
    microSteps: 2,
    positiveSteps: 5,
    snap: 2,
    fluid: true,
    fluidMinVw: 640,
    fluidMaxVw: 1600,
    fluidGain: 0.18,
    baseMin: 8,
    baseMax: 20,
    ratioMin: 1.18,
    ratioMax: 1.35,
    fluidBaseEnabled: false,
    fluidRatioEnabled: false,
  }}));
  // Maintain a persistent custom params snapshot to restore when toggling back to custom
  const [customParams, setCustomParams] = useState<SpacingParams>(() => ({ ...{
    baseSpace: 8,
    ratio: 1.25,
    microSteps: 2,
    positiveSteps: 5,
    snap: 2,
    fluid: true,
    fluidMinVw: 640,
    fluidMaxVw: 1600,
    fluidGain: 0.18,
    baseMin: 8,
    baseMax: 20,
    ratioMin: 1.18,
    ratioMax: 1.35,
    fluidBaseEnabled: false,
    fluidRatioEnabled: false,
  }}));
  const [mode, setMode] = useState<'suggested'|'custom'|'compare'>('suggested');
  const [lattice, setLattice] = useState<SpacingLatticeResult | null>(null);

  const regenerate = (vw?: number) => {
    const currentVw = vw ?? viewportWidth;
    // Only interpolate base/ratio if explicitly enabled, otherwise use UI value
    let effectiveBase = params.baseSpace;
    let effectiveRatio = params.ratio;
    const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);
    if (params.fluid && params.fluidBaseEnabled && params.baseMin != null && params.baseMax != null) {
      const span = params.fluidMaxVw - params.fluidMinVw;
      const progRaw = (currentVw - params.fluidMinVw) / span;
      const progress = clamp(progRaw, 0, 1);
      effectiveBase = params.baseMin + (params.baseMax - params.baseMin) * progress;
    }
    if (params.fluid && params.fluidRatioEnabled && params.ratioMin != null && params.ratioMax != null) {
      const span = params.fluidMaxVw - params.fluidMinVw;
      const progRaw = (currentVw - params.fluidMinVw) / span;
      const progress = clamp(progRaw, 0, 1);
      effectiveRatio = params.ratioMin + (params.ratioMax - params.ratioMin) * progress;
    }
    // If fluidBaseEnabled/fluidRatioEnabled are false, always use UI value
    if (!params.fluidBaseEnabled) effectiveBase = params.baseSpace;
    if (!params.fluidRatioEnabled) effectiveRatio = params.ratio;
    const result = generateSpacingLattice({ scenario, platform, density: density as any, viewportWidth: currentVw }, { ...params, baseSpace: effectiveBase, ratio: effectiveRatio });
    setLattice(result);
  };

  React.useEffect(() => { regenerate(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [params, scenario, platform, density, viewportWidth]);

  const shallowDiffers = (a: SpacingParams, b: SpacingParams) => {
    for (const k of Object.keys(a) as (keyof SpacingParams)[]) {
      if (a[k] !== b[k]) return true;
    }
    return false;
  };
  const setParams = (p: Partial<SpacingParams>) => {
    setParamsState(prev => {
      const next = { ...prev, ...p, snap: 2 } as SpacingParams;
      if (mode === 'suggested') {
        // Editing suggested values: switch to custom & record custom snapshot
        if (shallowDiffers(next, suggestedParams)) {
          setCustomParams(next);
          setMode('custom');
        }
        return next; // params now reflects the user's initial custom changes
      }
      if (mode === 'custom') {
        // Keep custom snapshot in sync with user edits
        setCustomParams(next);
      }
      return next;
    });
  };

  const handleSetMode = (m: SpacingState['mode']) => {
    if (m === mode) return;
    if (m === 'suggested') {
      // Preserve current custom params before reverting
      if (mode === 'custom') setCustomParams(params);
      setParamsState(suggestedParams);
      setMode('suggested');
      return;
    }
    if (m === 'custom') {
      // Restore previously edited custom params (or fall back to params if no custom snapshot yet)
      setParamsState(customParams || params);
      setMode('custom');
      return;
    }
    // Compare mode (future use) – retain current params
    setMode(m);
  };

  const spacing: SpacingState = useMemo(() => ({ params, mode, suggestedParams, customParams, lattice, setParams, setMode: handleSetMode, regenerate }), [params, mode, suggestedParams, customParams, lattice]);

  // Inject spacing tokens as CSS custom properties on :root for downstream consumers
  useEffect(() => {
    if (!lattice) return;
    const root = document.documentElement;
    lattice.tokens.forEach(tok => {
      root.style.setProperty(`--ds-space-${tok.id}`, `${tok.value}px`);
    });
    // Provide semantic shortcuts based on first five ascending values
    const sorted = [...lattice.tokens].sort((a,b)=>a.value-b.value);
    const pick = (i:number)=> sorted[Math.min(i, sorted.length-1)]?.value;
    const xs = pick(0) || 4;
    const sm = pick(1) || xs * 1.5;
    const md = pick(2) || sm * 1.5;
    const lg = pick(3) || md * 1.5;
    const xl = pick(4) || lg * 1.5;
    root.style.setProperty('--ds-space-xs', `${xs}px`);
    root.style.setProperty('--ds-space-sm', `${sm}px`);
    root.style.setProperty('--ds-space-md', `${md}px`);
    root.style.setProperty('--ds-space-lg', `${lg}px`);
    root.style.setProperty('--ds-space-xl', `${xl}px`);
  }, [lattice]);

  const value: DesignSystemContextShape = { spacing, density, viewportWidth, setViewportWidth };
  return <DesignSystemContext.Provider value={value}>{children}</DesignSystemContext.Provider>;
};

export function useDesignSystem() {
  const ctx = useContext(DesignSystemContext);
  if (!ctx) throw new Error('useDesignSystem must be used within DesignSystemProvider');
  return ctx;
}
