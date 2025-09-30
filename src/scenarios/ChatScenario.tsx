import type { ScenarioProps } from './types';
import { useState } from 'react';

export function ChatScenario(props: ScenarioProps) {
  const { density, spacingMap, spacingTokens, resolveSize, resolveLineHeight, typographic, safeText, tArray, activeLocale, language, styles, semanticMapping, onRemapRole, getSemanticSize } = props;
  const mapSize = (logicalId:string, fallback:string) => {
    if (getSemanticSize) return getSemanticSize(logicalId, fallback);
    const semantic = (semanticMapping && semanticMapping[logicalId]) || fallback;
    const size = resolveSize(semantic);
    const lineHeight = resolveLineHeight(semantic, size);
    return { size, lineHeight, semantic };
  };
  const { size: h1, lineHeight: h1LH } = mapSize('chat.title','h1');
  const { size: body } = mapSize('chat.message.body','body');
  const { size: caption, lineHeight: captionLH } = mapSize('chat.message.meta','caption');
  const baseMsgs: string[] = tArray<string>(activeLocale,'chat.messages');
  const msgs: string[] = density === 'compact'
    ? baseMsgs.slice(0, 6).map(m => m.length > 72 ? m.slice(0, 72) + '…' : m)
    : density === 'comfortable'
      ? [...baseMsgs, ...baseMsgs.slice(0,2).map(m => m + ' ' + m.split(' ').slice(0,5).join(' '))]
      : baseMsgs;

  const baseTokenVal = (
    spacingTokens?.find(t => t.id === 'space.base')?.value ?? Math.round((spacingMap.sm + spacingMap.md) / 2)
  ) || 8;
  const estRatio = (() => {
    const vals = [spacingMap.xs, spacingMap.sm, spacingMap.md, spacingMap.lg].filter(Boolean);
    if (vals.length < 4) return 1.25;
    const r1 = vals[1] / Math.max(1, vals[0]);
    const r2 = vals[2] / Math.max(1, vals[1]);
    const r3 = vals[3] / Math.max(1, vals[2]);
    return +(Math.pow(r1 * r2 * r3, 1 / 3).toFixed(3));
  })();
  const minR = 1.1, maxR = 2.0;
  const ratioT = Math.min(1, Math.max(0, (estRatio - minR) / (maxR - minR)));
  const rawThread = baseTokenVal * (1.15 + ratioT * 1.6);
  const rawBubble = baseTokenVal * (0.60 + ratioT * 1.0);
  const densityAdj = density==='compact'? 0.82 : density==='comfortable'? 1.20 : 1.0;
  const densityAdjBubble = density==='compact'? 0.78 : density==='comfortable'? 1.15 : 1.0;
  const snapEven = (v:number) => { const even = Math.round(v); return even % 2 ? even + 1 : even; };
  const threadGap = snapEven(Math.min(160, Math.max(8, rawThread * densityAdj)));
  const bubbleGap = snapEven(Math.min(96, Math.max(4, rawBubble * densityAdjBubble)));
  const stabilize = (v:number) => { const even = v % 2 ? v + 1 : v; return Math.min(40, Math.max(6, even)); };
  const bubblePadY = stabilize(Math.round(baseTokenVal * (density==='compact'? 0.65 : density==='comfortable' ? 0.9 : 0.78)));
  const bubblePadX = stabilize(Math.round(baseTokenVal * (density==='compact'? 1.10 : density==='comfortable' ? 1.45 : 1.25)));
  const mixBase = density==='compact'? spacingMap.sm : spacingMap.md;
  const mixColGap = Math.round(mixBase * (0.9 + ratioT * 0.35));

  // Drag hover logic (grouped IDs)
  const [dragHoverId, setDragHoverId] = useState<string|null>(null);
  const dragEnter = (id:string)=> setDragHoverId(id);
  const dragLeave = (id:string)=> setDragHoverId(prev=> prev===id? null: prev);
  const dragStyle = (id:string): React.CSSProperties | undefined => {
    if (!dragHoverId) return undefined;
    if (dragHoverId === id) return { outline:'1.5px solid #2563eb', outlineOffset:2, background:'rgba(37,99,235,0.05)' };
    return { opacity:0.28, transition:'opacity 120ms' };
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
    <div className={styles.chatThread} style={{ gap: threadGap, padding: `${spacingMap.lg}px ${spacingMap.xl}px` }}>
      <div {...dnd('chat.title')}>
        {typographic(<div style={{ fontWeight: 600, marginBottom: spacingMap.sm }}>{safeText('chat.title')}</div>, h1, h1LH)}
      </div>
      {msgs.map((msg, i) => (
        <div key={i} style={{ display: 'flex', flexDirection: i % 2 ? 'row-reverse' : 'row', gap: bubbleGap }}>
          <div className={styles.chatMsg} style={{ background: i % 2 ? '#daf0ff' : '#fff', textAlign: language==='Arabic' ? 'right' : undefined, padding: `${bubblePadY}px ${bubblePadX}px` }}>
            <div {...dnd('chat.message.body')}>
              {typographic(<div style={{ lineHeight: 1.45 }}>{msg}</div>, body, Math.round(body * 1.45))}
            </div>
            <div {...dnd('chat.message.meta')}>
              {typographic(<div style={{ opacity: 0.6, marginTop: density==='compact'? spacingMap.xs : spacingMap.sm }}>09:3{i} • {safeText('chat.delivered')}</div>, caption, captionLH)}
            </div>
          </div>
        </div>
      ))}
      <div style={{ marginTop: spacingMap.md, display:'flex', flexDirection:'column', gap: mixColGap }}>
        <div {...dnd('chat.sample.mixed')}>
          {tArray<string>(activeLocale,'chat.mixedSamples').map((m: string, i: number)=> typographic(<div key={i} style={{ opacity:0.8 }}>{m}</div>, body, Math.round(body*1.35)))}
        </div>
      </div>
    </div>
  );
}

export default ChatScenario;
