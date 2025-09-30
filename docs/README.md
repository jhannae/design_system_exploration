# Harmonic Typography & Contextual Mapping (Draft v0.1)

> Draft status: Comprehensive initial pass. Expect refinement passes for data points, examples, and voice alignment with Fluent content guidelines.

---
## Executive Summary
Modern Microsoft product surfaces use divergent, hand-tuned typographic scales that increase cognitive load, slow design & engineering convergence, and introduce accessibility risk. A **harmonic ramp model** (parametric type scale) paired with **locked core tokens** and **contextual semantic mappings** delivers: consistency, predictable hierarchy, adaptive responsiveness, international resilience, and governed flexibility.

**Core Strategy:**
1. Define a mathematically coherent harmonic scale (the *ramp*).  
2. Export it as a stable, versioned token set.  
3. Allow contexts (Dashboard, Chat, Spreadsheet, etc.) to map semantic roles onto ramp slots—overridable while keeping the ramp immutable.  
4. Provide tooling (the Typography Studio) to visualize, compare, and safely override mappings under guardrails.  

**Outcome Targets:**
- Reduce distinct production font-size declarations (baseline audit TBD) by ≥40%.
- Eliminate sub-threshold body text (target: no body < 12px; aim 14px+ default for Latin).
- Decrease design review iteration cycles on typography hierarchy by ~25%.
- Improve localization reflow predictability (fewer overflow regressions).

---
## 1. What Are Harmonic Ramps?
**Harmonic ramps** are parametric type scales whose intervals are tuned for perceptual smoothness *and* controlled contrast across a wide band of experiences—from high‑drama marketing heroes to ultra‑dense data grids—without redefining the underlying math each time. This section (and the next) describes the **static (non‑fluid)** form; fluid viewport adaptation is introduced later.

### Why not “just a geometric scale”?  
Pure geometric (single fixed ratio) scales either:
1. Use a large ratio → great dramatic separation for marketing, but produce jarring jumps and wasted vertical space in dense UIs (Spreadsheet, Code Editor).
2. Use a small ratio → comfortable in dense contexts, but lacks sufficient contrast for hero / narrative surfaces (Display looks timid, headings collapse toward body).

### What makes it “harmonic” here
We blend two conceptual interval regimes (compact & expressive) within a single governed ratio envelope. Even without fluid behavior this yields:
- **Contrast Flexibility (static variants):** You can choose a compact or expressive parameter set without changing the role ordering logic.
- **Perceptual Evenness:** Interval progression avoids visually abrupt jumps that plague naïve geometric sequences.
- **Contextual Headroom:** High tiers keep enough separation so adding a subtitle or extra heading tier doesn’t collapse hierarchy.
- **Anchored Base Stability:** Body remains the invariant anchor; hierarchy flexes above and below it.

### Core Properties
- Parametric & versionable (auditable change surface)
- Fluid interpolation between compact & expressive extremes (no breakpoint jump artifacts)
- Script & typeface aware (ratio damping, line-height adaptation baked in—not bolted on)
- Deterministic semantic role derivation (display → headings → subtitle (if room) → body → caption/footnote)
- Governed contrast envelope (prevents accidental over-expansion of top tiers)

> One governed model flexes between high‑contrast narrative surfaces and dense data contexts without introducing new arbitrary size tokens—even before any fluid interpolation is applied.

---
## 2. Anatomy of the Harmonic Formula (Static Form)
This is the non‑fluid, viewport‑agnostic form. A single ratio `R` and base size `B` generate all positive and negative steps.

### 2.1 Positive Steps
Let `P = steps` (count of positive sizes including display and body). Index `i = 0` is the largest (display); `i = P-1` is the base/body.
```
S_i = B * R^(P-1 - i)    for i = 0 .. P-1
```
Thus: `Display = B * R^(P-1)` and `Body = B`.

### 2.2 Negative Steps (Caption / Footnote)
Let `N = negative_steps`. Caption corresponds to `j=0`, footnote to `j=1`.
```
S_{P + j} = B / R^(j+1)    for j = 0 .. N-1
```

