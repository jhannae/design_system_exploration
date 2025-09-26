import React from 'react';
import { useDesignSystem } from './DesignSystemProvider';
import { ContextualVisualization } from './ContextualVisualization';
import { ErrorBoundary } from './ErrorBoundary';

interface SpacingWorkbenchProps {
  scenario: string;
  platform: string;
  density: string;
  suggestedRamp: number[]; // pass-through typography ramp for preview stability
  customRamp: number[];
  steps: number;
  negativeSteps: number;
  ratio: number;
  fluidEnabled?: boolean;
  minViewport?: number;
  maxViewport?: number;
  easing?: 'linear'|'easeOut'|'easeInOut';
  rampMode?: 'suggested'|'custom'|'compare';
}

export const SpacingWorkbench: React.FC<SpacingWorkbenchProps> = ({ scenario, platform, density, suggestedRamp, customRamp, steps, negativeSteps, ratio, fluidEnabled, minViewport, maxViewport, easing, rampMode='suggested' }) => {
  const { spacing, viewportWidth, setViewportWidth } = useDesignSystem();
  const lattice = spacing.lattice;
  const tokens = lattice?.tokens || [];
  const activeParams = spacing.mode === 'suggested' ? spacing.suggestedParams : spacing.params;


  return (
  <div style={{ display:'grid', gridTemplateColumns:'380px 1fr', gridTemplateRows:'auto 1fr', gap:32, padding:'32px clamp(16px,4vw,56px) 48px', background:'#f5f7fa', minHeight:'100vh' }}>
  {/* Spacing Parameters Panel */}
      <section style={{ gridColumn:'1', gridRow:'1', display:'flex', flexDirection:'column', gap:20, background: 'linear-gradient(180deg,#ffffff,#f8f9fb)', border:'1.5px solid #d0d7de', borderRadius:22, padding:'24px 26px', boxShadow:'0 4px 18px rgba(0,0,0,0.08)' }}>
  <h2 style={{ margin:'0 0 10px', fontSize:22, fontWeight:700, letterSpacing:'0.01em', color:'#1e293b', borderBottom:'1px solid #e2e8f0', paddingBottom:8 }}>Spacing Parameters</h2>
        <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
          <label style={{ fontSize:11, fontWeight:600, letterSpacing:0.5 }}>Base Unit
            <input type="number" value={spacing.params.baseSpace} min={2} step={2} onChange={e=> spacing.setParams({ baseSpace:+e.target.value })} style={{ marginInlineStart:8, width:90, padding:'6px 8px', borderRadius:8, border:'1px solid #d0d7de', fontSize:12 }} />
          </label>
          <div style={{ fontSize:10, opacity:0.65, marginInlineStart:2 }}>Fluid Range: {spacing.params.baseMin}-{spacing.params.baseMax}px • Effective: {Math.round(spacing.params.baseSpace)}px</div>
          <label style={{ fontSize:11, fontWeight:600, letterSpacing:0.5 }}>Steps (Positive)
            <input type="number" value={spacing.params.positiveSteps} min={1} max={10} onChange={e=> spacing.setParams({ positiveSteps:+e.target.value })} style={{ marginInlineStart:8, width:90, padding:'6px 8px', borderRadius:8, border:'1px solid #d0d7de', fontSize:12 }} />
          </label>
          <label style={{ fontSize:11, fontWeight:600, letterSpacing:0.5 }}>Ratio
            <select value={spacing.params.ratio} onChange={e=> spacing.setParams({ ratio:+e.target.value })} style={{ marginInlineStart:8, width:190, padding:'6px 8px', borderRadius:8, border:'1px solid #d0d7de', fontSize:12 }}>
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
          <div style={{ fontSize:10, opacity:0.65, marginInlineStart:2 }}>Fluid Interval: {spacing.params.ratioMin}–{spacing.params.ratioMax} • Effective: {spacing.params.ratio.toFixed(3)}</div>
          <label style={{ fontSize:11, fontWeight:600, letterSpacing:0.5 }}>Negative Steps
            <input type="number" value={spacing.params.microSteps} min={0} max={4} onChange={e=> spacing.setParams({ microSteps:+e.target.value })} style={{ marginInlineStart:8, width:90, padding:'6px 8px', borderRadius:8, border:'1px solid #d0d7de', fontSize:12 }} />
          </label>
        </div>
        <div style={{ fontSize:11, marginTop:4 }}>Ramp Mode: <span style={{ fontWeight:500 }}>{spacing.mode}</span>
          <div style={{ marginTop:8, display:'flex', gap:8 }}>
            {['suggested','custom'].map(m => (
              <button key={m} onClick={()=> spacing.setMode(m as any)} style={{ padding:'6px 14px', fontSize:12, borderRadius:12, border: spacing.mode===m? '1px solid #2563eb':'1px solid #d0d7de', background: spacing.mode===m? '#eef5ff':'#fff', cursor:'pointer', textTransform:'lowercase' }}>{m}</button>
            ))}
          </div>
        </div>
        <div style={{ fontSize:11, padding:'6px 10px', background:'#f1f5f9', borderRadius:8, alignSelf:'flex-start' }}>Density: <strong>{density}</strong> (locked)</div>
      </section>
      {/* Ramp List */}
  <section style={{ gridColumn:'1', gridRow:'2', background:'#fff', border:'1px solid #e2e8f0', borderRadius:16, padding:'18px 20px', display:'flex', flexDirection:'column', gap:16, overflow:'auto', maxHeight:'calc(100vh - 200px)' }}>
        <h3 style={{ margin:0, fontSize:16, fontWeight:600 }}>Spacing Ramp</h3>
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {tokens.map(t => (
            <div key={t.id} style={{ display:'flex', alignItems:'center', gap:12, fontSize:12 }}>
              <div style={{ width:110, fontWeight:600 }}>{t.id.replace('space.','')}</div>
              <div style={{ width:50, textAlign:'right' }}>{t.value}px</div>
              <div style={{ flexGrow:1, position:'relative', height:8, background:'#e2e8f0', borderRadius:4 }}>
                <div style={{ position:'absolute', inset:0, width: Math.min(100, (t.value / (tokens[tokens.length-1]?.value||1))*100)+'%', background:'#2563eb', borderRadius:4 }} />
              </div>
              {t.fluidApplied && <span style={{ fontSize:10, color:'#2563eb' }}>fluid</span>}
            </div>
          ))}
        </div>
      </section>
      {/* Contextual Visualization with live spacing tokens */}
  <section style={{ gridColumn:'2', gridRow:'1 / span 2', background:'#fff', border:'1px solid #e2e8f0', borderRadius:16, padding:'20px 22px 28px', display:'flex', flexDirection:'column', gap:16 }}>
        <div style={{ fontSize:12, fontWeight:600, opacity:0.8 }}>Live Contextual Preview (Spacing + Typography)</div>
        <div style={{ border:'1px solid #e2e8f0', borderRadius:12, background:'#fafafa', padding:12, flexGrow:1, minHeight:0 }}>
          <ErrorBoundary label="ContextualVisualization">
            <ContextualVisualization
            context={scenario}
            platform={platform}
            density={density}
            suggestedRamp={suggestedRamp}
            customRamp={customRamp}
            originalCustomRamp={customRamp}
            overrideMap={{}}
            rampMode={rampMode}
            onRampModeChange={()=>{ /* spacing view keeps rampMode fixed from navigation snapshot */ }}
            steps={steps}
            negativeSteps={negativeSteps}
            ratio={ratio}
            externalViewportWidth={viewportWidth}
            onViewportChange={setViewportWidth}
            spacingBaseMin={activeParams.baseMin}
            spacingBaseMax={activeParams.baseMax}
            spacingRatioMin={activeParams.ratioMin}
            spacingRatioMax={activeParams.ratioMax}
            persistedFluidEnabled={fluidEnabled}
            persistedMinViewport={minViewport}
            persistedMaxViewport={maxViewport}
            persistedEasing={easing}
            spacingTokens={tokens}
            suppressTypeHover
            defaultSpacingOverlay
          />
          </ErrorBoundary>
        </div>
      </section>
    </div>
  );
};

export default SpacingWorkbench;
