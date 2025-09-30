import type { ScenarioProps } from './types';
import { useState } from 'react';

// Extracted from renderDocument / renderWordProcessing
export function DocumentScenario(props: ScenarioProps) {
  const { density, spacingMap, spacingTokens, resolveSize, resolveLineHeight, typographic, safeText, darkDoc, buildSpacingDynamics, isRTL, activeLocale, tArray, semanticMapping, onRemapRole, getSemanticSize } = props as any;
  const mapSize = (logicalId:string, fallback:string) => {
    if (getSemanticSize) return getSemanticSize(logicalId, fallback);
    const semantic = (semanticMapping && semanticMapping[logicalId]) || fallback;
    const size = resolveSize(semantic);
    const lineHeight = resolveLineHeight(semantic, size);
    return { size, lineHeight, semantic };
  };
  const { size: display, lineHeight: displayLH } = mapSize('document.title','display');
  const { size: h2, lineHeight: h2LH } = mapSize('document.vision','h2');
  const { size: h3, lineHeight: h3LH } = mapSize('document.guiding','h3');
  const { size: body } = mapSize('document.paragraph1','body');
  const { size: caption, lineHeight: captionLH } = mapSize('document.confidential','caption');
  const rawP1 = safeText('document.p1');
  const rawP2 = safeText('document.p2');
  const p1 = density==='compact' ? rawP1.split(/(?<=[.!?])\s+/).slice(0,2).join(' ') : density==='comfortable' ? rawP1 + ' ' + rawP2.split(/(?<=[.!?])\s+/).slice(0,1).join(' ') : rawP1;
  const p2 = density==='compact' ? rawP2.split(/(?<=[.!?])\s+/).slice(0,1).join(' ') : density==='comfortable' ? rawP2 + ' ' + rawP1.split(/(?<=[.!?])\s+/).slice(0,1).join(' ') : rawP2;
  const pageStyle: any = darkDoc ? { background: '#1b1c1d', color: '#f5f5f5' } : {};
  const baseTokenVal_doc = (spacingTokens?.find((t: any) => t.id === 'space.base')?.value) || Math.round((spacingMap.sm + spacingMap.md)/2);
  const estRatio_doc = (()=> {
    const vals = [spacingMap.xs, spacingMap.sm, spacingMap.md, spacingMap.lg];
    if (vals.some((v: number) => !v)) return 1.25;
    const r1=vals[1]/vals[0]; const r2=vals[2]/vals[1]; const r3=vals[3]/vals[2];
    return +(Math.pow(r1*r2*r3,1/3).toFixed(3));
  })();
  const dynDoc = buildSpacingDynamics({ baseToken: baseTokenVal_doc, estRatio: estRatio_doc, density: density as any });
  const pagePad = `${Math.round(dynDoc.threadGap * (density==='compact'? 0.9 : density==='comfortable'? 1.2 : 1.05))}px ${Math.round(dynDoc.threadGap * (density==='compact'? 1.05 : density==='comfortable'? 1.35 : 1.2))}px`;
  const topMargin = `0 0 ${Math.round(dynDoc.itemGap * (density==='compact'? 0.9 : density==='comfortable'? 1.35 : 1.1))}px`;
  const paraMargin = `0 0 ${Math.round(dynDoc.itemGap * (density==='compact'? 1.4 : density==='comfortable'? 1.9 : 1.6))}px`;
  const listMargin = `0 0 ${Math.round(dynDoc.threadGap * (density==='compact'? 1.55 : 1.75))}px`;
  const figureMargin = `0 0 ${Math.round(dynDoc.threadGap * (density==='compact'? 1.85 : density==='comfortable'? 2.15 : 2.0))}px`;
  const confidentialityMargin = `0 0 ${Math.round(dynDoc.itemGap * (density==='compact'? 1.6 : 1.85))}px`;
  const h3Margin = `${Math.round(dynDoc.threadGap * (density==='compact'? 1.4 : density==='comfortable'? 1.7 : 1.55))}px 0 ${Math.round(dynDoc.itemGap * (density==='compact'? 0.9 : density==='comfortable'? 1.15 : 1.0))}px`;
  const figureVisualHeight = 180;
  const [dragHoverId, setDragHoverId] = useState<string|null>(null);
  const dragEnter = (id:string)=> setDragHoverId(id);
  const dragLeave = (id:string)=> setDragHoverId(prev=> prev===id? null: prev);
  const dragStyle = (id:string): React.CSSProperties | undefined => {
    if (!dragHoverId) return undefined;
    if (dragHoverId === id) return { outline:'1.5px solid #2563eb', outlineOffset:2, background: darkDoc? 'rgba(59,130,246,0.15)':'rgba(37,99,235,0.05)' };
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
    <article style={{ ...pageStyle, padding: pagePad }}>
      <div {...dnd('document.title')}>
        {typographic(<h1 style={{ fontWeight: 700, margin: topMargin }}>{safeText('document.title')}</h1>, display, displayLH)}
      </div>
      <div {...dnd('document.confidential')}>
        {typographic(<p style={{ margin: confidentialityMargin, opacity: 0.7 }}>{safeText('document.confidential')}</p>, caption, captionLH)}
      </div>
      <div {...dnd('document.vision')}>
        {typographic(<h2 style={{ fontWeight: 600, margin: topMargin }}>{safeText('document.vision')}</h2>, h2, h2LH)}
      </div>
      <div {...dnd('document.paragraph1')}>
        {typographic(<p style={{ lineHeight: 1.55, margin: paraMargin }}>{p1}</p>, body, Math.round(body * 1.55))}
      </div>
      <div {...dnd('document.guiding')}>
        {typographic(<h3 style={{ fontWeight: 600, margin: h3Margin }}>{safeText('document.guiding')}</h3>, h3, h3LH)}
      </div>
      <div {...dnd('document.list')}>
        {typographic(<ul style={{ lineHeight: 1.5, [isRTL? 'paddingRight':'paddingLeft']: Math.round(spacingMap.lg * 1.5), margin: listMargin }}>{tArray(activeLocale,'document.list').map((x: any, i: number)=><li key={i}>{x}</li>)}</ul>, body, Math.round(body * 1.5))}
      </div>
      <figure style={{ margin: figureMargin }}>
        <div {...dnd('document.figure.label')}>
          {typographic(<div style={{ textTransform: 'uppercase', letterSpacing: 0.8, opacity: 0.55 }}>{safeText('document.figLabel')}</div>, caption, captionLH)}
        </div>
        <div style={{ height: figureVisualHeight, borderRadius: 8, background: darkDoc ? '#2e2e30' : '#ececec', marginTop: spacingMap.sm }} />
        <div {...dnd('document.figure.caption')}>
          {typographic(<figcaption style={{ opacity: 0.65, marginTop: spacingMap.xs }}>{safeText('document.figCaption')}</figcaption>, caption, captionLH)}
        </div>
      </figure>
      <div {...dnd('document.paragraph2')}>
        {typographic(<p style={{ lineHeight: 1.55 }}>{p2}</p>, body, Math.round(body * 1.55))}
      </div>
    </article>
  );
}

export default DocumentScenario;
