# Native Charts, Tables, Pipelines, Scorecards & Visual Assets

Always build visual components using real editable PowerPoint elements (`addSlideChart`, `addSlideTable`, native vector shapes, or `addSlideImage` with lossless aspect ratio) — never screenshot charts or tables into flat PNGs.

## 1. Native Editable Charts (`addSlideChart`)

### Verified `@office-kit/pptx` Rules (Do Not Violate)
1. **Horizontal Bar Sorting:** Horizontal `bar` charts ignore `categoryAxisOrientation: 'maxMin'` in some preview renderers. **Always reverse `categories` and `values` in JavaScript** (lowest/last item at index `0`, #1 top item at the final index).
2. **Column + Target Line Combos:** Use `kind: 'column'` (never `'bar'`) when mixing `chartKind: 'column'` with a dashed `chartKind: 'line'` target overlay (`markerSymbol: 'none'`).
3. **Never Combine `spec.title` + `legend: { position: 't' }`:** They collide inside the chart area. Omit `spec.title` and use the slide's declarative action title (`y=0.72"`).
4. **Right-Edge Label Headroom:** Set `valueAxis.max` ~`15-20%` above the highest data value so `outEnd` data labels never clip at the frame edge.
5. **No `'none'` Colors or `position` Stops:** Omit `chartAreaFill` / `plotAreaFill` completely so native PPTX stays transparent, and always pass `{ offset, color }` for gradient stops.
6. **Smart Column Data Labels (`pointDataLabels`):** Put bold `#FFFFFF` `inEnd` labels inside bars tall enough to hold them (`>= 35%` of axis max), and `outEnd` colored labels above short trough bars (`< 35%`).

## 2. Clean Editorial Tables (`addCleanTable`)

Default Office tables have ugly heavy vertical borders and cramped padding. `addCleanTable()` produces clean modern boardroom tables automatically:
- **Zero vertical gridlines:** Only thin horizontal `0.75pt` bottom hairlines between rows (`palette.divider`).
- **Crisp header row:** Solid `palette.primary` fill with bold white text (or light subtle header on soft backgrounds).
- **Optional Highlight Column (`highlightCol`):** Spotlights the recommended pricing tier, winning competitor, or current release with a faint accent column tint (`#E8F4EF` / `palette.tintSoft`) and bold primary header.
- **Generous cell margins:** Left/right `0.12"`, top/bottom `0.06"`, vertical anchor `'center'`.

## 3. Architecture & Workflow Pipelines (`addArchitectureFlow`)

When explaining software architectures, data flows, user onboarding, or CI/CD pipelines, avoid messy overlapping freehand arrows:
- `addArchitectureFlow(slide, { y, h, steps, darkMode, palette })` renders 3-to-5 evenly spaced stage blocks (`roundRect` with mild radius `adj: 6000` — NOT bordered text-card spam, real connected system nodes!) linked horizontally by crisp directional arrows/lines (`->`) with stage tag (`INGEST`, `TRANSFORM`, `SERVE`), bold component title, and 2-3 concise sub-details or metrics inside each stage.

## 4. Proportional Mix Visuals (`addProportionalMixBar`)

For any 2-to-4-part concentration breakdown (revenue mix, budget split, use of funds, TAM/SAM/SOM):
- Exact scaled `rect` bars summing cleanly across width `w` with crisp `0.035"` gaps.
- Automatic staggered horizontal elbow connectors (`1.1pt`) down to aligned open summary columns so lines never cross or touch text.

## 5. Capsule KPI Scorecards (`addKpiScorecard`)

For mixed dashboards (combining `%` numbers and qualitative goals like `Weekly` or `Shipped`):
- Left column: metric name + target sub-label.
- Center: full-width `#DCE6E1` rounded track (`roundRect`, `adj: 50000`) + scaled colored capsule fill + `1.5pt` vertical goal tick where numeric target exists.
- Right: bold numeric value + status tag (`Good`, `On Track`, `Fair`, `At Risk`).

## 6. Framed Images, Screenshots & Diagrams (`addFramedImage`)

Use `addFramedImage(slide, { imagePath, x, y, w, h, fit: 'contain', matteFill, borderColor, caption, palette })`:
- Reads PNG/JPEG bytes cleanly and places via `addSlideImage(..., { fit: 'contain' })` so screenshots and photos **never stretch or distort**.
- Optionally sits inside a subtle `1pt` matte border (`#D6E0DC` on light, `#2D455E` on dark) with an aligned caption tucked neatly below (`y + h + 0.12"`).
- **Dark-mode screenshots:** Place on `darkArchitecture` or `lightClean` inside a clean subtle dark/light frame; never slap a glaring white browser box unframed onto a dark slide without deliberate contrast margin.
