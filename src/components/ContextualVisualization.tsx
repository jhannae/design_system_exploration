import { Button, Checkbox, Divider, makeStyles, shorthands, Title2, Tooltip, Switch, Input, RadioGroup, Radio, Dropdown, Option } from "@fluentui/react-components";
import React from "react";
import { buildSpacingDynamics } from '../utils/spacingDynamics';
import { getLocaleMeta } from '../i18n/meta';
import { adaptLineHeight, adaptLetterSpacing } from '../i18n/typographyAdapt.ts';
import { t, tArray } from '../i18n/resolver';
import { localeFromLanguage } from '../i18n/localeUtil';
import { useMemo, useState, useRef, useEffect, lazy, Suspense } from 'react';
import { typefaceProfiles, typefaceProfileMap, BASE_TYPEFACE_ID, computeTypefaceScale } from '../typography/typefaceProfiles';
import { getDefaultScenarioMapping } from '../mapping/scenarioMappings';

// Hoisted lazy-loaded scenario components (stable identities across renders)
const ChatScenario = lazy(()=>import('../scenarios/ChatScenario'));
const DashboardScenario = lazy(()=>import('../scenarios/DashboardScenario'));
const SpreadsheetScenario = lazy(()=>import('../scenarios/SpreadsheetScenario'));
const DocumentScenario = lazy(()=>import('../scenarios/DocumentScenario'));
const CodeEditorScenario = lazy(()=>import('../scenarios/CodeEditorScenario'));
const EmailScenario = lazy(()=>import('../scenarios/EmailScenario'));
const KanbanScenario = lazy(()=>import('../scenarios/KanbanScenario'));
const MarketingScenario = lazy(()=>import('../scenarios/MarketingScenario'));
const useStyles = makeStyles({
  layout: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
    // Allow wider experimentation: previously capped at 1500px which caused slider > ~1450 to appear static.
    // Use a large clamp; if truly unbounded is desired, set maxWidth: 'none'.
    ...shorthands.padding('32px'),
    // Increased from 1900px → 2600px so that a 2200px virtual viewport (plus 64px padding) is no longer constrained.
    // If you want completely unconstrained growth, change to maxWidth: 'none'.
    maxWidth: '2600px',
    margin: '0 auto',
  },
  controlsBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '16px',
    alignItems: 'center',
    background: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
    padding: '16px 20px',
  },
  viewportShell: {
    position: 'relative',
    background: '#111',
    borderRadius: '16px',
    padding: '24px 24px 56px',
    boxShadow: '0 4px 18px rgba(0,0,0,0.25)',
    overflow: 'hidden',
  },
  viewportInner: {
    background: '#fafaf9',
  },
  viewportMeta: {
    position: 'absolute',
    bottom: '8px',
    right: '16px',
    color: '#ccc',
    fontSize: '11px',
    padding: '4px 8px',
    borderRadius: '4px',
    pointerEvents: 'none',
    zIndex: 50,
    whiteSpace: 'nowrap',
    boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
    transform: 'translate(-50%, -8px)',
  },
  warning: {
    color: '#d13438',
  },
  dashGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))',
    gap: '24px',
    padding: '32px',
  },
  dashCard: {
    background: '#fff',
    borderRadius: '12px',
    padding: '20px 20px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    position: 'relative',
    overflow: 'hidden',
    minHeight: 0,
  },
  chatThread: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    padding: '32px',
    maxWidth: '760px',
    margin: '0 auto',
  },
  chatMsg: {
    background: '#ffffff',
    borderRadius: '20px',
    padding: '14px 18px',
    maxWidth: '72%',
    boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
  },
  docPage: {
    // Adaptive padding: larger on wide screens, compress gradually, never below 20px
    padding: '72px clamp(20px,6vw,120px) 96px',
    maxWidth: '1100px',
    margin: '0 auto',
  },
  hero: {
    position: 'relative',
    // Marketing hero adaptive gutters; fluid left/right padding for responsive scaling, more aggressive for small screens
    padding: '120px clamp(4vw,8vw,64px) 140px',
    background: 'linear-gradient(135deg,#0f4667,#2a5470,#4b6c75)',
    color: '#fff',
    overflow: 'hidden',
  },
  heroOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(circle at 30% 30%,rgba(255,255,255,0.18),transparent 60%)',
    pointerEvents: 'none',
  },
  tooltipBubble: {
    position: 'absolute',
    background: '#000',
    color: '#fff',
    fontSize: '11px',
    lineHeight: '1.2',
    padding: '4px 8px',
    borderRadius: '4px',
    transform: 'translate(-50%, -8px)',
    whiteSpace: 'nowrap',
    zIndex: 60,
    boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
    pointerEvents: 'none',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
  },
});

interface VizProps {
  context: string;
  platform: string;
  density?: string;
  suggestedRamp: number[];
  customRamp: number[];
  // Original (pre-override) version of the custom ramp so we can document deltas caused by accessibility overrides
  originalCustomRamp?: number[];
  // Map of index -> overridden size (only indices that differ from original ramp)
  overrideMap?: Record<number, number>;
  rampMode: 'suggested'|'custom'|'compare';
  onRampModeChange: (m: 'suggested'|'custom'|'compare') => void;
  steps: number;
  negativeSteps: number;
  ratio: number;
  externalViewportWidth?: number; // optional externally controlled viewport width
  onViewportChange?: (w: number) => void; // notify parent when slider moves
  spacingBaseMin?: number;
  spacingBaseMax?: number;
  spacingRatioMin?: number;
  spacingRatioMax?: number;
  // Optional externally persisted fluid typography config
  persistedFluidEnabled?: boolean;
  persistedMinViewport?: number;
  persistedMaxViewport?: number;
  persistedEasing?: 'linear'|'easeOut'|'easeInOut';
  spacingTokens?: { id: string; value: number }[]; // live spacing ramp tokens (optional)
  suppressTypeHover?: boolean; // disable size/line-height hover tooltip (used on spacing page)
  defaultSpacingOverlay?: boolean; // if true, initialize dashboard spacing overlay on mount
  activeDragSemantic?: string | null; // current semantic token being dragged (for target highlighting)
}

// Map ramp indices to semantic roles adaptively.
function deriveSemanticRoles(ramp: number[], steps: number, negativeSteps: number) {
  if (!ramp || !ramp.length) return [] as { index:number; role:string }[];
  const positives = Math.min(steps, ramp.length - negativeSteps);
  const roles: { index:number; role:string }[] = [];
  const baseIndex = positives - 1; // smallest positive index always maps to body
  if (positives <= 0) return roles; // nothing

  // Deterministic, non-overlapping hierarchy strategy:
  // Always reserve base for body. Fill from the top down with: display, h1, h2, h3, then (if room AND positives >= 6) subtitle, then any remaining (rare) as body.
  // This ensures subtitle never displaces body and body is always present.
  const roleByIndex: string[] = new Array(positives).fill('body');
  roleByIndex[baseIndex] = 'body';
  if (positives >= 1) roleByIndex[0] = baseIndex === 0 ? 'body' : 'display';
  let cursor = 1;
  const headingOrder = ['h1','h2','h3'];
  for (const h of headingOrder) {
    if (cursor >= baseIndex) break;
    if (positives > cursor) { roleByIndex[cursor] = h; cursor++; }
  }
  if (positives >= 6 && cursor < baseIndex) {
    // Insert subtitle just before trailing space(s) above body.
    roleByIndex[cursor] = 'subtitle';
    cursor++;
  }
  // Any remaining indices (between cursor and baseIndex) remain 'body'.
  for (let i = 0; i < positives; i++) {
    roles.push({ index: i, role: roleByIndex[i] });
  }
  // Negatives
  for (let ni = positives; ni < ramp.length; ni++) {
    if (ni >= positives + negativeSteps) break; // ignore any extra values beyond specified negative steps
    const negStart = positives;
    const captionSpan = Math.max(0, negativeSteps - 1);
    let role: string;
    if (ni === negStart) role = 'caption';
    else if (ni > negStart && ni < negStart + captionSpan) role = 'caption';
    else role = 'footnote';
    roles.push({ index: ni, role });
  }
  return roles;
}

