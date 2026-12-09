# Font Verification, `.fntdata` Embedding & Five-Point QA Gate

Every presentation must look identical across macOS, Windows, PowerPoint, Google Slides, and mobile viewers, with zero tofu boxes (`□`), zero clipped text, and zero OOXML repair warnings.

## 1. Pre-Flight Font Verification (`scripts/audit_inputs.py`)

Run `python3 scripts/audit_inputs.py --source <input> --check-fonts <reg.ttf> <bold.ttf>` BEFORE generating slides:

1. **100% Glyph Coverage:** Every unique non-ASCII character in the deck (especially currencies like `₦ U+20A6`, `₵`, `₹`, `₱`, `€`, `£`, math `×`, dots `·`) must exist in the TTF's `cmap`. (*Note: `DM Sans` and `JetBrains Mono` lack `₦`; bundled `Plus Jakarta Sans` covers `₦` cleanly.*)
2. **Static RIBBI TTFs Only:** No OpenType `fvar` variable-font table. Variable fonts break or lose bold weights when embedded in OOXML `.pptx`.
3. **Installable Embedding (`OS/2.fsType == 0`):** Ensures viewers load the embedded `.fntdata` font without system fallback.

## 2. OOXML `.fntdata` Embedding (`scripts/embed_fonts.py`)

Never hand-pack fonts carelessly — PowerPoint enforces strict XML child element ordering inside `ppt/presentation.xml`. `embed_fonts.py` handles all four requirements automatically:
1. Writes static TTFs into `ppt/fonts/fontN.fntdata`.
2. Adds `<Default Extension="fntdata" ContentType="application/x-fontdata"/>` to `[Content_Types].xml`.
3. Registers `http://schemas.openxmlformats.org/officeDocument/2006/relationships/font` in `ppt/_rels/presentation.xml.rels`.
4. Sets `embedTrueTypeFonts="1" saveSubsetFonts="0"` and inserts `<p:embeddedFontLst>` **after `<p:notesSz>` and before `<p:defaultTextStyle>`**.

## 3. Five-Point Zero-Defect QA Gate (`finalizeAndVerifyDeck()`)

No deck is complete until ALL FIVE checks pass on the **final post-embedded `.pptx`**:

| Check | Implementation | Pass Rule |
| :--- | :--- | :--- |
| 1. **OOXML Validation** | `validatePresentation(finalPres)` | `0` errors |
| 2. **Canvas Bounds** | `findShapesOutsideCanvas(slide, finalPres)` | `0` outside shapes on every slide |
| 3. **Text Measurement Audit** | `auditTextLayout(finalPres, slide, { measureText })` | `0` overflow/clipping warnings |
| 4. **Package & Hygiene Scan** | `audit_inputs.py --check-pptx` | `>= 2` `.fntdata` faces, native charts/tables intact, zero `\u2014` or `\u2013` |
| 5. **Visual PNG Review** | `renderSlideToImage(..., { width: 1400 })` + view **every** PNG | Confirm single-line title fit, clear chart labels, crisp contrast, zero overlap, zero chart seams |

### Rendering Large Decks Safely
When batch-inspecting large external `.pptx` files (`30+` slides), render slides individually or in small batches with `node --max-old-space-size=4096` to avoid V8 heap OOM.
