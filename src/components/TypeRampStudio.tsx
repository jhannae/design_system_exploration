import React, { useState, useMemo } from 'react';
import { getRamp } from './BaseParameterAndRamp';
import { ContextualVisualization } from './ContextualVisualization';
import { generateSpacingLattice } from '../utils/spacingLattice';

// Minimal design tokens (can expand later)
const ui = {
  radiusLg: '22px',
  radiusSm: '10px',
  shadow: '0 4px 18px rgba(0,0,0,0.08)',
  panelBg: 'linear-gradient(180deg,#ffffff,#f8f9fb)',
  accent: '#2563eb',
  accentHover: '#1d4ed8',
  border: '1px solid rgba(0,0,0,0.08)',
  subtleBorder: '1px solid rgba(0,0,0,0.04)',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace'
};

interface StudioProps {
  context: string;
  platform: string;
  density?: string; // compact | standard | comfortable
  rawPrompt?: string;
  onRegenerateDocs?: (payload: any) => void;
  onChangeContext?: (c: string) => void;
  onChangePlatform?: (p: string) => void;
  onChangeDensity?: (d: string) => void;
  onGoSpacing?: () => void; // navigate to spacing workbench
  onTypographyUpdate?: (p: { suggestedRamp: number[]; customRamp: number[]; steps: number; negativeSteps: number; ratio: number; rampMode: string; fluidEnabled?: boolean; minViewport?: number; maxViewport?: number; easing?: string }) => void;
}

const scenarios = ['Dashboard','Chat','Spreadsheet','Word Processing','Code Editor','Email Client','Kanban Board','Marketing Landing'];
const platforms = ['Web/Desktop','Tablet','Mobile'];
const densities = ['compact','standard','comfortable'];

