# Design System Architecture Overview

This document supplements `README.md` and explains the adaptive spacing, typography, and i18n resilience layers implemented in the project.

## 1. Parametric Spacing Lattice
The spacing system is generated from a small set of tunable parameters inside the design system provider:
- `baseSpace` – root spacing unit (px).
- `ratio` – harmonic multiplier controlling interval growth between steps.
- `microSteps`, `positiveSteps` – count of steps below/above the base.
- Scenario / density / platform modifiers (applied as multipliers or clamps).
- Optional fluid modulation (disabled by default unless `fluidBaseEnabled` / `fluidRatioEnabled` flags are true) that previously overrode values but now proportionally adjusts them.

Generated tokens form an ordered array and are mapped into a semantic `spacingMap` (`xs, sm, md, lg, xl`) in `ContextualVisualization`.

### Locale Spacing Adjust
Locale metadata (`i18n/meta.ts`) can define `spacingAdjust` (e.g., slight enlargement for scripts that benefit from more breathing room). This adjust factor is applied when building the semantic spacing map:
```ts
const sorted = spacingTokens.sort(...).map(t => ({ ...t, value: Math.round(t.value * adjust) }));
```
Fallback map: `{ xs:4, sm:8, md:12, lg:20, xl:32 }` if tokens unavailable.

## 2. Hybrid Fluid Typography
Typography blends two harmonic systems:
- Compact system: `(Base Min, Ratio Min)`
- Expressive system: `(Base Max, Ratio Max)`
Viewport interpolation (between `minViewport` and `maxViewport`) linearly mixes these systems; easing only affects preview curves (not exported clamps).

### Role Derivation
Ramp indices are mapped to semantic roles: `display, h1, h2, h3, body, caption, footnote` with negative steps folding into small text roles.

### Script-Modulated Ratio
`Ratio Max` is script-adjusted:
- CJK: `-3%`
- Arabic: `-1%`
- Latin: unchanged
This softens excessive contrast for dense glyph scripts.

## 3. Script-Aware Line Height & Letter Spacing
Implemented in `i18n/typographyAdapt.ts`:
- Each script has a `lineHeightMultiplier`.
- Headings receive only half of the added expansion to avoid airy display styles.
- Density adjusts final pixel line-height (compact tightens, comfortable loosens).

Computation pipeline per role:
```
base role unitless LH -> script multiplier -> density factor -> rounded px output
```
Letter-spacing is currently neutral (`0em`) across scripts (placeholder for future tuning).

## 4. i18n Resilience Layer
Files:
- `i18n/resolver.ts` – `t(locale, path, ...args)` with fallback -> English; emits missing key events for overlay.
- `i18n/devOverlay.tsx` – hotkey (`Cmd/Ctrl + Shift + L`) toggles missing key list.
- `i18n/meta.ts` – script metadata + optional spacing adjust.

Missing keys are throttled (batched console warnings) and also appear in the overlay to aid completion.

### Migration Strategy
Legacy inline dictionaries remain for: Japanese, Chinese, Korean, Arabic (scenario-level) while resolver currently powers `dashboard` and `chat` domains for locales with resource packs (`en`, `ja`, `ar`). Gradual migration keeps risk low.

## 5. Error Isolation
`ErrorBoundary.tsx` wraps visualization surfaces preventing a single rendering fault from crashing the entire UI.

## 6. Extensibility Hooks
Potential next enhancements:
- Export spacing + typography tokens as CSS Custom Properties with `clamp()` expressions.
- Add locale-driven microtypography (punctuation spacing, justification preferences).
- Provide testing utilities (e.g., expect no missing keys after full migration).
- Introduce design token diff panel (before/after ratio/base adjustments).

## 7. Quick Reference
| Concern | File | Notes |
|---------|------|-------|
| Spacing lattice generation | `DesignSystemProvider.tsx` | Fluid flags off by default for clarity |
| Locale spacing adjust | `ContextualVisualization.tsx` | Applies `spacingAdjust` per script |
| Typography adaptation | `i18n/typographyAdapt.ts` | Script multipliers + heading dampening |
| Resolver + fallback | `i18n/resolver.ts` | Emits missing key events |
| Missing key overlay | `i18n/devOverlay.tsx` | Hotkey toggle |
| Error boundary | `ErrorBoundary.tsx` | Prevents cascade failures |

## 8. Operational Guidelines
- When adding a new string: add to resource file (`resources.en.ts`), copy to other locales or allow fallback (will surface in overlay if missing).
- When introducing a new script: update `meta.ts` and `typographyAdapt.ts` with multipliers.
- Keep param changes (base/ratio) observable by ensuring fluid flags match desired behavior (explicit on/off rather than implicit overrides).

---
This document will evolve alongside deeper token export, accessibility heuristics, and full i18n migration.