### 2.3 Choosing R (Ratio) & B (Base)
- **Base (B):** Legibility anchor; set via accessibility & cross‑script minimums.
- **Ratio (R):** Governs vertical contrast. Larger R → more drama; smaller R → denser rhythm. We constrain R inside a governance envelope (e.g. 1.08–1.30) so contexts don’t fork the aesthetic.

### 2.4 Subtitle Insertion (Structural Only)
If `P >= 6`, we may label one intermediate step as `subtitle` after headings (h1–h3) and before body. This does **not** change numeric values—only semantic labeling.

Each role has a recommended vertical rhythm envelope (min ↔ max). These were derived from internal readability studies (eye saccade comfort, line discernibility) and tuned to prevent excessive rag height on dense surfaces.

**Rationale for these bands:**
- Empirical readability studies (Microsoft/Fluent, external): body 1.42–1.50 is optimal for Latin; headings tighter (1.04–1.15) for grouping; captions/footnotes 1.15–1.25 for legibility without wasted space.
- Industry standards: WCAG, Material Design, Apple HIG, and typographic literature (e.g., Bringhurst) recommend similar bands.
- Script adaptation: CJK/Arabic require 2–6% higher multipliers for glyph complexity and vertical density.
- Fluent precedent: Prior token sets and Figma libraries validated by designer feedback and accessibility audits.
- Practical constraints: Min/max values avoid baseline jumpiness, maintain tap target size, and ensure readability at smallest allowed size.

### 2.6 Density Modes: How to Use Line-height Bands
This section explains how to use the min/mid/max line-height values above for different product scenarios and user needs.

**When and Why to Pick Each Mode:**

**Rules:**

| Role | Min (Compact) | Mid (Baseline) | Max (Comfortable) | Notes |
|------|---------------|----------------|-------------------|-------|
| display  | 1.04 | 1.06 | 1.08 | Tight to maintain hero impact; increase only slightly for large blocks. |
| h1       | 1.05 | 1.075 | 1.10 | Keeps multi-line titles stable without introducing floppy leading. |
| h2       | 1.08 | 1.115 | 1.15 | Balances section heading scan vs block cohesion. |
| h3       | 1.12 | 1.16 | 1.20 | More generous to avoid crowding when used inline with body clusters. |
| subtitle | 1.25 | 1.285 | 1.32 | Higher to improve legibility of mid-weight, mid-size explanatory lines. |
| body     | 1.42 | 1.46  | 1.50 | Core reading comfort window (static midpoint ≈ 1.46). |
| caption  | 1.18 | 1.215 | 1.25 | Prevents cramped appearance while conserving vertical space near data. |
| footnote | 1.15 | 1.175 | 1.20 | Slightly tighter than caption to differentiate density subtly. |

Implementation Guidance:
- Static (non‑fluid) ramp may pick Mid for most roles; choose Min for dense modes; choose Max for comfort or long-form reading contexts.
- Avoid mixing extremes in adjacent lines (e.g. display at max next to body at min) to reduce jumpy baseline rhythm.
- Script adjustments (Arabic +4–6%, CJK +2–3% for mid/upper headings) apply multiplicatively after selecting the base multiplier.
- Typeface line-height tweak (if present) multiplies both min and max uniformly to preserve proportion.

> Choosing a consistent strategy (all Mid, or Min for headings + Mid for body) is more important than micro-tuning individual roles in isolation.

### 2.6 Static Parameter Reference
| Symbol | Meaning | Example |
|--------|---------|---------|
| `B` | Base/body size (px) | 16 |
| `R` | Ratio between adjacent positive steps | 1.2 |
| `P` | Positive step count | 6 |
| `N` | Negative step count | 2 |
| `S_i` | Size at positive index i | — |
| `S_{P+j}` | Size at negative index j | — |

