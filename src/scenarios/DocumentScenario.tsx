import type { ScenarioProps } from './types';

// Extracted from renderDocument / renderWordProcessing
export function DocumentScenario(props: ScenarioProps) {
  const { density, spacingMap, spacingTokens, resolveSize, typographic, safeText, darkDoc, buildSpacingDynamics, isRTL, activeLocale, tArray } = props as any;
  const display = resolveSize('display');
  const h2 = resolveSize('h2');
  const h3 = resolveSize('h3');
  const body = resolveSize('body');
  const caption = resolveSize('caption');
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
  return (
    <article style={{ ...pageStyle, padding: pagePad }}>
      {typographic(<h1 style={{ fontWeight: 700, margin: topMargin }}>{safeText('document.title')}</h1>, display, Math.round(display * 1.1))}
      {typographic(<p style={{ margin: confidentialityMargin, opacity: 0.7 }}>{safeText('document.confidential')}</p>, caption, Math.round(caption * 1.2))}
      {typographic(<h2 style={{ fontWeight: 600, margin: topMargin }}>{safeText('document.vision')}</h2>, h2, Math.round(h2 * 1.2))}
      {typographic(<p style={{ lineHeight: 1.55, margin: paraMargin }}>{p1}</p>, body, Math.round(body * 1.55))}
      {typographic(<h3 style={{ fontWeight: 600, margin: h3Margin }}>{safeText('document.guiding')}</h3>, h3, Math.round(h3 * 1.25))}
  {typographic(<ul style={{ lineHeight: 1.5, [isRTL? 'paddingRight':'paddingLeft']: Math.round(spacingMap.lg * 1.5), margin: listMargin }}>{tArray(activeLocale,'document.list').map((x: any, i: number)=><li key={i}>{x}</li>)}</ul>, body, Math.round(body * 1.5))}
      <figure style={{ margin: figureMargin }}>
        {typographic(<div style={{ textTransform: 'uppercase', letterSpacing: 0.8, opacity: 0.55 }}>{safeText('document.figLabel')}</div>, caption, Math.round(caption * 1.1))}
        <div style={{ height: figureVisualHeight, borderRadius: 8, background: darkDoc ? '#2e2e30' : '#ececec', marginTop: spacingMap.sm }} />
        {typographic(<figcaption style={{ opacity: 0.65, marginTop: spacingMap.xs }}>{safeText('document.figCaption')}</figcaption>, caption, Math.round(caption * 1.2))}
      </figure>
      {typographic(<p style={{ lineHeight: 1.55 }}>{p2}</p>, body, Math.round(body * 1.55))}
    </article>
  );
}

export default DocumentScenario;
