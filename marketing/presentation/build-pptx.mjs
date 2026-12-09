// Builds the LASUATOS faculty presentation as a real, editable .pptx using the
// slide-deck-architect kit (../slide-deck-architect). Follows marketing/VOICE.md:
// no em/en dashes, plain words, real numbers. Every figure is grounded in repo docs.
//
//   node build-pptx.mjs
//
// Output (git-ignored): out/pptx/LASUATOS-presentation.pptx + per-slide PNG QA renders.
// Requires: npm install in ../slide-deck-architect/scripts (once) and in this folder.
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import {
  pptx,
  deriveTheme,
  createDeck,
  applySlideBackground,
  addContentHeader,
  addNotesChecked,
  addOpenQuadrants,
  addArchitectureFlow,
  addTwoColumnSplit,
  addTimelineRail,
  addKpiScorecard,
  addCleanTable,
  addFramedImage,
  makeText,
  makeShape,
  makeLine,
  finalizeAndVerifyDeck,
  DEFAULT_FONT,
} from '../slide-deck-architect/scripts/deck_kit.mjs';

const require = createRequire(import.meta.url);
const QRCode = require('qrcode');

const here = dirname(fileURLToPath(import.meta.url));
const outDir = join(here, 'out', 'pptx');
const pngDir = join(outDir, 'png');
mkdirSync(pngDir, { recursive: true });

const F = DEFAULT_FONT;

// LASUATOS brand: navy primary, gold highlight (ochre base so dark slides land on #D8B15C).
const THEME = deriveTheme({
  name: 'LASUATOS Navy & Gold',
  primary: '#153B5B',
  accent: '#2E6D9E',
  highlight: '#C59A42',
  alert: '#C04736',
});

const APP_URL = 'https://lasuatos.vercel.app';
const qrPath = join(outDir, 'qr.png');
await QRCode.toFile(qrPath, APP_URL, {
  margin: 1,
  width: 512,
  errorCorrectionLevel: 'M',
  color: { dark: '#153B5B', light: '#FFFFFF' },
});

const pres = createDeck({ theme: THEME });
const P = THEME;
const MIST = '#C9D7E3';

const header = (slide, opts) => addContentHeader(slide, { palette: P, font: F, ...opts });

// Numbered open rows (numeral + bold head + one-line body), no boxes.
function numberedRows(slide, rows, { x = 0.9, y0 = 1.95, gap = 1.18, w = 11.3, prefix = 'row' } = {}) {
  rows.forEach((r, i) => {
    makeText(slide, {
      x, y: y0 + i * gap, w, h: 1.05,
      name: `${prefix}_${i}`,
      paragraphs: [
        {
          align: 'left', afterPts: 4,
          runs: [
            { text: `0${i + 1}`, format: { font: F, size: 15, bold: true, color: P.gold } },
            { text: `   ${r.head}`, format: { font: F, size: 15.5, bold: true, color: P.primary } },
          ],
        },
        { align: 'left', lineSpacing: 1.3, runs: [{ text: r.body, format: { font: F, size: 12, color: P.body } }] },
      ],
    });
  });
}

// ---------- Slide 1: Cover ----------
{
  const s = pptx.addBlankSlide(pres);
  applySlideBackground(s, 'cover', P);
  makeText(s, {
    x: 1.4, y: 1.62, w: 10.53, h: 0.32, name: 'cov_kicker',
    paragraphs: [{ align: 'center', runs: [{ text: 'LAGOS STATE UNIVERSITY', format: { font: F, size: 12, bold: true, color: P.accent, spc: 300 } }] }],
  });
  makeText(s, {
    x: 1.4, y: 2.30, w: 10.53, h: 1.30, name: 'cov_title',
    paragraphs: [{ align: 'center', runs: [{ text: 'LASUATOS', format: { font: F, size: 58, bold: true, color: P.primary } }] }],
  });
  makeShape(s, { preset: 'roundRect', x: 6.26, y: 3.78, w: 0.81, h: 0.07, fill: P.gold, adj: 50000, name: 'cov_rule' });
  makeText(s, {
    x: 1.4, y: 4.02, w: 10.53, h: 0.45, name: 'cov_sub',
    paragraphs: [{ align: 'center', runs: [{ text: 'Attendance in seconds. And it can’t be faked.', format: { font: F, size: 20, color: P.body } }] }],
  });
  makeText(s, {
    x: 1.4, y: 4.62, w: 10.53, h: 0.30, name: 'cov_meta',
    paragraphs: [{ align: 'center', runs: [{ text: 'Faculty presentation · December 2026 · lasuatos.vercel.app', format: { font: F, size: 11.5, color: P.muted } }] }],
  });
  addNotesChecked(s, 'Opening: LASUATOS is live today as a pilot at LASU. The arc of this deck: the problem, the product loop, why it cannot be faked, proof it holds up, what it costs, the honest limits, and the ask.', 's1');
}

