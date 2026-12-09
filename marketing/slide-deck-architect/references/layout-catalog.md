# Layout Catalog & Spatial Composition Rules

Variety comes from switching **spatial structures** across consecutive slides while keeping margins, font hierarchy, and canvas alignment razor-consistent. Never repeat the same layout twice in a row unless showing a clearly paired sequence (e.g., Chart A followed by Chart B with flipped left/right emphasis).

## Universal Canvas Geometry (`16:9`, `13.333" × 7.500"`)

- **Top Section Kicker:** `x = 0.90"`, `y = 0.44"`, `10.5pt` bold accent (`02 · Architecture`).
- **Slide Action Title:** `x = 0.90"`, `y = 0.72"`, `w = 10.80"`, `h = 0.90"`, `22pt` bold primary (stay under `58` characters for clean 1-line display).
- **Content Safe Zone:** `[0.90" .. 12.40"] × [1.62" .. 6.82"]`.
- **Bottom Source Note:** `x = 0.90"`, `y = 6.92"`, `w = 9.80"`, `9pt` muted.
- **Bottom Slide Number:** `x = 11.45"`, `y = 6.92"`, `w = 1.00"`, `10pt` bold right-aligned.

*(Note: When using the `leftSpine` background with a `0.48"` edge band + stripe, shift left-most text/shapes gently to `x >= 1.05"`).*

---

## Twelve Core Layouts

| # | Layout Pattern | Best For | Spatial Anatomy | Built-In Helper |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Hero Cover** | Opening slide | Centered `50-54pt` title, small org kicker above, `20pt` subtitle + `0.81"` accent rule + date below; 4-corner architectural anchors | `applySlideBackground(..., 'cover')` |
| 2 | **Dark Spotlight** | Big stat, core thesis, closing statement | Full-bleed dark gradient, centered `64-80pt` hero stat or statement, bright accent subhead, quiet supporting line | `applySlideBackground(..., 'darkSpotlight')` |
| 3 | **Chart + Takeaway Stack** | Metrics, rankings, budget vs. actual | Native chart at `x=0.75, w=7.70` (60%); 2-3 stacked hero metrics (`28-30pt` + label + note) separated by hairlines at `x=8.85, w=3.55` | `addSlideChart()` + `makeText()` |
| 4 | **Open 2x2 Quadrant Grid** | 4 agenda pillars, 4 product features, 4 civic works | Single horizontal & vertical `0.75pt` cross hairlines (`x=6.66`, `y=4.22`), 4 open text blocks (`w=5.20"`), zero card borders | `addOpenQuadrants()` |
| 5 | **2-Column Comparison / Diagnostic** | Problem vs. Solution, Before vs. After, Internal vs. External | Vertical center hairline (`x=6.66`), bold colored column headers + `2pt` short accent underline, 3 clean points per side | `makeLine()` + `makeText()` |
| 6 | **3-Column Open Pillars** | 3 strategic bets, pricing overview, 3 product principles | 3 open columns (`w=3.55"` at `x=0.90, 4.92, 8.94`) led by `28pt` accent numeral (`01..03`) or bold stat | `addThreePillars()` |
| 7 | **Proportional Mix Bar** | Revenue mix, budget allocation, market breakdown | Full-width scaled `rect` segments (`h=0.74"`) + `1.1pt` staggered elbow lines down to 2-4 open detail columns | `addProportionalMixBar()` |
| 8 | **Timeline / Roadmap Rail** | 3-4 phased milestones, sprint plan, launch rollout | Continuous `2.2pt` horizontal line (`y=2.48"`), `0.54"` circular nodes, phase label + bold heading + 2 crisp bullets below each | `makeShape('ellipse')` + `makeText()` |
| 9 | **Architecture / Flow Pipeline** | System diagrams, data flow, onboarding funnel, CI/CD | 3-5 clean vertical-aligned tier blocks linked horizontally by directional connector arrows/lines + brief bottom caption | `addArchitectureFlow()` |
| 10 | **Clean Editorial Table** | Pricing tiers, feature comparison, risk matrix, ledger table | Native PowerPoint table (`addSlideTable`), bold header row, bottom-only `0.75pt` row dividers, optional highlighted column | `addCleanTable()` |
| 11 | **Capsule KPI Scorecard** | OKRs, performance appraisal, sprint readiness | Left metric label + target, center rounded capsule track + goal tick, right-aligned bold numeric readout + status tag | `addKpiScorecard()` |
| 12 | **Framed Visual + Editorial Callouts** | UI screenshots, photos, mockups, hardware renders | `addFramedImage()` (`fit: 'contain'`) on left/right 55-60% paired with 2-3 clean numbered callouts opposite | `addFramedImage()` |

---

## Layout Pairing Rules (Preventing Visual Fatigue)

- **Never put two charts back-to-back with identical orientation.** Flip bar/takeaway balance or change chart kind (`horizontal bar` -> `proportional stacked bar` -> `grouped bar` -> `column + line combo`).
- **Alternate visual density:** Follow a high-data chart slide (`Slide 4`) with an airy typographic or custom mix slide (`Slide 5`), and follow a bright light slide with either a dark spotlight, soft full-tint (`fullTintWhiteCorners`), or left-spine chapter slide (`leftSpine`).
- **Title + Chart Clearance:** Keep charts starting at `y >= 1.62"` (or `y >= 1.68"` if a top legend is enabled) so even a tall chart axis or legend never grazes the `22pt` slide title at `y=0.72"`.
