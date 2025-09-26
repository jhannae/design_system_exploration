import type { ScenarioProps } from './types';

export function KanbanScenario(props: ScenarioProps) {
  const { density, spacingMap, spacingTokens, resolveSize, typographic, safeText, tArray, activeLocale, buildSpacingDynamics } = props as any;
  const h2 = resolveSize('h2');
  const body = resolveSize('body');
  const caption = resolveSize('caption'); // caption currently unused but reserved for future metadata
  const lanes = tArray(activeLocale,'kanban.lanes') as string[];
  const baseTokenVal = (spacingTokens?.find((t:any)=>t.id==='space.base')?.value) || Math.round((spacingMap.sm + spacingMap.md)/2);
  const estRatio = (()=> { const v=[spacingMap.xs, spacingMap.sm, spacingMap.md, spacingMap.lg]; if (v.some((x:number)=>!x)) return 1.25; const r1=v[1]/v[0], r2=v[2]/v[1], r3=v[3]/v[2]; return +(Math.pow(r1*r2*r3,1/3).toFixed(3)); })();
  const dynKan = buildSpacingDynamics({ baseToken: baseTokenVal, estRatio, density });
  const boardPad = Math.round(dynKan.threadGap * (density==='compact'? 0.85 : density==='comfortable'? 1.05 : 0.95));
  const boardGap = Math.round(dynKan.threadGap * (density==='compact'? 0.85 : density==='comfortable'? 1.1 : 1.0));
  const lanePad = Math.max(10, Math.round(dynKan.padY * (density==='compact'? 1.2 : density==='comfortable'? 1.7 : 1.45)));
  const laneGap = Math.round(dynKan.itemGap * (density==='compact'? 0.65 : density==='comfortable'? 1.05 : 0.85));
  const cardPadY = Math.max(4, Math.round(dynKan.padY * (density==='compact'? 0.8 : density==='comfortable'? 1.25 : 1.0)));
  const cardPadX = Math.max(8, Math.round(dynKan.padX * (density==='compact'? 0.75 : density==='comfortable'? 1.3 : 1.05)));
  const cardGapInner = Math.max(4, Math.round(dynKan.itemGap * 0.5));
  return (
    <div style={{ padding: boardPad, display:'flex', gap: boardGap, overflow:'auto' }}>
      {lanes.map((lane: string, li: number)=> (
        <div key={lane} style={{ background:'#f7f8fa', padding: lanePad, borderRadius:10, minWidth: density==='compact'? 200 : density==='comfortable'? 260 : 240, display:'flex', flexDirection:'column', gap: laneGap }}>
          {typographic(<div style={{ fontWeight:600 }}>{lane}</div>, h2, Math.round(h2*1.2))}
          {(() => {
            const base = 4 + (li % 2);
            const count = density==='compact' ? base + 2 : density==='comfortable' ? Math.max(1, base - 1) : base;
            return Array.from({ length: count }).map((_,ci)=> (
              <div key={ci} style={{ background:'#ffffff', padding: `${cardPadY}px ${cardPadX}px ${cardPadY + Math.round(spacingMap.xs*0.4)}px`, border:'1px solid #e2e5e8', borderRadius:6, display:'flex', flexDirection:'column', gap: cardGapInner }}>
                {typographic(<div style={{ fontWeight:500 }}>{safeText('kanban.task')} {li+1}-{ci+1}</div>, body, Math.round(body*1.28))}
                {typographic(<div style={{ opacity:0.65 }}>{safeText('kanban.owner')} • 2d</div>, caption, Math.round(caption*1.08))}
              </div>
            ));
          })()}
        </div>
      ))}
    </div>
  );
}

export default KanbanScenario;