// ---------- Slide 2: The problem (dark hero) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '01 · THE PROBLEM', title: 'Nobody can prove who was in class', slideNum: 2, bgStyle: 'darkSpotlight' });
  makeText(s, {
    x: 1.4, y: 2.55, w: 10.53, h: 3.6, name: 'prob_stack',
    paragraphs: [
      { align: 'center', afterPts: 30, lineSpacing: 1.35, runs: [{ text: 'Paper sheets get lost, copied, and signed for absent friends.', format: { font: F, size: 19, color: '#EAF1F7' } }] },
      { align: 'center', afterPts: 30, lineSpacing: 1.35, runs: [{ text: 'When exam eligibility is disputed, there is no record to check. The argument decides.', format: { font: F, size: 19, color: '#EAF1F7' } }] },
      { align: 'center', lineSpacing: 1.35, runs: [{ text: 'The 75% attendance rule exists. The evidence to enforce it does not.', format: { font: F, size: 19, bold: true, color: P.goldBright } }] },
    ],
  });
  addNotesChecked(s, 'The pain in the room’s own terms: paper registers, proxy signing, eligibility disputes with no evidence. The 75% rule exists but cannot be enforced without records.', 's2');
}

// ---------- Slide 3: The loop (architecture flow) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '02 · THE PRODUCT', title: 'Scan, face check, on the register in thirty seconds', slideNum: 3, bgStyle: 'lightClean' });
  addArchitectureFlow(s, [
    { tag: 'STEP 01', title: 'Lecturer opens a session', items: ['A code fills the projector screen', 'A fresh code every 30 seconds'] },
    { tag: 'STEP 02', title: 'Students scan and verify', items: ['A two-second face check', 'Their own phone, any browser'] },
    { tag: 'STEP 03', title: 'The register fills itself', items: ['Live on the lecturer’s screen', 'Unsure faces flagged for a look'] },
    { tag: 'STEP 04', title: 'Reports when needed', items: ['The 75% eligibility list as a spreadsheet', 'Any week of the semester'] },
  ], { palette: P, font: F });
  addNotesChecked(s, 'The whole loop fits in about thirty seconds a student. Nothing to install: any phone browser works. Source: docs/LECTURE_ATTENDANCE.md.', 's3');
}

// ---------- Slide 4: Four checks (open quadrants) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '03 · ANTI-FRAUD', title: 'Four checks make faking attendance impractical', slideNum: 4, bgStyle: 'fullTintWhiteCorners' });
  addOpenQuadrants(s, [
    { num: '01', head: 'A code that keeps changing', body: 'The projector code is new every 30 seconds. A photo of it is useless a minute later.' },
    { num: '02', head: 'A face, not a password', body: 'Each check-in matches the live face against the registered photos. A borrowed phone fails.' },
    { num: '03', head: 'One phone, one owner', body: 'A phone marks its owner, plus one classmate at most, and that one is flagged to the lecturer.' },
    { num: '04', head: 'In the room, not in bed', body: 'Mapped venues check the phone against the hall outline. Readings clearly outside are rejected.' },
  ], { palette: P, font: F });
  addNotesChecked(s, 'Four independent checks per check-in: rotating projector code, live face match, one-phone-one-owner, venue outline. Sources: docs/LECTURE_ATTENDANCE.md, docs/VENUE_SYSTEM.md, docs/FACE_VERIFICATION.md.', 's4');
}

