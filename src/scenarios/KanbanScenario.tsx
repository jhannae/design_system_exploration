import type { ScenarioProps } from './types';
import { useState } from 'react';

export function KanbanScenario(props: ScenarioProps) {
  const { density, spacingMap, spacingTokens, resolveSize, resolveLineHeight, typographic, safeText, tArray, activeLocale, buildSpacingDynamics, semanticMapping, onRemapRole, getSemanticSize } = props as any;
  const mapSize = (logicalId:string, fallback:string) => {
    if (getSemanticSize) return getSemanticSize(logicalId, fallback);
    const semantic = (semanticMapping && semanticMapping[logicalId]) || fallback;
    const size = resolveSize(semantic);
    const lineHeight = resolveLineHeight(semantic, size);
    return { size, lineHeight, semantic };
  };
  const { size: h2, lineHeight: h2LH } = mapSize('kanban.lane.title','h2');
  const { size: body, lineHeight: bodyLH } = mapSize('kanban.card.title','body');
  const { size: caption, lineHeight: captionLH } = mapSize('kanban.card.meta','caption'); // caption currently unused but reserved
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
    <div style={{ padding: boardPad, display:'flex', gap: boardGap, overflow:'auto' }}>
      {lanes.map((lane: string, li: number)=> (
        <div key={lane} style={{ background:'#f7f8fa', padding: lanePad, borderRadius:10, minWidth: density==='compact'? 200 : density==='comfortable'? 260 : 240, display:'flex', flexDirection:'column', gap: laneGap }}>
          <div {...dnd('kanban.lane.title')}>
            {typographic(<div style={{ fontWeight:600 }}>{lane}</div>, h2, h2LH)}
          </div>
          {(() => {
            const base = 4 + (li % 2);
            const count = density==='compact' ? base + 2 : density==='comfortable' ? Math.max(1, base - 1) : base;
            return Array.from({ length: count }).map((_,ci)=> (
              <div key={ci} style={{ background:'#ffffff', padding: `${cardPadY}px ${cardPadX}px ${cardPadY + Math.round(spacingMap.xs*0.4)}px`, border:'1px solid #e2e5e8', borderRadius:6, display:'flex', flexDirection:'column', gap: cardGapInner }}>
                <div {...dnd('kanban.card.title')}>
                  {typographic(<div style={{ fontWeight:500 }}>{safeText('kanban.task')} {li+1}-{ci+1}</div>, body, bodyLH)}
                </div>
                <div {...dnd('kanban.card.meta')}>
                  {typographic(<div style={{ opacity:0.65 }}>{safeText('kanban.owner')} • 2d</div>, caption, captionLH)}
                </div>
              </div>
            ));
          })()}
        </div>
      ))}
    </div>
  );
}

export default KanbanScenario;
