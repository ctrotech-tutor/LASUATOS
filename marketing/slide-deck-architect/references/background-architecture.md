# Architectural Slide Backgrounds & Theme System

High-craft presentation templates create visual rhythm without busy clutter. They pair a disciplined single palette with varied gradient directions, inner-rounded corner geometry, translucent overlapping pills, and thin margin line screens tucked safely outside the content area.

## 1. Adaptive Palette System (`THEMES` & `deriveTheme`)

Use one primary dark color, one bright growth/feature accent, one warm secondary highlight, one alert/risk tone, and light neutral/tinted grounds.

Built-in curated themes in `scripts/deck_kit.mjs`:
- **`civicForest`:** Deep forest (`#0E3A2F`) + emerald (`#1A7A58`) + gold (`#C48E2F`) — ideal for government, public sector, climate, ESG, operations.
- **`executiveNavy`:** Navy (`#13294B`) + cobalt (`#1F6FEB`) + gold (`#B8862D`) — ideal for finance, consulting, enterprise B2B, legal.
- **`obsidianElectric`:** Slate-obsidian (`#0F172A`) + indigo (`#4F46E5`) + cyan (`#06B6D4`) — ideal for SaaS, AI products, developer platforms, software architecture.
- **`terracottaSand`:** Espresso (`#3B1F1A`) + terracotta (`#C8553D`) + amber (`#D99B26`) — ideal for consumer brands, education, creative proposals, retail.
- **`slateTeal`:** Deep teal-slate (`#0F2E36`) + teal (`#0D9488`) + amber (`#D97706`) — ideal for healthcare, analytics, fintech, product demos.

For any custom brand/app hex colors, call `deriveTheme({ name, primary, accent, highlight, alert })` to automatically compute tinted backgrounds, pale chart washes, subtle line colors, and dark gradient stops.

## 2. Four OOXML Background Layering Primitives

1. **Multi-Stop Linear Gradients (`setSlideBackgroundGradientFill`):**
   - Always pass `stops: [{ offset, color }]` (`offset` in `0..1` — NEVER `position`).
   - Alternate angles (`135deg`, `45deg`, `90deg`, `225deg`) so adjacent slides subtly shift light direction.
2. **Inner-Rounded Corner Anchors (`round1Rect`) — Exact Flip Matrix:**
   - OOXML `round1Rect` rounds the **Top-Right** corner by default (`adj: 42000-50000`).
   - To sit flush against a slide edge and curve its **inner** corner toward the canvas center, apply:

| Slide Corner | Inner Corner Faces | `flipH` | `flipV` |
| :--- | :--- | :---: | :---: |
| **Bottom-Left** (`x=0, y=bottom-h`) | Inner Top-Right | `false` | `false` |
| **Bottom-Right** (`x=right-w, y=bottom-h`) | Inner Top-Left | `true` | `false` |
| **Top-Left** (`x=0, y=0`) | Inner Bottom-Right | `false` | `true` |
| **Top-Right** (`x=right-w, y=0`) | Inner Bottom-Left | `true` | `true` |

   - Pass `fill: null, stroke: palette.lineTint, strokePt: 1.0` for airy hollow corner frames.
3. **Translucent Overlapping Pills (`setShapeGradientFill`):**
   - Because `setShapeFill` takes solid `#RRGGBB`, use `setShapeGradientFill` with identical `color` and matching `opacity` (`0.14-0.85`) across both stops (`offset: 0` and `offset: 1`). Overlap `roundRect` pills (`adj: 50000`) gently over `round1Rect` corners.
4. **Parallel Line Screens (`addLineScreen`):**
   - Draw 6-12 parallel `0.60-0.65pt` `straightConnector1` lines spaced `0.075"-0.090"` apart along outer margin corners (`x < 0.85"` or `x > 11.55"`).

## 3. Chart-Slide Gradient Blending Rule

Native charts omit `chartAreaFill` / `plotAreaFill` (transparent in PowerPoint/Slides), while preview renderers fall back to `#FFFFFF` behind charts. To guarantee **zero rectangular chart seam** across both native apps and PNG previews, keep tint gradients on chart slides strictly in the outer `14-15%` perimeter (`offset: 0..0.14` tinted -> `offset: 0.14..0.86` `#FFFFFF` -> `offset: 0.86..1` tinted).

## 4. Sixteen Background Presets in `applySlideBackground()`

| Preset Name | Legacy Alias | Mood & Edge Geometry | Best Slide Role |
| :--- | :--- | :--- | :--- |
| `cover` | — | Diagonal wash + 4-corner layered `round1Rect`, pills, screens | Deck cover |
| `cleanLeftPillar` | `agenda` | Soft 45deg mist + left vertical pillar + TR outlined corner | Agenda, roadmap intro, section overview |
| `darkSpotlight` | `darkHero` | Full-bleed dark brand gradient + gold/accent subtle frames | Hero metric, big problem statement, quote |
| `darkArchitecture` | — | Sleek deep dark slate/brand gradient + subtle grid edge lines | System architecture, UI showcase, tech demo |
| `cleanChartTR` | `chartMintTR` | `#FFFFFF` chart core + outer corner wash + TR dark block | Single-series bar chart, benchmark slide |
| `cleanChartTL` | `chartMintBL` | `#FFFFFF` chart core + 45deg wash + TL frame + right screen | Ranked attainment chart, comparison chart |
| `cleanChartAlert` | `chartCoralTint` | `#FFFFFF` chart core + faint alert blush wash + TR alert bar | Shortfalls, risk charts, churn/latency spikes |
| `cleanChartHorizon` | `chartHorizon` | Top/bottom horizon tint + `#FFFFFF` center + left bar | Wide monthly/quarterly column + line charts |
| `warmSplit` | `warmChampagne` | Warm cream-to-soft-tint 225deg wash + highlight gold pill | Mix breakdowns, pricing, TAM/SAM/SOM |
| `softWashTR` | `sageScorecard` | Full diagonal soft tint + TR dark anchor + BL screen | KPI scorecards, comparison tables |
| `leftSpine` | `forestSpine` | Full-height `0.48"` dark left ribbon + accent stripe (`x >= 1.05"`) | Chapter drivers, enablers, team, exercises |
| `fullTintWhiteCorners` | `civicMint` | Soft tinted ground + crisp translucent white corner blocks | Civic/product impact, 2x2 features, screenshots |
| `diagnosticWash` | `diagnosticSplit` | Alert-blush-to-soft-tint 45deg wash | Bottlenecks, before/after, problem vs. solution |
| `horizonBase` | `timelineHorizon` | White upper canvas flowing into bottom tint + right vertical bar | Timelines, action plans, migration phases |
| `lightClean` | — | Near-pure whisper gradient + subtle tiny corner hairlines | Complex diagrams or wide dense comparison tables |
| `darkClosing` | — | Balanced 225deg dark bookend mirroring Cover corners | Closing, Q&A, Ask, contact attribution |