// ---------- Slide 5: Built for LASU (left spine) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '04 · BUILT FOR LASU', title: 'Made for this campus, not a generic one', slideNum: 5, bgStyle: 'leftSpine' });
  numberedRows(s, [
    { head: 'Any phone, any browser', body: 'Nothing from an app store, nothing to install or update. If it opens a web page, it marks attendance.' },
    { head: 'Light on data', body: 'A whole check-in is lighter than opening a social app once.' },
    { head: 'Mail where students actually read it', body: 'Students who cannot open their LASU mailbox link a personal email and still get every code.' },
    { head: 'Rehearsed for the 8 a.m. rush', body: '300 phones in one minute against a real database with the real face check. Everyone recorded exactly once.' },
  ], { x: 1.05, prefix: 'lasu' });
  addNotesChecked(s, 'Reality constraints: app-store friction, data cost, unreachable LASU mailboxes (personal-email fallback), the 8 a.m. rush.', 's5');
}

// ---------- Slide 6: The rush, rehearsed (native chart + takeaways) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, {
    section: '05 · PROOF', title: 'The worst minute of the semester, rehearsed', slideNum: 6, bgStyle: 'cleanChartHorizon',
    sourceText: 'Source: docs/LOAD_TESTING.md (pnpm load:rush, 18 Nov 2026): real PostgreSQL 17, real face check, 300 phones in 60 seconds.',
  });
  pptx.addSlideChart(s, {
    spec: {
      kind: 'column',
      categories: ['Before the fix', 'After the fix'],
      series: [
        { name: 'Students recorded (of 300)', values: [241, 300], color: P.accent },
        { name: 'Every student, every time', values: [300, 300], chartKind: 'line', color: P.gold, lineDash: 'dash', markerSymbol: 'none', lineWidthEmu: 28575 },
      ],
      legend: { position: 'b' },
      valueAxis: { max: 360 },
      dataLabels: { showValue: true, showCategory: false, showSeriesName: false, showPercent: false, position: 'outEnd', numberFormat: '0' },
      gapWidthPct: 60,
    },
    x: pptx.inches(0.75), y: pptx.inches(1.72), w: pptx.inches(7.55), h: pptx.inches(4.60),
    name: 'rush_chart',
  });
  const stats = [
    { v: '300 / 300', c: P.primary, t: 'students recorded after the fix; nobody lost' },
    { v: '0', c: P.gold, t: 'duplicate check-ins in every run, at every scale' },
    { v: '5.8 s', c: P.accent, t: 'worst p95 from tap to marked present (2 instances)' },
  ];
  stats.forEach((m, i) => {
    makeText(s, {
      x: 8.85, y: 1.98 + i * 1.52, w: 3.55, h: 1.30, name: `rush_stat_${i}`,
      paragraphs: [
        { align: 'left', afterPts: 4, runs: [{ text: m.v, format: { font: F, size: 28, bold: true, color: m.c } }] },
        { align: 'left', lineSpacing: 1.3, runs: [{ text: m.t, format: { font: F, size: 11.5, color: P.muted } }] },
      ],
    });
    if (i < 2) makeLine(s, { x1: 8.85, y1: 3.42 + i * 1.52, x2: 12.40, y2: 3.42 + i * 1.52, color: P.divider, pt: 0.75, name: `rush_rule_${i}` });
  });
  addNotesChecked(s, 'Before the worker-thread fix (main 08c5849): 241 of 300 saved, 79 server errors. After: 300 of 300, zero errors; p95 5.8 s with 2 instances. Three halls of 300 at once: 899 of 900. Zero duplicates in every run. Pilot-day rehearsal (19 Nov 2026, 20,000 seeded students, 196,000 attendance rows): session reads 73/131 ms at 1,228 reads a second; 300 of 300 signed in; 60 of 60 accounts opened.', 's6');
}

