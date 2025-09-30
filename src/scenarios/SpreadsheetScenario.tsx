import type { ScenarioProps } from './types';
import { useState } from 'react';

// Extracted from renderSpreadsheet in ContextualVisualization
export function SpreadsheetScenario(props: ScenarioProps) {
  const { density, spacingMap, spacingTokens, resolveSize, resolveLineHeight, typographic, safeText, buildSpacingDynamics, isRTL, semanticMapping, onRemapRole, getSemanticSize } = props as any;
  const mapSize = (logicalId:string, fallback:string) => {
    if (getSemanticSize) return getSemanticSize(logicalId, fallback);
    const semantic = (semanticMapping && semanticMapping[logicalId]) || fallback;
    const size = resolveSize(semantic);
    const lineHeight = resolveLineHeight(semantic, size);
    return { size, lineHeight, semantic };
  };
  const { size: h2, lineHeight: h2LH } = mapSize('spreadsheet.title','h2');
  const { size: body, lineHeight: bodyLH } = mapSize('spreadsheet.table.cell','body');
  const { size: caption, lineHeight: captionLH } = mapSize('spreadsheet.fx.label','caption');
  const baseRows = [
    { category: 'Revenue', q1: 182500, q2: 191200, q3: 205400, q4: 219100, forecast: 824000, prior: 760300, note: 'Seasonal uplift in Q4 driven by promos.' },
    { category: 'COGS', q1: 72500, q2: 74400, q3: 78100, q4: 81200, forecast: 306200, prior: 295400, note: 'Input costs stabilized.' },
    { category: 'Gross Profit', q1: 110000, q2: 116800, q3: 127300, q4: 137900, forecast: 517800, prior: 464900, note: 'Margin expansion via mix.' },
    { category: 'Operating Expense', q1: 68500, q2: 70200, q3: 71400, q4: 74200, forecast: 284300, prior: 271600, note: 'Headcount leveling.' },
    { category: 'Operating Income', q1: 41500, q2: 46600, q3: 55900, q4: 63700, forecast: 233500, prior: 193300, note: 'Efficiency + top line.' },
    { category: 'R&D', q1: 24500, q2: 24800, q3: 25000, q4: 25900, forecast: 100200, prior: 97600, note: 'Strategic reinvestment.' },
    { category: 'Sales & Marketing', q1: 26500, q2: 27200, q3: 27600, q4: 28100, forecast: 109400, prior: 103800, note: 'Brand spend calibrated.' },
    { category: 'G&A', q1: 17500, q2: 18200, q3: 18800, q4: 20200, forecast: 74500, prior: 70200, note: 'Inflation & compliance.' },
    { category: 'Net Income', q1: 27800, q2: 32100, q3: 40100, q4: 45800, forecast: 145600, prior: 118400, note: 'Sustained leverage.' }
  ];
  const rows = density==='compact' ? baseRows.slice(0,7) : density==='comfortable' ? [...baseRows, { category: 'EBITDA Margin %', q1: 0.23, q2: 0.24, q3: 0.26, q4: 0.27, forecast: 0.25, prior: 0.22, note: 'Improving operating efficiency.' }] : baseRows;
  const withDerived = rows.map(r => {
    const ytd = r.q1 + r.q2 + r.q3 + r.q4;
    const growth = (r.prior ? (ytd - r.prior) / r.prior : 0);
    const variance = r.forecast ? ytd - r.forecast : 0;
    return { ...r, ytd, growth, variance };
  });
  const showForecast = density !== 'compact';
  const showPrior = density === 'comfortable';
  const showVariance = density !== 'compact';
  const showGrowth = density !== 'compact';
  const showNote = density === 'comfortable';
  const numberFormat = (v:number, isPct=false) => isPct ? (v*100).toFixed(1)+'%' : v.toLocaleString();
  const varianceColor = (v:number) => v===0? 'inherit' : v>0? '#166534':'#9f1239';
  const baseTokenVal_sheet = (spacingTokens?.find((t: any) => t.id === 'space.base')?.value) || Math.round((spacingMap.sm + spacingMap.md) / 2);
  const estRatio_sheet = (() => {
    const vals = [spacingMap.xs, spacingMap.sm, spacingMap.md, spacingMap.lg];
    if (vals.some(v => !v)) return 1.25;
    const r1 = vals[1]/vals[0]; const r2 = vals[2]/vals[1]; const r3 = vals[3]/vals[2];
    return +(Math.pow(r1*r2*r3,1/3).toFixed(3));
  })();
  const dynSheet = buildSpacingDynamics({ baseToken: baseTokenVal_sheet, estRatio: estRatio_sheet, density: density as any });
  const outerPad = Math.round(dynSheet.threadGap * (density==='compact'? 0.55 : density==='comfortable'? 0.8 : 0.7));
  const titleMarginBottom = Math.round(dynSheet.threadGap * (density==='comfortable'? 0.85 : 0.65));
  const fxBarGap = Math.max(4, Math.round(dynSheet.itemGap * 0.75));
  const fxBarMarginBottom = Math.round(dynSheet.itemGap * 0.9);
  const fxBarPadY = Math.max(4, Math.round(dynSheet.padY * 0.85));
  const fxBarPadX = Math.max(6, Math.round(dynSheet.padX * 0.65));
  const tableRadius = Math.max(6, Math.round(baseTokenVal_sheet * 0.9));
  const cellPadY = Math.max(2, Math.round(dynSheet.padY * (density==='compact'? 0.65 : density==='comfortable'? 1.0 : 0.85)));
  const cellPadX = Math.max(6, Math.round(dynSheet.padX * (density==='compact'? 0.55 : density==='comfortable'? 0.9 : 0.75)));
  const cellPad = `${cellPadY}px ${cellPadX}px`;
  const headPadY = Math.max(4, Math.round(dynSheet.padY * (density==='compact'? 0.8 : density==='comfortable'? 1.05 : 0.95)));
  const headPadX = Math.max(6, Math.round(dynSheet.padX * (density==='compact'? 0.6 : density==='comfortable'? 1.0 : 0.85)));
  const headPad = `${headPadY}px ${headPadX}px`;
  const summary = withDerived.reduce((acc:any,r:any)=> ({
    q1: acc.q1 + r.q1,
    q2: acc.q2 + r.q2,
    q3: acc.q3 + r.q3,
    q4: acc.q4 + r.q4,
    forecast: acc.forecast + (r.forecast||0),
    prior: acc.prior + (r.prior||0),
    ytd: acc.ytd + r.ytd,
    variance: acc.variance + r.variance
  }), { q1:0,q2:0,q3:0,q4:0,forecast:0,prior:0,ytd:0,variance:0 });
  const [dragHoverId, setDragHoverId] = useState<string|null>(null);
  const dragEnter = (id:string)=> setDragHoverId(id);
  const dragLeave = (id:string)=> setDragHoverId(prev=> prev===id? null: prev);
  const dragStyle = (id:string): React.CSSProperties | undefined => {
    if (!dragHoverId) return undefined;
    if (dragHoverId === id) return { outline:'1.5px solid #2563eb', outlineOffset:2, background:'rgba(37,99,235,0.05)' };
    return { opacity:0.3, transition:'opacity 120ms' };
  };
  const dnd = (logicalId:string) => ({
    onDragEnter:(e:any)=>{ e.preventDefault(); dragEnter(logicalId); },
    onDragLeave:()=> dragLeave(logicalId),
    onDragOver:(e:any)=>{ e.preventDefault(); },
    onDrop:(e:any)=>{ e.preventDefault(); const role=e.dataTransfer.getData('text/x-semantic-role'); if(role&&onRemapRole) onRemapRole(logicalId, role); dragLeave(logicalId); },
    'data-logical': logicalId,
    style: dragStyle(logicalId)
  });
  return (
    <div style={{ padding: outerPad }}>
      <div {...dnd('spreadsheet.title')}>
        {typographic(<div style={{ fontWeight:600, marginBottom: titleMarginBottom }}>{safeText('spreadsheet.title')}</div>, h2, h2LH)}
      </div>
      <div style={{ display:'flex', alignItems:'center', gap: fxBarGap, marginBottom: fxBarMarginBottom, background:'#f3f4f6', padding: `${fxBarPadY}px ${fxBarPadX}px`, borderRadius:6 }}>
        <div {...dnd('spreadsheet.fx.label')}>
          {typographic(<span style={{ opacity:0.7 }}>{safeText('spreadsheet.fx')}</span>, caption, captionLH)}
        </div>
        <div {...dnd('spreadsheet.fx.input')} style={{ flex:1 }}>
          {typographic(<input value="=YTD(E3:H3)" readOnly style={{ width:'100%', border:'none', background:'transparent', fontFamily:'monospace' }} />, body, Math.round(body*1.3))}
        </div>
      </div>
      <div style={{ overflow:'auto', border:'1px solid #e2e5e8', borderRadius:tableRadius }}>
        <table style={{ borderCollapse:'separate', borderSpacing:0, width:'100%', minWidth: showNote? 1040 : 880 }}>
          <thead>
            <tr>
              <th {...dnd('spreadsheet.table.head')} style={{ background:'#f8f9fa', position:'sticky', [isRTL? 'right':'left']:0, zIndex:5, top:0, padding: headPad, textAlign:isRTL? 'right':'left', [isRTL? 'borderLeft':'borderRight']:'1px solid #e2e5e8', boxShadow: isRTL? '-4px 0 6px -4px rgba(0,0,0,0.12)':'4px 0 6px -4px rgba(0,0,0,0.12)' }}>{typographic(<span>Category</span>, caption, captionLH)}</th>
              {['Q1','Q2','Q3','Q4','YTD'].map(col => <th key={col} {...dnd('spreadsheet.table.head')} style={{ background:'#f8f9fa', position:'sticky', top:0, padding: headPad }}>{typographic(<span>{col}</span>, caption, captionLH)}</th>)}
              {showForecast && <th {...dnd('spreadsheet.table.head')} style={{ background:'#f8f9fa', position:'sticky', top:0, padding: headPad }}>{typographic(<span>Forecast</span>, caption, captionLH)}</th>}
              {showPrior && <th {...dnd('spreadsheet.table.head')} style={{ background:'#f8f9fa', position:'sticky', top:0, padding: headPad }}>{typographic(<span>Prior</span>, caption, captionLH)}</th>}
              {showGrowth && <th {...dnd('spreadsheet.table.head')} style={{ background:'#f8f9fa', position:'sticky', top:0, padding: headPad }}>{typographic(<span>Growth %</span>, caption, captionLH)}</th>}
              {showVariance && <th {...dnd('spreadsheet.table.head')} style={{ background:'#f8f9fa', position:'sticky', top:0, padding: headPad }}>{typographic(<span>Variance</span>, caption, captionLH)}</th>}
              {showNote && <th {...dnd('spreadsheet.table.head')} style={{ background:'#f8f9fa', position:'sticky', top:0, padding: headPad, textAlign:'left' }}>{typographic(<span>Note</span>, caption, captionLH)}</th>}
            </tr>
          </thead>
          <tbody>
            {withDerived.map((r:any,i:number)=> (
              <tr key={i} style={{ background: i%2? '#fcfcfd':'#ffffff' }}>
                <th {...dnd('spreadsheet.table.cell')} style={{ position:'sticky', [isRTL? 'right':'left']:0, zIndex:3, background: i%2? '#fcfcfd':'#ffffff', textAlign:isRTL? 'right':'left', padding: cellPad, fontWeight:500, [isRTL? 'borderLeft':'borderRight']:'1px solid #e2e5e8', boxShadow: isRTL? '-2px 0 4px -2px rgba(0,0,0,0.08)':'2px 0 4px -2px rgba(0,0,0,0.08)' }}>{typographic(<span>{r.category}</span>, body, bodyLH)}</th>
                <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat(r.q1)}</span>, body, Math.round(body*1.1))}</td>
                <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat(r.q2)}</span>, body, Math.round(body*1.1))}</td>
                <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat(r.q3)}</span>, body, Math.round(body*1.1))}</td>
                <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat(r.q4)}</span>, body, Math.round(body*1.1))}</td>
                <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right', fontWeight:500 }}>{typographic(<span>{numberFormat(r.ytd)}</span>, body, Math.round(body*1.15))}</td>
                {showForecast && <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat(r.forecast)}</span>, body, Math.round(body*1.1))}</td>}
                {showPrior && <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat(r.prior)}</span>, body, Math.round(body*1.1))}</td>}
                {showGrowth && <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right', color: varianceColor(r.growth) }}>{typographic(<span>{numberFormat(r.growth, true)}</span>, body, Math.round(body*1.05))}</td>}
                {showVariance && <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right', color: varianceColor(r.variance) }}>{typographic(<span>{numberFormat(r.variance)}</span>, body, Math.round(body*1.05))}</td>}
                {showNote && <td {...dnd('spreadsheet.table.note')} style={{ padding: cellPad, textAlign:'left', maxWidth: 240 }}>{typographic(<span style={{ opacity:0.75 }}>{r.note}</span>, caption, Math.round(caption*1.05))}</td>}
              </tr>
            ))}
            {density!=='compact' && (
              <tr style={{ background:'#f1f5f9' }}>
                <th {...dnd('spreadsheet.table.cell')} style={{ position:'sticky', [isRTL? 'right':'left']:0, zIndex:4, background:'#f1f5f9', textAlign:isRTL? 'right':'left', padding: cellPad, fontWeight:600, [isRTL? 'borderLeft':'borderRight']:'1px solid #e2e5e8', boxShadow: isRTL? '-2px 0 4px -2px rgba(0,0,0,0.08)':'2px 0 4px -2px rgba(0,0,0,0.08)' }}>{typographic(<span>Total</span>, body, Math.round(body*1.2))}</th>
                {['q1','q2','q3','q4','ytd'].map(k => <td key={k} {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat((summary as any)[k])}</span>, body, Math.round(body*1.05))}</td>)}
                {showForecast && <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat(summary.forecast)}</span>, body, Math.round(body*1.05))}</td>}
                {showPrior && <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right' }}>{typographic(<span>{numberFormat(summary.prior)}</span>, body, Math.round(body*1.05))}</td>}
                {showGrowth && <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right', color: varianceColor((summary.ytd - summary.prior)/(summary.prior||1)) }}>{typographic(<span>{numberFormat((summary.ytd - summary.prior)/(summary.prior||1), true)}</span>, body, Math.round(body*1.0))}</td>}
                {showVariance && <td {...dnd('spreadsheet.table.cell')} style={{ padding: cellPad, textAlign:'right', color: varianceColor(summary.variance) }}>{typographic(<span>{numberFormat(summary.variance)}</span>, body, Math.round(body*1.0))}</td>}
                {showNote && <td style={{ padding: cellPad }} />}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SpreadsheetScenario;
