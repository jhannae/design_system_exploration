import { Button, Input, Label, makeStyles, shorthands, Title2, Tooltip } from "@fluentui/react-components";
import { useState, useMemo, useEffect, useRef } from "react";

const useStyles = makeStyles({
  baseRampLayout: {
    display: 'flex',
    flexDirection: 'row',
    gap: '40px',
    alignItems: 'flex-start',
    ...shorthands.padding('32px'),
    maxWidth: '1400px',
    margin: '0 auto',
  },
  settingsPanel: {
    flex: 1,
    minWidth: '320px',
    maxWidth: '420px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    background: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    padding: '24px',
  },
  rampPreview: {
    flex: 2,
    background: '#faf9f8',
    borderRadius: '8px',
    padding: '24px',
    minWidth: '600px',
    maxWidth: '900px',
    maxHeight: '600px',
    overflowY: 'auto',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
  },
  rampPreviewItem: {
    marginBottom: '40px',
    borderBottom: '1px solid #eee',
    paddingBottom: '24px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
  },
  rampPreviewMeta: {
    color: '#666',
    fontSize: '0.95em',
    marginBottom: '8px',
  },
  smartSuggestion: {
    color: '#0078d4',
    fontWeight: 500,
    fontSize: '0.95em',
    marginInlineStart: '8px',
  },
});

// Font weight framework: largest = Bold, mid = Semibold, smallest = Regular
function getFontWeight(index: number, total: number) {
  if (index < 2) return 700; // Bold
  if (index < Math.ceil(total / 2)) return 600; // Semibold
  return 400; // Regular
}

// Musical interval-based line height framework
function getLineHeight(size: number, index: number, total: number) {
  // Headings: 1.25 (major third), Subheadings: 1.333 (perfect fourth), Body: 1.5 (perfect fifth), Caption: 1.667 (major sixth)
  if (index < 2) return Math.round(size * 1.25); // Headings
  if (index < Math.ceil(total / 2)) return Math.round(size * 1.333); // Subheadings
  if (index < total - 2) return Math.round(size * 1.5); // Body
  return Math.round(size * 1.667); // Caption/Footnote
}

// Generate ramp: [Display, Headings, ..., Body (base), Caption, Footnote]
export function getRamp(base: number, ratio: number, steps: number, negativeSteps: number) {
  // Harmonic ramp: display = base * ratio, body = base, intermediate steps spaced harmonically
  const positive = Array.from({ length: steps }, (_, i) => {
    // i=0 is display, i=steps-1 is body
    const exponent = (steps - i - 1) / (steps - 1);
    const size = base * Math.pow(ratio, exponent);
    return Math.round(size);
  });
  // Negative steps: continue below base
  const negative = Array.from({ length: negativeSteps }, (_, i) => {
    // Extrapolate exponent below 0
    const exponent = -(i + 1) / (steps - 1);
    const size = base * Math.pow(ratio, exponent);
    return Math.round(size);
  });
  return [...positive, ...negative];
}

export interface BaseParams {
  dir?: 'ltr' | 'rtl'; // Added dir property
  baseFontSize: number;
  steps: number;
  ratio: number;
  negativeSteps?: number;
}



// Pure musical intervals for ratios
const musicalIntervals = [
  { name: 'Minor Third', value: 6/5 },      // 1.2
  { name: 'Major Third', value: 5/4 },      // 1.25
  { name: 'Perfect Fourth', value: 4/3 },   // 1.333...
  { name: 'Perfect Fifth', value: 3/2 },    // 1.5
  { name: 'Major Sixth', value: 5/3 },      // 1.666...
  { name: 'Octave', value: 2.0 },           // 2.0
];

