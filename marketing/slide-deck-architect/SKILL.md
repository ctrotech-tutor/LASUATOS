---
name: slide-deck-architect
description: Design and build clean, human-crafted, editable PowerPoint (.pptx) presentations for any purpose — startup pitch decks, product launches, software/system architecture decks, client proposals, project sprint demos, strategy reviews, workshops, and executive financial reports. Use whenever an AI agent needs to turn project files, codebases, specs, Word docs, spreadsheets, research, or rough notes into a visually varied, low-density presentation with native editable charts, clean tables, architecture flows, embedded glyph-safe fonts, and automated visual QA.
---

# Slide Deck Architect

Create any presentation from whatever project, document, codebase, or dataset you are working on — without producing generic "AI-slop" slides. Every deck gets an audience-appropriate narrative arc, varied intentional slide backgrounds, restrained editorial typography, native editable OOXML charts and tables, portable embedded fonts, and full automated + visual verification before delivery.

## Core Principles

1. **Adapt Structure to Purpose:** Match the deck blueprint to what the user is actually trying to achieve (pitching investors, explaining system architecture, winning a client proposal, demoing sprint progress, teaching a workshop, or reporting financials). Never force a rigid template onto the wrong problem.
2. **Verify Every Fact Before Designing:** Ground numbers, timelines, architecture names, pricing, and specs directly in the workspace files, spreadsheets, docs, or codebase. Reconcile mismatches explicitly instead of inventing filler.
3. **One Message Per Slide:** Give each slide one clear headline takeaway (`<= 12` words, declarative sentence) and 30-40% open whitespace. Split dense topics cleanly rather than shrinking fonts to cram more bullets.
4. **Human Editorial Restraint:** Never trap every bullet list inside identical bordered cards with colored left stripes, emoji icons, and status-pill badges. Place typography directly on the canvas using scale contrast, hairlines, and curated color accents.
5. **Intentional Background Rhythm:** Alternate background compositions across adjacent slides (soft washes, dark spotlights, spine chapters, clean chart frames, warm/cool splits) using a single harmonized brand palette.

---

## Five-Phase Workflow

### Phase 1: Context Routing & Ground-Truth Audit
Determine the deck type and inspect **100% of source material** before outlining slides.

1. Read [references/deck-archetypes.md](references/deck-archetypes.md) to pick the right narrative blueprint (Pitch, Product/Architecture, Client Proposal, Executive/Financial Report, Project Demo, or Workshop).
2. Read [references/data-and-truth-audit.md](references/data-and-truth-audit.md) and extract all source inputs completely:
   - For `.docx`, `.xlsx`, or text specs, run `python3 scripts/audit_inputs.py --source <file>`.
   - For codebases/projects, inspect real module names, benchmarks, routes, and dates directly from repo files.
   - Reconcile totals, percentages, and variances independently; log any source discrepancies into speaker notes rather than repeating broken math.
3. Inventory all required non-ASCII symbols (`₦`, `€`, `£`, `₹`, `×`, `·`) and verify static font coverage before coding slides.

### Phase 2: Storyboard & Anti-AI Copywriting
Read [references/anti-ai-editorial.md](references/anti-ai-editorial.md) and [references/layout-catalog.md](references/layout-catalog.md).

- Plan a slide-by-slide outline specifying: **Slide # | Role | Action Title | Layout Pattern | Background Style | Visual/Data Asset**.
- Ensure no two consecutive content slides share the exact same layout AND background mood.
- Write **declarative action titles** (e.g., *"Caching cut p95 query latency by 64%"* rather than *"Performance Update"*), paired with a subtle section kicker (`02 · Architecture`).
- Enforce zero em-dashes (`—`) / en-dashes (`–`), zero `"Not X, but Y"` contrasts, zero buzzword fluff, and strict per-slide word budgets.

### Phase 3: Brand Palette & Architectural Backgrounds
Read [references/background-architecture.md](references/background-architecture.md) and configure `THEMES` or `deriveTheme()` in `scripts/deck_kit.mjs`.

- Choose from 5 built-in palettes (`civicForest`, `executiveNavy`, `obsidianElectric`, `terracottaSand`, `slateTeal`) or call `deriveTheme({ name, primary, accent, highlight, alert })` to match any product/brand hex colors.
- Apply architectural edge layering via `applySlideBackground(slide, style, palette)`:
  - Multi-stop diagonal/horizon gradients (`stops: [{ offset, color }]` — never `position`).
  - `round1Rect` inner-rounded corner geometry using the exact `flipH`/`flipV` matrix.
  - Translucent overlapping pills (`setShapeGradientFill` uniform color + `opacity`).
  - Parallel `0.6pt` `straightConnector1` margin line screens.