### 2.7 Static Derivation Flow
1. Pick B (legibility baseline) & permissible ratio window.
2. Select R inside window based on desired contrast profile.
3. Generate positive steps with `S_i` formula.
4. Generate negative steps with inverse powers.
5. Assign deterministic semantic roles.

> Everything above is invariant for a given (B,R,P,N). Fluid adaptation simply *moves* B and R within pre‑approved bounds over context like viewport or user settings; see next section.

## 3. Fluid Transformation (Turning Static Ramps Adaptive)
This optional layer varies base and ratio across an environmental axis (viewport today; user preference or container density tomorrow) **without changing the discrete slot logic**.

### 3.1 Interpolated Base & Ratio
```
t_raw = (w - vw_min) / (vw_max - vw_max)
t = clamp(t_raw, 0, 1)
B(w) = lerp(base_min, base_max, t)
R_raw(w) = lerp(ratio_min, ratio_max, t)
```

### 3.2 Adjustments
```
R_script = R_raw(w) * script_mod            // CJK 0.97, Arabic 0.99
R_damped = 1 + (R_script - 1) * (1 - typeface_damping)
R_eff(w) = clamp(R_damped, ratio_min, ratio_max)
```

### 3.3 Fluid Size Equations
```
S_i(w)      = B(w) * R_eff(w)^(P-1 - i)
S_{P + j}(w)= B(w) / R_eff(w)^(j+1)
```

### 3.4 Line-height Interpolation
```
LH(role, w) = S_role(w) * lerp(m_min(role), m_max(role), ease(t))
```
`ease(t)` affects *preview* only; exported tokens use linear clamp for auditability.

### 3.5 Why Fluid Is Additive (Not Fundamental)
- The semantic ordering & role derivation do not depend on fluid math.
- Static ramp guarantees fallback (e.g., print, constrained platforms).
- Fluid adds responsiveness & perceptual continuity—no breakpoint jumps.

### 3.6 Guardrails
- Clamp bounds (vw_min/vw_max) fixed per ramp version.
- Ratio envelope blocks over‑expressive hero inflation.
- Script & typeface modifiers applied *after* interpolation for consistency.
- Minimum body size never allowed to interpolate below accessibility floor (e.g. 12px absolute Latin default; localized floors per script if higher).
- Caption / footnote cannot drop below contrast legibility threshold; if interpolation would under-run, value is clamped and ratio compression absorbed above.
- Line-height multipliers enforce a lower bound (no role < its min envelope even at smallest viewport) to preserve scanability and tap target readability.
- Subtitle suppressed automatically if available positive slots would force body below its floor.
- Any fluid adjustment that would create a sub-1.08 effective ratio for mid tiers triggers a fallback to static to avoid hierarchy collapse.

> Remove fluid and you still have a valid, accessible, governed scale. Add fluid and you gain adaptive expressiveness inside the same cognitive model.

---
## 4. Flexibility: Contextual Ramps vs Mappings (Model-First)
We separate *the mathematical model* (ramp) from *semantic intent* (mapping). The model is **locked** to ensure stability and shared mental model; the mapping is **contextual** to encode hierarchy differences across products. This enables:
- Consistent token names for tooling & analytics
- Safe overrides localized to contextual semantics
- Predictable performance & caching
- Cross-team portability (a designer moving from Chat to Dashboard recognizes scale proportions)

Where flexibility lives:
| Layer | Mutable? | Purpose |
|-------|----------|---------|
| Ramp parameters (base/ratio counts) | Governed (rare) | Versioned evolution |
| Mapping (logical ID → semantic role) | Allowed (tracked) | Contextual hierarchy |
| Semantic → slot assignment | Algorithmic (deterministic) | Stability & cognition |
| Density & line-height | Adaptive within bounds | Readability tuning |

---
## 5. Building Contextual Mappings
When deriving a mapping for a scenario:

Decision Inputs:
- Hierarchy Depth (how many heading cuts needed?)
- Content Scan Pattern (glanceable vs sustained reading)
- Density Target (compact dashboards vs relaxed marketing hero)
- Interaction Frequency (high-frequency areas lean toward tighter vertical rhythm)
- Contrast / Accessibility Needs (minimum legibility floor, cognitive grouping)
- Script Localization Risk (anticipate expansion vs CJK compactness)
- Data vs Narrative Balance (structured tables vs prose)

Heuristics:
- Introduce `subtitle` only when ≥6 positive steps and at least one heading tier exists above body.
- Limit to a single body base; additional body tiers enumerate (Body 2, Body 3) for compositional variants.
- Prefer collapsing deepest heading tier before sacrificing base legibility under compression.
- Maintain min body size ≥ 12px (practical ≥ 14px Latin).
- Negative steps capped at 2 for most scenarios (Caption + Footnote). Extra micro tiers require explicit approval.

Outcome Artifact: Mapping Table (Logical ID → Semantic Role) + Rationale + Accessibility Notes.

---
## 6. Governance: "Lock the Ramp, Provide a Standard Mapping"
**Why lock the ramp?**
- Prevents fragmentation: multiple divergent scales erode brand & predictability.
- Enables performance optimizations (shared CSS vars / token hashing).
- Simplifies diffing: changes in rendered UI are mapping shifts, not mathematical noise.
- Supports analytics (can measure role usage vs a single baseline).

**Why provide a standard mapping?**
- Bootstraps new surfaces (“good default” reduces time-to-first-prototype).
- Encourages semantic consistency (body vs caption usage uniformity).
- Enables accessible fallback when contextual mapping incomplete.

### How Standard Mapping is determined
Standard mapping is set by analyzing the hierarchy and information architecture of each product scenario, then aligning each logical UI element to the semantic ramp slot that best matches its intended prominence and scan pattern. The process includes:
- **Hierarchy analysis:** Break down scenario content into headline, core, supporting, and meta layers.
- **Role-to-slot alignment:** Assign display/h1/h2 to anchors, body to core reading, caption/footnote to meta, subtitle to secondary context if ramp depth allows.
- **Density/context sensitivity:** Favor body/caption for dense UIs; use more headings/subtitle for expressive/narrative surfaces.
- **Accessibility/cognitive load:** Ensure body is always present and legible; avoid mapping important content to minor slots.
- **Consistency/cognitive portability:** Keep mappings uniform across similar scenarios for predictability.
- **Feedback/precedent:** Reference Fluent token history, Figma libraries, and designer feedback.
- **Override logic:** Document and justify any intentional deviations.

In short: Standard mapping is a deliberate, scenario-driven assignment of semantic roles to UI elements, balancing hierarchy, density, accessibility, and consistency for both users and designers.

**Why allow override?**
- Real products diverge: dense telemetry cards differ from narrative docs.
- Encourages intentional, documented deviations instead of silent drift.
- Allows progressive enhancement without forking the core scale.

Governance Mechanisms:
- Versioned ramp spec (e.g. `typographyRamp.v1`).
- Mapping registry with review metadata (owner, rationale, date, success metrics).
- Lint rule / design audit: flag raw pixel sizes not landing on ramp.
- Override TTL / periodic review.

---
## 7. Context Case Study: Dashboard
**Purpose:** High-density metric & status visualization with quick comparative scanning.  
**Hierarchy Needs:** One strong headline metric (can use h2/h3 sizes), supporting deltas (subtitle), descriptive labels (caption), ambient meta (footnote).

| Logical ID | Semantic Role | Rationale |
|------------|---------------|-----------|
| `dashboard.header` | display | Surface-level anchor & orientation |
| `dashboard.card.metricValue` | h2 | Primary quantitative focus |
| `dashboard.card.delta` | subtitle | Secondary magnitude context without competing with metric |
| `dashboard.card.metricLabel` | caption | Concise taxonomy label |
| `dashboard.card.window` | caption | Temporal framing |
| `dashboard.updated` | caption | Low-emphasis freshness meta |