export const TypeRampStudio: React.FC<StudioProps> = ({ context, platform, density='standard', onChangeContext, onChangePlatform, onChangeDensity, onGoSpacing, onTypographyUpdate }) => {
  // Ensure interactive toggling even if parent did not pass handlers (fallback to internal state)
  const [internalContext, setInternalContext] = React.useState(context);
  const [internalPlatform, setInternalPlatform] = React.useState(platform);
  const effectiveContext = onChangeContext ? context : internalContext;
  const effectivePlatform = onChangePlatform ? platform : internalPlatform;

  // Smart harmonic suggestions based on context
  const densityAdjust = (preset: { base:number; steps:number; ratio:number; negativeSteps:number }) => {
    // Compact: reduce base slightly, maybe reduce ratio for tighter ladder
    // Comfortable: increase base modestly, possibly increase steps for more gradation
    if (density === 'compact') {
      return { ...preset, base: preset.base - 1, ratio: +(preset.ratio * 0.9).toFixed(3) };
    }
    if (density === 'comfortable') {
      return { ...preset, base: preset.base + 1, steps: Math.min(preset.steps + 1, preset.steps + 2), ratio: +(preset.ratio * 1.05).toFixed(3) };
    }
    return preset; // standard
  };
  const getHarmonicPreset = () => {
    let basePreset;
    switch (context) {
      case 'Dashboard': basePreset = { base: 18, steps: 6, ratio: 1.333, negativeSteps: 2 }; break;
      case 'Chat': basePreset = { base: 16, steps: 5, ratio: 1.5, negativeSteps: 2 }; break;
      case 'Spreadsheet': basePreset = { base: 16, steps: 5, ratio: 1.5, negativeSteps: 1 }; break;
      case 'Word Processing': basePreset = { base: 17, steps: 7, ratio: 2.0, negativeSteps: 2 }; break;
      case 'Code Editor': basePreset = { base: 15, steps: 5, ratio: 1.667, negativeSteps: 1 }; break;
      case 'Email Client': basePreset = { base: 16, steps: 6, ratio: 2.0, negativeSteps: 2 }; break;
      case 'Kanban Board': basePreset = { base: 16, steps: 6, ratio: 2.0, negativeSteps: 2 }; break;
      case 'Marketing Landing': basePreset = { base: 18, steps: 8, ratio: 4.0, negativeSteps: 2 }; break;
      default: basePreset = { base: 18, steps: 7, ratio: 2.0, negativeSteps: 2 }; break;
    }
    return densityAdjust(basePreset);
  };
  const harmonicPreset = getHarmonicPreset();
  // Store both suggested and custom parameter sets
  const [baseFontSize, setBaseFontSize] = useState(harmonicPreset.base);
  const [steps, setSteps] = useState(harmonicPreset.steps);
  const [ratio, setRatio] = useState(harmonicPreset.ratio);
  const [negativeSteps, setNegativeSteps] = useState(harmonicPreset.negativeSteps);
  const [rampMode, setRampMode] = useState<'suggested'|'custom'|'compare'>('suggested');
  // Custom parameter set (preserved when switching modes)
  const [customParams, setCustomParams] = useState({ base: harmonicPreset.base, steps: harmonicPreset.steps, ratio: harmonicPreset.ratio, negativeSteps: harmonicPreset.negativeSteps });
  // Suggested parameter set (always matches harmonicPreset)
  const [suggestedParams, setSuggestedParams] = useState(harmonicPreset);
  // Ramp arrays
  const [customRamp, setCustomRamp] = useState<number[]>(() => getRamp(harmonicPreset.base, harmonicPreset.ratio, harmonicPreset.steps, harmonicPreset.negativeSteps));
  const [suggestedRamp, setSuggestedRamp] = useState<number[]>(() => getRamp(harmonicPreset.base, harmonicPreset.ratio, harmonicPreset.steps, harmonicPreset.negativeSteps));
  // Fluid preview persistence placeholders (mirror defaults from ContextualVisualization)
  const [fluidEnabled] = useState(true);
  const [minViewport] = useState(360);
  // Align with new desktop max fluid breakpoint (1920)
  const [maxViewport] = useState(1920);
  const [easing] = useState<'linear'|'easeOut'|'easeInOut'>('easeOut');
  // Active semantic token currently being dragged (for highlight propagation)
  const [activeDragSemantic, setActiveDragSemantic] = useState<string|null>(null);

  // ---------------------------------------------------------------------------
  // Suggested Spacing Preview (Typography Page)
  // ---------------------------------------------------------------------------
  // Goal: Before the user reaches the dedicated Spacing Workbench we want the
  // contextual visualization (on the typography page) to already reflect the
  // SAME "suggested" spacing lattice they will initially see there. This keeps
  // cognitive context stable: typography decisions are previewed inside a UI
  // whose spatial rhythm matches the future spacing defaults.
  // We replicate the DesignSystemProvider's initial suggested spacing params.
  // NOTE: We purposely DO NOT allow editing here (that happens on spacing page).
  // If scenario / platform / density changes, we regenerate to mirror how the
  // spacing lattice modulates by those dimensions.
  const previewViewport = effectivePlatform === 'Mobile' ? 414 : effectivePlatform === 'Tablet' ? 834 : 1920; // mirror internal default width logic (desktop now 1920)
  const suggestedSpacingTokens = useMemo(() => {
    const lattice = generateSpacingLattice({
      scenario: effectiveContext,
      platform: effectivePlatform,
      density: density as any,
      viewportWidth: previewViewport,
    }, {
      baseSpace: 8,
      ratio: 1.25,
      microSteps: 2,
      positiveSteps: 5,
      snap: 2,
      fluid: true,
      fluidMinVw: 640,
      fluidMaxVw: 1600,
      fluidGain: 0.18,
    });
    return lattice.tokens;
  }, [effectiveContext, effectivePlatform, density, previewViewport]);

  const publish = (mode: 'suggested'|'custom', nextSuggestedRamp = suggestedRamp, nextCustomRamp = customRamp, nextSteps = steps, nextNeg = negativeSteps, nextRatio = ratio) => {
    onTypographyUpdate && onTypographyUpdate({ suggestedRamp: nextSuggestedRamp, customRamp: nextCustomRamp, steps: nextSteps, negativeSteps: nextNeg, ratio: nextRatio, rampMode: mode, fluidEnabled, minViewport, maxViewport, easing });
  };

  // When context/platform changes, update suggested and custom params/ramps
  React.useEffect(() => {
    const preset = getHarmonicPreset();
    setSuggestedParams(preset);
    setCustomParams(preset);
    setBaseFontSize(preset.base);
    setSteps(preset.steps);
    setRatio(preset.ratio);
    setNegativeSteps(preset.negativeSteps);
    const newRamp = getRamp(preset.base, preset.ratio, preset.steps, preset.negativeSteps);
    setCustomRamp(newRamp);
    setSuggestedRamp(newRamp);
    setRampMode('suggested');
    publish('suggested', newRamp, newRamp, preset.steps, preset.negativeSteps, preset.ratio);
  }, [effectiveContext, effectivePlatform, density]);

  // When editing parameters, switch to custom mode and update customParams
  const handleParamChange = (field: string, value: number) => {
    let newParams = { base: baseFontSize, steps, ratio, negativeSteps };
    if (field === 'base') newParams.base = value;
    else if (field === 'steps') newParams.steps = value;
    else if (field === 'ratio') newParams.ratio = value;
    else if (field === 'neg') newParams.negativeSteps = value;
    setBaseFontSize(newParams.base);
    setSteps(newParams.steps);
    setRatio(newParams.ratio);
    setNegativeSteps(newParams.negativeSteps);
    setCustomParams(newParams);
    const newCustomRamp = getRamp(newParams.base, newParams.ratio, newParams.steps, newParams.negativeSteps);
    setCustomRamp(newCustomRamp);
    setRampMode('custom');
    publish('custom', suggestedRamp, newCustomRamp, newParams.steps, newParams.negativeSteps, newParams.ratio);
  };


  // Handle ramp mode toggle
  const handleRampModeChange = (mode: 'suggested'|'custom') => {
    if (mode === 'suggested') {
      // Restore suggested params and ramp
      setBaseFontSize(suggestedParams.base);
      setSteps(suggestedParams.steps);
      setRatio(suggestedParams.ratio);
      setNegativeSteps(suggestedParams.negativeSteps);
      const restored = getRamp(suggestedParams.base, suggestedParams.ratio, suggestedParams.steps, suggestedParams.negativeSteps);
      setCustomRamp(restored);
      setRampMode('suggested');
      publish('suggested', restored, restored, suggestedParams.steps, suggestedParams.negativeSteps, suggestedParams.ratio);
    } else if (mode === 'custom') {
      // Restore last custom params and ramp
      setBaseFontSize(customParams.base);
      setSteps(customParams.steps);
      setRatio(customParams.ratio);
      setNegativeSteps(customParams.negativeSteps);
      const restored = getRamp(customParams.base, customParams.ratio, customParams.steps, customParams.negativeSteps);
      setCustomRamp(restored);
      setRampMode('custom');
      publish('custom', suggestedRamp, restored, customParams.steps, customParams.negativeSteps, customParams.ratio);
    }
  };

  // Removed scenario/report toggle; always show both sections

  return (
    <div style={{ display:'flex', flexDirection:'column', gap:24, padding:'24px clamp(16px,4vw,56px) 40px', background:'#f5f7fa', minHeight:'100vh' }}>
      <header style={{ display:'flex', flexDirection:'column', gap:20 }}>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
          {scenarios.map(s => (
            <button
              key={s}
              onClick={()=> {
                if (onChangeContext) onChangeContext(s); else setInternalContext(s);
              }}
              style={{ padding:'8px 14px', borderRadius:50, border: effectiveContext===s? '1px solid '+ui.accent:'1px solid #d0d7de', background: effectiveContext===s? '#eef5ff':'#fff', cursor:'pointer', fontSize:12 }}
            >{s}</button>
          ))}
          <span style={{ fontSize:11, opacity:0.5, marginInlineStart:4 }}>Scenario</span>
        </div>
  <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
          {platforms.map(p => (
            <button
              key={p}
              onClick={()=> { if (onChangePlatform) onChangePlatform(p); else setInternalPlatform(p); }}
              style={{ padding:'8px 16px', borderRadius:50, border: effectivePlatform===p? '1px solid '+ui.accent:'1px solid #d0d7de', background: effectivePlatform===p? '#eef5ff':'#fff', cursor:'pointer', fontSize:12 }}
            >{p}</button>
          ))}
          <span style={{ fontSize:11, opacity:0.5 }}>Platform</span>
        </div>
  <div style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'center' }}>
          {densities.map(d => (
            <button
              key={d}
              onClick={()=> { if (onChangeDensity) onChangeDensity(d); }}
              style={{ padding:'8px 16px', borderRadius:50, border: density===d? '1px solid '+ui.accent:'1px solid #d0d7de', background: density===d? '#eef5ff':'#fff', cursor:'pointer', fontSize:12, textTransform:'capitalize' }}
            >{d}</button>
          ))}
          <span style={{ fontSize:11, opacity:0.5 }}>Density</span>
        </div>
        <div style={{ marginTop:4 }}>
          <button onClick={onGoSpacing} style={{ padding:'8px 14px', borderRadius:8, background:'#2563eb', color:'#fff', border:'1px solid #1d4ed8', fontSize:12, cursor:'pointer' }}>Proceed to Spacing →</button>
        </div>
      </header>
  <main style={{ display:'grid', gridTemplateColumns:'minmax(300px,360px) 1fr', gap:32, alignItems:'start' }}>
        <div style={{ display:'flex', flexDirection:'column', gap:28, position:'sticky', top:96, alignSelf:'start', maxHeight:'calc(100vh - 140px)', overflow:'auto' }}>
          <section style={{ background: ui.panelBg, borderRadius: ui.radiusLg, boxShadow: ui.shadow, padding:'24px 26px', border: '1.5px solid #d0d7de', display:'flex', flexDirection:'column', gap:20 }}>
            <h2 style={{ margin:'0 0 10px', fontSize:22, fontWeight:700, letterSpacing:'0.01em', color:'#1e293b', borderBottom:'1px solid #e2e8f0', paddingBottom:8 }}>Base Parameters</h2>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <label style={{ fontSize:11, fontWeight:600 }}>Base Size <input type="number" value={baseFontSize} onChange={e=> handleParamChange('base', +e.target.value)} style={{ marginInlineStart:8, width:80, padding:'6px 8px', borderRadius:8, border:'1px solid #d0d7de' }} /></label>
              <label style={{ fontSize:11, fontWeight:600 }}>Steps <input type="number" value={steps} onChange={e=> handleParamChange('steps', +e.target.value)} style={{ marginInlineStart:8, width:80, padding:'6px 8px', borderRadius:8, border:'1px solid #d0d7de' }} /></label>
              <label style={{ fontSize:11, fontWeight:600 }}>Ratio
                <select value={ratio} onChange={e=> handleParamChange('ratio', +e.target.value)} style={{ marginInlineStart:8, width:120, padding:'6px 8px', borderRadius:8, border:'1px solid #d0d7de' }}>
                  <option value={1.067}>Minor Second (1.067)</option>
                  <option value={1.125}>Major Second (1.125)</option>
                  <option value={1.2}>Minor Third (1.2)</option>
                  <option value={1.25}>Major Third (1.25)</option>
                  <option value={1.333}>Perfect Fourth (1.333)</option>
                  <option value={1.5}>Perfect Fifth (1.5)</option>
                  <option value={1.667}>Major Sixth (1.667)</option>
                  <option value={2.0}>Octave (2.0)</option>
                  <option value={2.667}>Octave + Fifth (2.667)</option>
                  <option value={3.0}>Octave + Octave (3.0)</option>
                  <option value={4.0}>Double Octave (4.0)</option>
                </select>
              </label>
              <label style={{ fontSize:11, fontWeight:600 }}>Negative Steps <input type="number" value={negativeSteps} onChange={e=> handleParamChange('neg', +e.target.value)} style={{ marginInlineStart:8, width:80, padding:'6px 8px', borderRadius:8, border:'1px solid #d0d7de' }} /></label>
            </div>
            <div style={{ fontSize:11, opacity:0.6 }}>Ramp Mode: {rampMode}
              <div style={{ marginTop:6, display:'flex', gap:6 }}>
                {['suggested','custom'].map(m => <button key={m} onClick={()=> handleRampModeChange(m as any)} style={{ padding:'4px 10px', fontSize:11, borderRadius:8, border: rampMode===m? '1px solid '+ui.accent:'1px solid #d0d7de', background: rampMode===m? '#eef5ff':'#fff', cursor:'pointer' }}>{m}</button>)}
              </div>
            </div>
          </section>
          <section style={{ background: ui.panelBg, borderRadius: ui.radiusLg, boxShadow: ui.shadow, padding:'20px 22px', border: ui.subtleBorder }}>
            <h3 style={{ margin:'0 0 12px', fontSize:16 }}>Ramp Preview</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:24 }}>
              {(() => {
                // Use the shared deriveSemanticRoles logic from ContextualVisualization to guarantee semantic parity.
                // To avoid import cycles, replicate the minimal deterministic logic here in sync with that source.
                const deriveRoles = (stepsCount:number, negCount:number) => {
                  const positives = stepsCount;
                  const baseIndex = positives - 1;
                  const roleByIndex: string[] = new Array(Math.max(positives,0)).fill('body');
                  if (positives >= 1) roleByIndex[0] = baseIndex === 0 ? 'body' : 'display';
                  let cursor = 1;
                  const headingOrder = ['h1','h2','h3'];
                  for (const h of headingOrder) {
                    if (cursor >= baseIndex) break;
                    if (positives > cursor) { roleByIndex[cursor] = h; cursor++; }
                  }
                  if (positives >= 6 && cursor < baseIndex) {
                    roleByIndex[cursor] = 'subtitle';
                    cursor++;
                  }
                  const out: { index:number; role:string }[] = [];
                  for (let i=0;i<positives;i++) out.push({ index:i, role: roleByIndex[i] });
                  for (let ni=0; ni<negCount; ni++) {
                    const idx = positives + ni;
                    const negRole = ni === 0 ? 'caption' : (ni === 1 ? 'footnote' : 'footnote');
                    out.push({ index: idx, role: negRole });
                  }
                  return out;
                };
                const roles = deriveRoles(steps, negativeSteps);
                return customRamp.map((size, i) => {
                  const semantic = roles[i]?.role || 'body';
                  // Human-readable label: keep headings as H1..H3, display capitalized, subtitle capitalized, bodies enumerated.
                  let label: string;
                  if (semantic === 'display') label = 'Display';
                  else if (/^h[1-3]$/.test(semantic)) label = semantic.toUpperCase();
                  else if (semantic === 'subtitle') label = 'Subtitle';
                  else if (semantic === 'body') {
                    // Count preceding body roles to enumerate
                    const bodyOrdinal = roles.slice(0, i+1).filter(r => r.role === 'body').length;
                    label = `Body ${bodyOrdinal}`;
                  } else if (semantic === 'caption') label = 'Caption';
                  else if (semantic === 'footnote') label = 'Footnote';
                  else label = semantic;
                  const lineHeight = +(size * 1.15).toFixed(2);
                  // Weight strategy mirrors contextual usage heuristic
                  const weight: number = semantic === 'display' || semantic === 'h1' ? 700 : (semantic === 'h2' || semantic === 'h3' ? 600 : 400);
                  let weightName: string;
                  switch (weight) {
                    case 700: weightName = 'Bold'; break;
                    case 600: weightName = 'SemiBold'; break;
                    case 400: default: weightName = 'Regular'; break;
                  }
                  const dragging = activeDragSemantic === semantic;
                  return (
                    <div
                      key={i}
                      style={{
                        display:'flex', flexDirection:'column', gap:6,
                        border: dragging ? '1px solid '+ui.accent : '1px solid transparent',
                        borderRadius:8,
                        padding: dragging ? '4px 6px' : '4px 6px'
                      }}
                      draggable
                      onDragStart={e => {
                        e.dataTransfer.setData('text/x-semantic-role', semantic);
                        e.dataTransfer.effectAllowed='copy';
                        setActiveDragSemantic(semantic);
                        // Provide a minimal drag image showing only the semantic token name
                        try {
                          const ghost = document.createElement('div');
                          ghost.textContent = semantic; // only role name
                          ghost.style.position = 'fixed';
                          ghost.style.top = '-200px';
                          ghost.style.left = '-200px';
                          ghost.style.padding = '4px 8px';
                          ghost.style.fontSize = '12px';
                          ghost.style.fontFamily = ui.mono;
                          ghost.style.fontWeight = '600';
                          ghost.style.color = '#fff';
                          ghost.style.background = '#2563eb';
                          ghost.style.border = '1px solid #1d4ed8';
                          ghost.style.borderRadius = '6px';
                          ghost.style.boxShadow = '0 2px 6px rgba(0,0,0,0.25)';
                          document.body.appendChild(ghost);
                          e.dataTransfer.setDragImage(ghost, 0, 0);
                          // Cleanup after a tick (Firefox may need longer; fallback on dragend already clears state)
                          setTimeout(()=> { if (ghost.parentNode) ghost.parentNode.removeChild(ghost); }, 1200);
                        } catch { /* no-op if setDragImage unsupported */ }
                      }}
                      onDragEnd={()=> setActiveDragSemantic(s => s === semantic ? null : s)}
                      title={`Drag to apply semantic: ${semantic}`}
                      data-semantic-token={semantic}
                    >
                      <div style={{ fontSize:10, letterSpacing:0.5, fontWeight:600, textTransform:'uppercase', opacity:0.65, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                        <span>{label} • {size}px • LH {lineHeight}px • Wt {weight} ({weightName})</span>
                        <span style={{ fontSize:9, background:'#f1f5f9', padding:'2px 4px', borderRadius:4, fontFamily:ui.mono }}>{semantic}</span>
                      </div>
                      <div style={{ fontSize:size, lineHeight:1.15, fontWeight: weight, cursor:'grab', userSelect:'none' }} aria-label={`Sample for ${semantic}`}>Lorem Ipsum</div>
                    </div>
                  );
                });
              })()}
            </div>
          </section>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:32 }}>
          {/* Contextual Visualization always visible */}
          <ContextualVisualization
            context={effectiveContext}
            platform={effectivePlatform}
            density={density}
            suggestedRamp={suggestedRamp}
            customRamp={customRamp}
            originalCustomRamp={customRamp}
            overrideMap={{}}
            rampMode={rampMode}
            onRampModeChange={setRampMode}
            steps={steps}
            negativeSteps={negativeSteps}
            ratio={ratio}
            // Provide suggested spacing tokens so preview spacing matches what
            // the Spacing Workbench will show in its initial suggested mode.
            spacingTokens={suggestedSpacingTokens}
            activeDragSemantic={activeDragSemantic}
          />
        </div>
      </main>
    </div>
  );
};