- Keep all body content inside the `16:9` safe envelope (`[0.90"..12.40"] × [0.42"..6.86"]`, reserving `y=6.92"` for source/slide number). Keep chart slide centers (`offset 0.14..0.86`) `#FFFFFF` so native charts blend seamlessly.

### Phase 4: Build Real Native Components
Read [references/charts-tables-visuals.md](references/charts-tables-visuals.md) and build with `scripts/deck_kit.mjs`.

Select the native visual component that matches each slide's analytical job:
- **Metrics & Rankings:** Native editable OOXML charts (`addSlideChart`: horizontal `bar` sorted bottom-to-top, `column` + dashed `line` benchmark combo, never `spec.title` + top legend together).
- **Comparisons, Pricing & Feature Matrices:** `addCleanTable()` — clean native OOXML tables with hairline horizontal dividers, bold header or highlighted winner column, no boxy gridlines.
- **Systems, Workflows & Funnels:** `addArchitectureFlow()` — clean 3-to-5 stage pipeline blocks joined by directional connectors.
- **Part-to-Whole Shares (2-4 buckets):** `addProportionalMixBar()` — scaled stacked segments with stepped elbow callouts.
- **KPIs / OKRs / Sprint Readiness:** `addKpiScorecard()` — rounded capsule progress bars + vertical goal ticks.
- **Product Screenshots, Diagrams & Photos:** `addFramedImage()` — preserves aspect ratio (`fit: 'contain'`) inside subtle frames with editorial captions.
- **Open Text Frameworks:** `addOpenQuadrants()`, `addThreePillars()`, `makeText()`, `makeLine()`.

### Phase 5: Font Embedding, OOXML Validation & Visual QA
Read [references/ooxml-fonts-and-qa.md](references/ooxml-fonts-and-qa.md) and finish every build with `finalizeAndVerifyDeck()`.

1. **Font Pre-Flight:** Verify static RIBBI TTFs (`no fvar`, `OS/2.fsType == 0`, full glyph coverage) via `scripts/audit_inputs.py --check-fonts`. Bundled `assets/fonts/PlusJakartaSans-*.ttf` passes out of the box.
2. **Automated Zero-Error Gate:** `finalizeAndVerifyDeck()` embeds fonts via `scripts/embed_fonts.py` (`<p:embeddedFontLst>` strictly before `<p:defaultTextStyle>`), validates OOXML schema (`0` errors), checks canvas bounds (`outside = 0`), audits font-measured text wrapping (`textAuditIssues = 0`), scans XML for forbidden `\u2014`/`\u2013` dashes, and exports `1400px` PNG renders of every slide.
3. **Mandatory Visual Inspection:** View every rendered `slide_*.png` directly to verify title single-line fit, label spacing, dark/light contrast, image framing, and background polish before delivering.

---

## Bundled Files & Quick Reference

| Path | Role |
| :--- | :--- |
| [references/deck-archetypes.md](references/deck-archetypes.md) | Story arcs for 6 deck types (Pitch, Tech/Product, Proposal, Executive, Demo, Workshop) |
| [references/layout-catalog.md](references/layout-catalog.md) | 12 anti-slop slide layouts with exact proportions & pairing rules |
| [references/data-and-truth-audit.md](references/data-and-truth-audit.md) | Source verification rules for docs, spreadsheets, metrics, and codebases |
| [references/anti-ai-editorial.md](references/anti-ai-editorial.md) | Action-title discipline, word budgets, and prose/visual slop bans |
| [references/background-architecture.md](references/background-architecture.md) | 16 architectural background presets, `round1Rect` flip table, theme derivation |
| [references/charts-tables-visuals.md](references/charts-tables-visuals.md) | Native charts, clean tables, architecture flows, scorecards, framed images |
| [references/ooxml-fonts-and-qa.md](references/ooxml-fonts-and-qa.md) | Glyph verification, `.fntdata` embedding schema, and 5-point visual QA gate |
| `scripts/deck_kit.mjs` | Full Node ESM deck builder, 5 themes + `deriveTheme`, 16 backgrounds, components, QA runner |
| `scripts/audit_inputs.py` | Source `.docx`/`.xlsx`/text dumper, font TTF auditor, and PPTX ZIP hygiene verifier |
| `scripts/embed_fonts.py` | Clean `.fntdata` OOXML font embedder supporting bundled or custom static TTFs |
| `scripts/package.json` | Exact `@office-kit/pptx` (`^0.30.0`) & `@office-kit/pptx-preview` (`^0.23.0`) dependencies |
| `assets/fonts/` | Bundled static `PlusJakartaSans-Regular.ttf` & `PlusJakartaSans-Bold.ttf` (`fsType=0`) |