**Locked Decisions:** Subtitle is reserved; no additional heading depth needed beyond h2/h3 in most cards. Body usage minimized to reduce mixed paragraph scan cost.  
**Accessibility:** Minimum size ≥ 14px for captions in Latin; line-height preserved ≥ 1.15 for small text; color contrast guidelines enforced separately.

---
## 8. Context Case Study: Chat
**Purpose:** Conversational turn-taking with variable message length.  
**Hierarchy Needs:** Channel title (h1/h2), message body (body), per-message metadata (caption), occasional system notices (subtitle or h3 when elevated).

| Logical ID | Semantic Role | Rationale |
|------------|---------------|-----------|
| `chat.title` | h1 | Conversation anchor |
| `chat.message.body` | body | Core reading content |
| `chat.message.meta` | caption | Time / sender meta minimal visual weight |
| `chat.sample.mixed` | body | Mixed content fallback |

**Locked Decisions:** Body must remain base legibility anchor; headings rarely exceed h1 for conversational ergonomics. Subtitle generally omitted unless system-level emphasis introduced.  
**Accessibility:** Sustained reading requires stable line-height scaling; metadata remains ≥ 12px.

---
## 9. Context Case Study: Spreadsheet
**Purpose:** Dense numerical + textual grid with formula inputs.  
**Hierarchy Needs:** Sheet title (h2), cell contents (body), headers & formula meta (caption), notes (caption/footnote).  

| Logical ID | Semantic Role | Rationale |
|------------|---------------|-----------|
| `spreadsheet.title` | h2 | Context anchor above grid |
| `spreadsheet.fx.input` | body | Primary editing size |
| `spreadsheet.fx.label` | caption | Non-disruptive label |
| `spreadsheet.table.head` | caption | Compact header row to maximize vertical real estate |
| `spreadsheet.table.cell` | body | Legibility priority for scan + edit |
| `spreadsheet.table.note` | caption | Supplementary annotation |

**Locked Decisions:** No subtitle; heading depth minimized. Negative tiers limited to caption + (optional) footnote for disclaimers.  
**Accessibility:** Grid cells maintain sufficient size for low-contrast monitors (≥ 14px default), with user pref scaling handled elsewhere.

---
## 10. Context Case Study: Code Editor
**Purpose:** Sustained reading + scanning of structured code tokens.  
**Hierarchy Needs:** File / explorer titles (h2), line content (body), status meta (caption).  

| Logical ID | Semantic Role | Rationale |
|------------|---------------|-----------|
| `code.explorer.title` | h2 | Section anchor |
| `code.explorer.folder` | body | Navigable listing baseline |
| `code.file.title` | h2 | Active file prominence |
| `code.file.line` | body | Core monospaced content |
| `code.status.bar` | caption | Low-priority status info |

**Locked Decisions:** Avoid excessive heading tiers to prevent distraction. Subtitle unused; body must align cleanly with baseline grid to enable code wrap predictability.  
**Accessibility:** Focus on maintaining >= 1.42 line-height multiplier for body at compact extremes.

---
## 11. Additional Contexts (Summaries)
**Document / Long-form:** Introduces deeper heading depth (up to h3) and optional subtitle for executive summary lines; multiple body tiers permissible for pull quotes vs narrative.

**Marketing Landing:** Utilizes full positive range (display + h1–h3 + subtitle + base body) with enlarged fluid expansion range. Emphasis on differential scaling for hero vs supporting body.

**Email:** Mirrors reading patterns of document but with condensed metadata (caption) and emphasis on subject (h2/h3) vs preview (caption/body).

**Kanban:** Card titles as body or h2 depending on lane density; meta condensed to caption; subtitle rarely needed.

---

---
## 13. Accessibility & Internationalization
Adjustments:
- Script ratio modulation (CJK -3%, Arabic -1%) to curb runaway vertical expansion.
- Line-height expansion for Arabic calligraphic forms.
- Lower subtitle insertion threshold only when readability unaffected (≥6 positives ensures room).
- Fail-safes: if computed size < min body threshold, escalate to min.

