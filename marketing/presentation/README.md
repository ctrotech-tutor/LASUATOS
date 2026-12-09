# LASUATOS presentation deck

Renders the university-meeting deck (PNGs + a ready PDF) from one HTML template, using the
same brand and headless-Chromium approach as `marketing/whatsapp`. All copy lives in the
`SLIDES` array inside `src/deck.html`. Follow `../VOICE.md` when editing the copy
(no em dashes, contractions, plain words, real numbers).

## Render

```bash
cd marketing/presentation
npm install          # once
node render.mjs      # writes out/slide-01.png … and out/lasuatos-presentation.pdf
ONLY=5 node render.mjs   # just slide 5, for reviewing one edit
```

- **PNG per slide**, for Google Slides / PowerPoint / phone sharing (1920×1080).
- **PDF**: one file, one slide per page, for email or print.
- The last slide carries a QR code to https://lasuatos.vercel.app so the audience can open
  the live app while you talk. The QR is generated at render time (`qrcode` package), so it
  is always current.

## Editing the copy

Open `src/deck.html`, find the `SLIDES` array, edit the text, re-run `node render.mjs`.
The renderer warns in the console if any slide's content overflows the frame: shrink the
copy or that slide's font sizes until the warning goes away.

Numbers that change over time (test count, API route count, prices) are stated on slides 6
and 10; refresh them from `docs/presentation-costs.md` and the repo before a meeting.

## Notes

- Needs no system browser: `@sparticuz/chromium` ships the browser, and `browser.mjs`
  unpacks the NSS libraries the base image lacks (same launcher as `tools/student-guide-video`).
- `out/` and `node_modules/` are git-ignored; the deck is regenerated on demand.
- Sources for the numbers: `docs/presentation-costs.md` (prices), `docs/LOAD_TESTING.md`
  (load evidence), `docs/DATABASE_REVIEW.md` (architecture).
