import React, { useEffect, useState } from 'react';

interface MissingKeyEvent { key: string; locale: string; timestamp: number; }

// Simple pub-sub for missing keys (hook into resolver later if desired)
const listeners: ((e: MissingKeyEvent)=>void)[] = [];
export function emitMissingKey(e: MissingKeyEvent){ listeners.forEach(l=> l(e)); }
export function onMissingKey(fn:(e: MissingKeyEvent)=>void){ listeners.push(fn); return ()=>{ const i=listeners.indexOf(fn); if(i>=0) listeners.splice(i,1); }; }

export const MissingKeyOverlay: React.FC<{ active: boolean; }> = ({ active }) => {
  const [items, setItems] = useState<MissingKeyEvent[]>([]);
  useEffect(()=>{
    if(!active) return; // don't track if overlay off
    return onMissingKey(e => {
      setItems(prev => prev.find(p=>p.key===e.key && p.locale===e.locale) ? prev : [...prev, e]);
    });
  }, [active]);
  if(!active) return null;
  return (
    <div style={{ position:'fixed', bottom:16, right:16, width:300, maxHeight:320, overflow:'auto', background:'#0f172a', color:'#f1f5f9', fontFamily:'system-ui, monospace', fontSize:12, padding:'12px 14px', borderRadius:10, boxShadow:'0 4px 18px rgba(0,0,0,0.4)', zIndex:9999 }}>
      <div style={{ fontWeight:600, marginBottom:8 }}>Missing i18n Keys ({items.length})</div>
      {items.length===0 && <div style={{ opacity:0.6 }}>No missing keys observed.</div>}
      {items.map(it => (
        <div key={it.key} style={{ padding:'4px 0', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
          <div>{it.key}</div>
          <div style={{ opacity:0.6 }}>{it.locale} • {new Date(it.timestamp).toLocaleTimeString()}</div>
        </div>
      ))}
    </div>
  );
};

// Hotkey hook (Cmd+Shift+L) to toggle overlay
export function useMissingKeyOverlayToggle(): [boolean, (v:boolean)=>void] {
  const [active, setActive] = useState(false);
  useEffect(()=>{
    const handler = (e: KeyboardEvent) => {
      const mac = navigator.platform.toLowerCase().includes('mac');
      if ((mac ? e.metaKey : e.ctrlKey) && e.shiftKey && e.key.toLowerCase()==='l') {
        setActive(a=>!a);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);
  return [active, setActive];
}