---
## 14. Tooling & Automation
Components:
- Typography Studio (current prototype) for visualization, role remapping, token export.
- Debug overlay (roles array) ensures taxonomy integrity.
- Planned: mapping persistence, version diff viewer, override audit log, CI linter (non-ramp pixel usage), Figma plugin alignment.

---
## 15. Metrics & Validation Plan
| Metric | Baseline (TBD) | Target | Measurement Method |
|--------|----------------|--------|--------------------|
| Distinct font sizes in prod |  X | -40% | Static code scan + telemetry |
| Sub-12px body occurrences |  X | 0 | Audit script |
| Design review iteration count |  X | -25% | Design ops tracking |
| Localization overflow defects |  X | -30% | Bug tracker tagging |
| Ramp version adoption (v1) | 0% | 80% in 2 quarters | Token usage telemetry |

---
## 16. Adoption Roadmap
Phase 0 (Now): Prototype + taxonomy stabilization.
Phase 1: Dashboard + Chat production pilot; mapping registry established.
Phase 2: Spreadsheet + Code Editor + Document integration; Figma plugin beta.
Phase 3: Marketing + Email + Kanban; CI lint enforcement.
Phase 4: Analytics dashboards; override lifecycle automation; governance review.

Dependencies: Accessibility review, localization test harness, design education sessions.

---
## 17. Risk & Mitigation
| Risk | Impact | Likelihood | Mitigation |
|------|--------|-----------|------------|
| Teams fork ramp | Fragmentation | Medium | Locked spec + lint + review gate |
| Overuse of subtitle | Hierarchy noise | Medium | Insertion rules + audit |
| Pushback on locked base | Adoption delay | Medium | Provide data on inconsistency cost |
| Localization regressions | Accessibility | Low | Early script test sheets |
| Version drift | Confusion | Medium | Semantic versioning + deprecation policy |

---
## 18. Governance & Versioning
Policy:
- Major version = parameter change affecting calculated sizes.
- Minor version = mapping defaults or new semantic role addition.
- Patch = bug fix (e.g., ratio damping miscalc).

Change Proposal Template:
1. Motivation
2. Impacted roles / contexts
3. Accessibility impact analysis
4. Rollout & rollback plan
5. Owner & review date

---
## 19. Open Questions / Decisions Log
| Item | Status | Next Action |
|------|--------|-------------|
| Min Latin body size (14 vs 15) | Pending | Collect readability test data |
| Additional micro tier beyond footnote | Defer | Confirm actual use cases |
| Automatic dynamic subtitle removal below width threshold | Explore | Prototype folding effect |
| Ratio range for extreme marketing hero | Pending | Performance test at large viewports |

---
## 20. Appendix
### 20.1 Sample Role Derivation (6 positives, 2 negatives)
Indices: 0 1 2 3 4 5 6 7  
Roles: display h1 h2 h3 subtitle body caption footnote

### 20.2 Pseudo Code (Derivation)
```ts
const baseIndex = positives - 1;
role[0] = baseIndex === 0 ? 'body' : 'display';
for (h of ['h1','h2','h3']) fill until baseIndex;
if (positives >= 6) insert 'subtitle' if slot remains;
fill remaining pre-base slots with 'body';
append negatives: caption, footnote;
```
### 20.3 Example clamp Token
```css
--font-body: clamp(14px, calc(11.2px + 0.52vw), 18px);
```
### 20.4 Script Line-height Adjust Snippet
Arabic: +4–8% range; CJK: +2–3% mid/upper headings; Body baseline unaffected beyond minor expansion.

---
## 21. Next Steps (For This Draft)
- Populate baseline metrics (design ops + telemetry ingestion).
- Insert real screenshot examples (Dashboard, Chat, Spreadsheet comparisons).
- Add before/after diff visual (legacy vs harmonic).
- Validate accessibility thresholds with A11y team.
- Final editorial polish & style guide alignment.

> End of draft.
