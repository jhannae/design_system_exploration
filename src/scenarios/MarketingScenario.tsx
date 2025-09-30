import type { ScenarioProps } from './types';
import { useState } from 'react';

export function MarketingScenario(props: ScenarioProps) {
  const { density, resolveSize, resolveLineHeight, typographic, safeText, spacingMap, spacingTokens, buildSpacingDynamics, semanticMapping, onRemapRole, getSemanticSize } = props as any;
  const mapSize = (logicalId:string, fallback:string) => {
    if (getSemanticSize) return getSemanticSize(logicalId, fallback);
    const semantic = (semanticMapping && semanticMapping[logicalId]) || fallback;
    const size = resolveSize(semantic);
    const lineHeight = resolveLineHeight(semantic, size);
    return { size, lineHeight, semantic };
  };
  const { size: display, lineHeight: displayLH } = mapSize('marketing.heroLead','display');
  const { size: h2, lineHeight: h2LH } = mapSize('marketing.tagline','h2');
  const { size: body, lineHeight: bodyLH } = mapSize('marketing.ctaPrimary','body');
  const { size: caption, lineHeight: captionLH } = mapSize('marketing.footer','caption');
  const rawTag = safeText('marketing.tagline');
  const footerText = safeText('marketing.footer');
  const tagline = density==='compact' ? rawTag.split(/(?<=[.!?])\s+/)[0] : density==='comfortable' ? rawTag + ' ' + footerText : rawTag;
  const baseTokenVal = (spacingTokens?.find((t:any)=>t.id==='space.base')?.value) || Math.round((spacingMap.sm + spacingMap.md)/2);
  const estRatio = (()=> { const v=[spacingMap.xs, spacingMap.sm, spacingMap.md, spacingMap.lg]; if (v.some((x:number)=>!x)) return 1.3; const r1=v[1]/v[0], r2=v[2]/v[1], r3=v[3]/v[2]; return +(Math.pow(r1*r2*r3,1/3).toFixed(3)); })();
  const dynMkt = buildSpacingDynamics({ baseToken: baseTokenVal, estRatio, density });
  const heroPadY = Math.round(dynMkt.threadGap * (density==='compact'? 5.0 : density==='comfortable'? 7.2 : 6.2));
  const heroPadX = Math.round(dynMkt.threadGap * (density==='compact'? 1.1 : density==='comfortable'? 1.35 : 1.25));
  const heroPadBottom = heroPadY + Math.round(dynMkt.threadGap * (density==='comfortable'? 1.4 : 1.1));
  const heroPadding = `${heroPadY}px ${heroPadX}px ${heroPadBottom}px`;
  const ctaGap = Math.round(dynMkt.itemGap * (density==='compact'? 1.4 : density==='comfortable'? 2.0 : 1.7));
  const ctaPrimaryPadY = Math.max(10, Math.round(dynMkt.padY * (density==='compact'? 1.2 : density==='comfortable'? 1.6 : 1.4)));
  const ctaPrimaryPadX = Math.max(16, Math.round(dynMkt.padX * (density==='compact'? 1.6 : density==='comfortable'? 2.2 : 2.0)));
  const ctaSecondaryPadY = ctaPrimaryPadY;
  const ctaSecondaryPadX = ctaPrimaryPadX;
  const ctaPaddingPrimary = `${ctaPrimaryPadY}px ${ctaPrimaryPadX}px`;
  const ctaPaddingSecondary = `${ctaSecondaryPadY}px ${ctaSecondaryPadX}px`;
  const footerMarginTop = Math.round(heroPadY * (density==='compact'? 0.5 : density==='comfortable'? 0.68 : 0.6));
  const taglineMarginTop = Math.round(dynMkt.threadGap * (density==='compact'? 0.8 : 1.1));
  const ctasMarginTop = Math.round(dynMkt.threadGap * (density==='compact'? 1.2 : density==='comfortable'? 1.55 : 1.4));
  const [dragHoverId, setDragHoverId] = useState<string|null>(null);
  const dragEnter = (id:string)=> setDragHoverId(id);
  const dragLeave = (id:string)=> setDragHoverId(prev=> prev===id? null: prev);
  const dragStyle = (id:string): React.CSSProperties | undefined => {
    if (!dragHoverId) return undefined;
    if (dragHoverId === id) return { outline:'1.5px solid #2563eb', outlineOffset:2, background:'rgba(255,255,255,0.08)' };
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
    <section>
      <div style={{ position:'relative', padding: heroPadding, background: 'linear-gradient(135deg,#0f4667,#2a5470,#4b6c75)', color:'#fff', overflow:'hidden', borderRadius:12 }}>
        <div style={{ position:'absolute', inset:0, background: 'radial-gradient(circle at 30% 30%,rgba(255,255,255,0.18),transparent 60%)', pointerEvents:'none' }} />
        <div {...dnd('marketing.heroLead')}>
          {typographic(<h1 style={{ fontWeight: 700, margin: 0, maxWidth: 'min(900px,90vw)', lineHeight: 1.05, wordBreak:'break-word' }}>{safeText('marketing.heroLead')} <span style={{ background: 'linear-gradient(90deg,#ffdc60,#ff9d2e)', WebkitBackgroundClip: 'text', color: 'transparent' }}> {safeText('marketing.heroEmph')}</span></h1>, display, displayLH)}
        </div>
        <div {...dnd('marketing.tagline')}>
          {typographic(<p style={{ fontWeight: 500, maxWidth: 'min(720px,88vw)', lineHeight: 1.25, margin: `${taglineMarginTop}px 0 0` }}>{tagline}</p>, h2, h2LH)}
        </div>
        <div style={{ marginTop: ctasMarginTop, display: 'flex', gap: ctaGap, flexWrap: 'wrap', justifyContent: 'flex-start' }}>
          <div {...dnd('marketing.ctaPrimary')}>
            {typographic(<button style={{ padding: ctaPaddingPrimary, borderRadius: 8, background: '#fff', color: '#0f4667', fontWeight: 600, border: 'none', boxShadow: '0 1px 3px rgba(0,0,0,0.25)' }}>{safeText('marketing.ctaPrimary')}</button>, body, bodyLH)}
          </div>
            <div {...dnd('marketing.ctaSecondary')}>
              {typographic(<button style={{ padding: ctaPaddingSecondary, borderRadius: 8, background: 'rgba(255,255,255,0.12)', color: '#fff', fontWeight: 500, border: '1px solid rgba(255,255,255,0.4)', backdropFilter: 'blur(4px)' }}>{safeText('marketing.ctaSecondary')}</button>, body, bodyLH)}
            </div>
        </div>
        <div {...dnd('marketing.footer')}>
          {typographic(<div style={{ opacity: 0.75, marginTop: footerMarginTop }}>{footerText}</div>, caption, captionLH)}
        </div>
      </div>
    </section>
  );
}

export default MarketingScenario;