// ---------- Slide 7: Engineering proof (KPI scorecard) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '06 · PROOF', title: 'Tested like it is already big', slideNum: 7, bgStyle: 'softWashTR' });
  addKpiScorecard(s, [
    { name: 'Automated tests', sub: 'Run in CI on every change', pct: 100, targetPct: 100, valLbl: '1,280+', rating: 'Pass', col: P.accent },
    { name: 'API routes protected', sub: 'Rate-limited and validated', pct: 100, targetPct: 100, valLbl: '200+', rating: 'Covered', col: P.primary },
    { name: 'Nightly backups', sub: 'Encrypted, restored, compared', pct: 100, targetPct: 100, valLbl: '100%', rating: 'Proven', col: P.gold },
  ], { palette: P, font: F, startY: 2.20, rowGap: 1.05 });
  makeText(s, {
    x: 0.90, y: 5.85, w: 11.5, h: 0.85, name: 'eng_note',
    paragraphs: [
      { align: 'left', afterPts: 4, lineSpacing: 1.35, runs: [{ text: 'Behind those numbers: 38 written design decisions, a deep security review, and a full database review.', format: { font: F, size: 13, bold: true, color: P.primary } }] },
      { align: 'left', lineSpacing: 1.3, runs: [{ text: 'All of it lives in the repository, open to the university’s own reviewers.', format: { font: F, size: 11.5, color: P.muted } }] },
    ],
  });
  addNotesChecked(s, '1,280+ automated tests across 144 test files; 200+ API routes, each rate-limited and validated; nightly encrypted backups with verified restore (ADR 034, ADR 035); 38 ADRs in docs/DECISIONS.md; deep security review (ADR 033, November 2026); full database review in docs/DATABASE_REVIEW.md.', 's7');
}

// ---------- Slide 8: For lecturers (numbered rows) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '07 · FOR LECTURERS', title: 'The register writes itself', slideNum: 8, bgStyle: 'cleanLeftPillar' });
  numberedRows(s, [
    { head: 'Watch the register fill live', body: 'Who is in, whose face was unsure, who needs a hand. No counting, no paper.' },
    { head: 'The eligibility list, any week', body: 'The 75% rule applied for you, exported as a spreadsheet for the department.' },
    { head: 'Disputes settled with evidence', body: 'Raised and resolved inside the app, with the record attached. No more corridor arguments.' },
  ], { y0: 2.10, gap: 1.42, prefix: 'lect' });
  addNotesChecked(s, 'Lecturer view: live register with unsure-face flags; the 75% eligibility export (CSV) any week of the semester; disputes raised and resolved in-app with evidence attached.', 's8');
}

// ---------- Slide 9: For the department (two columns) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '08 · FOR THE DEPARTMENT', title: 'Every correction leaves a signature', slideNum: 9, bgStyle: 'lightClean' });
  addTwoColumnSplit(s, {
    leftHeader: 'The department keeps control',
    leftColor: P.primary,
    leftItems: [
      { head: 'Class lists belong to the HOC', body: 'The list is the source of truth for names and matric numbers.' },
      { head: 'Appeals are decided in the app', body: 'A decided appeal is final. The database enforces it, not a promise.' },
    ],
    rightHeader: 'The system keeps the evidence',
    rightColor: P.accent,
    rightItems: [
      { head: 'Corrections are never silent', body: 'Attendance is revoked, never deleted. Every correction records who and why.' },
      { head: 'Every role is accountable', body: 'Lecturer, HOC, faculty admin: each action is signed and auditable.' },
    ],
    palette: P, font: F, startY: 2.05,
  });
  addNotesChecked(s, 'Governance: the HOC owns class lists; corrections are revoked-not-deleted with who and why recorded; appeals are final and tamper-proof at the database level.', 's9');
}