// Exact musical interval choices per context & platform (no in-betweens)
// Intervals: Minor Third (6/5=1.2), Major Third (5/4=1.25), Perfect Fourth (4/3≈1.333), Perfect Fifth (3/2=1.5)
interface ContextIntervalPreset { base: number; steps: number; negativeSteps: number; ratio: number; interval: string; rationale: string; }
export function getContextualSuggestedRatio(context: string, platform: string): ContextIntervalPreset {
  const desktop = platform === 'Web/Desktop' || platform === 'Desktop' || platform === 'Web';
  const mobile = platform === 'Mobile';
  const tablet = platform === 'Tablet';
  // Helper to pick base size with slight platform adjustments
  const baseFor = (b: number) => mobile ? b - 1 : tablet ? b : b;
  // Decide by context
  switch (context) {
    case 'Dashboard':
      return mobile ? { base: baseFor(17), steps: 5, negativeSteps: 2, ratio: 6/5, interval: 'Minor Third', rationale: 'Dense metrics: tight Minor Third preserves scan efficiency on small screens.' }
        : { base: baseFor(18), steps: 6, negativeSteps: 2, ratio: 6/5, interval: 'Minor Third', rationale: 'Operational telemetry surfaces benefit from restrained hierarchy: Minor Third.' };
    case 'Chat':
      return { base: baseFor(16), steps: 5, negativeSteps: 2, ratio: 6/5, interval: 'Minor Third', rationale: 'Conversational UI: limited heading tiers; Minor Third keeps message rhythm compact.' };
    case 'Spreadsheet':
      return { base: baseFor(16), steps: 5, negativeSteps: 1, ratio: 6/5, interval: 'Minor Third', rationale: 'Grid heavy numeric surface; Minor Third prevents oversized column headers.' };
    case 'Word Processing':
      return desktop ? { base: baseFor(17), steps: 7, negativeSteps: 2, ratio: 5/4, interval: 'Major Third', rationale: 'Editorial/document context: Major Third offers readable yet moderate hierarchy.' }
        : { base: baseFor(16), steps: 7, negativeSteps: 2, ratio: 6/5, interval: 'Minor Third', rationale: 'Smaller view: tighten to Minor Third for better measure control.' };
    case 'Code Editor':
      return { base: baseFor(15), steps: 5, negativeSteps: 1, ratio: 6/5, interval: 'Minor Third', rationale: 'Developer surfaces prioritize alignment, not dramatic headings: Minor Third.' };
    case 'Email Client':
      return { base: baseFor(16), steps: 6, negativeSteps: 2, ratio: 5/4, interval: 'Major Third', rationale: 'Message subjects & preview snippets get moderate emphasis via Major Third.' };
    case 'Kanban Board':
      return { base: baseFor(16), steps: 6, negativeSteps: 2, ratio: 5/4, interval: 'Major Third', rationale: 'Column titles & card headings need mild elevation: Major Third.' };
    case 'Marketing Landing':
      return { base: baseFor(18), steps: 8, negativeSteps: 2, ratio: 4/3, interval: 'Perfect Fourth', rationale: 'Expressive hero & sectional hierarchy: Perfect Fourth for visual drama.' };
    default:
      return { base: baseFor(18), steps: 7, negativeSteps: 2, ratio: 5/4, interval: 'Major Third', rationale: 'General application surface: balanced hierarchy with Major Third.' };
  }
}

