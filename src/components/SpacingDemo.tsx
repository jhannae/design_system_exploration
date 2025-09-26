import React, { useState, useMemo, useEffect, useRef } from 'react';
import { generateSpacingLattice, debugSpacing } from '../utils/spacingLattice';
import { Button, Input, Dropdown, Option, makeStyles, shorthands, Switch, Title3 } from '@fluentui/react-components';

const useStyles = makeStyles({
  panel: {
    ...shorthands.padding('20px'),
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    maxWidth: '420px'
  },
  layout: {
    display: 'flex',
    flexDirection: 'row',
    gap: '40px',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    padding: '32px clamp(16px,3vw,48px)',
  },
  tokensGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill,minmax(120px,1fr))',
    gap: '16px',
    flex: 1,
    alignItems: 'flex-start'
  },
  tokenCard: {
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '12px'
  },
  sampleBlock: {
    background: '#33415510',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    overflow: 'hidden'
  }
});

const scenarios = ['Dashboard','Chat','Spreadsheet','Marketing Landing','Default'];
const platforms = ['Web/Desktop','Tablet','Mobile'];
const densities = ['compact','standard','comfortable'] as const;

export const SpacingDemo: React.FC = () => {
  const styles = useStyles();
  const [scenario, setScenario] = useState('Dashboard');
  const [platform, setPlatform] = useState('Web/Desktop');
  const [density, setDensity] = useState<'compact'|'standard'|'comfortable'>('standard');
  const [baseSpace, setBaseSpace] = useState(8);
  const [ratio, setRatio] = useState(1.25);
  const [microSteps, setMicroSteps] = useState(2);
  const [positiveSteps, setPositiveSteps] = useState(5);
  // Dirty flags track user manual overrides so scenario/platform changes won't overwrite intent
  const [baseDirty, setBaseDirty] = useState(false);
  const [ratioDirty, setRatioDirty] = useState(false);
  const [microDirty, setMicroDirty] = useState(false);
  const [positiveDirty, setPositiveDirty] = useState(false);
  const lastContextRef = useRef({ scenario, platform, density });
  const [snap, setSnap] = useState(2);
  const [fluid, setFluid] = useState(true);
  const [fluidMinVw, setFluidMinVw] = useState(640);
  const [fluidMaxVw, setFluidMaxVw] = useState(1440);
  const [fluidGain, setFluidGain] = useState(0.18);
  const [viewportWidth, setViewportWidth] = useState(1280);
  const [showRaw, setShowRaw] = useState(false);

  // Scenario-driven suggestion model (lightweight heuristic; can be refined later or AI-driven)
  const suggestions = useMemo(() => {
    // Base suggestions before platform & density adjustments
    // Philosophy: scenario chooses expressive vs compact; platform/density modulate base size only.
    let sug = { baseSpace: 8, ratio: 1.25, microSteps: 2, positiveSteps: 5 };
    switch (scenario) {
      case 'Dashboard': // denser; fewer outward tiers
        sug = { baseSpace: 8, ratio: 1.22, microSteps: 2, positiveSteps: 4 }; break;
      case 'Chat':
        sug = { baseSpace: 8, ratio: 1.22, microSteps: 2, positiveSteps: 5 }; break;
      case 'Spreadsheet': // very dense
        sug = { baseSpace: 6, ratio: 1.18, microSteps: 2, positiveSteps: 4 }; break;
      case 'Marketing Landing': // expressive spacing
        sug = { baseSpace: 10, ratio: 1.28, microSteps: 1, positiveSteps: 6 }; break;
      default:
        sug = { baseSpace: 8, ratio: 1.25, microSteps: 2, positiveSteps: 5 }; break;
    }
    // Platform influence (mobile often needs slightly smaller base to save vertical space)
    if (platform === 'Mobile') {
      sug.baseSpace = Math.max(6, Math.round(sug.baseSpace * 0.9));
      // Keep ratio same; optional future tweak
    } else if (platform === 'Tablet') {
      sug.baseSpace = Math.round(sug.baseSpace * 0.95);
    }
    // Density influence
    if (density === 'compact') {
      sug.baseSpace = Math.round(sug.baseSpace * 0.9);
      sug.ratio = +(sug.ratio * 0.97).toFixed(2);
    } else if (density === 'comfortable') {
      sug.baseSpace = Math.round(sug.baseSpace * 1.1);
      sug.ratio = +(sug.ratio * 1.02).toFixed(2);
    }
    return sug;
  }, [scenario, platform, density]);

  // Auto-apply new suggestions ONLY for fields not manually overridden.
  useEffect(() => {
    const ctxChanged = scenario !== lastContextRef.current.scenario || platform !== lastContextRef.current.platform || density !== lastContextRef.current.density;
    if (ctxChanged) {
      if (!baseDirty) setBaseSpace(suggestions.baseSpace);
      if (!ratioDirty) setRatio(suggestions.ratio);
      if (!microDirty) setMicroSteps(suggestions.microSteps);
      if (!positiveDirty) setPositiveSteps(suggestions.positiveSteps);
      lastContextRef.current = { scenario, platform, density };
    }
  }, [scenario, platform, density, suggestions, baseDirty, ratioDirty, microDirty, positiveDirty]);

  const resetAll = () => {
    setBaseSpace(suggestions.baseSpace); setBaseDirty(false);
    setRatio(suggestions.ratio); setRatioDirty(false);
    setMicroSteps(suggestions.microSteps); setMicroDirty(false);
    setPositiveSteps(suggestions.positiveSteps); setPositiveDirty(false);
  };

  const result = useMemo(()=> generateSpacingLattice({ scenario, platform, density, viewportWidth }, { baseSpace, ratio, microSteps, positiveSteps, snap, fluid, fluidMinVw, fluidMaxVw, fluidGain }), [scenario, platform, density, viewportWidth, baseSpace, ratio, microSteps, positiveSteps, snap, fluid, fluidMinVw, fluidMaxVw, fluidGain]);

  return (
    <div className={styles.layout}>
      <div className={styles.panel}>
        <Title3>Spacing Lattice</Title3>
        <Dropdown value={scenario} onOptionSelect={(_,d)=> setScenario(d.optionText||scenario)} placeholder="Scenario">
          {scenarios.map(s=> <Option key={s}>{s}</Option>)}
        </Dropdown>
        <Dropdown value={platform} onOptionSelect={(_,d)=> setPlatform(d.optionText||platform)} placeholder="Platform">
          {platforms.map(p=> <Option key={p}>{p}</Option>)}
        </Dropdown>
        <Dropdown value={density} onOptionSelect={(_,d)=> setDensity((d.optionText as any)||density)} placeholder="Density">
          {densities.map(d=> <Option key={d}>{d}</Option>)}
        </Dropdown>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(110px,1fr))', gap:12 }}>
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Base <span style={{ fontSize:10, fontWeight:500, opacity:0.6 }}>suggested {suggestions.baseSpace}{baseDirty && baseSpace!==suggestions.baseSpace ? ' • custom' : ''}</span>
            <Input type='number' value={baseSpace.toString()} onChange={e=> { setBaseSpace(Number(e.target.value)||0); setBaseDirty(true); }} />
          </label>
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Ratio <span style={{ fontSize:10, fontWeight:500, opacity:0.6 }}>suggested {suggestions.ratio}{ratioDirty && ratio!==suggestions.ratio ? ' • custom' : ''}</span>
            <Input type='number' step={0.01} value={ratio.toString()} onChange={e=> { setRatio(Number(e.target.value)||1); setRatioDirty(true); }} />
          </label>
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Micro <span style={{ fontSize:10, fontWeight:500, opacity:0.6 }}>suggested {suggestions.microSteps}{microDirty && microSteps!==suggestions.microSteps ? ' • custom' : ''}</span>
            <Input type='number' value={microSteps.toString()} onChange={e=> { setMicroSteps(Number(e.target.value)||0); setMicroDirty(true); }} />
          </label>
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Positive <span style={{ fontSize:10, fontWeight:500, opacity:0.6 }}>suggested {suggestions.positiveSteps}{positiveDirty && positiveSteps!==suggestions.positiveSteps ? ' • custom' : ''}</span>
            <Input type='number' value={positiveSteps.toString()} onChange={e=> { setPositiveSteps(Number(e.target.value)||0); setPositiveDirty(true); }} />
          </label>
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Snap
            <Input type='number' value={snap.toString()} onChange={e=> setSnap(Number(e.target.value)||0)} />
          </label>
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Fluid Gain
            <Input type='number' step={0.01} value={fluidGain.toString()} onChange={e=> setFluidGain(Number(e.target.value)||0)} />
          </label>
        </div>
        <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
          <Button size='small' appearance='secondary' onClick={resetAll} disabled={!(baseDirty||ratioDirty||microDirty||positiveDirty)}>Reset to Suggested</Button>
        </div>
        <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
          <Switch checked={fluid} label="Fluid" onChange={(_,d)=> setFluid(!!d.checked)} />
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Min VW
            <Input type='number' value={fluidMinVw.toString()} disabled={!fluid} onChange={e=> setFluidMinVw(Number(e.target.value)||0)} />
          </label>
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Max VW
            <Input type='number' value={fluidMaxVw.toString()} disabled={!fluid} onChange={e=> setFluidMaxVw(Number(e.target.value)||0)} />
          </label>
          <label style={{ display:'flex', flexDirection:'column', gap:4 }}>Viewport
            <Input type='number' value={viewportWidth.toString()} onChange={e=> setViewportWidth(Number(e.target.value)||0)} />
          </label>
        </div>
        <Switch checked={showRaw} label="Show Raw Values" onChange={(_,d)=> setShowRaw(!!d.checked)} />
        <Button appearance='secondary' onClick={()=> console.log(debugSpacing(result))}>Log Table</Button>
      </div>
      <div style={{ flex:1, display:'flex', flexDirection:'column', gap:28 }}>
        <div style={{ fontSize:12, opacity:0.6 }}>Viewport Width (interactive simulation not tied to window resize—manual input drives fluid expansion.)</div>
        <div className={styles.tokensGrid}>
          {result.tokens.map(t=> (
            <div key={t.id} className={styles.tokenCard}>
              <div style={{ fontWeight:600 }}>{t.id}</div>
              <div>{t.value}px {t.fluidApplied && <span style={{ color:'#0369a1' }}>• fluid</span>}</div>
              {showRaw && t.snappedFrom && <div style={{ fontSize:11, opacity:0.6 }}>raw→snap {t.snappedFrom.toFixed(2)}</div>}
              {t.contextAdjustments && <div style={{ fontSize:10, color:'#475569' }}>{t.contextAdjustments.join(', ')}</div>}
            </div>
          ))}
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(240px,1fr))', gap:20 }}>
          <div>
            <h4 style={{ margin:'0 0 8px', fontSize:14 }}>Stack Spacing Preview</h4>
            <div className={styles.sampleBlock}>
              {result.tokens.filter(t=> t.index >=0).slice(0,5).map(t=> (
                <div key={t.id} style={{ padding:12, borderBottom:'1px solid #e2e8f0', display:'flex', flexDirection:'column', gap:t.value }}>
                  <div style={{ fontSize:12, opacity:0.7 }}>gap {t.id} ({t.value}px)</div>
                  <div style={{ background:'#33415515', padding:t.value/2, borderRadius:6 }}>Block A</div>
                  <div style={{ background:'#33415525', padding:t.value/2, borderRadius:6 }}>Block B</div>
                  <div style={{ background:'#33415535', padding:t.value/2, borderRadius:6 }}>Block C</div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ margin:'0 0 8px', fontSize:14 }}>Micro / Base Ladder</h4>
            <div className={styles.sampleBlock}>
              {result.tokens.filter(t=> t.index <=0).map(t=> (
                <div key={t.id} style={{ padding:'10px 12px', borderBottom:'1px solid #e2e8f0', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
                  <span style={{ fontSize:11, opacity:0.75 }}>{t.id}</span>
                  <div style={{ display:'flex', gap:4 }}>
                    <div style={{ width:t.value, height:6, background:'#0f172a', borderRadius:3 }} />
                  </div>
                  <span style={{ fontSize:11 }}>{t.value}px</span>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 style={{ margin:'0 0 8px', fontSize:14 }}>Outward Ladder</h4>
            <div className={styles.sampleBlock}>
              {result.tokens.filter(t=> t.index >0).map(t=> (
                <div key={t.id} style={{ padding:'10px 12px', borderBottom:'1px solid #e2e8f0', display:'flex', alignItems:'center', gap:12 }}>
                  <span style={{ fontSize:11, width:70 }}>{t.id}</span>
                  <div style={{ flex:1, height:8, background:'linear-gradient(to right,#94a3b8,#334155)', position:'relative', borderRadius:4 }}>
                    <div style={{ position:'absolute', left:0, top:0, bottom:0, width:t.value, background:'#0f172a', borderRadius:4 }} />
                  </div>
                  <span style={{ fontSize:11 }}>{t.value}px</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ fontSize:11, opacity:0.6 }}>All values generated: base {baseSpace}px (sugg {suggestions.baseSpace}), ratio {ratio} (sugg {suggestions.ratio}), scenario {scenario}, platform {platform}, density {density}. Fluid {fluid ? `gain ${Math.round(fluidGain*100)}% between ${fluidMinVw}-${fluidMaxVw}px` : 'off'}.</div>
      </div>
    </div>
  );
};

export default SpacingDemo;
