# Source Data Ingestion & Ground-Truth Audit

Whether you are building slides from a financial report, a messy Word document, a spreadsheet model, a product spec, or a code repository you are actively developing, **verify every number, identifier, and capability directly from primary sources** before drafting slide copy.

## 1. Extract 100% of Inputs First

- **Word (`.docx`) / Markdown / Specs:** Dump every paragraph and every table completely with `python3 scripts/audit_inputs.py --source <file>`. Do not rely on partial reads or memory summaries.
- **Excel / CSV (`.xlsx`):** Read both evaluated values (`data_only=True`) and raw formulas (`data_only=False`) via `audit_inputs.py` so hardcoded overrides, stale formulas, or `#REF!`/`#DIV/0!` errors are caught immediately.
- **Codebases / Active Projects:** Inspect actual filenames, package manifests, API endpoints, benchmark logs, test reports, and git history rather than guessing feature states or performance numbers.

## 2. Five Verification Checks Before Building Slides

1. **Sum & Rollup Check:** Add individual rows/items independently and compare against stated subtotals and grand totals (watch for skipped serial numbers or omitted rows).
2. **Ratio & Percentage Check:** Recompute `actual / target`, growth `%`, conversion `%`, and margin `%` from raw numerators and denominators rather than copying stale percentages from prose paragraphs.
3. **Column Alignment Check:** Verify that table columns match headers across every row (e.g., target numbers accidentally pasted into actual columns while qualitative ratings say `Poor` or `Missed`).
4. **Prose vs. Ledger Cross-Check:** Compare headline statistics quoted in executive summaries or READMEs against detailed tables/benchmarks; trust verified math over typo-prone narrative summaries.
5. **Formatting & Locale Normalization:** Catch swapped decimal commas/dots (`"18.595,700.00"`), missing zeros (`"1,500,00.00"`), and `"Error"` strings.

## 3. How to Surface Discrepancies Cleanly

- **Visible Slide:** Always display the **mathematically verified** figures cleanly without cluttering the slide canvas.
- **Speaker Notes (and small caption if material):** Record the exact reconciliation trail concisely (e.g., *"Source draft conclusion prints 94.9%, whereas actual ₦463.93M / ₦609.43M pro-rata equals 76.13%; Table 0 individual rows sum to ₦463.23M due to omitted S/N 4 worth ₦0.70M"*).
- **Never Invent Placeholder Data:** If an expected metric (e.g., revenue, DAU, latency) does not exist in the project or source files, ask the user or omit the metric rather than fabricating sample numbers unless explicitly requested to mock a template.

## 4. Character & Symbol Inventory

Extract every non-ASCII character appearing in slide copy or datasets (`audit_inputs.py` prints this automatically):
- Currency glyphs (`₦ U+20A6`, `₵ U+20B5`, `₹ U+20B9`, `₱ U+20B1`, `€ U+20AC`, `£ U+00A3`)
- Math / punctuation (`×`, `·`, `°`, `→`)
- Normalize `\u2014` (`—`) and `\u2013` (`–`) out of all text immediately.