export function BaseParameterAndRamp({
  context,
  platform,
  onNext,
  onBack,
}: {
  context: string;
  platform: string;
  onNext: (params: BaseParams & { ratioDirty: boolean; suggested: { base: number; steps: number; negativeSteps: number; ratio: number }; ramp?: number[]; overrides?: { map: Record<number, number>; originalRamp: number[] } }) => void;
  onBack: () => void;
}) {
  // Initial contextual suggestion (exact interval)
  const initialPreset = getContextualSuggestedRatio(context, platform);

  const styles = useStyles();

  const [baseFontSize, setBaseFontSize] = useState(String(initialPreset.base));
  const [steps, setSteps] = useState(String(initialPreset.steps));
  const [ratio, setRatio] = useState(String(initialPreset.ratio));
  const [negativeSteps, setNegativeSteps] = useState(String(initialPreset.negativeSteps));
  const [ratioDirty, setRatioDirty] = useState(false);
  const lastContext = useRef(context);
  const lastPlatform = useRef(platform);

  // Interval list for cycling (ordered by perceived dramatic contrast)
  const intervalOrder = useMemo(() => [
    { name: 'Minor Third', value: 6/5 },
    { name: 'Major Third', value: 5/4 },
    { name: 'Perfect Fourth', value: 4/3 },
    { name: 'Perfect Fifth', value: 3/2 },
  ], []);

  const cycleInterval = (dir: -1 | 1) => {
    const current = Number(ratio);
    const idx = intervalOrder.findIndex(i => Math.abs(i.value - current) < 0.0001);
    const nextIdx = (idx === -1 ? 0 : (idx + dir + intervalOrder.length) % intervalOrder.length);
    setRatio(intervalOrder[nextIdx].value.toString());
    setRatioDirty(true);
  };

  const resetRatio = () => {
    const preset = getContextualSuggestedRatio(context, platform);
    setRatio(preset.ratio.toString());
    setRatioDirty(false);
  };

  // When context or platform changes, refresh suggestion if user hasn't customized
  useEffect(() => {
    if (context !== lastContext.current || platform !== lastPlatform.current) {
      const preset = getContextualSuggestedRatio(context, platform);
      setBaseFontSize(String(preset.base));
      setSteps(String(preset.steps));
      setNegativeSteps(String(preset.negativeSteps));
      if (!ratioDirty) {
        setRatio(String(preset.ratio));
      }
      lastContext.current = context;
      lastPlatform.current = platform;
    }
  }, [context, platform, ratioDirty]);


  const ramp = useMemo(
    () => getRamp(Number(baseFontSize), Number(ratio), Number(steps), Number(negativeSteps)),
    [baseFontSize, ratio, steps, negativeSteps]
  );
  const total = ramp.length;

  // Accessibility: detect offending sizes (< 12px)
  const offendingIndexes = ramp.map((v,i)=> ({v,i})).filter(x=>x.v < 12).map(x=>x.i);
  const firstOffending = offendingIndexes.length ? offendingIndexes[0] : null;

  // Override state: index -> custom size
  const [overrides, setOverrides] = useState<Record<number, number>>({});
  const containerRef = useRef<HTMLDivElement|null>(null);
  const itemRefs = useRef<Record<number, HTMLDivElement|null>>({});

  // Auto-scroll to first offending item when ramp or ratio changes (only once per unique offending index set)
  const lastScrolledIndex = useRef<number|null>(null);
  useEffect(()=>{
    if (firstOffending != null && lastScrolledIndex.current !== firstOffending) {
      const el = itemRefs.current[firstOffending];
      if (el && containerRef.current) {
        el.scrollIntoView({ behavior:'smooth', block:'center' });
        lastScrolledIndex.current = firstOffending;
      }
    }
  }, [firstOffending, ramp]);

  const applyOverride = (index: number, value: number) => {
    setOverrides(o => ({ ...o, [index]: value }));
  };
  const clearOverride = (index: number) => {
    setOverrides(o => { const c = { ...o }; delete c[index]; return c; });
  };

  // Effective ramp with overrides applied (non-destructive preview)
  const effectiveRamp = useMemo(()=> ramp.map((v,i)=> overrides[i] ?? v), [ramp, overrides]);

  return (
    <div className={styles.baseRampLayout}>
      <div className={styles.settingsPanel}>
        <Title2>Set Base Parameters</Title2>
        <div style={{ display:'flex', flexDirection:'column', gap:4, marginTop:4, background:'#f4f6f8', padding:'8px 12px', borderRadius:6 }}>
          <div style={{ fontSize:12, fontWeight:600, letterSpacing:0.3, textTransform:'uppercase', opacity:0.75 }}>Context</div>
          <div style={{ fontSize:14, fontWeight:600 }}>{context}</div>
          <div style={{ fontSize:12, opacity:0.75 }}>{platform}</div>
        </div>
        <div style={{ fontSize: '0.95em', color: '#666', marginBottom: 8 }}>
          <b>Contextual musical interval</b> (exact, no blending). <br />
          <span style={{ color: '#0078d4' }}>{initialPreset.interval}: {initialPreset.rationale}</span>
        </div>
        <Label htmlFor="baseFontSize">
          Base Font Size (px)
          <span className={styles.smartSuggestion}>(Suggested: {initialPreset.base})</span>
        </Label>
        <Input
          id="baseFontSize"
          type="number"
          min={10}
          max={32}
          value={baseFontSize}
          onChange={e => setBaseFontSize(e.target.value)}
        />
        <Label htmlFor="steps">
          Steps in Type Ramp
          <span className={styles.smartSuggestion}>(Suggested: {initialPreset.steps})</span>
        </Label>
        <Input
          id="steps"
          type="number"
          min={3}
          max={16}
          value={steps}
          onChange={e => setSteps(e.target.value)}
        />
        <Label htmlFor="negativeSteps">
          Caption/Footnote Steps (below base)
          <span className={styles.smartSuggestion}>(Suggested: {initialPreset.negativeSteps})</span>
        </Label>
        <Input
          id="negativeSteps"
          type="number"
          min={0}
          max={4}
          value={negativeSteps}
          onChange={e => setNegativeSteps(e.target.value)}
        />
        <Label htmlFor="ratio">
          Ratio (Musical Interval)
          <Tooltip content="Exact musical interval suggestion (context & optional width influence)." relationship="label">
            <span className={styles.smartSuggestion}>(Suggested: {musicalIntervals.find(m => m.value === Number(ratio))?.name || initialPreset.interval} {Number(ratio).toFixed(3)}{ratioDirty ? ' • custom' : ''})</span>
          </Tooltip>
        </Label>
        <select
          id="ratio"
          value={ratio}
          onChange={e => { setRatio(e.target.value); setRatioDirty(true); }}
          style={{ padding: '8px', fontSize: '1em', borderRadius: 4, border: '1px solid #ccc', marginBottom: 8 }}
        >
          {musicalIntervals.map(interval => (
            <option key={interval.value} value={interval.value}>
              {interval.name} ({interval.value.toFixed(3)})
            </option>
          ))}
        </select>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:8 }}>
          <Button size="small" appearance="secondary" onClick={()=>cycleInterval(-1)}>Prev Interval</Button>
          <Button size="small" appearance="secondary" onClick={()=>cycleInterval(1)}>Next Interval</Button>
          <Button size="small" appearance="outline" disabled={!ratioDirty} onClick={resetRatio}>Reset Suggested</Button>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <Button onClick={onBack}>Back</Button>
          <Button appearance="primary" onClick={() => onNext({ baseFontSize: Number(baseFontSize), steps: Number(steps), ratio: Number(ratio), negativeSteps: Number(negativeSteps), ratioDirty, suggested: { base: initialPreset.base, steps: initialPreset.steps, negativeSteps: initialPreset.negativeSteps, ratio: initialPreset.ratio },
            ramp: effectiveRamp,
            overrides: Object.keys(overrides).length ? { map: overrides, originalRamp: ramp } : undefined })}>
            Next
          </Button>
        </div>
      </div>
      <div style={{ fontSize:12, color:'#555', margin:'0 0 12px' }}>
  <strong>Accessibility Note:</strong> Sizes below 12px are flagged. You can fix them locally (override) or adjust global base/ratio for a cleaner harmonic ladder.
      </div>
      <div className={styles.rampPreview} ref={containerRef}>
        {effectiveRamp.map((size, i) => {
          const minHeight = Math.max(size * 1.8, 56);
          const weight = getFontWeight(i, total);
          const lineHeight = getLineHeight(size, i, total);
          const isCaption = i >= total - Number(negativeSteps);
          const original = ramp[i];
          const tooSmall = original < 12;
          const overridden = overrides[i] != null;
          return (
            <div
              className={styles.rampPreviewItem}
              key={i}
              style={{ minHeight, outline: tooSmall ? '2px solid #d13438' : overridden ? '1px solid #0078d4' : undefined }}
              ref={el => { itemRefs.current[i] = el; }}
            >
              <div
                style={{ fontSize: size, fontWeight: weight, lineHeight: `${lineHeight}px` }}
              >
                Lorem Ipsum.
              </div>
              <div className={styles.rampPreviewMeta}>
                {size}px {weight === 700 ? 'Bold' : weight === 600 ? 'Semibold' : 'Regular'} &nbsp;|&nbsp; Line height: {lineHeight}px {isCaption && ' (Caption/Footnote)'}
                {tooSmall && !overridden && <span style={{ color: 'red', marginLeft: 8 }}>(Below accessibility minimum!)</span>}
                {overridden && <span style={{ color:'#0078d4', marginLeft:8 }}>(Overridden from {original}px)</span>}
              </div>
              {tooSmall && (
                <div style={{ display:'flex', gap:8, flexWrap:'wrap', marginTop:8 }}>
                  {!overridden && <Button size="small" appearance="secondary" onClick={()=>applyOverride(i, 12)}>Fix to 12px</Button>}
                  {!overridden && <Input size="small" style={{ width:90 }} type="number" min={12} value={overrides[i]?.toString()||''} placeholder="Custom px" onChange={e=>{ const val = Number(e.target.value); if (val>=12) applyOverride(i,val); }} />}
                  {overridden && <Button size="small" appearance="outline" onClick={()=>clearOverride(i)}>Revert</Button>}
                </div>
              )}
              {overridden && !tooSmall && (
                <div style={{ marginTop:8, fontSize:12, color:'#555' }}>
                  Override applied. Consider adjusting the global ratio/base instead for a cleaner harmonic ladder.
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
