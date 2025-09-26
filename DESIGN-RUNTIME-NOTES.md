# RTL, Spacing Dynamics & Scenario Modularization

## Overview
This document summarizes recent architectural improvements applied to the Contextual Visualization system:

1. RTL Migration & Logical Properties
2. Spacing Dynamics Abstraction (`buildSpacingDynamics`)
3. Scenario-Level Code Splitting & Lazy Loading
4. Flicker-Free Scenario Transitions (Persistent Previous Render)
5. Fluid Typography Hybrid Model + Script Modulation
6. Email Narrow Layout Fix & Responsive Breakpoints
7. Preload Strategy for Performance

---
## 1. RTL Migration
All directional CSS has been migrated to logical properties or conditionally mirrored values. Key patterns:
- Use `dir` on root scenario wrappers to propagate direction.
- Replace `marginLeft`/`marginRight` with `marginInlineStart`/`marginInlineEnd` (or computed object with RTL ternary).
- Sticky/fixed UI that depends on horizontal placement uses conditional inline-start vs inline-end logic.
- No hard-coded LTR assumptions remain inside extracted scenarios.

## 2. Spacing Dynamics (`buildSpacingDynamics`)
Central helper derives adaptive spacing primitives from three inputs:
- `baseToken`: Source spacing token (or synthesized mid-ramp average).
- `estRatio`: Geometric spacing ratio estimated from consecutive ramp values.
- `density`: One of `compact | standard | comfortable` feeding lightweight scale factors.

Returned object shape:
```
{ threadGap: number; itemGap: number; padX: number; padY: number }
```
Scenario components multiply these base primitives contextually (e.g., `threadGap * 0.7`) to derive:
- Column/lane gaps
- List/card vertical rhythm
- Padding clusters (Y more elastic than X in most cases)

This removed duplicated inline heuristics and ensures consistent densification/relaxation behavior.

## 3. Scenario-Level Code Splitting
Previously all scenarios lived inside `ContextualVisualization.tsx` creating a monolithic bundle and re-render churn on viewport slider drags.

Refactor steps:
- Extract each scenario into `src/scenarios/<Name>Scenario.tsx` exporting a `ScenarioProps` driven component.
- Use `React.lazy` + `Suspense` (null fallback) and a `ScenarioCapture` wrapper marking load completion.
- Maintain a `loadedScenarios` map to know when a scenario chunk is ready.

Benefits:
- Smaller initial bundle.
- Independent parsing/execution of rarely used scenarios.
- Clearer mental separation of surface concerns.

## 4. Flicker-Free Transitions
Issue: Width slider interactions triggered Suspense fallback flashes when scenarios swapped quickly.
Solution:
- Preserve the previously rendered scenario element in `lastScenarioRef` until the new lazy module reports loaded.
- Null Suspense fallback prevents layout shift.
- Idle preloading (see below) further reduces cold-start probability.

## 5. Fluid Typography Hybrid Model
Two-tier harmonic interpolation:
- `BaseMin/BaseMax` define compact vs expressive body size endpoints.
- `RatioMin/RatioMax` define interval compression vs expansion across the hierarchy.
- Script modulation: CJK reduces max ratio (–3%), Arabic slight reduction (–1%) to temper overshoot.
- Clamp tokens generated for each role (`--font-role`); runtime applies easing only for preview, not emitted tokens.
- Line-height dynamic interpolation with script-specific multiplier tuning (Arabic higher upper bounds; CJK slight body expansion).

## 6. Email Scenario Narrow Layout Fix
Problem: Overlap/clipping in stacked mobile layout at mid-range widths.
Adjustments:
- Broadened `veryNarrow` threshold to 650px.
- Removed restrictive `maxHeight` on message list container.
- Introduced dynamic padding & gap derivations via spacing dynamics ensuring consistent vertical breathing room.

## 7. Preload Strategy
After mount (idle or 400ms fallback), the system programmatically imports all scenario chunks to eliminate the first-interaction latency.
Extended as new scenarios (Email, Kanban, Marketing) were added.

Heuristic: Uses `requestIdleCallback` when available with a timeout to avoid starvation; safe synchronous fallback timer otherwise.

---
## Scenario Prop Contract (`ScenarioProps`)
```
interface ScenarioProps {
  context: string;
  density: string;
  width: number;
  minViewport: number; maxViewport: number;
  spacingMap: { xs; sm; md; lg; xl };
  spacingTokens?: { id:string; value:number }[];
  language: string; isRTL: boolean; activeLocale: string; darkDoc: boolean;
  resolveSize(role:string): number;
  resolveLineHeight(role:string, size:number): number;
  typographic(el:JSX.Element, size:number, lineHeight?:number, roleHint?:string): JSX.Element;
  safeText(key:string,...a:any[]): string;
  tArray<T=string>(locale:string,key:string): T[];
  buildSpacingDynamics(args:{ baseToken:number; estRatio:number; density:string }): { threadGap; itemGap; padX; padY };
  // Email-only (optional on others)
  emailSelectedIdx?: number; setEmailSelectedIdx?(i:number):void;
  emailMobileView?: 'list'|'reading'; setEmailMobileView?(v:'list'|'reading'):void;
  emailVeryNarrowRef?: MutableRefObject<boolean>;
  styles: Record<string,string>; // parent style classes if needed
}
```

---
## Next Opportunities
- Add lightweight performance instrumentation (e.g., chunk size indicators in dev overlay).
- Consider intersection-based deferred rendering for offscreen heavy scenarios.
- Export a design token manifest (JSON) for spacing similar to typography clamp tokens.
- Introduce unit tests for `buildSpacingDynamics` when test harness available.

---
## Change Log Summary
| Area | Action | Result |
|------|--------|--------|
| RTL | Logical property migration | Directional consistency across scripts |
| Spacing | Central dynamics helper | Reduced duplication, coherent density scaling |
| Email | Responsive fix & extraction | Eliminated overlap, modularized scenario |
| Code Splitting | Lazy scenarios + preload | Smaller initial bundle, no interaction hitch |
| UX | Persistent scenario rendering | Removed flicker on fast viewport drags |
| Marketing | Extraction | Independent theming & spacing tuning |
| Kanban | Extraction | Reusable lane/card rhythm logic |
| Code Editor | Extraction | Cleaner monolith reduction |

---
## Maintenance Notes
When adding a new scenario:
1. Create `<Name>Scenario.tsx` in `src/scenarios/` implementing `ScenarioProps`.
2. Add a lazy import & context branch inside `ContextualVisualization`.
3. Add to preload list & `isLazyScenario` key array.
4. Use `buildSpacingDynamics` for any spacing derivations—avoid ad-hoc magic numbers; apply contextual multipliers instead.
5. For RTL safety, rely on logical properties or conditional inline-start / inline-end decisions.

---
## Authoring Guidelines
- Prefer semantic role mapping via `resolveSize('role')` rather than direct pixel constants.
- Use `typographic()` wrapper to ensure adaptive line-height & hover inspection tooling remains functional.
- When computing dynamic ratios or estimates, sanitize divisions and fallback gracefully (see estimation patterns in scenarios).
- Keep scenario-specific visual constants (e.g., base lane counts, hero gradient) co-located in that scenario file.

---
## License & Attribution
Internal design exploration tooling. No third-party code embedded beyond dependencies declared in `package.json` (Fluent UI React, React, Vite toolchain).
