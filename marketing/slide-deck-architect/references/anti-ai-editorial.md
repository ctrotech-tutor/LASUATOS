# Anti-AI Editorial Rules & Copy Discipline

Generic AI slide decks stand out negatively in seconds: repetitive rounded boxes with colored top borders, emoji icons inside circles, tiny pill badges on every heading, vague corporate filler, and overused `"Not just X, but Y"` phrasing. Eliminate every one of those artifacts automatically.

## 1. Visual Restraint Rules

| Pattern to Reject | Human Editorial Alternative |
| :--- | :--- |
| Repeating bordered "card" boxes around every bullet group | Place clean text directly on the open canvas; use `0.75pt` hairlines to separate columns or quadrants |
| Colored rectangular badge pills (`HIGHLIGHT`, `KEY`) on every block | Use a subtle `10pt` tracked uppercase kicker (`spc: 100`) or an oversized accent numeral (`01`, `02`, `03`) |
| Meaningless clipart/icons next to ordinary bullets | Use icons/shapes only when carrying structural meaning (pipeline steps, timeline nodes, chart legends) |
| Heavy vertical stripe down the left edge of every bullet box | Reserve a full-height edge spine (`leftSpine`) for one distinct section/chapter slide only |
| Uniform blank `#FFFFFF` canvas on every slide | Vary slide backgrounds intentionally across gradients, dark spotlights, tinted surfaces, and edge geometry |

## 2. Declarative Action Titles

- Put the short section navigator in the kicker (`y=0.44"`, `10.5pt` bold accent: `02 · Architecture`).
- Make the slide title (`y=0.72"`, `22pt` bold across `w=10.80"`) a **crisp single-line takeaway** (`<= 58` characters) that states the conclusion rather than the topic:
  - Generic topic: `System Performance Overview`
  - Action title: `Edge caching cut p95 API latency from 420ms to 148ms`
  - Generic topic: `Market Sizing`
  - Action title: `Mid-market clinics represent a $1.4B initial wedge`

## 3. Slide Density & Breathing Room

- **One Core Idea Per Slide:** If you need an "and also" to describe a slide, split it into two cleaner slides.
- **Word Budget:** Aim for `40-75` words of visible body copy on standard content slides (`<= 15-20` words per bullet).
- **Whitespace:** Keep `30-40%` of the slide area genuinely empty. Never shrink body text below `11.5pt` (`9-10pt` reserved strictly for footers, slide numbers, and chart axis ticks).

## 4. Prose Hygiene (Hard Automated & Editorial Rules)

- **Zero Em-Dashes (`—`) or En-Dashes (`–`):** Enforced automatically by `assertNoEmDash()` across all visible text and speaker notes. Replace with periods, colons, parentheses, commas, or standard hyphens (`-`) for compounds and ranges (`Jan-Oct`, `Q1-Q2`).
- **Banned AI Tropes:**
  - Never use `"Not X, but Y"` or `"It wasn't just X; it was Y"` contrasts.
  - Never use copula-avoidance verbs (`"serves as"`, `"stands as"`, `"boasts"`, `"marks a pivotal"`).
  - Never pad bullet endings with shallow `-ing` clauses (`"...underscoring commitment"`, `"...reflecting strong momentum"`, `"...driving transformative value"`).
  - Never invent motivational one-line closers (`"Together, the path forward is clear."`). State exact concrete facts, owners, dates, and outcomes.
