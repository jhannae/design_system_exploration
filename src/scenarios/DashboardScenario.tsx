import type { ScenarioProps } from './types';
import { useRef, useState, useLayoutEffect } from 'react';

// ---------------------------------------------------------------------------
// Deterministic pseudo-random (Mulberry32) for stable demo data.
// This allows us to lock a seed so incidental re-renders (hover tooltips,
// viewport slider drags) do not visually reseed charts or metrics.
// A manual refresh can advance the seed intentionally.
// ---------------------------------------------------------------------------
let dashboardSeed = 123456789; // mutable module-level seed for refresh cycles
function mulberry32(a: number) {
  return function() {
    let t = a += 0x6D2B79F5;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function reseedDashboard() {
  // Simple seed progression; could be replaced with crypto or time-based if desired.
  dashboardSeed = (dashboardSeed + 0x9E3779B9) >>> 0;
}

export function DashboardScenario(props: ScenarioProps) {
  const { density, spacingMap, resolveSize, resolveLineHeight, typographic, safeText, styles, width, minViewport, maxViewport, debugSpacingOverlay, semanticMapping, onRemapRole, getSemanticSize } = props;
  // -----------------------------------------------------------------------
  // Spacing Debug Overlay --------------------------------------------------
  // Activate by appending ?spacingOverlay=1 to the URL or setting
  // window.__FORCE_SPACING_OVERLAY__ = true in the console. This provides a
  // light pink (#FFE1F0) visualization of surfaces whose dimensions are
  // primarily driven by spacing tokens (container padding, grid gaps, card
  // padding). Non-destructive: purely visual; no layout measurements rely on
  // these debug styles.
  // -----------------------------------------------------------------------
  const debugSpacing = ((): boolean => {
    if (debugSpacingOverlay) return true;
    if (typeof window === 'undefined') return false;
    try {
      if ((window as any).__FORCE_SPACING_OVERLAY__) return true;
      return /(?:[?&])spacingOverlay=1/.test(window.location.search);
    } catch {
      return false;
    }
  })();
  /*
   * DATA STABILITY RATIONALE -------------------------------------------------
   * Previously all metric numbers, deltas and chart data (sparklines, donut
   * segments, heatmap cells, distribution bars) were regenerated with
   * Math.random() during every render. Hovering a typographic span in the
   * parent visualization triggers a lightweight re-render (for tooltip state),
   * which caused the dashboard cards to visually "flash" new values and chart
   * shapes—distracting and unrealistic.
   *
   * We capture a stable set of synthetic data once using useRef with a lazy
   * initializer so subsequent renders reuse the same data objects. If a future
   * requirement needs data refresh, a controlled invalidation (e.g., timestamp
   * key or explicit reset action) can clear this ref.
   */
  const stableDataRef = useRef<{
    cards: {
      metric: string;
      delta: string;
      kind: 'spark'|'donut'|'heat'|'dist';
      spark?: number[];
      donut?: number[];
      heat?: number[];
      dist?: number[];
    }[];
  }>();
  const [dataVersion, setDataVersion] = useState(0); // bump to force a one-time regeneration
  if (!stableDataRef.current) {
    const rand = mulberry32(dashboardSeed + dataVersion);
    const paletteKinds: ('spark'|'donut'|'heat'|'dist')[] = ['spark','donut','heat','dist'];
    const randRange = (min: number, max: number) => min + rand() * (max - min);
    const makeSpark = () => Array.from({ length: 28 }).map(() => 20 + rand() * 60);
    const makeDonut = () => Array.from({ length: 5 }).map(() => 10 + rand() * 40);
    const makeHeat = () => Array.from({ length: 6 * 8 }).map(() => rand());
    const makeDist = () => Array.from({ length: 14 }).map(() => rand());
    const cards = Array.from({ length: 12 }).map((_, i) => {
      const kind = paletteKinds[i % paletteKinds.length];
      return {
        metric: randRange(120, 1120).toFixed(0),
        delta: randRange(-3, 5).toFixed(1),
        kind,
        spark: kind === 'spark' ? makeSpark() : undefined,
        donut: kind === 'donut' ? makeDonut() : undefined,
        heat: kind === 'heat' ? makeHeat() : undefined,
        dist: kind === 'dist' ? makeDist() : undefined,
      };
    });
    stableDataRef.current = { cards };
  }
  const stableCardsAll = stableDataRef.current.cards;
  // Expose a manual refresh method (will reseed deterministically with new seed)
  (DashboardScenario as any).refreshData = () => {
    reseedDashboard();
    stableDataRef.current = undefined as any; // clear so it regenerates next render
    setDataVersion(v => v + 1);
  };
  // Helper to get mapped semantic sizes
  const mapSize = (logicalId: string, fallback: string) => {
    if (getSemanticSize) return getSemanticSize(logicalId, fallback);
    const semantic = (semanticMapping && semanticMapping[logicalId]) || fallback;
    const size = resolveSize(semantic);
    const lineHeight = resolveLineHeight(semantic, size);
    return { size, lineHeight, semantic };
  };
  const { size: display, semantic: semanticDisplay } = mapSize('dashboard.header','display');
  const { size: captionSize } = mapSize('dashboard.updated','caption');
  const { size: cardLabelSize } = mapSize('dashboard.card.metricLabel','caption');
  const { size: cardMetricSize } = mapSize('dashboard.card.metricValue','h2');
  const { size: cardDeltaSize } = mapSize('dashboard.card.delta','subtitle');
  const { size: cardWindowSize } = mapSize('dashboard.card.window','caption');
  const gridRef = useRef<HTMLDivElement|null>(null);
  // Drag hover target id (single target focus) for opacity dimming
  const [dragHoverId, setDragHoverId] = useState<string|null>(null);
  const dragEnter = (id:string) => setDragHoverId(id);
  const dragLeave = (id:string) => setDragHoverId(prev => prev === id ? null : prev);
  const dragStyle = (id:string): React.CSSProperties | undefined => {
    if (!dragHoverId) return undefined;
    if (dragHoverId === id) return { outline:'1.5px solid #2563eb', outlineOffset:2, background:'rgba(37,99,235,0.05)' };
    return { opacity:0.28, transition:'opacity 120ms' };
  };
  const [gapRects, setGapRects] = useState<{left:number;top:number;width:number;height:number}[]>([]);
  const [hoverPadIdx, setHoverPadIdx] = useState<number|null>(null);

  return (
    <>
      <div>
        {(() => {
          const vwSpan = maxViewport - minViewport;
          const clampedW = Math.min(Math.max(width, minViewport), maxViewport);
            const prog = vwSpan > 0 ? (clampedW - minViewport) / vwSpan : 0;
            const easeOut = 1 - Math.pow(1 - prog, 1.5);
            const unitLg = spacingMap.lg;
            const unitXl = spacingMap.xl;
            const vertPad = Math.round((unitXl * 1.4) * (1 + 0.28 * easeOut));
            const horizPad = Math.round((unitXl * 1.6) * (1 + 0.42 * easeOut));
            const densityScale = density==='compact'? 0.82 : density==='comfortable'? 1.12 : 1;
            const padY = Math.max(unitLg * 2, Math.round(vertPad * densityScale));
            const padX = Math.max(unitLg * 2, Math.round(horizPad * (density==='compact'?0.9:1)));
            const headerBottom = Math.round(spacingMap.md * 0.7);
            const topPad = Math.min(padY, Math.max(spacingMap.lg, Math.round(display * 1.15)));
            return (
              <header style={{
                padding: `${topPad}px ${padX}px ${headerBottom}px`,
                position: 'relative',
                ...(debugSpacing ? {
                  background: '#FFE1F0',
                  boxShadow: 'inset 0 0 0 1px #ff8fc0',
                } : {})
              }}>
                <div
                  draggable
                  onDragStart={e => { e.dataTransfer.setData('text/x-semantic-role', semanticDisplay); e.dataTransfer.effectAllowed='copy'; }}
                  onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect='copy'; }}
                  onDragEnter={e => { e.preventDefault(); dragEnter('dashboard.header'); }}
                  onDragLeave={() => dragLeave('dashboard.header')}
                  onDrop={e => { e.preventDefault(); const role = e.dataTransfer.getData('text/x-semantic-role'); if (role && onRemapRole) onRemapRole('dashboard.header', role); dragLeave('dashboard.header'); }}
                  data-logical="dashboard.header"
                  style={dragStyle('dashboard.header')}
                >
                  {typographic(<div style={{ fontWeight: 700, marginBottom: 4 }}>{safeText('dashboard.title')}</div>, display, Math.round(display * 1.1))}
                </div>
                {(() => {
                  const updatedText = safeText('dashboard.updated');
                  if (!updatedText || !updatedText.trim()) return null; // avoid empty droppable region creating awkward highlight gap
                  return (
                    <div
                      onDragOver={e => { e.preventDefault(); e.dataTransfer.dropEffect='copy'; }}
                      onDragEnter={e => { e.preventDefault(); dragEnter('dashboard.updated'); }}
                      onDragLeave={() => dragLeave('dashboard.updated')}
                      onDrop={e => { e.preventDefault(); const role = e.dataTransfer.getData('text/x-semantic-role'); if (role && onRemapRole) onRemapRole('dashboard.updated', role); dragLeave('dashboard.updated'); }}
                      data-logical="dashboard.updated"
                      style={dragStyle('dashboard.updated')}
                    >
                      {typographic(<div style={{ opacity: 0.7 }}>{updatedText}</div>, captionSize, Math.round(captionSize * 1.2))}
                    </div>
                  );
                })()}
              </header>
            );
        })()}
        {(() => {
          const narrowStack = width < 660;
          const midRange = width >= 660 && width < 880;
          const baseRowHeight = width > 1200 ? 280 : width > 1100 ? 260 : width > 880 ? 240 : 220;
          const rowHeight = density==='compact' ? Math.round(baseRowHeight * 0.82) : density==='comfortable' ? Math.round(baseRowHeight * 1.12) : baseRowHeight;
          const cardCount = density === 'compact' ? 12 : density === 'comfortable' ? 5 : 8;
          const vwSpan = maxViewport - minViewport;
          const clampedW = Math.min(Math.max(width, minViewport), maxViewport);
          const prog = vwSpan > 0 ? (clampedW - minViewport) / vwSpan : 0;
          const easeOut = 1 - Math.pow(1 - prog, 1.5);
          const unitLg = spacingMap.lg;
          const unitXl = spacingMap.xl;
          // Container padding now token-aligned: interpolate directly lg -> xl (mirrors gap & typography ramp)
          const padStartY = unitLg * (density==='compact'?0.9:1);
          const padEndY = unitXl * (density==='compact'?0.9:1);
          const padY = Math.round(padStartY + (padEndY - padStartY) * easeOut);
          const padStartX = unitLg * (density==='compact'?0.9:1);
          const padEndX = unitXl * (density==='compact'?0.9:1);
          const padX = Math.round(padStartX + (padEndX - padStartX) * easeOut);
          // Gap now interpolates between lg and xl token (system-aligned) instead of overshooting via additive growth.
          // At min viewport -> ~lg (with compact density slight reduction), at max viewport -> ~xl.
          const gapStart = unitLg * (density==='compact'?0.9:1); // compact gets a modest reduction
          const gapEnd = unitXl * (density==='compact'?0.9:1);   // keep proportional density impact at max
          const gapBase = Math.round(gapStart + (gapEnd - gapStart) * easeOut);
          const containerStyle: any = narrowStack ? {
            display:'flex',
            flexDirection:'column',
            gap: gapBase,
            padding: `${Math.round(padY*0.7)}px ${padX}px ${padY}px`,
            marginBottom: spacingMap.lg,
            position: 'relative',
            ...(debugSpacing ? {
              background: '#FFE1F0', // padding visualization only; gap channels handled by overlay layer
              boxShadow: 'inset 0 0 0 1px #ff8fc0',
            } : {})
          } : {
            gap: gapBase,
            padding: `${padY}px ${padX}px ${padY}px`,
            marginBottom: spacingMap.lg,
            gridAutoRows: midRange ? 'auto' : `${rowHeight}px`,
            alignContent: 'start',
            gridAutoFlow: 'row dense',
            position: 'relative',
            ...(debugSpacing ? {
              background: '#FFE1F0',
              boxShadow: 'inset 0 0 0 1px #ff8fc0',
            } : {})
          };
          // Derive explicit container padding edges for L1 badges
          const containerPadTop = narrowStack ? Math.round(padY*0.7) : padY;
          const containerPadRight = padX;
          const containerPadBottom = padY; // tail spacing moved to marginBottom (structural, not intrinsic padding)
          const containerPadLeft = padX;
          // Layout effect to compute actual gap rectangles for full-channel fill when debugging
          useLayoutEffect(()=> {
            if (!debugSpacing) { if (gapRects.length) setGapRects([]); return; }
            const host = gridRef.current; if (!host) return;
            const cards = Array.from(host.querySelectorAll(`.${styles.dashCard}`)) as HTMLElement[];
            if (!cards.length) return;
            const hostRect = host.getBoundingClientRect();
            const newRects: {left:number;top:number;width:number;height:number}[] = [];
            if (narrowStack) {
              // Vertical gaps only (flex column)
              for (let i=0;i<cards.length-1;i++) {
                const a = cards[i].getBoundingClientRect();
                const b = cards[i+1].getBoundingClientRect();
                const gapH = b.top - a.bottom;
                if (gapH > 1) {
                  newRects.push({
                    left: a.left - hostRect.left,
                    top: a.bottom - hostRect.top,
                    width: a.width,
                    height: gapH
                  });
                }
              }
            } else {
              // Grid gaps: compute vertical (between columns within same row) and horizontal (between row bands)
              // Group cards by row using top coordinate tolerance
              const rows: HTMLElement[][] = [];
              const tolerance = 4;
              cards.forEach(card => {
                const r = card.getBoundingClientRect();
                const row = rows.find(g => Math.abs(g[0].getBoundingClientRect().top - r.top) < tolerance);
                if (row) row.push(card); else rows.push([card]);
              });
              rows.forEach(row => row.sort((a,b)=> a.getBoundingClientRect().left - b.getBoundingClientRect().left));
              // Vertical channels per row
              rows.forEach(row => {
                for (let i=0;i<row.length-1;i++) {
                  const a = row[i].getBoundingClientRect();
                  const b = row[i+1].getBoundingClientRect();
                  const gapW = b.left - a.right;
                  if (gapW > 1) {
                    newRects.push({
                      left: a.right - hostRect.left,
                      top: a.top - hostRect.top,
                      width: gapW,
                      height: Math.max(a.height, b.height)
                    });
                  }
                }
              });
              // Horizontal channels between row bands (span entire content width inside host padding)
              for (let r=0;r<rows.length-1;r++) {
                const rowA = rows[r];
                const rowB = rows[r+1];
                const bottomA = Math.max(...rowA.map(c=>c.getBoundingClientRect().bottom));
                const topB = Math.min(...rowB.map(c=>c.getBoundingClientRect().top));
                const gapH = topB - bottomA;
                if (gapH > 1) {
                  newRects.push({
                    left: 0,
                    top: bottomA - hostRect.top,
                    width: hostRect.width,
                    height: gapH
                  });
                }
              }
            }
            // Only update if changed length or any dimension differs
            const changed = newRects.length !== gapRects.length || newRects.some((r,i)=>{
              const o = gapRects[i]; return !o || o.left!==r.left||o.top!==r.top||o.width!==r.width||o.height!==r.height;
            });
            if (changed) setGapRects(newRects);
          }, [debugSpacing, width, density, stableCardsAll, narrowStack, gapRects.length]);
          return (
            <div ref={gridRef} className={styles.dashGrid} style={containerStyle}>
              {debugSpacing && (
                <div style={{
                  position: 'absolute',
                  top: 6,
                  right: 10,
                  zIndex: 5,
                  fontSize: 11,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
                  background: '#FFE1F0',
                  color: '#7a294d',
                  padding: '4px 8px',
                  borderRadius: 4,
                  boxShadow: '0 1px 4px rgba(0,0,0,0.18)',
                  pointerEvents: 'none'
                }}>
                  Spacing Overlay
                  <div style={{ fontSize:9, marginTop:2, lineHeight:1.3 }}>
                    Pink = padding<br/>
                    Hot Pink = gap channels<br/>
                    gap lg→xl interp<br/>
                    pad lg→xl interp<br/>
                    card pad = pad (hero +15%)<br/>
                    gaps: {gapRects.length}
                  </div>
                  {gapRects.length===0 && (
                    <div style={{ fontSize:9, marginTop:4, color:'#b24874' }}>No gaps measured</div>
                  )}
                </div>
              )}
              {debugSpacing && gapRects.map((r, idx) => (
                <div key={idx} aria-hidden style={{ position:'absolute', left:r.left, top:r.top, width:r.width, height:r.height, background:'#FF79BC', opacity:0.55, pointerEvents:'none' }} />
              ))}
              {debugSpacing && gapRects.map((r, idx) => {
                const vertical = r.width < r.height; // heuristic: vertical channel (between columns) vs horizontal (between rows)
                const thickness = vertical ? r.width : r.height;
                // Only show label if there's enough room or thickness is meaningful
                if (thickness < 2) return null;
                return (
                  <div key={`gaplbl-${idx}`} style={{
                    position:'absolute',
                    left: r.left + r.width/2,
                    top: r.top + r.height/2,
                    transform:'translate(-50%, -50%)',
                    background:'#7a294d',
                    color:'#FFE1F0',
                    fontSize:9,
                    fontFamily:'ui-monospace,monospace',
                    padding:'2px 4px',
                    borderRadius:4,
                    lineHeight:1.1,
                    boxShadow:'0 1px 3px rgba(0,0,0,0.35)',
                    pointerEvents:'none',
                    zIndex:9,
                    whiteSpace:'nowrap'
                  }}>
                    {vertical ? 'gap-x ' : 'gap-y '}{thickness}px
                  </div>
                );
              })}
              {stableCardsAll.slice(0, cardCount).map((card, i) => {
                const { metric, delta, kind } = card;
                const positive = Number(delta) >= 0;
                const palette = ['#2563eb', '#7c3aed', '#db2777', '#059669', '#d97706'];
                const accent = palette[i % palette.length];
                let spanStyle: any = {};
                if (!narrowStack) {
                  if (width > 1100) {
                    if (i === 0) spanStyle = { gridColumn: 'span 2', gridRow: 'span 2', display: 'flex', flexDirection: 'column' };
                  } else if (width > 880) {
                    if (i === 0) spanStyle = { gridColumn: 'span 2' };
                  }
                }
                const spanTwoRows = !narrowStack && width > 1100 && i === 0;
                const fixedHeight = midRange || narrowStack ? undefined : (spanTwoRows ? rowHeight * 2 : rowHeight);
                const labelSize = Math.max(11, cardLabelSize || Math.round(cardMetricSize * 0.55));
                const metricSize = cardMetricSize;
                const labelLH = resolveLineHeight('caption', labelSize);
                const metricLH = resolveLineHeight('h2', metricSize);
                const deltaLH = resolveLineHeight('body', cardDeltaSize);
                const footnoteLH = resolveLineHeight('caption', cardWindowSize);
                // Unified ramp-based internal card padding: derive directly from container padX/padY values.
                // This ensures gap, container padding, and card padding all share the same treated ramp.
                // Only contextual modifier retained: hero card gets a +15% scale.
                const hero = spanTwoRows;
                const heroScale = hero ? 1.15 : 1;
                const padT = Math.round(padY * heroScale);
                const padB = Math.round(padY * heroScale);
                const padL = Math.round(padX * heroScale);
                const padR = Math.round(padX * heroScale);
                const paddingTop = padT;
                const paddingBottom = padB;
                const gaps = 4 * 12;
                const reserved = paddingTop + paddingBottom + gaps + labelLH + metricLH + deltaLH + footnoteLH;
                let availableChart = fixedHeight ? (fixedHeight - reserved) : 120;
                const minChart = 40;
                const maxChart = (i === 0) ? Math.min(160, Math.round((fixedHeight||180) * 0.55)) : Math.min(110, Math.round((fixedHeight||160) * 0.5));
                if (availableChart < minChart) availableChart = minChart;
                if (availableChart > maxChart) availableChart = maxChart;
                const sparkline = (h: number) => {
                  const points = card.spark || [];
                  const d = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${idx * 9} ${100 - p}`).join(' ');
                  const area = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${idx * 9} ${100 - p}`).join(' ') + ` L ${(points.length - 1) * 9} 100 L 0 100 Z`;
                  return (
                    <svg width={(points.length - 1) * 9} height={100} viewBox={`0 0 ${(points.length - 1) * 9} 100`} preserveAspectRatio="none" style={{ width: '100%', height: h }}>
                      <path d={area} fill={accent + '33'} />
                      <path d={d} stroke={accent} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
                    </svg>
                  );
                };
                const donut = (h: number) => {
                  const size = Math.min(h, 130); const segments = card.donut || []; const total = segments.reduce((a,b)=>a+b,0); let acc = 0;
                  return (
                    <svg width={size} height={size} viewBox="0 0 42 42" style={{ flexShrink: 0 }}>
                      {segments.map((val, si) => { const frac = val / total; const start = acc / total * 100; acc += val; const fracPct = frac * 100; const gapPct = 100 - fracPct; return <circle key={si} r="15.915" cx="21" cy="21" fill="transparent" stroke={palette[(si + i) % palette.length]} strokeWidth="6" strokeDasharray={`${fracPct.toFixed(2)} ${gapPct.toFixed(2)}`} strokeDashoffset={(-start).toFixed(2)} />; })}
                      <circle r="9" cx="21" cy="21" fill="#fff" />
                      <text x="21" y="23" textAnchor="middle" fontSize="6" fontFamily="sans-serif" fill="#444">Mix</text>
                    </svg>
                  );
                };
                const heatmap = (h: number) => { const cols = 8; const cells = card.heat || []; return (
                  <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols},1fr)`, gap: 2, width: '100%', height: h }}>
                    {cells.map((v, ci) => { const alpha = 0.25 + v * 0.7; return <div key={ci} style={{ borderRadius: 2, background: accent, opacity: alpha }} />; })}
                  </div>
                ); };
                const distribution = (h: number) => { const cols = card.dist || []; return (
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, height: h }}>
                    {cols.map((v, ci) => <span key={ci} style={{ width: 8, borderRadius: 3, background: accent, height: `${Math.round(20 + v * (h - 30))}px`, opacity: 0.85 }} />)}
                  </div>
                ); };
                let artifact: JSX.Element | null = null;
                // Preserve original pattern but driven by stable kind.
                if (kind === 'spark') artifact = sparkline(availableChart);
                else if (kind === 'donut') artifact = donut(availableChart);
                else if (kind === 'heat') artifact = heatmap(availableChart);
                else artifact = distribution(availableChart);
                return (
                  <div
                    key={i}
                    className={styles.dashCard}
                    style={{
                      borderTop: `4px solid ${accent}`,
                      ...spanStyle,
                      minHeight: fixedHeight || 'auto',
                      boxSizing: 'border-box',
                      display: 'flex',
                      position: 'relative',
                      background: debugSpacing ? 'transparent' : '#fff',
                      outline: debugSpacing ? '1px solid #ffb3d1' : undefined,
                      // We'll create a padding ring by faking the card background using a pseudo container layer
                      padding: 0
                    }}
                    onMouseEnter={() => debugSpacing && setHoverPadIdx(i)}
                    onMouseLeave={() => debugSpacing && setHoverPadIdx(h => h===i ? null : h)}
                  >
                    <div style={{
                      padding: `${padT}px ${padR}px ${padB}px ${padL}px`,
                      display:'flex', flexDirection:'column', gap:12, flex:1,
                      background:'#fff',
                      position:'relative'
                    }}>
                      <div
                        onDragEnter={e => { e.preventDefault(); dragEnter('dashboard.card.metricLabel'); }}
                        onDragLeave={() => dragLeave('dashboard.card.metricLabel')}
                        onDragOver={e => { e.preventDefault(); }}
                        onDrop={e => { e.preventDefault(); const role = e.dataTransfer.getData('text/x-semantic-role'); if (role && onRemapRole) onRemapRole('dashboard.card.metricLabel', role); dragLeave('dashboard.card.metricLabel'); }}
                        data-logical="dashboard.card.metricLabel"
                        style={dragStyle('dashboard.card.metricLabel')}
                      >
                        {typographic(<div style={{ fontWeight: 600, opacity: 0.85 }}>{`${safeText('dashboard.revenue')} ${i+1}`}</div>, labelSize, labelLH)}
                      </div>
                      <div
                        onDragEnter={e => { e.preventDefault(); dragEnter('dashboard.card.metricValue'); }}
                        onDragLeave={() => dragLeave('dashboard.card.metricValue')}
                        onDragOver={e => { e.preventDefault(); }}
                        onDrop={e => { e.preventDefault(); const role = e.dataTransfer.getData('text/x-semantic-role'); if (role && onRemapRole) onRemapRole('dashboard.card.metricValue', role); dragLeave('dashboard.card.metricValue'); }}
                        data-logical="dashboard.card.metricValue"
                        style={dragStyle('dashboard.card.metricValue')}
                      >
                        {typographic(<div style={{ fontWeight: 700, letterSpacing: -0.5 }}>{metric}</div>, metricSize, metricLH)}
                      </div>
                      {artifact && <div style={{ marginTop: 2, flexGrow: 0, maxHeight: availableChart }}>{artifact}</div>}
                      <div
                        onDragEnter={e => { e.preventDefault(); dragEnter('dashboard.card.delta'); }}
                        onDragLeave={() => dragLeave('dashboard.card.delta')}
                        onDragOver={e => { e.preventDefault(); }}
                        onDrop={e => { e.preventDefault(); const role = e.dataTransfer.getData('text/x-semantic-role'); if (role && onRemapRole) onRemapRole('dashboard.card.delta', role); dragLeave('dashboard.card.delta'); }}
                        data-logical="dashboard.card.delta"
                        style={dragStyle('dashboard.card.delta')}
                      >
                        {typographic(<div style={{ color: positive ? '#107c10' : '#c50f1f', fontWeight: 500 }}>{positive ? '+' : ''}{delta}% vs last week</div>, cardDeltaSize, deltaLH)}
                      </div>
                      <div
                        onDragEnter={e => { e.preventDefault(); dragEnter('dashboard.card.window'); }}
                        onDragLeave={() => dragLeave('dashboard.card.window')}
                        onDragOver={e => { e.preventDefault(); }}
                        onDrop={e => { e.preventDefault(); const role = e.dataTransfer.getData('text/x-semantic-role'); if (role && onRemapRole) onRemapRole('dashboard.card.window', role); dragLeave('dashboard.card.window'); }}
                        data-logical="dashboard.card.window"
                        style={dragStyle('dashboard.card.window')}
                      >
                        {typographic(<div style={{ textTransform: 'uppercase', letterSpacing: 0.5, opacity: 0.65, marginBottom: (spacingMap.xs + 2) }}>{safeText('dashboard.window')}</div>, cardWindowSize, footnoteLH)}
                      </div>
                      {debugSpacing && hoverPadIdx === i && (
                        <div style={{
                          position:'absolute',
                          top:4, left:4,
                          background:'rgba(0,0,0,0.75)', color:'#fff', fontSize:10,
                          padding:'2px 6px', borderRadius:4, lineHeight:1.2,
                          fontFamily:'ui-monospace,monospace'
                        }}>
                          {`card pad: v${padT}px h${padL}px${hero? ' +hero':''}`}
                        </div>
                      )}
                    </div>
                    {/* Removed interior pink overlay to reduce visual overwhelm; card interior stays neutral */}
                  </div>
                );
              })}
              {debugSpacing && (
                <>
                  {/* L1 container padding edge badges */}
                  <div aria-hidden style={{ position:'absolute', top: containerPadTop/2, left:'50%', transform:'translate(-50%, -50%)', background:'#7a294d', color:'#FFE1F0', fontSize:9, fontFamily:'ui-monospace,monospace', padding:'2px 6px', borderRadius:4, lineHeight:1.1, boxShadow:'0 1px 3px rgba(0,0,0,0.35)', pointerEvents:'none', zIndex:6 }}>T {containerPadTop}px</div>
                  <div aria-hidden style={{ position:'absolute', bottom: containerPadBottom/2, left:'50%', transform:'translate(-50%, 50%)', background:'#7a294d', color:'#FFE1F0', fontSize:9, fontFamily:'ui-monospace,monospace', padding:'2px 6px', borderRadius:4, lineHeight:1.1, boxShadow:'0 1px 3px rgba(0,0,0,0.35)', pointerEvents:'none', zIndex:6 }}>B {containerPadBottom}px</div>
                  <div aria-hidden style={{ position:'absolute', left: containerPadLeft/2, top:'50%', transform:'translate(-50%, -50%)', background:'#7a294d', color:'#FFE1F0', fontSize:9, fontFamily:'ui-monospace,monospace', padding:'2px 6px', borderRadius:4, lineHeight:1.1, boxShadow:'0 1px 3px rgba(0,0,0,0.35)', pointerEvents:'none', zIndex:6 }}>L {containerPadLeft}px</div>
                  <div aria-hidden style={{ position:'absolute', right: containerPadRight/2, top:'50%', transform:'translate(50%, -50%)', background:'#7a294d', color:'#FFE1F0', fontSize:9, fontFamily:'ui-monospace,monospace', padding:'2px 6px', borderRadius:4, lineHeight:1.1, boxShadow:'0 1px 3px rgba(0,0,0,0.35)', pointerEvents:'none', zIndex:6 }}>R {containerPadRight}px</div>
                </>
              )}
            </div>
          );
        })()}
      </div>
    </>
  );
}

export default DashboardScenario;
