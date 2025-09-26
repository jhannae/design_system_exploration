import type { ScenarioProps } from './types';

export function CodeEditorScenario(props: ScenarioProps) {
  const { density, spacingMap, spacingTokens, resolveSize, typographic } = props as any;
  const h2 = resolveSize('h2');
  const body = resolveSize('body');
  const caption = resolveSize('caption');
  const code = `function harmonicSize(step, base, ratio) {\n  return +(base * Math.pow(ratio, step)).toFixed(3);\n}\n\nconst roles = ['display','h1','h2','h3','body'];\nexport function buildRamp(base, ratio) {\n  return roles.map((_,i)=> harmonicSize(roles.length-1-i, base, ratio));\n}`;
  const width = (props as any).width as number;
  const stack = width < 900;
  const baseTokenVal = (spacingTokens?.find((t: any)=>t.id==='space.base')?.value) || Math.round((spacingMap.sm + spacingMap.md)/2);
  const estRatio = (()=> { const v=[spacingMap.xs, spacingMap.sm, spacingMap.md, spacingMap.lg]; if (v.some((x:number)=>!x)) return 1.25; const r1=v[1]/v[0], r2=v[2]/v[1], r3=v[3]/v[2]; return +(Math.pow(r1*r2*r3,1/3).toFixed(3)); })();
  const buildSpacingDynamics = (props as any).buildSpacingDynamics;
  const dyn = buildSpacingDynamics({ baseToken: baseTokenVal, estRatio, density });
  const outerPad = stack ? Math.round(dyn.threadGap * 0.65) : Math.round(dyn.threadGap * 0.85);
  const colGap = stack ? Math.round(dyn.itemGap * 0.9) : Math.round(dyn.threadGap * 0.55);
  const explorerGap = stack ? Math.round(dyn.itemGap * 0.75) : Math.max(4, Math.round(dyn.itemGap * 0.5));
  const explorerItemPadY = Math.max(3, Math.round(dyn.padY * 0.75));
  const explorerItemPadX = Math.max(6, Math.round(dyn.padX * 0.55));
  const explorerItemPad = `${explorerItemPadY}px ${explorerItemPadX}px`;
  const prePad = stack ? Math.round(dyn.padY * 1.2) : Math.round(dyn.padY * 1.6);
  const statusBarMarginTop = Math.round(dyn.itemGap * 0.8);
  const statusBarGap = Math.round(dyn.itemGap * 0.9);
  return (
    <div style={{ display:'flex', flexDirection: stack? 'column':'row', height:'100%', padding: outerPad, gap: colGap }}>
      <div style={{ flex: stack? '0 0 auto':'0 0 260px', display:'flex', flexDirection:'column', gap: explorerGap, background: stack? '#f7f8fa':'transparent', border: stack? '1px solid #e2e5e8':'none', borderRadius: stack? 8: 0, padding: stack? `${spacingMap.sm}px ${spacingMap.md}px`: 0 }}>
        {typographic(<div style={{ fontWeight:600, marginBottom:4 }}>Project Explorer</div>, h2, Math.round(h2*1.1))}
        <div style={{ display:'flex', flexDirection: stack? 'row':'column', flexWrap:'wrap', gap: stack? spacingMap.sm: Math.max(4, Math.round(spacingMap.xs * 0.75)) }}>
          {['src','components','hooks','utils','theme'].map(f=> typographic(<div key={f} style={{ padding: explorerItemPad, borderRadius:4, background:'#f3f4f6' }}>{f}</div>, body, Math.round(body*1.15)))}
        </div>
      </div>
      <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0 }}>
        {typographic(<div style={{ fontWeight:600, marginBottom:8, display:'flex', justifyContent:'space-between', alignItems:'center' }}><span>rampEngine.ts</span><span style={{ opacity:0.6, fontWeight:400 }}>{!stack && 'main • master'}</span></div>, h2, Math.round(h2*1.1))}
        <pre style={{ flex:1, margin:0, background:'#1e1e1e', color:'#dcdcdc', padding: prePad, borderRadius:8, overflow:'auto', fontFamily:'ui-monospace,monospace', fontSize:12 }}>
          {code.split('\n').map((l,i)=> typographic(<div key={i} style={{ whiteSpace:'pre' }}>{l}</div>, body, Math.round(body*1.1)))}
        </pre>
        {typographic(<div style={{ opacity:0.65, marginTop: statusBarMarginTop, display:'flex', gap: statusBarGap, flexWrap:'wrap' }}><span>UTF-8</span><span>LF</span><span>52 lines</span><span>{stack? 'Inline explorer' : 'Explorer panel'}</span></div>, caption, Math.round(caption*1.05))}
      </div>
    </div>
  );
}

export default CodeEditorScenario;
