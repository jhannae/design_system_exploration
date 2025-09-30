import type { ScenarioProps } from './types';
import { useState } from 'react';

export function EmailScenario(props: ScenarioProps) {
  const { density, spacingMap, spacingTokens, resolveSize, resolveLineHeight, typographic, tArray, activeLocale, safeText, buildSpacingDynamics, semanticMapping, onRemapRole, getSemanticSize } = props as any;
  const { emailSelectedIdx, setEmailSelectedIdx, emailMobileView, setEmailMobileView, emailVeryNarrowRef } = props as any;
  const width = (props as any).width as number;
  // Semantic size resolver (grouped logical IDs)
  const mapSize = (logicalId: string, fallback: string) => {
    if (getSemanticSize) return getSemanticSize(logicalId, fallback);
    const semantic = (semanticMapping && semanticMapping[logicalId]) || fallback;
    const size = resolveSize(semantic);
    const lineHeight = resolveLineHeight(semantic, size);
    return { size, lineHeight, semantic };
  };
  const { size: h2, lineHeight: h2LH } = mapSize('email.sidebar.title','h2');
  const { size: body, lineHeight: bodyLH } = mapSize('email.list.subject','body');
  const { size: caption, lineHeight: captionLH } = mapSize('email.list.meta','caption');
  const baseSubjects = tArray(activeLocale,'email.subjects') as string[];
  const emailBody1 = safeText('email.body1');
  const emailBody2 = safeText('email.body2');
  const subjects = density==='compact' ? baseSubjects.slice(0,5) : density==='comfortable' ? [...baseSubjects, 'Q3 Strategy Deep Dive', 'Post-Mortem: Infra Migration'] : baseSubjects;
  const previewBase = (i:number) => {
    const b1 = emailBody1.split(/(?<=[.!?])\s+/);
    const b2 = emailBody2.split(/(?<=[.!?])\s+/);
    const pick = i % 2 === 0 ? b1 : b2;
    return pick[0] || '';
  };
  const previewFor = (i:number) => {
    if (density==='compact') return '';
    if (density==='comfortable') return previewBase(i) + ' ' + previewBase(i+1);
    return previewBase(i);
  };
  const folders = ['Inbox','Starred','Sent','Drafts','Archive','Spam','Trash'];
  const narrow = width < 780;
  const veryNarrow = width < 650;
  if (emailVeryNarrowRef) emailVeryNarrowRef.current = veryNarrow;
  if (!veryNarrow && emailMobileView !== 'list' && setEmailMobileView) setEmailMobileView('list');
  const safeIdx = Math.min(emailSelectedIdx || 0, subjects.length - 1);
  const baseTokenVal = (spacingTokens?.find((t:any)=>t.id==='space.base')?.value) || Math.round((spacingMap.sm + spacingMap.md)/2);
  const estRatio = (()=> { const v=[spacingMap.xs, spacingMap.sm, spacingMap.md, spacingMap.lg]; if (v.some((x:number)=>!x)) return 1.25; const r1=v[1]/v[0], r2=v[2]/v[1], r3=v[3]/v[2]; return +(Math.pow(r1*r2*r3,1/3).toFixed(3)); })();
  const dynEmail = buildSpacingDynamics({ baseToken: baseTokenVal, estRatio, density });
  const outerPad = veryNarrow ? Math.round(dynEmail.threadGap * 0.7) : Math.round(dynEmail.threadGap * (density==='comfortable'? 1.0 : 0.85));
  const outerGap = veryNarrow ? Math.round(dynEmail.threadGap * 0.7) : Math.round(dynEmail.threadGap * (density==='comfortable'? 0.95 : 0.75));
  const listGap = Math.max(4, Math.round(dynEmail.itemGap * (density==='compact'? 0.6 : density==='comfortable'? 1.0 : 0.8)));
  const listItemPadY = Math.max(3, Math.round(dynEmail.padY * (density==='compact'? 0.8 : density==='comfortable'? 1.2 : 1.0)));
  const listItemPadX = Math.max(6, Math.round(dynEmail.padX * (density==='compact'? 0.7 : density==='comfortable'? 1.15 : 0.95)));
  const columnPadY = Math.max(6, Math.round(dynEmail.padY * (density==='compact'? 0.9 : density==='comfortable'? 1.35 : 1.15)));
  const columnPadX = columnPadY;
  const columnPad = `${columnPadY}px ${columnPadX}px ${columnPadY + Math.round(dynEmail.padY * 0.5)}px`;
  const readingPadTop = Math.round(dynEmail.padY * (density==='compact'? 1.2 : density==='comfortable'? 1.9 : 1.6));
  const readingPadSide = readingPadTop;
  const readingPadBottom = readingPadTop + Math.round(dynEmail.itemGap * 0.9);
  const readingPad = `${readingPadTop}px ${readingPadSide}px ${readingPadBottom}px`;
  const backGap = Math.round(dynEmail.itemGap * 0.45);
  const backMarginBottom = backGap;
  const foldersGap = Math.max(4, Math.round(dynEmail.itemGap * (density==='compact'? 0.55 : density==='comfortable'? 0.95 : 0.75)));
  const metaGap = Math.max(8, Math.round(dynEmail.itemGap * 0.9));
  // Drag hover (parity with dashboard)
  const [dragHoverId, setDragHoverId] = useState<string|null>(null);
  const dragEnter = (id:string) => setDragHoverId(id);
  const dragLeave = (id:string) => setDragHoverId(prev => prev===id? null : prev);
  const dragStyle = (id:string): React.CSSProperties | undefined => {
    if (!dragHoverId) return undefined;
    if (dragHoverId === id) return { outline:'1.5px solid #2563eb', outlineOffset:2, background:'rgba(37,99,235,0.05)' };
    return { opacity:0.28, transition:'opacity 120ms' };
  };
  const commonDnD = (logicalId:string) => ({
    onDragEnter:(e:any)=>{ e.preventDefault(); dragEnter(logicalId); },
    onDragLeave:()=> dragLeave(logicalId),
    onDragOver:(e:any)=>{ e.preventDefault(); },
    onDrop:(e:any)=>{ e.preventDefault(); const role=e.dataTransfer.getData('text/x-semantic-role'); if(role&&onRemapRole) onRemapRole(logicalId, role); dragLeave(logicalId); },
    'data-logical': logicalId,
    style: dragStyle(logicalId)
  });
  return (
    <div style={{ display:'flex', flexDirection: veryNarrow? 'column':'row', height:'100%', padding: outerPad, gap: outerGap, minWidth:0 }}>
      {!veryNarrow && (
        <div style={{ flex:'0 0 180px', display:'flex', flexDirection:'column', gap: foldersGap, background:'#f4f5f7', border:'1px solid #e2e5e8', borderRadius:8, padding: columnPad, overflow:'auto' }}>
          <div {...commonDnD('email.sidebar.title')}>
            {typographic(<div style={{ fontWeight:600, marginBottom:4 }}>{safeText('email.inbox')}</div>, h2, h2LH)}
          </div>
          {folders.map(f => (
            <div key={f} {...commonDnD('email.folder.name')}>
              {typographic(<div style={{ padding:`${Math.round(listItemPadY*0.8)}px ${Math.round(listItemPadX*0.8)}px`, borderRadius:4, background: f==='Inbox'? '#ffffff':'transparent', fontWeight: f==='Inbox'?600:500 }}>{f}</div>, body, bodyLH)}
            </div>
          ))}
        </div>
      )}
      {(!veryNarrow || emailMobileView==='list') && (
        <div style={{ flex: narrow? '0 0 auto':'0 0 300px', display:'flex', flexDirection:'column', gap: listGap, background:'#f8f9fa', border:'1px solid #e2e5e8', borderRadius:8, padding: columnPad, overflow:'auto', minWidth:0, minHeight: veryNarrow? undefined : Math.round(readingPadTop * 4) }}>
          {veryNarrow && (
            <div {...commonDnD('email.sidebar.title')}>
              {typographic(<div style={{ fontWeight:600, marginBottom:4 }}>{safeText('email.inbox')}</div>, h2, h2LH)}
            </div>
          )}
          {subjects.map((s: string, i: number)=> (
            <button key={i} onClick={()=> { setEmailSelectedIdx && setEmailSelectedIdx(i); if (veryNarrow && setEmailMobileView) setEmailMobileView('reading'); }} style={{ textAlign:'left', cursor:'pointer', padding:`${listItemPadY}px ${listItemPadX}px ${(listItemPadY+Math.round(spacingMap.xs*0.4))}px`, borderRadius:6, border:'1px solid '+ (i===safeIdx? '#62a3ff':'#e2e5e8'), background: i===safeIdx ? '#e6f2ff':'#fff', display:'flex', flexDirection:'column', gap: density==='compact'? Math.max(2, Math.round(spacingMap.xs*0.5)) : density==='comfortable'? spacingMap.sm : Math.round(spacingMap.xs*0.75) }}>
              <div {...commonDnD('email.list.subject')}>
                {typographic(<div style={{ fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{s}</div>, body, bodyLH)}
              </div>
              {density!=='compact' && (
                <div {...commonDnD('email.list.preview')}>
                  {typographic(<div style={{ opacity:0.7, fontWeight:400, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{previewFor(i)}</div>, caption, captionLH)}
                </div>
              )}
              <div {...commonDnD('email.list.meta')}>
                {typographic(<div style={{ opacity:0.5, fontWeight:400, display:'flex', justifyContent:'space-between', gap: metaGap }}>
                  <span style={{ whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', flex:1 }}>Today • 2:{i}4 PM</span>
                  <span style={{ whiteSpace:'nowrap' }}>Team</span>
                </div>, caption, captionLH)}
              </div>
            </button>
          ))}
        </div>
      )}
      {(!veryNarrow || emailMobileView==='reading') && (
        <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, background:'#ffffff', border:'1px solid #e2e5e8', borderRadius:8, padding: readingPad, overflow:'auto' }}>
          {veryNarrow && emailMobileView==='reading' && (
            <div style={{ display:'flex', alignItems:'center', gap: backGap, marginBottom: backMarginBottom }}>
              <button type="button" onClick={()=>setEmailMobileView && setEmailMobileView('list')} style={{ border:'1px solid #d0d7de', background:'#fff', borderRadius:4, padding:`${Math.round(spacingMap.xs*0.8)}px ${Math.round(spacingMap.sm*0.9)}px`, cursor:'pointer', fontSize:11 }}>Back</button>
              {typographic(<div style={{ fontWeight:600, flex:1, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{subjects[safeIdx]}</div>, h2, Math.round(h2*1.05))}
            </div>
          )}
          <div {...commonDnD('email.read.subject')}>
            {typographic(<h2 style={{ fontWeight:600, margin: '0 0 8px' }}>{subjects[safeIdx]}</h2>, h2, h2LH)}
          </div>
          <div {...commonDnD('email.read.meta')}>
            {typographic(<div style={{ display:'flex', gap:12, flexWrap:'wrap', opacity:0.6, marginBottom:12 }}>
              <span>From: Product Team</span><span>To: You</span><span>CC: Leadership</span>
            </div>, caption, captionLH)}
          </div>
          <div {...commonDnD('email.read.body.primary')}>
            {typographic(<p style={{ lineHeight: density==='compact'?1.4:1.55, margin: '0 0 16px' }}>{emailBody1}</p>, body, Math.round(body*(density==='compact'?1.4:1.55)))}
          </div>
          {density!=='compact' && (
            <div {...commonDnD('email.read.body.secondary')}>
              {typographic(<p style={{ lineHeight:1.55, margin: '0 0 16px' }}>{emailBody2}</p>, body, Math.round(body*1.55))}
            </div>
          )}
          <div {...commonDnD('email.read.tags')}>
            {typographic(<div style={{ display:'flex', gap:8, flexWrap:'wrap', opacity:0.7 }}>
              <span>#roadmap</span><span>#alignment</span><span>#goals</span>
            </div>, caption, captionLH)}
          </div>
        </div>
      )}
    </div>
  );
}

export default EmailScenario;