export function ContextualVisualization(props: VizProps) {
  const { context, platform, density='standard', suggestedRamp, customRamp, originalCustomRamp, overrideMap = {}, rampMode, steps, negativeSteps, externalViewportWidth, onViewportChange, spacingBaseMin, spacingBaseMax, spacingRatioMin, spacingRatioMax, persistedFluidEnabled, persistedMinViewport, persistedMaxViewport, persistedEasing, spacingTokens, suppressTypeHover, defaultSpacingOverlay, activeDragSemantic } = props;
  // Decide which ramp powers semantic mapping for live preview (compare mode uses custom for live visual while showing diff)
  const activeRamp = rampMode === 'suggested' ? suggestedRamp : customRamp.length ? customRamp : suggestedRamp;
  const styles = useStyles();

  // Virtual viewport width state
  // Default desktop canvas elevated to 1920 to match common design starting point
  const [width, setWidth] = useState(() => externalViewportWidth ?? (platform === 'Mobile' ? 414 : platform === 'Tablet' ? 834 : 1920));
  const [hoverInfo, setHoverInfo] = useState<{ x: number; y: number; text: string } | null>(null);
  // Robust tooltip dismissal: if pointer leaves shell, window loses focus, user scrolls page, or visibility changes, clear hoverInfo
  useEffect(() => {
    const handlePointerOut = (e: PointerEvent) => {
      const shell = document.querySelector('[data-viz-shell]');
      if (!shell) return;
      if (!shell.contains(e.target as Node)) {
        setHoverInfo(null);
      }
    };
  const handleScroll = () => {
      // If scrolling outside the shell (window scroll), clear tooltip to avoid orphaned position
      setHoverInfo(prev => prev ? null : prev);
    };
    const handleVisibility = () => { if (document.hidden) setHoverInfo(null); };
    const handleBlur = () => setHoverInfo(null);
    window.addEventListener('pointerdown', handlePointerOut, true);
    window.addEventListener('pointermove', handlePointerOut, true);
    window.addEventListener('scroll', handleScroll, true);
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    return () => {
      window.removeEventListener('pointerdown', handlePointerOut, true);
      window.removeEventListener('pointermove', handlePointerOut, true);
      window.removeEventListener('scroll', handleScroll, true);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);
  const [darkDoc, setDarkDoc] = useState(false);
  // Fluid scaling state (advanced)
  const [fluidEnabled, setFluidEnabled] = useState(persistedFluidEnabled ?? true);
  const [minViewport, setMinViewport] = useState(persistedMinViewport ?? 360);
  // Extend fluid max viewport to 1920 (was 1440) so clamp growth continues across larger desktop artboards
  const [maxViewport, setMaxViewport] = useState(persistedMaxViewport ?? 1920);
    // Track manual width adjustments to avoid overriding on platform changes
    const userAdjustedWidthRef = useRef(false);
  // Legacy per-role min scaling removed in favor of hybrid morph approach
  const [easing, setEasing] = useState<'linear'|'easeOut'|'easeInOut'>(persistedEasing || 'easeOut');

  // Language support state (moved earlier so spacingMap can depend on it safely)
  const [language, setLanguage] = useState<'Latin'|'Japanese'|'Chinese'|'Korean'|'Arabic'>('Latin');
  const activeLocale = localeFromLanguage(language);
  const isRTL = language === 'Arabic';

  // Spacing token helpers (optional). We derive a simple semantic map: xs, sm, md, lg, xl
  const spacingMap = useMemo(() => {
    // Establish a base static ramp (from tokens or fallback)
    let base: { xs:number; sm:number; md:number; lg:number; xl:number };
    if (!spacingTokens || !spacingTokens.length) {
      base = { xs:4, sm:8, md:12, lg:20, xl:32 };
    } else {
      const meta = getLocaleMeta(language === 'Japanese' ? 'ja' : language === 'Arabic' ? 'ar' : 'en');
      const adjust = meta.spacingAdjust ?? 1;
      const sorted = [...spacingTokens].sort((a,b)=>a.value-b.value).map(t=> ({...t, value: Math.round(t.value * adjust)}));
      const pick = (idx: number) => sorted[Math.min(sorted.length-1, idx)]?.value;
      const xs = pick(0) || 4;
      const sm = pick(1) || xs * 1.5;
      const md = pick(2) || sm * 1.5;
      const lg = pick(3) || md * 1.5;
      const xl = pick(4) || lg * 1.5;
      base = { xs, sm, md, lg, xl };
    }
    // Fluid interpolation: scale toward a target multiplier with viewport width.
    // Strategy: at minViewport use base values; at maxViewport use base * (1 + scaleGain)
    // Provide slightly larger gain for larger tokens so hierarchy grows.
    const clamped = Math.min(Math.max(width, minViewport), maxViewport);
    const span = maxViewport - minViewport;
    const tNorm = span > 0 ? (clamped - minViewport) / span : 0;
    const easeOut = 1 - Math.pow(1 - tNorm, 1.6); // gentle early growth
    const scaleGain = 0.35; // 35% expansion at extreme
    const scaleFor = (val: number, weight: number) => +(val * (1 + scaleGain * weight * easeOut)).toFixed(2);
    return {
      xs: scaleFor(base.xs, 0.35),
      sm: scaleFor(base.sm, 0.55),
      md: scaleFor(base.md, 0.75),
      lg: scaleFor(base.lg, 0.9),
      xl: scaleFor(base.xl, 1.0)
    };
  }, [spacingTokens, language, width, minViewport, maxViewport]);
  // Line heights permanently enabled (simplified sandbox)
  const fluidLineHeights = true;
  const [previewTokensOpen, setPreviewTokensOpen] = useState(false);
  // Collapsible fluid sandbox advanced controls
  const [sandboxExpanded, setSandboxExpanded] = useState(false);
  // Removed per-role min scale editing; hybrid path governs min extremes
  // (language state moved above)
  // Hybrid morph (base + ratio) and role folding states
  const [hybridBaseMin, setHybridBaseMin] = useState(spacingBaseMin ?? 14);    // compact base (body)
  const [hybridBaseMax, setHybridBaseMax] = useState(spacingBaseMax ?? 18);    // expressive base (body)
  const [hybridRatioMin, setHybridRatioMin] = useState(spacingRatioMin ?? 1.08); // compressed interval (≈ minor 2nd)
  const [hybridRatioMaxBase, setHybridRatioMaxBase] = useState(spacingRatioMax ?? 1.30); // base expressive interval
  const [autoSeedMeta, setAutoSeedMeta] = useState<{ seeded:boolean; from:'suggested'|'custom'; display?:number; body?:number; ratioDerived?:number }|null>(null);
  const hasUserAdjustedHybrid = useRef(false);
  const markManual = () => { hasUserAdjustedHybrid.current = true; };
  const deriveRampRatio = (rampVals: number[], stepsCount: number) => {
    if (!rampVals.length || stepsCount < 2) return null;
    const display = rampVals[0];
    const bodyIndex = stepsCount - 1; // positive descending ordering
    const body = rampVals[bodyIndex];
    if (!display || !body) return null;
    const ratioVal = Math.pow(display / body, 1 / (stepsCount - 1));
    if (!isFinite(ratioVal) || ratioVal <= 0) return null;
    return { display, body, ratio: ratioVal };
  };
  // Auto-seed on mount & when ramp source changes unless user already adjusted manually
  useEffect(() => {
    const active = activeRamp;
    if (!active?.length) return;
    if (hasUserAdjustedHybrid.current) return;
  const derived = deriveRampRatio(active, steps);
    if (derived) {
      const baseMax = Math.max(12, Math.round(derived.body));
      const baseMin = Math.max(10, Math.min(baseMax - 4, Math.round(derived.body * 0.78)));
      const ratioMaxBase = Math.min(1.6, Math.max(1.12, +derived.ratio.toFixed(4)));
      const ratioMinTarget = 1 + (ratioMaxBase - 1) * 0.45;
      setHybridBaseMax(baseMax);
      setHybridBaseMin(baseMin);
      setHybridRatioMaxBase(ratioMaxBase);
      setHybridRatioMin(+ratioMinTarget.toFixed(3));
      setAutoSeedMeta({ seeded:true, from: rampMode==='suggested' ? 'suggested':'custom', display: derived.display, body: derived.body, ratioDerived: +derived.ratio.toFixed(4) });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rampMode, suggestedRamp, customRamp, steps, negativeSteps]);
  const reseedFromRamp = () => {
    hasUserAdjustedHybrid.current = false;
    setAutoSeedMeta(null);
    const derived = deriveRampRatio(activeRamp, steps);
    if (derived) {
      const baseMax = Math.max(12, Math.round(derived.body));
      const baseMin = Math.max(10, Math.min(baseMax - 4, Math.round(derived.body * 0.78)));
      const ratioMaxBase = Math.min(1.6, Math.max(1.12, +derived.ratio.toFixed(4)));
      const ratioMinTarget = 1 + (ratioMaxBase - 1) * 0.45;
      setHybridBaseMax(baseMax);
      setHybridBaseMin(baseMin);
      setHybridRatioMaxBase(ratioMaxBase);
      setHybridRatioMin(+ratioMinTarget.toFixed(3));
      setAutoSeedMeta({ seeded:true, from: rampMode==='suggested' ? 'suggested':'custom', display: derived.display, body: derived.body, ratioDerived: +derived.ratio.toFixed(4) });
    }
  };
  // Typeface selection (baseline default). Persisting externally could be added later.
  const [typefaceId, setTypefaceId] = useState<string>(BASE_TYPEFACE_ID);
  const typefaceProfile = typefaceProfileMap[typefaceId] || typefaceProfileMap[BASE_TYPEFACE_ID];
  const baselineTypeface = typefaceProfileMap[BASE_TYPEFACE_ID];
  const typefaceScale = useMemo(() => computeTypefaceScale(typefaceProfile, baselineTypeface), [typefaceProfile, baselineTypeface]);
  const typefaceRatioDamping = typefaceProfile.adjustments?.ratioDamping || 0;
  const typefaceLineHeightTweak = typefaceProfile.adjustments?.lineHeightTweak || 0;

  // Ensure diagnostics (inside the Tokens panel) surface automatically when a non-baseline typeface is chosen.
  useEffect(() => {
    if (typefaceId !== BASE_TYPEFACE_ID && !previewTokensOpen) {
      setPreviewTokensOpen(true);
    }
  }, [typefaceId, previewTokensOpen]);

  // Derived (language modulated + typeface damped) ratio max
  const hybridRatioMax = useMemo(()=> {
    let r = hybridRatioMaxBase;
    // Script-specific modulation
    if (language === 'Japanese' || language === 'Chinese' || language === 'Korean') r *= 0.97;
    else if (language === 'Arabic') r *= 0.99;
    // Typeface ratio damping (after script so script intent preserved)
    if (typefaceRatioDamping && r > 1) {
      const above = r - 1;
      r = 1 + above * (1 - typefaceRatioDamping);
    }
    return +r.toFixed(4);
  }, [language, hybridRatioMaxBase, typefaceRatioDamping]);

  const [foldingEnabled, setFoldingEnabled] = useState(true);
  const [foldWidth, setFoldWidth] = useState(520); // threshold below which roles fold
  // Dashboard-specific debug: spacing overlay toggle
  const [debugSpacingOverlay, setDebugSpacingOverlay] = useState(!!defaultSpacingOverlay);
  // Suggested vs Custom mapping state
  const [mappingMode, setMappingMode] = useState<'suggested'|'custom'>('suggested');
  // Always the default mapping for the scenario (immutable)
  const [suggestedMapping, setSuggestedMapping] = useState<Record<string,string>>(()=> getDefaultScenarioMapping(context));
  // User-editable mapping, starts as a copy of suggestedMapping
  const [customMapping, setCustomMapping] = useState<Record<string,string>>(()=> getDefaultScenarioMapping(context));
  // Reset mappings when context changes
  useEffect(() => {
    const def = getDefaultScenarioMapping(context);
    setSuggestedMapping(def);
    setCustomMapping(def);
  }, [context]);
  // Only allow drag/drop in custom mode
  const handleRemapRole = (logicalId:string, semantic:string) => {
    // If user performs a remap while viewing suggested, promote to custom mode automatically
    if (mappingMode === 'suggested') {
      setMappingMode('custom');
    }
    setCustomMapping(m => ({ ...m, [logicalId]: semantic }));
  };
  // Provide helper to scenarios to fetch size by logical id (semantic fallback if unmapped)
  const getSemanticSize = (logicalId:string, fallbackSemantic:string) => {
    const mapping = mappingMode === 'suggested' ? suggestedMapping : customMapping;
    const semantic = mapping[logicalId] || fallbackSemantic;
    const size = resolveSize(semantic);
    const lineHeight = resolveLineHeight(semantic, size);
    return { size, lineHeight, semantic };
  };

  // Email Client scenario specific state (hoisted to top-level to avoid conditional hook issues)
  const [emailSelectedIdx, setEmailSelectedIdx] = useState(0);
  const [emailMobileView, setEmailMobileView] = useState<'list'|'reading'>('list');
  const emailVeryNarrowRef = useRef<boolean>(false);
  // Track scenario module load states to suppress fallback flashes and keep prior scenario rendered until new one is ready
  const [loadedScenarios, setLoadedScenarios] = useState<Record<string, boolean>>({});
  const lastScenarioRef = useRef<JSX.Element | null>(null);

  // Preload all currently code-split scenarios after idle to avoid first-use latency
  useEffect(() => {
    const preload = () => {
      import('../scenarios/ChatScenario').then(() => setLoadedScenarios(s => s.Chat ? s : { ...s, Chat: true }));
      import('../scenarios/DashboardScenario').then(() => setLoadedScenarios(s => s.Dashboard ? s : { ...s, Dashboard: true }));
      import('../scenarios/SpreadsheetScenario').then(() => setLoadedScenarios(s => s.Spreadsheet ? s : { ...s, Spreadsheet: true }));
      import('../scenarios/DocumentScenario').then(() => setLoadedScenarios(s => s.Document ? s : { ...s, Document: true }));
  import('../scenarios/EmailScenario').then(() => setLoadedScenarios(s => s.Email ? s : { ...s, Email: true }));
  import('../scenarios/KanbanScenario').then(() => setLoadedScenarios(s => s.Kanban ? s : { ...s, Kanban: true }));
  import('../scenarios/MarketingScenario').then(() => setLoadedScenarios(s => s.Marketing ? s : { ...s, Marketing: true }));
    };
    if (typeof (window as any).requestIdleCallback === 'function') {
      (window as any).requestIdleCallback(preload, { timeout: 1200 });
    } else {
      // Fallback small delay so we don't compete with initial paint
      setTimeout(preload, 400);
    }
  }, []);
  // A lightweight effect to reset mobile view when viewport widens
  useEffect(()=> {
    if (!emailVeryNarrowRef.current && emailMobileView !== 'list') {
      setEmailMobileView('list');
    }
  }, [emailMobileView]);

  // Breakpoint label
  const breakpoint = width < 600 ? 'XS' : width < 900 ? 'SM' : width < 1240 ? 'MD' : 'LG';


  const roles = useMemo(() => deriveSemanticRoles(activeRamp, steps, negativeSteps), [activeRamp, steps, negativeSteps]);
  // Debug: expose derived positive role order (enable via URL hash #debug-roles)
  const debugRolesActive = typeof window !== 'undefined' && window.location.hash.includes('debug-roles');

  // Typeface-adjusted ramp (for diagnostics + potential reseed)
  const typefaceAdjustedRamp = useMemo(()=> {
    return activeRamp.map((val, idx) => {
      const role = roles[idx]?.role;
      if (!role) return val;
      const isMinor = role === 'caption' || role === 'footnote';
      const scaled = isMinor ? val * (1 + (typefaceScale - 1) * 0.5) : val * typefaceScale;
      return +scaled.toFixed(3);
    });
  }, [activeRamp, roles, typefaceScale]);

  // Auto reseed when typeface changes (if user hasn't manually adjusted hybrid values)
  useEffect(()=> {
    if (hasUserAdjustedHybrid.current) return;
    if (!typefaceAdjustedRamp.length) return;
    const stepsCount = steps;
    if (stepsCount < 2) return;
    const display = typefaceAdjustedRamp[0];
    const bodyIndex = stepsCount - 1;
    const body = typefaceAdjustedRamp[bodyIndex];
    if (!display || !body) return;
    const ratioVal = Math.pow(display / body, 1 / (stepsCount - 1));
    if (!isFinite(ratioVal) || ratioVal <= 0) return;
    const baseMax = Math.max(12, Math.round(body));
    const baseMin = Math.max(10, Math.min(baseMax - 4, Math.round(body * 0.78)));
    const ratioMaxBase = Math.min(1.6, Math.max(1.12, +ratioVal.toFixed(4)));
    const ratioMinTarget = 1 + (ratioMaxBase - 1) * 0.45;
    setHybridBaseMax(baseMax);
    setHybridBaseMin(baseMin);
    setHybridRatioMaxBase(ratioMaxBase);
    setHybridRatioMin(+ratioMinTarget.toFixed(3));
    setAutoSeedMeta(m => m ? { ...m, display, body, ratioDerived: +ratioVal.toFixed(4) } : m);
  }, [typefaceId, typefaceAdjustedRamp, steps]);

  // Helper to grab first index matching role (for simplicity) or fallback
  // Always use the current ramp (activeRamp) for semantic role font sizes
  const sizeFor = (role: string) => {
    if (!activeRamp.length) return 0;
    const found = roles.find(r => r.role === role && r.index < activeRamp.length);
    if (found) return activeRamp[found.index];
    // fallback to last valid size or first
    return activeRamp[Math.max(0, Math.min(activeRamp.length - 1, roles.length ? roles[roles.length - 1].index : 0))];
  };

  // Recompute small-size warning using hybrid minimum (compact) system rather than raw ramp values.
  const warnTooSmall = useMemo(() => {
    return activeRamp.some(size => size < 12);
  }, [activeRamp]);

  // Base sizes lookup for semantic roles (always from activeRamp)
  // Raw semantic mapping (unscaled)
  const semanticBaseRaw = useMemo(() => {
    const out: Record<string, number> = {};
    ['display','h1','h2','h3','subtitle','body','caption','footnote'].forEach(r => out[r] = sizeFor(r));
    return out;
  }, [roles, activeRamp]);

  // Apply typeface perceived size normalization (scale around baseline). We only scale positive & body roles; keep caption/footnote closer to original to avoid sub-12 issues.
  const semanticBase = useMemo(() => {
    const out: Record<string, number> = {};
    Object.entries(semanticBaseRaw).forEach(([role, val]) => {
      if (val == null) { out[role] = val as any; return; }
      const isMinor = role === 'caption' || role === 'footnote';
      const applied = isMinor ? val * (1 + (typefaceScale - 1) * 0.5) : val * typefaceScale;
      out[role] = +applied.toFixed(3);
    });
    return out;
  }, [semanticBaseRaw, typefaceScale]);

  // Font family resolution: prefer language-specific stack for non-Latin scripts, otherwise the typeface profile stack
  const activeFontFamily = useMemo(() => {
    if (language !== 'Latin') return fontStacks[language] || fontStacks.Latin;
    return typefaceProfile.fontStack || fontStacks.Latin;
  }, [language, typefaceProfile]);

  // Language-specific font stacks
  const fontStacks: Record<string,string> = {
    Latin: "'Inter', 'Segoe UI', system-ui, sans-serif",
    Japanese: "'Noto Sans JP', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', system-ui, sans-serif",
    Chinese: "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
    Korean: "'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', system-ui, sans-serif",
    Arabic: "'IBM Plex Sans Arabic','Noto Sans Arabic','Segoe UI',system-ui,sans-serif"
  };
  // Legacy inline dictionaries removed; all locales now resolved via i18n resources (t / tArray).
  const safeText = (key: string, ...a: any[]) => {
    const v = t(activeLocale, key, ...a);
    if (!v || v.startsWith('[')) return '';
    return v;
  };

  // Line-height multipliers (max vs min) — placed before adjustedLineHeightMultipliers use
  const lineHeightMultipliers: Record<string, { max: number; min: number }> = {
    display: { max: 1.08, min: 1.04 },
    h1: { max: 1.1, min: 1.05 },
    h2: { max: 1.15, min: 1.08 },
    h3: { max: 1.2, min: 1.12 },
    subtitle: { max: 1.32, min: 1.25 },
    body: { max: 1.5, min: 1.42 },
    caption: { max: 1.25, min: 1.18 },
    footnote: { max: 1.2, min: 1.15 },
  };

  // Adjust line-height multipliers for script + typeface line-height tweak
  const adjustedLineHeightMultipliers = useMemo(()=> {
    const clone = JSON.parse(JSON.stringify(lineHeightMultipliers)) as typeof lineHeightMultipliers;
    if (language === 'Arabic') {
      clone.display.max *= 1.04; clone.display.min *= 1.03;
      clone.h1.max *= 1.04; clone.h1.min *= 1.03;
      clone.h2.max *= 1.05; clone.h2.min *= 1.035;
      clone.h3.max *= 1.06; clone.h3.min *= 1.04;
  clone.body.max *= 1.08; clone.body.min *= 1.06;
  if (clone.subtitle) { clone.subtitle.max *= 1.05; clone.subtitle.min *= 1.04; }
      clone.caption.max *= 1.06; clone.caption.min *= 1.045;
      clone.footnote.max *= 1.05; clone.footnote.min *= 1.04;
    } else if (language === 'Japanese' || language === 'Chinese' || language === 'Korean') {
      clone.h2.max *= 1.02; clone.h2.min *= 1.01;
      clone.h3.max *= 1.03; clone.h3.min *= 1.02;
  clone.body.max *= 1.04; clone.body.min *= 1.03;
  if (clone.subtitle) { clone.subtitle.max *= 1.02; clone.subtitle.min *= 1.015; }
      clone.caption.max *= 1.03; clone.caption.min *= 1.02;
      clone.footnote.max *= 1.02; clone.footnote.min *= 1.01;
    }
    if (typefaceLineHeightTweak) {
      const f = 1 + typefaceLineHeightTweak;
      Object.values(clone).forEach(r => { r.max *= f; r.min *= f; });
    }
    return clone;
  }, [language, lineHeightMultipliers, typefaceLineHeightTweak]);

  // clamp() tokens per role with per-role min scales
  const fluidFormulas = useMemo(() => {
    const span = maxViewport - minViewport;
    const positiveRoles = ['display','h1','h2','h3','body'];
    const posCount = positiveRoles.length;
    const mk = (baseMax: number, role: string) => {
      if (span <= 0) return `${baseMax.toFixed(3)}px`;
      const maxSize = +baseMax.toFixed(3);
      let minSize: number;
      // Hybrid only path
      const baseMin = hybridBaseMin;
      const ratioMin = hybridRatioMin;
      if (positiveRoles.includes(role)) {
        const posIndex = positiveRoles.indexOf(role);
        minSize = +(baseMin * Math.pow(ratioMin, (posCount - 1 - posIndex))).toFixed(3);
      } else {
        const negDepth = role === 'caption' ? 1 : 2;
        minSize = +(baseMin / Math.pow(ratioMin, negDepth)).toFixed(3);
      }
      const delta = +(maxSize - minSize).toFixed(5);
      if (delta === 0) return `${maxSize}px`;
      const vwCoeff = delta / span * 100;
      const intercept = minSize - (delta * (minViewport / span));
      return `clamp(${minSize}px, calc(${intercept.toFixed(5)}px + ${vwCoeff.toFixed(5)}vw), ${maxSize}px)`;
    };
    const out: Record<string,string> = {};
    Object.entries(semanticBase).forEach(([role, base]) => out[role] = mk(base, role));
    return out;
  }, [semanticBase, minViewport, maxViewport, hybridBaseMin, hybridRatioMin]);


  // Localized sample content (placed before use)
  // Chat messages now sourced from dictionaries.chat.messages for consistency

  const lineHeightTokens = useMemo(() => {
    if (!fluidLineHeights) return {} as Record<string,string>;
    const span = maxViewport - minViewport;
    const out: Record<string,string> = {};
    Object.keys(semanticBase).forEach(role => {
      const base = semanticBase[role];
      const mult = adjustedLineHeightMultipliers[role];
      if (!mult || span <= 0) { out[role] = `${Math.round(base * (mult?.max || 1.3))}px`; return; }
      const maxLH = +(base * mult.max).toFixed(3);
      const minLH = +(base * mult.min).toFixed(3);
      const delta = +(maxLH - minLH).toFixed(5);
      if (delta === 0) { out[role] = `${maxLH}px`; return; }
      const vwCoeff = delta / span * 100;
      const intercept = minLH - (delta * (minViewport / span));
      out[role] = `clamp(${minLH}px, calc(${intercept.toFixed(5)}px + ${vwCoeff.toFixed(5)}vw), ${maxLH}px)`;
    });
    return out;
  }, [semanticBase, fluidLineHeights, minViewport, maxViewport, adjustedLineHeightMultipliers]);

  const ease = (t: number) => {
    if (easing === 'linear') return t;
    if (easing === 'easeOut') return 1 - Math.pow(1 - t, 1.8);
    // easeInOut
    return t < 0.5 ? 0.5 * Math.pow(2 * t, 1.6) : 1 - 0.5 * Math.pow(2 * (1 - t), 1.6);
  };
  // Fluid scaling: interpolate between ramp value (max) and a calculated min size
  const resolveSize = (role: string) => {
    let maxSize = semanticBase[role];
    if (maxSize == null || maxSize <= 0) {
      // Defensive fallback: map to body size to avoid rendering gaps
      const bodySize = semanticBase['body'];
      maxSize = bodySize || 14; // final hard fallback
    }
    // Dramatic fluid scaling for marketing scenario
    const positiveRoles = ['display','h1','h2','h3','body'];
    const isPositive = positiveRoles.includes(role);
    let minSize;
    if (context === 'Marketing Landing') {
      // Increase fluid range for display/headings in marketing
      if (role === 'display') minSize = maxSize * 0.6;
      else if (['h1','h2','h3'].includes(role)) minSize = maxSize * 0.7;
      else if (role === 'body') minSize = maxSize * 0.8;
      else minSize = maxSize * 0.9;
    } else {
      minSize = isPositive ? maxSize * 0.8 : maxSize * 0.9;
    }
    const clampedW = Math.min(Math.max(width, minViewport), maxViewport);
    if (!fluidEnabled || minViewport === maxViewport) return maxSize;
    const t = (clampedW - minViewport) / (maxViewport - minViewport);
    return minSize + (maxSize - minSize) * t;
  };
  const resolveLineHeight = (role: string, size: number) => {
    if (!fluidLineHeights) return Math.round(size * 1.35);
    const multMap = adjustedLineHeightMultipliers;
    const mult = multMap[role] || { max: 1.3, min: 1.25 };
    if (width <= minViewport) return Math.round(size * mult.min);
    if (width >= maxViewport) return Math.round(size * mult.max);
    const t = (width - minViewport) / (maxViewport - minViewport);
    const et = ease(t);
    const lhMult = mult.min + (mult.max - mult.min) * et;
    return Math.round(size * lhMult);
  };

  // Instrument typographic element ensuring the actual visual font-size & line-height match the ramp
  const typographic = (element: JSX.Element, size: number, lineHeight?: number, roleHint?: string) => {
    // Density line-height modulation: compact tighter, comfortable looser
    const densityLHFactor = density === 'compact' ? 0.93 : density === 'comfortable' ? 1.08 : 1;
    const baseRaw = lineHeight ? lineHeight : size * 1.35;
  const scriptKey = language === 'Japanese' ? 'japanese' : language === 'Chinese' ? 'chinese' : language === 'Korean' ? 'korean' : language === 'Arabic' ? 'arabic' : 'latin';
    const adaptedUnitless = adaptLineHeight(roleHint || 'body', size, baseRaw / size, scriptKey); // adapt returns unitless multiplier
    const adaptedPx = adaptedUnitless * size;
    const lh = Math.max(10, Math.round(adaptedPx * densityLHFactor));
    // Attempt to surface semantic role in tooltip: prefer explicit roleHint, otherwise infer via nearest semanticBase value
    let roleName = roleHint;
    if (!roleName) {
  const candidateRoles: string[] = ['display','h1','h2','h3','subtitle','body','caption','footnote'];
  let best: { role:string; diff:number } | null = null;
      candidateRoles.forEach(r => {
        const expected = semanticBase[r];
        if (expected != null) {
          const diff = Math.abs(expected - size);
          if (!best || diff < best.diff) best = { role: r, diff };
        }
      });
      if (best) {
        const b = best as { role:string; diff:number };
        if (b.diff <= Math.max(1.5, size * 0.12)) roleName = b.role;
      }
    }
    const label = roleName ? `${roleName}:${size}px//${lh}px` : `${size}px//${lh}px`;
    const merged = {
      ...(element.props.style || {}),
      fontSize: `${size}px`,
      lineHeight: `${lh}px`,
      fontFamily: fontStacks[language],
      letterSpacing: adaptLetterSpacing(roleHint || 'body', scriptKey) || (element.props.style || {}).letterSpacing,
    };
    const cloned = { ...element, props: { ...element.props, style: merged } } as JSX.Element;
    if (suppressTypeHover) return cloned;
    return (
      <span
        style={{ position: 'relative', display: 'inline-block' }}
        lang={language === 'Latin' ? 'en' : language === 'Japanese' ? 'ja' : language === 'Chinese' ? 'zh-CN' : language === 'Korean' ? 'ko' : 'ar'}
        dir={language === 'Arabic' ? 'rtl' : undefined}
        onMouseEnter={(e) => {
          const shell = (e.currentTarget.closest('[data-viz-shell]') as HTMLElement) || undefined;
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
          if (shell) {
            const shellRect = shell.getBoundingClientRect();
            const x = rect.left + rect.width / 2 - shellRect.left;
            const y = rect.top - shellRect.top;
            setHoverInfo({ x, y, text: label });
          } else {
            setHoverInfo({ x: rect.left + rect.width / 2, y: rect.top, text: label });
          }
        }}
        onMouseLeave={() => setHoverInfo(null)}
      >
        {cloned}
      </span>
    );
  };

  // Scenario renderers

  // (lazy components hoisted above to avoid recreation + Suspense fallback during width slider drags)






  // Map context to a stable key for load tracking (Document + Word Processing share the same module)
  const scenarioKey = context === 'Word Processing' ? 'Document' : (context === 'Document' ? 'Document' : context);
  const isLazyScenario = ['Chat','Dashboard','Spreadsheet','Document','Email','Kanban','Marketing'].includes(scenarioKey);

  // Internal wrapper that marks the scenario as loaded once mounted
  const ScenarioCapture: React.FC<{ name: string; children: React.ReactNode }> = ({ name, children }) => {
    useEffect(() => {
      setLoadedScenarios(s => s[name] ? s : { ...s, [name]: true });
    }, [name]);
    // Use Suspense with null fallback to avoid visual flash; previous scenario will persist outside
    return <Suspense fallback={null}>{children}</Suspense>;
  };

  // Build fresh element for desired scenario
  let desiredElement: JSX.Element;
  if (context === 'Dashboard') {
    desiredElement = <ScenarioCapture name="Dashboard"><DashboardScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
      debugSpacingOverlay={debugSpacingOverlay}
      onRemapRole={handleRemapRole}
      getSemanticSize={getSemanticSize}
    /></ScenarioCapture>;
  } else if (context === 'Chat') {
    desiredElement = <ScenarioCapture name="Chat"><ChatScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
        onRemapRole={handleRemapRole}
        getSemanticSize={getSemanticSize}
    /></ScenarioCapture>;
  } else if (context === 'Spreadsheet') {
    desiredElement = <ScenarioCapture name="Spreadsheet"><SpreadsheetScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
        onRemapRole={handleRemapRole}
        getSemanticSize={getSemanticSize}
    /></ScenarioCapture>;
  } else if (context === 'Word Processing' || context === 'Document') {
    desiredElement = <ScenarioCapture name="Document"><DocumentScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
        onRemapRole={handleRemapRole}
        getSemanticSize={getSemanticSize}
    /></ScenarioCapture>;
  } else if (context === 'Code Editor') {
    desiredElement = <ScenarioCapture name="CodeEditor"><CodeEditorScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
        onRemapRole={handleRemapRole}
        getSemanticSize={getSemanticSize}
    /></ScenarioCapture>;
  } else if (context === 'Email Client') {
    desiredElement = <ScenarioCapture name="Email"><EmailScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
      emailSelectedIdx={emailSelectedIdx} setEmailSelectedIdx={setEmailSelectedIdx}
      emailMobileView={emailMobileView} setEmailMobileView={setEmailMobileView}
      emailVeryNarrowRef={emailVeryNarrowRef}
        onRemapRole={handleRemapRole}
        getSemanticSize={getSemanticSize}
    /></ScenarioCapture>;
  } else if (context === 'Kanban Board') {
    desiredElement = <ScenarioCapture name="Kanban"><KanbanScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
        onRemapRole={handleRemapRole}
        getSemanticSize={getSemanticSize}
    /></ScenarioCapture>;
  } else if (context === 'Marketing Landing') {
    desiredElement = <ScenarioCapture name="Marketing"><MarketingScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
        onRemapRole={handleRemapRole}
        getSemanticSize={getSemanticSize}
    /></ScenarioCapture>;
  } else {
    desiredElement = <ScenarioCapture name="Document"><DocumentScenario
      context={context} density={density} width={width} minViewport={minViewport} maxViewport={maxViewport}
      spacingMap={spacingMap as any} spacingTokens={spacingTokens} language={language} isRTL={isRTL} activeLocale={activeLocale} darkDoc={darkDoc}
      resolveSize={resolveSize} resolveLineHeight={resolveLineHeight} typographic={typographic} safeText={safeText} tArray={tArray}
      buildSpacingDynamics={buildSpacingDynamics} styles={styles as any}
    /></ScenarioCapture>;
  }

  // If the desired lazy scenario isn't loaded yet, keep showing last loaded scenario to avoid flicker
  if (!lastScenarioRef.current) {
    // First render: set baseline (even if not loaded yet; if loading, it will update once mounted)
    lastScenarioRef.current = desiredElement;
  } else if (!isLazyScenario || loadedScenarios[scenarioKey]) {
    lastScenarioRef.current = desiredElement;
  }
  const scenario = lastScenarioRef.current;

  // Update default viewport + fluid bounds on platform change (unless user has manually adjusted width)
  useEffect(()=> {
    if (!userAdjustedWidthRef.current) {
      if (platform === 'Mobile') {
        setWidth(w => (w !== 414 ? 414 : w)); setMinViewport(320); setMaxViewport(640);
      } else if (platform === 'Tablet') {
        setWidth(w => (w !== 834 ? 834 : w)); setMinViewport(600); setMaxViewport(1180);
      } else if (platform === 'Web/Desktop' || platform === 'Desktop' || platform === 'Web') {
  setWidth(w => (w !== 1920 ? 1920 : w)); setMinViewport(360); setMaxViewport(1920);
      }
    }
  }, [platform]);

  // When spacing overrides are supplied (spacing page), lock hybrid controls to those values and hide auto-seed changes
  useEffect(() => {
    if (spacingBaseMin != null) setHybridBaseMin(spacingBaseMin);
    if (spacingBaseMax != null) setHybridBaseMax(spacingBaseMax);
    if (spacingRatioMin != null) setHybridRatioMin(spacingRatioMin);
    if (spacingRatioMax != null) setHybridRatioMaxBase(spacingRatioMax);
  }, [spacingBaseMin, spacingBaseMax, spacingRatioMin, spacingRatioMax]);

  // Sync when external viewport is driven by parent (spacing system)
  useEffect(()=> {
    if (externalViewportWidth != null && externalViewportWidth !== width) {
      setWidth(externalViewportWidth);
    }
  }, [externalViewportWidth]);

  return (
  <div className={styles.layout} dir={isRTL? 'rtl':'ltr'} style={{ fontFamily: activeFontFamily }}>
      <Title2>Contextual Visualization</Title2>
      <div className={styles.controlsBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap:'wrap', flex:1, minWidth:0 }}>
          <label style={{ fontSize: 12, fontWeight: 600 }}>Viewport Width</label>
          <input
            type="range"
            min={320}
            // Allow exploration slightly beyond 1920 for ultra-wide checks
            max={2200}
            value={width}
            onChange={e => { const v = Number(e.target.value); userAdjustedWidthRef.current = true; setWidth(v); onViewportChange && onViewportChange(v); }}
            style={{ flex:1, minWidth:160 }}
          />
          <code style={{ fontSize: 12 }}>{width}px ({breakpoint})</code>
        </div>
  <div style={{ [isRTL? 'marginRight':'marginLeft']:'auto', display:'flex', alignItems:'center' }}>
          <Button size="small" appearance="subtle" onClick={()=>setSandboxExpanded(e=>!e)} aria-label={sandboxExpanded? 'Collapse sandbox' : 'Expand sandbox'}>
            <span style={{ display:'inline-flex', alignItems:'center', gap:4 }}>
              <span>{sandboxExpanded ? 'Collapse' : 'Expand'} Sandbox</span>
              <span style={{ display:'inline-block', transition:'transform 160ms', transform: sandboxExpanded ? 'rotate(180deg)' : 'rotate(0deg)', fontSize:16, lineHeight:1 }}>▾</span>
            </span>
          </Button>
        </div>
        {sandboxExpanded && (
          <div style={{ display:'flex', alignItems:'center', gap:16, flexWrap:'wrap', marginTop:12, width:'100%' }}>
            {context === 'Productivity App' && (
              <Checkbox label="Dark page" checked={darkDoc} onChange={(_, d) => setDarkDoc(!!d.checked)} />
            )}
            {warnTooSmall && <span className={styles.warning}>Some sizes below 12px (review)</span>}
            {/* Removed leading divider to left-align Fluid toggle */}
            <Switch checked={fluidEnabled} onChange={(_,d)=>setFluidEnabled(!!d.checked)} label="Fluid" />
            <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
              <span style={{ fontSize:11, fontWeight:600 }}>Language</span>
              <Dropdown size="small" value={language} selectedOptions={[language]} onOptionSelect={(_,d)=>setLanguage(d.optionValue as any)}>
                {['Latin','Japanese','Chinese','Korean','Arabic'].map(l => <Option key={l} value={l}>{l}</Option>)}
              </Dropdown>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
              <span style={{ fontSize:11, fontWeight:600 }}>Typeface</span>
              <Dropdown size="small" value={typefaceId} selectedOptions={[typefaceId]} onOptionSelect={(_,d)=> setTypefaceId(d.optionValue as string)}>
                {typefaceProfiles.map(tp => <Option key={tp.id} value={tp.id}>{tp.label}</Option>)}
              </Dropdown>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <label style={{ fontSize: 11 }}>Min VW</label>
              <Input size="small" style={{ width: 70 }} value={minViewport.toString()} onChange={(_,d)=>{ markManual(); setMinViewport(Number(d.value)||360);} } />
              <label style={{ fontSize: 11 }}>Max VW</label>
              <Input size="small" style={{ width: 70 }} value={maxViewport.toString()} onChange={(_,d)=>{ markManual(); setMaxViewport(Number(d.value)||1920);} } />
              <label style={{ fontSize: 11 }}>Base Min</label>
              <Input size="small" style={{ width: 60 }} value={hybridBaseMin.toString()} onChange={(_,d)=>{ markManual(); setHybridBaseMin(Number(d.value)||14);} } />
              <label style={{ fontSize: 11 }}>Base Max</label>
              <Input size="small" style={{ width: 60 }} value={hybridBaseMax.toString()} onChange={(_,d)=>{ markManual(); setHybridBaseMax(Number(d.value)||18);} } />
              <label style={{ fontSize: 11 }}>Ratio Min</label>
              <Input size="small" style={{ width: 70 }} value={hybridRatioMin.toString()} onChange={(_,d)=>{ markManual(); setHybridRatioMin(Number(d.value)||1.08);} } />
              <label style={{ fontSize: 11 }}>Ratio Max*</label>
              <Input size="small" style={{ width: 70 }} value={hybridRatioMaxBase.toString()} onChange={(_,d)=>{ markManual(); setHybridRatioMaxBase(Number(d.value)||1.30);} } />
              {autoSeedMeta && (
                <div style={{ display:'flex', flexDirection:'column', gap:2, fontSize:10 }}>
                  <span style={{ color:'#107c10' }}>Auto-seeded ({autoSeedMeta.from})</span>
                  <span style={{ opacity:0.65 }}>Disp {autoSeedMeta.display}px • Body {autoSeedMeta.body}px • r {autoSeedMeta.ratioDerived}</span>
                  <button type="button" onClick={reseedFromRamp} style={{ background:'#fff', border:'1px solid #d0d7de', borderRadius:4, padding:'2px 6px', cursor:'pointer' }}>Reseed</button>
                </div>
              )}
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
              <span style={{ fontSize:11, fontWeight:600 }}>Folding</span>
              <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap' }}>
                <Switch checked={foldingEnabled} onChange={(_,d)=>setFoldingEnabled(!!d.checked)} />
                <label style={{ fontSize:10 }}>Fold ≤</label>
                <Input size="small" style={{ width:70 }} value={foldWidth.toString()} onChange={(_,d)=>setFoldWidth(Number(d.value)||520)} />
              </div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
              <span style={{ fontSize:11, fontWeight:600 }}>Easing</span>
              <RadioGroup layout="horizontal" value={easing} onChange={(_e: any, d: any)=>setEasing(d.value as any)}>
                <Radio value="linear" label="Linear" />
                <Radio value="easeOut" label="EaseOut" />
                <Radio value="easeInOut" label="In/Out" />
              </RadioGroup>
              <span style={{ fontSize:10, opacity:0.65 }}>Line-height: auto (always on)</span>
            </div>
            {context === 'Dashboard' && (
              <div style={{ display:'flex', flexDirection:'column', gap:4 }}>
                <span style={{ fontSize:11, fontWeight:600 }}>Data</span>
                <Button size="small" appearance="secondary" onClick={()=> {
                  import('../scenarios/DashboardScenario').then(mod => {
                    (mod as any).DashboardScenario.refreshData?.();
                  }).catch(()=>{});
                }}>Refresh Metrics</Button>
                <Switch checked={debugSpacingOverlay} onChange={(_,d)=> setDebugSpacingOverlay(!!d.checked)} label="Spacing Overlay" />
              </div>
            )}
            <Button size="small" appearance="secondary" onClick={()=>setPreviewTokensOpen(o=>!o)}>{previewTokensOpen ? 'Hide' : 'Show'} Tokens</Button>
            <Tooltip content="This is a fluid sandbox. Resize to evaluate scale tension and clamp() output." relationship="description">
              <span style={{ fontSize: 12, opacity: 0.65 }}>Fluid Sandbox</span>
            </Tooltip>
          </div>
        )}
      </div>
      {/* Mapping toggle moved below sandbox */}
      <div style={{ display:'flex', alignItems:'center', gap:12, margin:'12px 0 8px' }}>
        <div style={{ display:'flex', gap:6 }} role="group" aria-label="Semantic mapping mode">
          {(['suggested','custom'] as const).map(m => (
            <button
              key={m}
              onClick={()=> setMappingMode(m)}
              aria-pressed={mappingMode===m}
              style={{
                padding:'4px 10px',
                fontSize:11,
                borderRadius:8,
                border: mappingMode===m? '1px solid #2563eb':'1px solid #d0d7de',
                background: mappingMode===m? '#eef5ff':'#fff',
                cursor:'pointer',
                fontWeight:500,
                letterSpacing:0.25,
                transition:'background 120ms, border-color 120ms'
              }}
            >{m}</button>
          ))}
        </div>
        <span style={{ fontSize:11, opacity:0.65 }}>
          {mappingMode === 'suggested' ? 'Suggested mapping (locked)' : 'Custom mapping (drag to remap)'}
        </span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div className={styles.viewportShell} style={{ width, transition: 'width 220ms cubic-bezier(.4,0,.2,1)' }} data-viz-shell>
          {activeDragSemantic && (
            <style>{`
              [data-viz-shell] [data-logical] { position: relative; }
              [data-viz-shell] [data-logical]:hover { outline: 1.5px solid #2563eb; outline-offset:2px; }
              [data-viz-shell] [data-logical].drag-target-hint { outline:1.5px dashed #2563eb; outline-offset:2px; }
            `}</style>
          )}
          <div className={styles.viewportInner} dir={isRTL? 'rtl':'ltr'}>
            {/* Pass correct mapping and drag state to scenario */}
            {React.cloneElement(scenario, {
              semanticMapping: mappingMode === 'suggested' ? suggestedMapping : customMapping,
              onRemapRole: handleRemapRole,
              getSemanticSize,
              // Always pass through activeDragSemantic so user gets immediate feedback before auto-switch
              activeDragSemantic,
            })}
          </div>
          <div className={styles.viewportMeta}>{width}px • {platform} • {context} • {density}</div>
          {hoverInfo && (
            <div className={styles.tooltipBubble} style={{ left: hoverInfo.x, top: hoverInfo.y }}>
              {hoverInfo.text}
            </div>
          )}
        </div>
      </div>
      {previewTokensOpen && (
        <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12, background: '#f5f7f9', border: '1px solid #e2e5e8', padding: '16px 20px', borderRadius: 8, maxWidth: 1180, lineHeight: 1.45 }}>
          {debugRolesActive && (
            <div style={{ background:'#fff7d6', border:'1px solid #e6d580', padding:'8px 10px', borderRadius:6, marginBottom:12 }}>
              <strong style={{ fontSize:11 }}>Role Derivation Debug</strong>
              <pre style={{ margin:'6px 0 0', fontSize:11 }}>{JSON.stringify(roles, null, 2)}</pre>
              <p style={{ margin:'4px 0 0', fontSize:10 }}>Positives: {steps} • Negatives: {negativeSteps} • Active ramp length: {activeRamp.length}</p>
              {!roles.find(r=>r.role==='body') && <p style={{ margin:0, fontSize:10, color:'#b00', fontWeight:600 }}>WARNING: body role missing!</p>}
            </div>
          )}
          <strong style={{ fontSize: 12 }}>Fluid Typography Tokens (CSS)</strong>
          {(() => {
            const baselineUnit = language === 'Arabic' ? 5 : 4; // example heuristic
            const scriptMeta = {
              language,
              ratioMin: hybridRatioMin,
              ratioMaxBase: hybridRatioMaxBase,
              ratioMaxEffective: hybridRatioMax,
              baselineUnit,
              lineHeightStrategy: language === 'Arabic' ? 'expanded-cursive' : (language === 'Latin' ? 'default' : 'cjk-tuned')
            };
            return (
              <>
                <pre style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap' }}>{`:root {\n${Object.entries(fluidFormulas).map(([k,v])=>`  --font-${k}: ${v};`).join('\n')}${fluidLineHeights ? '\n' + Object.entries(lineHeightTokens).map(([k,v])=>`  --line-height-${k}: ${v};`).join('\n') : ''}\n  --baseline-unit: ${baselineUnit}px;\n  --script-ratio-max-effective: ${hybridRatioMax};\n  --script-ratio-max-base: ${hybridRatioMaxBase};\n  --script-ratio-min: ${hybridRatioMin};\n  --script-line-height-mode: ${scriptMeta.lineHeightStrategy};\n  --script-language: ${language};\n}`}</pre>
                <Divider style={{ margin: '16px 0' }} />
                <strong style={{ fontSize: 12 }}>Script Metadata</strong>
                <pre style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap' }}>{JSON.stringify(scriptMeta, null, 2)}</pre>
              </>
            );
          })()}
          <Divider style={{ margin: '16px 0' }} />
          <strong style={{ fontSize: 12 }}>Typeface Diagnostics</strong>
          {(() => {
            const rows = roles.map((r,i) => {
              const original = activeRamp[i];
              const adjusted = typefaceAdjustedRamp[i];
              const delta = +(adjusted - original).toFixed(3);
              return { role: r.role, original, adjusted, delta };
            });
            return (
              <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11, marginTop:8 }}>
                <thead><tr><th style={{ textAlign:'left', padding:'4px 6px' }}>Role</th><th style={{ padding:'4px 6px', textAlign:'right' }}>Orig</th><th style={{ padding:'4px 6px', textAlign:'right' }}>Adj</th><th style={{ padding:'4px 6px', textAlign:'right' }}>Δ</th></tr></thead>
                <tbody>
                  {rows.map(r => (
                    <tr key={r.role} style={{ borderTop:'1px solid #eceef0', background: Math.abs(r.delta) > 0.5 ? '#fef9e6':'transparent' }}>
                      <td style={{ padding:'4px 6px' }}>{r.role}</td>
                      <td style={{ padding:'4px 6px', textAlign:'right' }}>{r.original?.toFixed(2)}</td>
                      <td style={{ padding:'4px 6px', textAlign:'right' }}>{r.adjusted?.toFixed(2)}</td>
                      <td style={{ padding:'4px 6px', textAlign:'right', color: r.delta>0 ? '#107c10' : (r.delta<0 ? '#b00' : 'inherit') }}>{r.delta.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          })()}
          <p style={{ margin:'8px 0 0', fontSize:10, opacity:0.7 }}>Scale {typefaceScale.toFixed(3)} • Ratio damping {typefaceRatioDamping ? (typefaceRatioDamping*100).toFixed(1)+'%' : '0%'} • LH tweak {typefaceLineHeightTweak ? (typefaceLineHeightTweak*100).toFixed(1)+'%' : '0%'}</p>
          <Divider style={{ margin: '16px 0' }} />
          <strong style={{ fontSize: 12 }}>JSON (sizes)</strong>
          <pre style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap' }}>{JSON.stringify(fluidFormulas, null, 2)}</pre>
          {fluidLineHeights && (
            <>
              <Divider style={{ margin: '16px 0' }} />
              <strong style={{ fontSize: 12 }}>JSON (line-heights)</strong>
              <pre style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap' }}>{JSON.stringify(lineHeightTokens, null, 2)}</pre>
            </>
          )}
          <Divider style={{ margin: '16px 0' }} />
          <em style={{ fontSize: 11, opacity: 0.75 }}>Hybrid model: tokens express a linear clamp between the compact harmonic system (Base Min / Ratio Min) and the expressive system (Base Max / Ratio Max*). *Effective Ratio Max is script-modulated: CJK -3%, Arabic -1%, Latin 0%. Runtime easing ( {easing} ) only influences preview interpolation—exported clamp() values stay linear. Baseline unit and script metadata included for downstream layout engines.</em>
        </div>
      )}
      {/* Back/Next navigation removed: single-surface studio */}
      {/* Contextual Scale Report (dynamic per current state) */}
      <section style={{ marginTop: 40, maxWidth: 1180, background:'#fff', border:'1px solid #e5e7eb', borderRadius:12, padding:'32px 34px 40px', boxShadow:'0 2px 6px rgba(0,0,0,0.04)', display:'flex', flexDirection:'column', gap:28 }}>
        {(() => {
          const rolesOrder = ['display','h1','h2','h3','subtitle','body','caption','footnote'];
          const currentSizes = rolesOrder.map(r => ({ role: r, size: Math.round(resolveSize(r)), lineHeight: resolveLineHeight(r, Math.round(resolveSize(r))) }));
          // Prepare compare diff if requested
          let diffRows: { role: string; suggested: number; custom: number; delta: number; deltaPct: string }[] = [];
          if (rampMode === 'compare') {
            const sugRoles = deriveSemanticRoles(suggestedRamp, steps, negativeSteps);
            const cusRoles = deriveSemanticRoles(customRamp.length?customRamp:suggestedRamp, steps, negativeSteps);
            const indexFor = (role: string, list: { index:number; role:string }[]) => list.find(r=>r.role===role)?.index ?? -1;
            rolesOrder.forEach(role => {
              const si = indexFor(role, sugRoles); const ci = indexFor(role, cusRoles);
              if (si !== -1 && ci !== -1) {
                const sVal = suggestedRamp[si];
                const cVal = (customRamp.length?customRamp:suggestedRamp)[ci];
                const delta = cVal - sVal;
                const pct = sVal ? ((delta / sVal) * 100).toFixed(1) + '%' : '—';
                diffRows.push({ role, suggested: sVal, custom: cVal, delta, deltaPct: pct });
              }
            });
          }
          // Accessibility override summary (compare originalCustomRamp vs customRamp using overrideMap indices only)
          let overrideRows: { role: string; original: number; overridden: number; delta: number; rescued?: boolean }[] = [];
          if (originalCustomRamp && customRamp && Object.keys(overrideMap).length) {
            const roleMap = deriveSemanticRoles(originalCustomRamp, steps, negativeSteps); // indices align with original ramp
            Object.entries(overrideMap).forEach(([idxStr, newVal]) => {
              const i = Number(idxStr);
              const original = originalCustomRamp[i];
              if (original == null) return;
              const role = roleMap.find(r => r.index === i)?.role || `#${i}`;
              const delta = newVal - original;
              const rescued = original < 12 && newVal >= 12; // improved below-threshold size
              overrideRows.push({ role, original, overridden: newVal, delta, rescued });
            });
            // Sort by hierarchy order for stable presentation
            const orderIndex = (r: string) => rolesOrder.indexOf(r);
            overrideRows.sort((a,b)=> orderIndex(a.role) - orderIndex(b.role));
          }
          const foldingMap = foldingEnabled && width < foldWidth ? {
            display: 'h1',
            h1: 'h2',
            h2: 'h2',
            h3: 'h3',
            body: 'body',
            caption: 'caption',
            footnote: 'caption'
          } : null;
          const baselineUnit = (language === 'Arabic') ? 5 : 4;
          return (
            <>
              <header>
                <h2 style={{ margin:'0 0 6px', fontSize:24, lineHeight:'1.15', fontWeight:600 }}>Contextual Typography Report</h2>
                <p style={{ margin:0, fontSize:14, opacity:0.75 }}>Scenario: <strong>{context}</strong> • Platform: <strong>{platform}</strong> • Density: <strong>{density}</strong> • Language: <strong>{language}</strong> • Typeface: <strong>{typefaceProfile.label}</strong> (scale {typefaceScale.toFixed(3)}) • Viewport: <strong>{width}px</strong> • Ramp Mode: <strong>{rampMode}</strong></p>
              </header>
              <div style={{ display:'grid', gap:28, gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))' }}>
                <div>
                  <h3 style={{ margin:'0 0 8px', fontSize:16, fontWeight:600 }}>Resolved Scale (px)</h3>
                  <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                    <thead><tr style={{ textAlign:'left' }}><th style={{ padding:'4px 6px' }}>Role</th><th style={{ padding:'4px 6px' }}>Size</th><th style={{ padding:'4px 6px' }}>Line-height</th></tr></thead>
                    <tbody>
                      {currentSizes.map(r => (
                        <tr key={r.role} style={{ borderTop:'1px solid #eceef0' }}>
                          <td style={{ padding:'4px 6px', fontWeight:500 }}>{r.role}</td>
                          <td style={{ padding:'4px 6px' }}>{r.size}</td>
                          <td style={{ padding:'4px 6px' }}>{r.lineHeight}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {rampMode === 'compare' && diffRows.length > 0 && (
                  <div>
                    <h3 style={{ margin:'0 0 8px', fontSize:16, fontWeight:600 }}>Suggested vs Custom</h3>
                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11 }}>
                      <thead><tr><th style={{ textAlign:'left', padding:'4px 6px' }}>Role</th><th style={{ textAlign:'right', padding:'4px 6px' }}>Suggested</th><th style={{ textAlign:'right', padding:'4px 6px' }}>Custom</th><th style={{ textAlign:'right', padding:'4px 6px' }}>Δ px</th><th style={{ textAlign:'right', padding:'4px 6px' }}>Δ %</th></tr></thead>
                      <tbody>
                        {diffRows.map(d => (
                          <tr key={d.role} style={{ borderTop:'1px solid #eceef0', background: Math.abs(d.delta) > 2 ? '#fff8e1':'transparent' }}>
                            <td style={{ padding:'4px 6px', fontWeight:500 }}>{d.role}</td>
                            <td style={{ padding:'4px 6px', textAlign:'right' }}>{d.suggested}</td>
                            <td style={{ padding:'4px 6px', textAlign:'right' }}>{d.custom}</td>
                            <td style={{ padding:'4px 6px', textAlign:'right', color: d.delta === 0 ? '#555' : d.delta > 0 ? '#107c10' : '#c50f1f' }}>{d.delta === 0 ? '0' : (d.delta>0?'+':'') + d.delta}</td>
                            <td style={{ padding:'4px 6px', textAlign:'right', color: d.delta === 0 ? '#555' : d.delta > 0 ? '#107c10' : '#c50f1f' }}>{d.deltaPct}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p style={{ margin:'8px 0 0', fontSize:10, opacity:0.65 }}>Highlight shows roles whose size delta magnitude &gt; 2px. Positive deltas favor increased hierarchy tension; negative deltas compress contrast.</p>
                  </div>
                )}
                {overrideRows.length > 0 && (
                  <div>
                    <h3 style={{ margin:'0 0 8px', fontSize:16, fontWeight:600 }}>Overrides (Accessibility Adjustments)</h3>
                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11 }}>
                      <thead><tr><th style={{ textAlign:'left', padding:'4px 6px' }}>Role</th><th style={{ textAlign:'right', padding:'4px 6px' }}>Original</th><th style={{ textAlign:'right', padding:'4px 6px' }}>Overridden</th><th style={{ textAlign:'right', padding:'4px 6px' }}>Δ px</th><th style={{ textAlign:'center', padding:'4px 6px' }}>Rescued ≥12px</th></tr></thead>
                      <tbody>
                        {overrideRows.map(r => (
                          <tr key={r.role} style={{ borderTop:'1px solid #eceef0', background: r.rescued ? '#e6f9ed':'transparent' }}>
                            <td style={{ padding:'4px 6px', fontWeight:500 }}>{r.role}</td>
                            <td style={{ padding:'4px 6px', textAlign:'right' }}>{r.original}</td>
                            <td style={{ padding:'4px 6px', textAlign:'right' }}>{r.overridden}</td>
                            <td style={{ padding:'4px 6px', textAlign:'right', color: r.delta === 0 ? '#555' : r.delta > 0 ? '#107c10' : '#c50f1f' }}>{r.delta === 0 ? '0' : (r.delta>0?'+':'') + r.delta}</td>
                            <td style={{ padding:'4px 6px', textAlign:'center' }}>{r.rescued ? 'Yes' : (r.original < 12 ? 'No' : '—')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p style={{ margin:'8px 0 0', fontSize:10, opacity:0.65 }}>Rescued indicates a role that was below 12px originally but now meets or exceeds the minimum readability threshold.</p>
                  </div>
                )}
                <div>
                  <h3 style={{ margin:'0 0 8px', fontSize:16, fontWeight:600 }}>Clamp Tokens</h3>
                  <ul style={{ listStyle:'none', margin:0, padding:0, fontSize:11, lineHeight:1.5, maxHeight:220, overflow:'auto' }}>
                    {Object.entries(fluidFormulas).map(([k,v])=> <li key={k}><code style={{ background:'#f3f4f6', padding:'2px 4px', borderRadius:4 }}>--font-{k}: {v}</code></li>)}
                  </ul>
                </div>
                <div>
                  <h3 style={{ margin:'0 0 8px', fontSize:16, fontWeight:600 }}>Line-height Tokens</h3>
                  <ul style={{ listStyle:'none', margin:0, padding:0, fontSize:11, lineHeight:1.5, maxHeight:220, overflow:'auto' }}>
                    {Object.entries(lineHeightTokens).map(([k,v])=> <li key={k}><code style={{ background:'#f3f4f6', padding:'2px 4px', borderRadius:4 }}>--line-height-{k}: {v}</code></li>)}
                  </ul>
                </div>
                <div>
                  <h3 style={{ margin:'0 0 8px', fontSize:16, fontWeight:600 }}>Script & Ratio</h3>
                  <ul style={{ margin:0, padding:'0 0 0 16px', fontSize:12, lineHeight:1.55 }}>
                    <li>Ratio Min: {hybridRatioMin}</li>
                    <li>Ratio Max (Base): {hybridRatioMaxBase}</li>
                    <li>Ratio Max (Effective): {hybridRatioMax}</li>
                    <li>Base Min: {hybridBaseMin}px</li>
                    <li>Base Max: {hybridBaseMax}px</li>
                    <li>Baseline Unit: {baselineUnit}px</li>
                    <li>Language Mode: {language}</li>
                  </ul>
                </div>
                <div>
                  <h3 style={{ margin:'0 0 8px', fontSize:16, fontWeight:600 }}>Folding {foldingEnabled ? '(Active Range)' : '(Disabled)'}</h3>
                  {foldingMap ? (
                    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
                      <thead><tr><th style={{ textAlign:'left', padding:'4px 6px' }}>Original</th><th style={{ textAlign:'left', padding:'4px 6px' }}>Effective</th></tr></thead>
                      <tbody>
                        {rolesOrder.map(r => <tr key={r} style={{ borderTop:'1px solid #eceef0' }}><td style={{ padding:'4px 6px' }}>{r}</td><td style={{ padding:'4px 6px' }}>{(foldingMap as any)[r] || r}</td></tr>)}
                      </tbody>
                    </table>
                  ) : <p style={{ fontSize:12, margin:0, opacity:0.7 }}>No folding at current width.</p>}
                  <p style={{ fontSize:11, margin:'8px 0 0', opacity:0.6 }}>Threshold: {foldWidth}px • Current: {width}px</p>
                </div>
                <div>
                  <h3 style={{ margin:'0 0 8px', fontSize:16, fontWeight:600 }}>Accessibility Signals</h3>
                  <ul style={{ margin:0, padding:'0 0 0 16px', fontSize:12, lineHeight:1.55 }}>
                    <li>Sub-12px sizes present: {warnTooSmall ? 'Yes' : 'No'}</li>
                    <li>RTL: {language === 'Arabic' ? 'Yes' : 'No'}</li>
                    <li>Dynamic leading: Always On</li>
                    <li>Overrides applied: {Object.keys(overrideMap).length}</li>
                  </ul>
                </div>
              </div>
              <div style={{ marginTop:12, fontSize:11, lineHeight:1.6, opacity:0.75 }}>
                <strong>Note:</strong> Sizes shown are resolved runtime values at the current viewport after easing and script modulation. Clamp tokens express the pure linear interpolation extremes; live sizes may differ slightly mid-viewport due to easing preview logic.
              </div>
              {/* Mathematical Rationale & Derivation */}
              <div style={{ marginTop:40, borderTop:'1px solid #eceef0', paddingTop:32, display:'flex', flexDirection:'column', gap:28 }}>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>1. Viewport Normalization</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    We compute a normalized progress <code style={{ background:'#f3f4f6', padding:'1px 4px', borderRadius:4 }}>t = (W - minVW) / (maxVW - minVW)</code> (clamped 0→1). Then an easing function (<code>{easing}</code>) produces an eased factor <code>et</code>. This keeps early growth gentle (easeOut) or symmetric (easeInOut) without altering exported token math.
                  </p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>2. Hybrid Base Interpolation</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    The dynamic base size is <code>baseDyn = BaseMin + (BaseMax - BaseMin) * et</code>. At the compact end you ensure readable density; at the expressive end you reinforce hierarchy and line-length regulation (larger base reduces characters per line, aiding scanning in wide viewports).</p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>3. Script-Modulated Ratio</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    First we derive the effective expressive ratio: <code>ratioMax = RatioMaxBase × scriptFactor</code>. Factors: CJK <code>0.97</code>, Arabic <code>0.99</code>, Latin <code>1.00</code>. This prevents visually heavy ideographic or expansive cursive glyph systems from over-dominating in top tiers. Then interpolate: <code>ratioDyn = RatioMin + (ratioMax - RatioMin) * et</code>.
                  </p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>4. Role Exponent Mapping</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    Positive roles array: <code>[display,h1,h2,h3,body]</code> (length = N). For a role at index <code>i</code> (0 = display), we apply descending exponents so body anchors the harmonic ladder: <code>size(role) = baseDyn × ratioDyn^(N - 1 - i)</code>. Negative roles invert: <code>caption = baseDyn / ratioDyn</code>, <code>footnote = baseDyn / ratioDyn^2</code>. This keeps internal ratios consistent and assures small text never collapses below the base scaling logic.
                  </p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>5. Folding (Adaptive Hierarchy)</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    If width &lt; fold threshold ({foldWidth}px) and folding is enabled, higher or low-contrast roles collapse: display→h1, h1→h2, footnote→caption. This intentionally narrows semantic spread on cramped canvases, prioritizing legibility and reducing jump distance in perceived size steps. When width exceeds the threshold, full hierarchy returns automatically.
                  </p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>6. Line-Height Resolution</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    Each role has min/max multipliers: <code>LH = size × (mult.min + (mult.max - mult.min) * et)</code>. Script tuning adjusts these base multipliers (CJK: moderate body expansion; Arabic: broader expansion for diacritic headroom). This preserves rhythm while preventing angular Latin assumptions from forcing overly loose or cramped inter-line spacing cross-script.
                  </p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>7. Clamp Token Emission</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    Tokens ignore easing for determinism. For each role we compute extreme sizes directly: <code>minSize(role)</code> using <code>BaseMin</code> + <code>RatioMin</code>; <code>maxSize(role)</code> using expressive semantic base from the ramp at max viewport. Then: <code>delta = max - min</code>, <code>vwCoeff = delta / (maxVW - minVW) * 100</code>, <code>intercept = min - delta * (minVW / span)</code>. Final: <code>clamp(min, intercept + vwCoeff * vw, max)</code>. This reproducible linear formula lets design tokens remain stable regardless of runtime preview easing or folding heuristics.
                  </p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>8. Scenario Semantics</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    Each surface binds functional text fragments to roles: Dashboard metrics → h2 for quick scanning; small card labels → caption to downplay noise; Chat channel title → h1 for continuity with product naming; Document top heading → display (unless folded) to assert structural origin; Marketing hero leverages display+body tension for persuasion. This mapping ensures the mathematical ladder expresses an intentional narrative hierarchy rather than arbitrary scale steps.
                  </p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>9. Script Baseline Unit</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    A suggestive <code>--baseline-unit</code> (4px Latin/CJK, 5px Arabic) reflects the tighter vs looser vertical rhythm guidance for different scripts. While not enforced in layout here, downstream systems (grid / spacing tokens) can align margins & paragraph spacing to this increment for consistent optical cadence.
                  </p>
                </div>
                <div>
                  <h4 style={{ margin:'0 0 6px', fontSize:14, fontWeight:600 }}>10. Accessibility Guardrails</h4>
                  <p style={{ margin:0, fontSize:12, lineHeight:1.55 }}>
                    Pre-flight check: any predicted compact role size below 12px raises a warning. This is based on common legibility baselines for dense UI text at normal viewing distance. Folding helps alleviate micro-size crowding instead of artificially inflating everything (which would erode relational contrast).
                  </p>
                </div>
              </div>
              <div style={{ marginTop:12, fontSize:11, lineHeight:1.6, opacity:0.75 }}>
                <strong>Note:</strong> Sizes shown are resolved runtime values at the current viewport after easing and script modulation. Clamp tokens express the pure linear interpolation extremes; live sizes may differ slightly mid-viewport due to easing preview logic.
              </div>
            </>
          );
        })()}
      </section>
    </div>
  );
}