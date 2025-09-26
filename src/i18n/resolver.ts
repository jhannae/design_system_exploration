import { en } from './resources.en';
import { ja } from './resources.ja';
import { ar } from './resources.ar';
import { zh } from './resources.zh';
import { ko } from './resources.ko';
import { emitMissingKey } from './devOverlay';

// Registry of locale resource objects
const resources: Record<string, any> = { en, ja, ar, zh, ko };

// Throttled warning buffer for missing keys
const warnBuffer = new Set<string>();
let warnTimer: number | null = null;

function flushWarnings() {
  if (warnBuffer.size) {
    // eslint-disable-next-line no-console
    console.warn('[i18n-missing]', Array.from(warnBuffer));
    warnBuffer.clear();
  }
  warnTimer = null;
}

export function t(locale: string, path: string, ...args: any[]): string {
  const [domain, leaf] = path.split('.');
  const pack = resources[locale]?.[domain];
  let val = pack?.[leaf];
    if (val == null) {
    const fallbackPack = resources.en?.[domain];
    val = fallbackPack?.[leaf];
    if (val == null) {
      const key = `${locale}:${path}`;
      if (!warnBuffer.has(key)) warnBuffer.add(key);
      if (warnTimer == null) warnTimer = window.setTimeout(flushWarnings, 200);
        try { emitMissingKey({ key: path, locale, timestamp: Date.now() }); } catch {}
      return `[${path}]`;
    }
  }
  if (typeof val === 'function') {
    try { return val(...args); } catch { return '[fn-error]'; }
  }
  if (Array.isArray(val)) return '[array]';
  return String(val);
}

export function tArray<T=string>(locale: string, path: string): T[] {
  const [domain, leaf] = path.split('.');
  const pack = (resources as any)[locale]?.[domain];
  let val = pack?.[leaf];
  if (!Array.isArray(val)) {
    const fallbackPack = (resources as any).en?.[domain];
    const fb = fallbackPack?.[leaf];
    if (Array.isArray(fb)) return fb as T[];
    return [];
  }
  return val as T[];
}

export function hasKey(locale: string, path: string): boolean {
  const [domain, leaf] = path.split('.');
  const resAny = resources as Record<string, any>;
  const enAny = en as Record<string, any>;
  return !!resAny[locale]?.[domain]?.[leaf] || !!enAny?.[domain]?.[leaf];
}