// ---------- Slide 10: Privacy (dark hero) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '09 · PRIVACY', title: 'The face photo is deleted', slideNum: 10, bgStyle: 'darkSpotlight' });
  makeText(s, {
    x: 1.4, y: 2.30, w: 10.53, h: 4.1, name: 'priv_stack',
    paragraphs: [
      { align: 'center', afterPts: 22, lineSpacing: 1.35, runs: [{ text: 'Check-in photos leave the server the moment the check-in completes.', format: { font: F, size: 17, bold: true, color: '#EAF1F7' } }] },
      { align: 'center', afterPts: 22, lineSpacing: 1.35, runs: [{ text: 'What stays is a mathematical signature. It cannot be turned back into a photo.', format: { font: F, size: 15.5, color: MIST } }] },
      { align: 'center', afterPts: 22, lineSpacing: 1.35, runs: [{ text: 'Consent comes first, and students can see their own registered photo at any time.', format: { font: F, size: 15.5, color: MIST } }] },
      { align: 'center', afterPts: 22, lineSpacing: 1.35, runs: [{ text: 'Location is read only at check-in, only for mapped venues, and stored apart from the register.', format: { font: F, size: 15.5, color: MIST } }] },
      { align: 'center', lineSpacing: 1.35, runs: [{ text: 'Retention limits are written down, and a nightly job enforces them.', format: { font: F, size: 15.5, color: MIST } }] },
    ],
  });
  addNotesChecked(s, 'Privacy in plain terms: check-in photos deleted after the check; embeddings cannot be reversed into photos; consent first with self-view; location only at check-in for mapped venues; retention enforced nightly. Sources: docs/FACE_VERIFICATION.md, docs/SECURITY.md.', 's10');
}

// ---------- Slide 11: Cost (clean table) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, {
    section: '10 · COST', title: '₦0 a month today, a known ladder after', slideNum: 11, bgStyle: 'warmSplit',
    sourceText: 'Source: docs/presentation-costs.md. Prices checked 20 Nov 2026 at about ₦1,400 per dollar; re-check on the day.',
  });
  addCleanTable(s, {
    y: 1.92,
    headers: ['Scenario', 'What changes', 'Cost per month'],
    rows: [
      ['Today: the pilot', 'Nothing. Every service on a permanent free plan', '₦0'],
      ['One faculty daily (2,000-3,000 students)', 'Vercel Pro at $20, which includes $20 of usage', '≈ ₦28,000'],
      ['Whole university (30,000+ daily)', 'Plus Neon Launch and a paid email tier', '≈ ₦50,000-60,000'],
      ['LASU adopts it', 'University servers and a lasu.edu.ng address', '₦0 to the project'],
    ],
    colWidths: [3.90, 4.83, 2.80],
    colAligns: ['left', 'left', 'right'],
    rowH: 0.64,
    highlightCol: 2,
    palette: P, font: F,
  });
  makeText(s, {
    x: 0.90, y: 5.60, w: 11.5, h: 0.9, name: 'cost_note',
    paragraphs: [
      { align: 'left', afterPts: 4, lineSpacing: 1.35, runs: [{ text: 'No credit card is attached to anything today.', format: { font: F, size: 13.5, bold: true, color: P.primary } }] },
      { align: 'left', lineSpacing: 1.3, runs: [{ text: 'The only spending worth doing soon: a .com.ng domain at about ₦5,000 a year, so the address is easy to announce.', format: { font: F, size: 11.5, color: P.muted } }] },
    ],
  });
  addNotesChecked(s, 'Source: docs/presentation-costs.md (20 Nov 2026, ~₦1,400/$). Today ₦0 on permanent free plans. Faculty scale ≈₦28,000 (Vercel Pro $20 with $20 usage credit). University scale ≈₦50,000-60,000 worst case (adds Neon Launch and a paid email tier). Official adoption: the university hosts it, ₦0 to the project.', 's11');
}

// ---------- Slide 12: Honest limits (diagnostic split) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '11 · HONEST LIMITS', title: 'The limits, and the answers ready for them', slideNum: 12, bgStyle: 'diagnosticWash' });
  addTwoColumnSplit(s, {
    leftHeader: 'The limits, plainly',
    leftColor: P.alert,
    leftItems: [
      { head: 'Free plans can pause in an extreme month', body: 'If a heavy month exhausts the free CPU budget, the app pauses until the reset.' },
      { head: 'One developer’s accounts today', body: 'Every service sits under a single personal account for now.' },
      { head: '300 emails a day on the free tier', body: 'Fine in steady state. Orientation week is not steady state.' },
    ],
    rightHeader: 'The answers, already prepared',
    rightColor: P.accent,
    rightItems: [
      { head: 'Usage is monitored', body: 'The move to a paid tier is a 10-minute settings change the moment a faculty adopts it.' },
      { head: 'Handover is prepared', body: 'Every provider here supports transfer to a university account.' },
      { head: 'A fallback doubles email', body: 'A Gmail fallback covers about 500 more a day; a paid tier removes the cap.' },
    ],
    palette: P, font: F, startY: 1.95,
  });
  addNotesChecked(s, 'Stated before being asked. Also: after a quiet spell the first request can take a second longer (free-tier cold start); in practice the lecturer opens the session while students settle. Sources: docs/presentation-costs.md section 6, docs/DATABASE_REVIEW.md.', 's12');
}

// ---------- Slide 13: The ask (timeline rail) ----------
{
  const s = pptx.addBlankSlide(pres);
  header(s, { section: '12 · THE ASK', title: 'Let the pilot run in the open', slideNum: 13, bgStyle: 'horizonBase' });
  addTimelineRail(s, [
    { when: 'TODAY', title: 'The pilot runs in the open', bullets: ['Real class lists, real lectures, real registers in this faculty', 'Costs nothing while it proves itself'] },
    { when: 'NEXT', title: 'One faculty, daily', bullets: ['A paid hosting tier at about ₦28,000 a month', 'A 10-minute settings change, already costed'] },
    { when: 'THEN', title: 'attendance.lasu.edu.ng', bullets: ['University servers, university accounts, university keys', '₦0 to the project from that day'] },
  ], { palette: P, font: F, railY: 2.42 });
  addNotesChecked(s, 'The ask: let the pilot run in the open in this faculty; then a costed faculty tier; then attendance.lasu.edu.ng on university infrastructure with the university holding the keys.', 's13');
}

// ---------- Slide 14: Closing with live QR ----------
{
  const s = pptx.addBlankSlide(pres);
  applySlideBackground(s, 'darkClosing', P);
  makeText(s, {
    x: 1.4, y: 1.55, w: 10.53, h: 0.85, name: 'close_head',
    paragraphs: [{ align: 'center', runs: [{ text: 'Try it before you believe it.', format: { font: F, size: 36, bold: true, color: P.white } }] }],
  });
  addFramedImage(s, {
    imagePath: qrPath, x: 5.72, y: 2.55, w: 1.90, h: 1.90,
    matteFill: '#FFFFFF', borderColor: P.goldBright, palette: P, font: F, name: 'close_qr',
  });
  makeText(s, {
    x: 1.4, y: 4.75, w: 10.53, h: 0.40, name: 'close_url',
    paragraphs: [{ align: 'center', runs: [{ text: 'lasuatos.vercel.app', format: { font: F, size: 20, bold: true, color: P.goldBright } }] }],
  });
  makeText(s, {
    x: 1.4, y: 5.22, w: 10.53, h: 0.35, name: 'close_sub',
    paragraphs: [{ align: 'center', runs: [{ text: 'Open it on any phone. The check-in takes thirty seconds.', format: { font: F, size: 13.5, color: MIST } }] }],
  });
  makeText(s, {
    x: 1.4, y: 6.88, w: 10.53, h: 0.26, name: 'close_foot',
    paragraphs: [{ align: 'center', runs: [{ text: 'LASUATOS · Lagos State University · December 2026', format: { font: F, size: 9.5, color: '#8CA6BC' } }] }],
  });
  addNotesChecked(s, 'Close by inviting the room to scan the code and try a check-in live. lasuatos.vercel.app.', 's14');
}

// ---------- QA gate: embed fonts, validate, audit, render PNGs ----------
const summary = await finalizeAndVerifyDeck({
  pres,
  rawPath: join(outDir, 'lasuatos-raw.pptx'),
  outPath: join(outDir, 'LASUATOS-presentation.pptx'),
  pngDir,
});
console.log('DECK OK:', JSON.stringify(summary));
console.log('Final deck:', join(outDir, 'LASUATOS-presentation.pptx'));
