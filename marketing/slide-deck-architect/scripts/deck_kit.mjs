import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import * as pptx from '@office-kit/pptx';
import * as preview from '@office-kit/pptx-preview/node';

export { pptx, preview };

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const {
  createPresentation,
  setPresentationTheme,
  setPresentationFonts,
  setSlideSize,
  SLIDE_SIZE_16_9,
  setSlideBackgroundGradientFill,
  addSlideShape,
  addSlideTextBox,
  addSlideLine,
  addSlideChart,
  addSlideTable,
  addSlideImage,
  getTableCell,
  setTableCellFill,
  setTableCellBorders,
  setTableCellParagraphs,
  setTableCellMargins,
  setTableCellAnchor,
  setTableStyleFlags,
  setShapeFill,
  setShapeNoFill,
  setShapeGradientFill,
  setShapeStroke,
  setShapeNoStroke,
  setShapeAdjustValues,
  setShapeFlip,
  setShapeParagraphs,
  setShapeTextMargins,
  setShapeTextAnchor,
  setParagraphSpacing,
  setParagraphLineSpacing,
  setSlideNotes,
  getSlides,
  getShapeName,
  savePresentation,
  loadPresentation,
  validatePresentation,
  findShapesOutsideCanvas,
  inches,
} = pptx;

const {
  buildFontkitMeasurer,
  auditTextLayout,
  renderSlideToImage,
  substituteFamily,
} = preview;

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0').toUpperCase();
  return `#${clamp(r)}${clamp(g)}${clamp(b)}`;
}

export function mixHex(hexA, hexB, weightB = 0.5) {
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex(r1 + (r2 - r1) * w, g1 + (g2 - g1) * w, b1 + (b2 - b1) * w);
}

/**
 * Derive a harmonized multi-surface slide palette from any brand primary/accent hex colors.
 */
export function deriveTheme({
  name = 'Custom Brand Theme',
  primary = '#13294B',
  accent = '#1F6FEB',
  highlight = '#C48E2F',
  alert = '#C04736',
} = {}) {
  return {
    name,
    primary,
    primaryDark: mixHex(primary, '#000000', 0.42),
    primaryMid: mixHex(primary, '#FFFFFF', 0.14),
    accent,
    accentLight: mixHex(accent, '#FFFFFF', 0.20),
    accentBright: mixHex(accent, '#FFFFFF', 0.52),
    gold: highlight,
    goldBright: mixHex(highlight, '#FFFFFF', 0.30),
    alert,
    alertTint: mixHex(alert, '#FFFFFF', 0.88),
    alertLine: mixHex(alert, '#FFFFFF', 0.56),
    tintLight: mixHex(accent, '#FFFFFF', 0.87),
    tintSoft: mixHex(accent, '#FFFFFF', 0.91),
    tintMid: mixHex(accent, '#FFFFFF', 0.74),
    warmWash: mixHex(highlight, '#FFFFFF', 0.88),
    warmLine: mixHex(highlight, '#FFFFFF', 0.55),
    lineTint: mixHex(primary, '#FFFFFF', 0.62),
    ink: mixHex(primary, '#0B1014', 0.55),
    body: mixHex(primary, '#334155', 0.50),
    muted: '#64748B',
    lightMuted: '#8896A6',
    slateTrack: mixHex(primary, '#FFFFFF', 0.88),
    slateBar: mixHex(primary, '#FFFFFF', 0.68),
    midNeutral: mixHex(primary, '#FFFFFF', 0.30),
    divider: mixHex(primary, '#FFFFFF', 0.83),
    white: '#FFFFFF',
  };
}

export const THEMES = {
  civicForest: {
    name: 'Civic Forest Editorial',
    primary: '#0E3A2F',
    primaryDark: '#08211A',
    primaryMid: '#155040',
    accent: '#1A7A58',
    accentLight: '#289870',
    accentBright: '#8CD7B9',
    gold: '#C48E2F',
    goldBright: '#E8B85D',
    alert: '#C04736',
    alertTint: '#F3E7E4',
    alertLine: '#D3ABA3',
    tintLight: '#DCECE4',
    tintSoft: '#E3EFEA',
    tintMid: '#C8DFD5',
    warmWash: '#F5EFE2',
    warmLine: '#CBB68A',
    lineTint: '#95C2B1',
    ink: '#16241F',
    body: '#33433D',
    muted: '#667871',
    lightMuted: '#869790',
    slateTrack: '#DCE6E1',
    slateBar: '#B8C6C0',
    midNeutral: '#4A6B5F',
    divider: '#D6E0DC',
    white: '#FFFFFF',
  },
  executiveNavy: deriveTheme({
    name: 'Executive Navy Editorial',
    primary: '#13294B',
    accent: '#1F6FEB',
    highlight: '#B8862D',
    alert: '#C04736',
  }),
  obsidianElectric: deriveTheme({
    name: 'Obsidian & Indigo Tech',
    primary: '#0F172A',
    accent: '#4F46E5',
    highlight: '#0EA5E9',
    alert: '#DC2626',
  }),
  terracottaSand: deriveTheme({
    name: 'Terracotta & Warm Sand',
    primary: '#3B1F1A',
    accent: '#C8553D',
    highlight: '#D99B26',
    alert: '#B91C1C',
  }),
  slateTeal: deriveTheme({
    name: 'Slate & Teal Analytics',
    primary: '#0F2E36',
    accent: '#0D9488',
    highlight: '#D97706',
    alert: '#C04736',
  }),
};

export const DEFAULT_FONT = 'Plus Jakarta Sans';

export function emuLine(pt = 0.75) {
  return Math.round(pt * 12700);
}

export function assertNoEmDash(text, label = 'text') {
  if (/[\u2014\u2013]/.test(text)) {
    throw new Error(`Forbidden em/en dash found in ${label}: ${JSON.stringify(text)}`);
  }
}

export function createDeck({ theme = THEMES.executiveNavy, font = DEFAULT_FONT } = {}) {
  const pres = createPresentation();
  setSlideSize(pres, SLIDE_SIZE_16_9);
  setPresentationTheme(pres, {
    name: theme.name,
    dk1: theme.ink,
    lt1: '#FAFDFB',
    dk2: theme.primary,
    lt2: theme.tintSoft,
    accent1: theme.primary,
    accent2: theme.accent,
    accent3: theme.gold,
    accent4: theme.alert,
    accent5: theme.midNeutral,
    accent6: theme.slateBar,
    hlink: theme.accent,
    folHlink: theme.muted,
  });
  setPresentationFonts(pres, { majorLatin: font, minorLatin: font });
  return pres;
}

export const createExecutiveDeck = createDeck;

export function makeText(slide, {
  x, y, w, h,
  paragraphs,
  anchor = 'top',
  margins = { left: 0, right: 0, top: 0, bottom: 0 },
  name,
}) {
  const anchorMap = { t: 'top', ctr: 'center', b: 'bottom', top: 'top', center: 'center', bottom: 'bottom' };
  const resolvedAnchor = anchorMap[anchor] ?? 'top';
  for (const p of paragraphs) {
    for (const r of p.runs) {
      assertNoEmDash(r.text, name || 'text');
    }
  }
  const shape = addSlideTextBox(slide, {
    x: inches(x), y: inches(y), w: inches(w), h: inches(h),
    text: ' ',
    name,
  });
  setShapeNoFill(shape);
  setShapeNoStroke(shape);
  setShapeTextAnchor(shape, resolvedAnchor);
  setShapeTextMargins(shape, margins);
  setShapeParagraphs(shape, paragraphs);
  paragraphs.forEach((p, idx) => {
    if (p.lineSpacing) setParagraphLineSpacing(shape, idx, { kind: 'pct', value: p.lineSpacing });
    if (p.beforePts !== undefined || p.afterPts !== undefined) {
      setParagraphSpacing(shape, idx, {
        beforePts: p.beforePts ?? 0,
        afterPts: p.afterPts ?? 0,
      });
    }
  });
  return shape;
}

export function makeShape(slide, {
  preset = 'rect',
  x, y, w, h,
  fill = null,
  opacity = null,
  stroke = null,
  strokePt = 0.75,
  adj = null,
  flipH = false,
  flipV = false,
  name,
}) {
  const shape = addSlideShape(slide, {
    preset,
    x: inches(x), y: inches(y), w: inches(w), h: inches(h),
    name,
  });
  if (fill && opacity !== null && opacity < 1) {
    setShapeGradientFill(shape, {
      angleDeg: 0,
      stops: [
        { offset: 0, color: fill, opacity },
        { offset: 1, color: fill, opacity },
      ],
    });
  } else if (fill) {
    setShapeFill(shape, fill);
  } else {
    setShapeNoFill(shape);
  }
  if (stroke) setShapeStroke(shape, { color: stroke, widthEmu: emuLine(strokePt) });
  else setShapeNoStroke(shape);
  if (adj !== null) setShapeAdjustValues(shape, { adj });
  if (flipH || flipV) setShapeFlip(shape, { horizontal: flipH, vertical: flipV });
  return shape;
}

export function makeLine(slide, { x1, y1, x2, y2, color, pt = 0.75, name }) {
  return addSlideLine(slide, {
    from: { x: inches(x1), y: inches(y1) },
    to: { x: inches(x2), y: inches(y2) },
    color,
    widthEmu: emuLine(pt),
    name,
  });
}

export function addLineScreen(slide, { x, y, count, spacing, length, horizontal = false, color, pt = 0.6, prefix }) {
  for (let i = 0; i < count; i++) {
    if (horizontal) {
      const ly = +(y + i * spacing).toFixed(3);
      makeLine(slide, { x1: x, y1: ly, x2: +(x + length).toFixed(3), y2: ly, color, pt, name: `${prefix}_ln_${i}` });
    } else {
      const lx = +(x + i * spacing).toFixed(3);
      makeLine(slide, { x1: lx, y1: y, x2: lx, y2: +(y + length).toFixed(3), color, pt, name: `${prefix}_ln_${i}` });
    }
  }
}

const STYLE_ALIASES = {
  agenda: 'cleanLeftPillar',
  darkHero: 'darkSpotlight',
  chartMintTR: 'cleanChartTR',
  warmChampagne: 'warmSplit',
  chartMintBL: 'cleanChartTL',
  chartCoralTint: 'cleanChartAlert',
  chartHorizon: 'cleanChartHorizon',
  sageScorecard: 'softWashTR',
  forestSpine: 'leftSpine',
  civicMint: 'fullTintWhiteCorners',
  diagnosticSplit: 'diagnosticWash',
  timelineHorizon: 'horizonBase',
};

export function isDarkBackground(style) {
  const s = STYLE_ALIASES[style] || style;
  return s === 'darkSpotlight' || s === 'darkArchitecture' || s === 'darkClosing';
}

export function applySlideBackground(slide, style, p = THEMES.executiveNavy) {
  const resolved = STYLE_ALIASES[style] || style;
  switch (resolved) {
    case 'cover': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 135,
        stops: [
          { offset: 0, color: p.tintLight },
          { offset: 0.42, color: '#FAFDFB' },
          { offset: 0.72, color: p.white },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 0, w: 3.15, h: 1.15, stroke: p.lineTint, strokePt: 1.1, adj: 42000, flipV: true, name: 'bg_cov_tl_frame' });
      makeShape(slide, { preset: 'roundRect', x: 0, y: 1.38, w: 1.15, h: 0.22, fill: p.accent, opacity: 0.75, adj: 50000, name: 'bg_cov_tl_pill' });
      addLineScreen(slide, { x: 0.36, y: 4.55, count: 11, spacing: 0.085, length: 2.20, color: p.lineTint, pt: 0.65, prefix: 'bg_cov_bl_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 5.85, w: 2.35, h: 1.65, fill: p.primary, adj: 42000, name: 'bg_cov_bl_primary' });
      makeShape(slide, { preset: 'round1Rect', x: 1.05, y: 6.50, w: 2.25, h: 1.00, fill: p.accent, opacity: 0.42, adj: 45000, name: 'bg_cov_bl_accent' });
      makeShape(slide, { preset: 'round1Rect', x: 11.75, y: 0, w: 1.583, h: 1.45, fill: p.tintMid, opacity: 0.65, adj: 45000, flipH: true, flipV: true, name: 'bg_cov_tr_tint' });
      makeShape(slide, { preset: 'roundRect', x: 11.15, y: 0.56, w: 2.183, h: 0.22, fill: p.gold, opacity: 0.85, adj: 50000, name: 'bg_cov_tr_gold' });
      addLineScreen(slide, { x: 11.55, y: 4.65, count: 12, spacing: 0.09, length: 2.35, color: p.lineTint, pt: 0.65, prefix: 'bg_cov_br_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 10.75, y: 6.72, w: 2.583, h: 0.78, fill: p.tintMid, opacity: 0.55, adj: 50000, flipH: true, name: 'bg_cov_br_tint' });
      makeShape(slide, { preset: 'roundRect', x: 11.55, y: 6.45, w: 1.783, h: 0.20, fill: p.primary, opacity: 0.85, adj: 50000, name: 'bg_cov_br_pill' });
      break;
    }

    case 'cleanLeftPillar': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 45,
        stops: [
          { offset: 0, color: p.tintSoft },
          { offset: 0.35, color: '#FAFCFB' },
          { offset: 0.78, color: p.white },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 1.65, w: 0.44, h: 4.20, fill: p.tintMid, opacity: 0.55, adj: 50000, name: 'bg_ag_l_bar' });
      makeShape(slide, { preset: 'roundRect', x: 0, y: 5.45, w: 0.62, h: 0.16, fill: p.accent, opacity: 0.65, adj: 50000, name: 'bg_ag_l_pill' });
      makeShape(slide, { preset: 'round1Rect', x: 10.85, y: 0, w: 2.483, h: 0.82, stroke: p.lineTint, strokePt: 1.0, adj: 45000, flipH: true, flipV: true, name: 'bg_ag_tr_frame' });
      addLineScreen(slide, { x: 12.56, y: 0.95, count: 7, spacing: 0.08, length: 1.45, color: p.lineTint, pt: 0.6, prefix: 'bg_ag_tr_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 12.60, y: 6.10, w: 0.733, h: 1.40, fill: p.tintMid, opacity: 0.65, adj: 50000, flipH: true, name: 'bg_ag_br_tint' });
      break;
    }

    case 'darkSpotlight': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 135,
        stops: [
          { offset: 0, color: p.primaryDark },
          { offset: 0.50, color: p.primary },
          { offset: 1, color: p.primaryMid },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 0, w: 3.10, h: 1.12, stroke: p.midNeutral, strokePt: 1.1, adj: 45000, flipV: true, name: 'bg_dh_tl_frame' });
      makeShape(slide, { preset: 'roundRect', x: 0, y: 1.32, w: 1.25, h: 0.20, fill: p.goldBright, opacity: 0.85, adj: 50000, name: 'bg_dh_tl_gold' });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 6.05, w: 2.05, h: 1.45, fill: p.accentLight, opacity: 0.22, adj: 45000, name: 'bg_dh_bl_acc' });
      addLineScreen(slide, { x: 12.05, y: 0.35, count: 10, spacing: 0.085, length: 1.95, color: p.midNeutral, pt: 0.65, prefix: 'bg_dh_tr_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 10.95, y: 5.65, w: 2.383, h: 1.85, fill: p.accentLight, opacity: 0.20, adj: 45000, flipH: true, name: 'bg_dh_br_acc' });
      makeShape(slide, { preset: 'roundRect', x: 12.10, y: 5.42, w: 1.233, h: 0.18, fill: p.accent, opacity: 0.70, adj: 50000, name: 'bg_dh_br_pill' });
      break;
    }

    case 'darkArchitecture': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 135,
        stops: [
          { offset: 0, color: p.primaryDark },
          { offset: 0.60, color: p.primary },
          { offset: 1, color: p.primaryMid },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 11.75, y: 0, w: 1.583, h: 0.78, fill: p.accentLight, opacity: 0.20, adj: 45000, flipH: true, flipV: true, name: 'bg_da_tr_acc' });
      makeShape(slide, { preset: 'roundRect', x: 11.20, y: 0.42, w: 1.10, h: 0.14, fill: p.goldBright, opacity: 0.85, adj: 50000, name: 'bg_da_tr_gold' });
      addLineScreen(slide, { x: 0.24, y: 4.85, count: 7, spacing: 0.075, length: 1.85, color: p.midNeutral, pt: 0.6, prefix: 'bg_da_bl_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 6.45, w: 0.72, h: 1.05, fill: p.accent, opacity: 0.24, adj: 45000, name: 'bg_da_bl_acc' });
      break;
    }

    case 'cleanChartTR': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 135,
        stops: [
          { offset: 0, color: p.tintLight },
          { offset: 0.14, color: p.white },
          { offset: 0.86, color: p.white },
          { offset: 1, color: p.tintLight },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 11.45, y: 0, w: 1.883, h: 0.72, fill: p.primary, adj: 45000, flipH: true, flipV: true, name: 'bg_cm1_tr_pri' });
      makeShape(slide, { preset: 'roundRect', x: 10.75, y: 0.34, w: 1.55, h: 0.18, fill: p.accent, opacity: 0.55, adj: 50000, name: 'bg_cm1_tr_pill' });
      addLineScreen(slide, { x: 0.24, y: 4.95, count: 7, spacing: 0.075, length: 1.65, color: p.lineTint, pt: 0.6, prefix: 'bg_cm1_bl_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 6.45, w: 0.72, h: 1.05, fill: p.tintMid, opacity: 0.55, adj: 45000, name: 'bg_cm1_bl_tint' });
      break;
    }

    case 'warmSplit': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 225,
        stops: [
          { offset: 0, color: p.warmWash },
          { offset: 0.32, color: '#FCFDFB' },
          { offset: 0.74, color: '#FAFDFB' },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 2.15, w: 0.42, h: 2.85, fill: p.tintMid, opacity: 0.58, adj: 50000, name: 'bg_wc_l_tint' });
      makeShape(slide, { preset: 'roundRect', x: 0, y: 2.45, w: 0.65, h: 0.15, fill: p.gold, opacity: 0.72, adj: 50000, name: 'bg_wc_l_gold' });
      makeShape(slide, { preset: 'round1Rect', x: 11.45, y: 0, w: 1.883, h: 0.68, fill: p.gold, opacity: 0.20, adj: 45000, flipH: true, flipV: true, name: 'bg_wc_tr_gold' });
      addLineScreen(slide, { x: 12.25, y: 0.85, count: 7, spacing: 0.08, length: 1.08, horizontal: true, color: p.warmLine, pt: 0.6, prefix: 'bg_wc_tr_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 12.65, y: 5.95, w: 0.683, h: 1.55, fill: p.primary, opacity: 0.85, adj: 50000, flipH: true, name: 'bg_wc_br_pri' });
      break;
    }

    case 'cleanChartTL': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 45,
        stops: [
          { offset: 0, color: p.tintLight },
          { offset: 0.15, color: p.white },
          { offset: 0.85, color: p.white },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 0, w: 0.74, h: 1.35, fill: p.tintMid, opacity: 0.55, adj: 45000, flipV: true, name: 'bg_cm2_tl_tint' });
      makeShape(slide, { preset: 'round1Rect', x: 0.90, y: 0, w: 2.30, h: 0.34, stroke: p.lineTint, strokePt: 1.0, adj: 45000, flipV: true, name: 'bg_cm2_tl_frame' });
      addLineScreen(slide, { x: 12.60, y: 2.25, count: 7, spacing: 0.075, length: 2.40, color: p.lineTint, pt: 0.6, prefix: 'bg_cm2_r_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 12.60, y: 6.25, w: 0.733, h: 1.25, fill: p.accent, opacity: 0.25, adj: 45000, flipH: true, name: 'bg_cm2_br_acc' });
      break;
    }

    case 'cleanChartAlert': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 135,
        stops: [
          { offset: 0, color: p.alertTint },
          { offset: 0.14, color: p.white },
          { offset: 0.86, color: p.white },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 11.75, y: 0, w: 1.583, h: 0.68, fill: p.alert, opacity: 0.16, adj: 45000, flipH: true, flipV: true, name: 'bg_cc_tr_al' });
      makeShape(slide, { preset: 'roundRect', x: 12.15, y: 0.42, w: 1.183, h: 0.14, fill: p.alert, opacity: 0.55, adj: 50000, name: 'bg_cc_tr_pill' });
      addLineScreen(slide, { x: 12.58, y: 0.90, count: 7, spacing: 0.08, length: 1.50, color: p.alertLine, pt: 0.6, prefix: 'bg_cc_tr_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 6.10, w: 0.68, h: 1.40, fill: p.alert, opacity: 0.14, adj: 45000, name: 'bg_cc_bl_al' });
      break;
    }

    case 'cleanChartHorizon': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 90,
        stops: [
          { offset: 0, color: p.tintSoft },
          { offset: 0.15, color: p.white },
          { offset: 0.85, color: p.white },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 1.55, w: 0.36, h: 3.60, fill: p.primary, opacity: 0.85, adj: 45000, name: 'bg_ch_l_bar' });
      makeShape(slide, { preset: 'roundRect', x: 0, y: 1.85, w: 0.62, h: 0.15, fill: p.gold, opacity: 0.85, adj: 50000, name: 'bg_ch_l_gold' });
      makeShape(slide, { preset: 'round1Rect', x: 11.15, y: 0, w: 2.183, h: 0.72, stroke: p.lineTint, strokePt: 1.0, adj: 45000, flipH: true, flipV: true, name: 'bg_ch_tr_frame' });
      makeShape(slide, { preset: 'round1Rect', x: 12.60, y: 0, w: 0.733, h: 1.35, fill: p.tintMid, opacity: 0.55, adj: 45000, flipH: true, flipV: true, name: 'bg_ch_tr_tint' });
      break;
    }

    case 'softWashTR': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 135,
        stops: [
          { offset: 0, color: p.tintSoft },
          { offset: 0.50, color: '#F9FCFA' },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 11.70, y: 0, w: 1.633, h: 0.76, fill: p.primary, adj: 45000, flipH: true, flipV: true, name: 'bg_sc_tr_pri' });
      makeShape(slide, { preset: 'roundRect', x: 11.15, y: 0.42, w: 1.25, h: 0.16, fill: p.gold, opacity: 0.82, adj: 50000, name: 'bg_sc_tr_gold' });
      addLineScreen(slide, { x: 0.24, y: 4.85, count: 7, spacing: 0.075, length: 1.75, color: p.lineTint, pt: 0.6, prefix: 'bg_sc_bl_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 6.20, w: 0.72, h: 1.30, fill: p.accent, opacity: 0.25, adj: 45000, name: 'bg_sc_bl_acc' });
      break;
    }

    case 'leftSpine': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 0,
        stops: [
          { offset: 0, color: p.white },
          { offset: 0.65, color: '#FAFDFB' },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'rect', x: 0, y: 0, w: 0.48, h: 7.50, fill: p.primary, name: 'bg_fs_spine' });
      makeShape(slide, { preset: 'rect', x: 0.48, y: 0, w: 0.14, h: 7.50, fill: p.accent, opacity: 0.45, name: 'bg_fs_stripe' });
      makeShape(slide, { preset: 'roundRect', x: 0.28, y: 0.50, w: 0.44, h: 0.14, fill: p.goldBright, adj: 50000, name: 'bg_fs_gold' });
      addLineScreen(slide, { x: 11.75, y: 0.35, count: 7, spacing: 0.08, length: 1.58, horizontal: true, color: p.lineTint, pt: 0.6, prefix: 'bg_fs_tr_scr' });
      break;
    }

    case 'fullTintWhiteCorners': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 135,
        stops: [
          { offset: 0, color: p.tintLight },
          { offset: 0.50, color: p.tintSoft },
          { offset: 1, color: p.tintLight },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 0, w: 0.72, h: 2.10, fill: p.white, opacity: 0.68, adj: 45000, flipV: true, name: 'bg_cm_tl_white' });
      makeShape(slide, { preset: 'round1Rect', x: 11.75, y: 0, w: 1.583, h: 0.90, fill: p.primary, adj: 45000, flipH: true, flipV: true, name: 'bg_cm_tr_pri' });
      makeShape(slide, { preset: 'roundRect', x: 11.15, y: 0.48, w: 1.15, h: 0.16, fill: p.goldBright, adj: 50000, name: 'bg_cm_tr_gold' });
      addLineScreen(slide, { x: 12.60, y: 1.20, count: 7, spacing: 0.075, length: 2.25, color: p.lineTint, pt: 0.65, prefix: 'bg_cm_r_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 6.50, w: 1.95, h: 1.00, fill: p.white, opacity: 0.65, adj: 45000, name: 'bg_cm_bl_white' });
      break;
    }

    case 'diagnosticWash': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 45,
        stops: [
          { offset: 0, color: p.alertTint },
          { offset: 0.35, color: '#FCFDFC' },
          { offset: 0.72, color: '#FAFDFB' },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 5.55, w: 0.64, h: 1.95, fill: p.alert, opacity: 0.16, adj: 45000, name: 'bg_ds_bl_al' });
      addLineScreen(slide, { x: 0.24, y: 4.55, count: 6, spacing: 0.075, length: 1.65, color: p.alertLine, pt: 0.6, prefix: 'bg_ds_bl_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 10.95, y: 0, w: 2.383, h: 0.70, stroke: p.alertLine, strokePt: 1.0, adj: 45000, flipH: true, flipV: true, name: 'bg_ds_tr_frame' });
      makeShape(slide, { preset: 'roundRect', x: 12.10, y: 0.36, w: 1.233, h: 0.15, fill: p.alert, opacity: 0.45, adj: 50000, name: 'bg_ds_tr_pill' });
      break;
    }

    case 'horizonBase': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 90,
        stops: [
          { offset: 0, color: p.white },
          { offset: 0.58, color: '#FAFDFB' },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 0, w: 0.68, h: 1.40, fill: p.tintMid, opacity: 0.55, adj: 45000, flipV: true, name: 'bg_th_tl_tint' });
      makeShape(slide, { preset: 'roundRect', x: 0, y: 0.48, w: 0.80, h: 0.15, fill: p.gold, opacity: 0.85, adj: 50000, name: 'bg_th_tl_gold' });
      makeShape(slide, { preset: 'round1Rect', x: 12.88, y: 1.55, w: 0.453, h: 3.90, fill: p.tintMid, opacity: 0.65, adj: 50000, flipH: true, name: 'bg_th_r_bar' });
      addLineScreen(slide, { x: 12.56, y: 4.95, count: 6, spacing: 0.075, length: 1.55, color: p.lineTint, pt: 0.6, prefix: 'bg_th_r_scr' });
      break;
    }

    case 'lightClean': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 135,
        stops: [
          { offset: 0, color: '#FAFDFC' },
          { offset: 0.50, color: p.white },
          { offset: 1, color: p.tintSoft },
        ],
      });
      makeLine(slide, { x1: 11.95, y1: 0.34, x2: 12.95, y2: 0.34, color: p.lineTint, pt: 1.0, name: 'bg_lc_tr_line' });
      makeLine(slide, { x1: 0.36, y1: 7.16, x2: 1.36, y2: 7.16, color: p.lineTint, pt: 1.0, name: 'bg_lc_bl_line' });
      break;
    }

    case 'darkClosing': {
      setSlideBackgroundGradientFill(slide, {
        path: 'linear', angleDeg: 225,
        stops: [
          { offset: 0, color: p.primaryDark },
          { offset: 0.52, color: p.primary },
          { offset: 1, color: p.primaryMid },
        ],
      });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 0, w: 2.75, h: 1.15, fill: p.accentLight, opacity: 0.22, adj: 45000, flipV: true, name: 'bg_dc_tl_acc' });
      makeShape(slide, { preset: 'roundRect', x: 0, y: 0.82, w: 1.45, h: 0.18, fill: p.goldBright, opacity: 0.85, adj: 50000, name: 'bg_dc_tl_gold' });
      addLineScreen(slide, { x: 0.42, y: 4.75, count: 11, spacing: 0.085, length: 2.25, color: p.midNeutral, pt: 0.65, prefix: 'bg_dc_bl_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 0, y: 6.20, w: 2.35, h: 1.30, stroke: p.midNeutral, strokePt: 1.1, adj: 45000, name: 'bg_dc_bl_frame' });
      addLineScreen(slide, { x: 11.75, y: 0.40, count: 10, spacing: 0.085, length: 1.95, color: p.midNeutral, pt: 0.65, prefix: 'bg_dc_tr_scr' });
      makeShape(slide, { preset: 'round1Rect', x: 11.15, y: 0, w: 2.183, h: 1.15, stroke: p.midNeutral, strokePt: 1.1, adj: 45000, flipH: true, flipV: true, name: 'bg_dc_tr_frame' });
      makeShape(slide, { preset: 'round1Rect', x: 10.90, y: 5.80, w: 2.433, h: 1.70, fill: p.accentLight, opacity: 0.22, adj: 45000, flipH: true, name: 'bg_dc_br_acc' });
      makeShape(slide, { preset: 'roundRect', x: 11.65, y: 6.62, w: 1.683, h: 0.20, fill: p.accent, opacity: 0.72, adj: 50000, name: 'bg_dc_br_pill' });
      break;
    }

    default:
      throw new Error(`Unknown background style: ${style}`);
  }
}

export function addContentHeader(slide, {
  section = null,
  title,
  slideNum,
  sourceText = null,
  bgStyle = 'lightClean',
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
}) {
  applySlideBackground(slide, bgStyle, palette);
  const dark = isDarkBackground(bgStyle);
  const sectionCol = dark ? palette.accentBright : palette.accent;
  const titleCol = dark ? palette.white : palette.primary;
  const footerCol = dark ? '#8CB0A1' : palette.lightMuted;

  if (section) {
    makeText(slide, {
      x: 0.90, y: 0.44, w: 8.50, h: 0.24,
      name: 'slide_section',
      paragraphs: [{
        align: 'left',
        runs: [{ text: section, format: { font, size: 10.5, bold: true, color: sectionCol } }],
      }],
    });
  }

  makeText(slide, {
    x: 0.90, y: section ? 0.72 : 0.54, w: 10.80, h: 0.90,
    name: 'slide_title',
    anchor: 'top',
    paragraphs: [{
      align: 'left',
      lineSpacing: 1.12,
      runs: [{ text: title, format: { font, size: 22, bold: true, color: titleCol } }],
    }],
  });

  if (sourceText) {
    makeText(slide, {
      x: 0.90, y: 6.92, w: 9.80, h: 0.24,
      name: 'slide_source',
      paragraphs: [{
        align: 'left',
        runs: [{ text: sourceText, format: { font, size: 9, color: footerCol } }],
      }],
    });
  }

  if (slideNum !== null && slideNum !== undefined) {
    makeText(slide, {
      x: 11.45, y: 6.92, w: 1.00, h: 0.24,
      name: 'slide_num',
      paragraphs: [{
        align: 'right',
        runs: [{ text: String(slideNum).padStart(2, '0'), format: { font, size: 10, bold: true, color: footerCol } }],
      }],
    });
  }
}

export function addNotesChecked(slide, text, label = 'slide') {
  assertNoEmDash(text, `notes_${label}`);
  setSlideNotes(slide, text);
}

/**
 * Open 2x2 hairline quadrant grid (agenda, features, impacts, risks).
 */
export function addOpenQuadrants(slide, items, {
  startY = 2.02,
  dividerColor = null,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
  darkMode = false,
  prefix = 'quad',
} = {}) {
  const lineCol = dividerColor || (darkMode ? palette.midNeutral : palette.divider);
  makeLine(slide, { x1: 6.66, y1: startY, x2: 6.66, y2: 6.32, color: lineCol, pt: 0.75, name: `${prefix}_v` });
  makeLine(slide, { x1: 0.90, y1: startY + 2.14, x2: 12.43, y2: startY + 2.14, color: lineCol, pt: 0.75, name: `${prefix}_h` });

  const coords = [
    { x: 0.90, y: startY + 0.14 },
    { x: 7.10, y: startY + 0.14 },
    { x: 0.90, y: startY + 2.50 },
    { x: 7.10, y: startY + 2.50 },
  ];

  items.slice(0, 4).forEach((it, idx) => {
    const pos = coords[idx];
    const runsHead = [];
    if (it.num) {
      runsHead.push({ text: it.num, format: { font, size: 22, bold: true, color: it.color || (darkMode ? palette.accentBright : palette.accent) } });
    }
    const paragraphs = [];
    if (it.tag) {
      paragraphs.push({
        align: 'left', afterPts: 5,
        runs: [{ text: it.tag, format: { font, size: 10, bold: true, color: it.color || (darkMode ? palette.goldBright : palette.accent), spc: 100 } }],
      });
    } else if (runsHead.length) {
      paragraphs.push({ align: 'left', afterPts: 6, runs: runsHead });
    }
    paragraphs.push({
      align: 'left', afterPts: 6,
      runs: [{ text: it.head, format: { font, size: 16.5, bold: true, color: darkMode ? palette.white : palette.primary } }],
    });
    paragraphs.push({
      align: 'left', lineSpacing: 1.32,
      runs: [{ text: it.body, format: { font, size: 12.5, color: darkMode ? '#D6E2ED' : palette.body } }],
    });
    makeText(slide, { x: pos.x, y: pos.y, w: 5.20, h: 1.65, name: `${prefix}_item_${idx}`, paragraphs });
  });
}

/**
 * Clean 3-column open pillars led by bold numerals or hero stats.
 */
export function addThreePillars(slide, items, {
  y = 2.08,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
  darkMode = false,
  prefix = 'pil',
} = {}) {
  items.slice(0, 3).forEach((it, i) => {
    const x = 0.90 + i * 4.02;
    const accentCol = it.color || (darkMode ? palette.accentBright : palette.accent);
    makeText(slide, {
      x, y, w: 3.45, h: 3.80,
      name: `${prefix}_${i}`,
      paragraphs: [
        { align: 'left', afterPts: 8, runs: [{ text: it.hero || `0${i + 1}`, format: { font, size: 30, bold: true, color: accentCol } }] },
        { align: 'left', afterPts: 8, runs: [{ text: it.head, format: { font, size: 16, bold: true, color: darkMode ? palette.white : palette.primary } }] },
        { align: 'left', lineSpacing: 1.35, runs: [{ text: it.body, format: { font, size: 12.5, color: darkMode ? '#D6E2ED' : palette.body } }] },
      ],
    });
  });
}

/**
 * Clean 2-column comparison / diagnostic split.
 */
export function addTwoColumnSplit(slide, {
  leftHeader,
  leftColor = null,
  leftItems,
  rightHeader,
  rightColor = null,
  rightItems,
  startY = 1.88,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
  prefix = 'split',
}) {
  const lCol = leftColor || palette.primary;
  const rCol = rightColor || palette.alert;
  makeLine(slide, { x1: 6.66, y1: startY, x2: 6.66, y2: 6.45, color: palette.divider, pt: 0.75, name: `${prefix}_v` });

  makeText(slide, {
    x: 0.90, y: startY, w: 5.20, h: 0.44, name: `${prefix}_lh`,
    paragraphs: [{ align: 'left', runs: [{ text: leftHeader, format: { font, size: 16.5, bold: true, color: lCol } }] }],
  });
  makeLine(slide, { x1: 0.90, y1: startY + 0.46, x2: 2.55, y2: startY + 0.46, color: lCol, pt: 2.0, name: `${prefix}_la` });

  leftItems.forEach((g, i) => {
    makeText(slide, {
      x: 0.90, y: startY + 0.74 + i * 1.32, w: 5.20, h: 1.15, name: `${prefix}_l_${i}`,
      paragraphs: [
        { align: 'left', afterPts: 4, runs: [{ text: g.head, format: { font, size: 13.8, bold: true, color: palette.ink } }] },
        { align: 'left', lineSpacing: 1.3, runs: [{ text: g.body, format: { font, size: 12, color: palette.body } }] },
      ],
    });
  });

  makeText(slide, {
    x: 7.12, y: startY, w: 5.20, h: 0.44, name: `${prefix}_rh`,
    paragraphs: [{ align: 'left', runs: [{ text: rightHeader, format: { font, size: 16.5, bold: true, color: rCol } }] }],
  });
  makeLine(slide, { x1: 7.12, y1: startY + 0.46, x2: 8.77, y2: startY + 0.46, color: rCol, pt: 2.0, name: `${prefix}_ra` });

  rightItems.forEach((g, i) => {
    makeText(slide, {
      x: 7.12, y: startY + 0.74 + i * 1.32, w: 5.20, h: 1.15, name: `${prefix}_r_${i}`,
      paragraphs: [
        { align: 'left', afterPts: 4, runs: [{ text: g.head, format: { font, size: 13.8, bold: true, color: palette.ink } }] },
        { align: 'left', lineSpacing: 1.3, runs: [{ text: g.body, format: { font, size: 12, color: palette.body } }] },
      ],
    });
  });
}

/**
 * 3-node horizontal roadmap / action timeline rail.
 */
export function addTimelineRail(slide, phases, {
  railY = 2.48,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
  prefix = 'tl',
} = {}) {
  const stepX = 4.02;
  const firstNodeX = 0.90;
  const lastNodeX = firstNodeX + (phases.length - 1) * stepX;
  makeLine(slide, {
    x1: firstNodeX + 0.27, y1: railY, x2: lastNodeX + 0.27, y2: railY,
    color: palette.tintMid, pt: 2.2, name: `${prefix}_rail`,
  });

  phases.forEach((ph, i) => {
    const nodeX = firstNodeX + i * stepX;
    const col = ph.color || (i === 0 ? palette.primary : i === 1 ? palette.accent : palette.gold);
    makeShape(slide, { preset: 'ellipse', x: nodeX, y: railY - 0.27, w: 0.54, h: 0.54, fill: col, name: `${prefix}_node_${i}` });
    makeText(slide, {
      x: nodeX, y: railY - 0.27, w: 0.54, h: 0.54, anchor: 'center', name: `${prefix}_num_${i}`,
      paragraphs: [{ align: 'center', runs: [{ text: String(i + 1), format: { font, size: 15, bold: true, color: palette.white } }] }],
    });

    const paragraphs = [
      { align: 'left', afterPts: 4, runs: [{ text: ph.when, format: { font, size: 10.5, bold: true, color: col, spc: 90 } }] },
      { align: 'left', afterPts: 12, runs: [{ text: ph.title, format: { font, size: 16, bold: true, color: palette.primary } }] },
    ];
    (ph.bullets || []).forEach((b, bi) => {
      assertNoEmDash(b, `${prefix}_b_${i}_${bi}`);
      paragraphs.push({
        align: 'left', lineSpacing: 1.35, afterPts: bi < ph.bullets.length - 1 ? 10 : 0,
        runs: [
          { text: '·  ', format: { font, size: 13, bold: true, color: col } },
          { text: b, format: { font, size: 12, color: palette.body } },
        ],
      });
    });

    makeText(slide, { x: nodeX, y: railY + 0.56, w: 3.45, h: 3.30, name: `${prefix}_ph_${i}`, paragraphs });
  });
}

/**
 * Proportional horizontal stacked mix bar with non-overlapping elbow connectors.
 */
export function addProportionalMixBar(slide, segments, {
  x = 1.05,
  y = 2.02,
  w = 11.23,
  h = 0.74,
  colsY = 3.82,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
  prefix = 'mix',
} = {}) {
  const gap = 0.035;
  const usableW = w - (segments.length - 1) * gap;
  const totalPct = segments.reduce((a, s) => a + s.pct, 0) || 100;
  let curX = x;

  const colW = +(11.53 / segments.length - 0.35).toFixed(2);
  const segCenters = [];
  const colCenters = [];

  segments.forEach((seg, i) => {
    const segW = i === segments.length - 1
      ? +(x + w - curX).toFixed(3)
      : +(usableW * (seg.pct / totalPct)).toFixed(3);
    const col = seg.color || (i === 0 ? palette.primary : i === 1 ? palette.accent : i === 2 ? palette.gold : palette.midNeutral);

    makeShape(slide, { preset: 'rect', x: curX, y, w: segW, h, fill: col, name: `${prefix}_seg_${i}` });
    makeText(slide, {
      x: curX, y, w: segW, h, anchor: 'center', name: `${prefix}_stxt_${i}`,
      paragraphs: [{ align: 'center', runs: [{ text: seg.barLabel || `${seg.pct}%`, format: { font, size: segW > 3.5 ? 15 : 12.5, bold: true, color: palette.white } }] }],
    });

    segCenters.push(curX + segW / 2);
    const colX = +(0.90 + i * (11.53 / segments.length)).toFixed(2);
    colCenters.push(colX + 0.95);
    curX = +(curX + segW + gap).toFixed(3);
  });

  segments.forEach((seg, i) => {
    const sx = segCenters[i];
    const cx = colCenters[i];
    const ey = y + h + 0.32 + i * 0.16;
    const col = seg.color || (i === 0 ? palette.primary : i === 1 ? palette.accent : i === 2 ? palette.gold : palette.midNeutral);
    makeLine(slide, { x1: sx, y1: y + h + 0.05, x2: sx, y2: ey - 0.005, color: col, pt: 1.1, name: `${prefix}_cv1_${i}` });
    makeLine(slide, { x1: Math.min(sx, cx), y1: ey, x2: Math.max(sx, cx), y2: ey, color: col, pt: 1.1, name: `${prefix}_ch_${i}` });
    makeLine(slide, { x1: cx, y1: ey + 0.005, x2: cx, y2: colsY - 0.14, color: col, pt: 1.1, name: `${prefix}_cv2_${i}` });

    const colX = +(0.90 + i * (11.53 / segments.length)).toFixed(2);
    makeText(slide, {
      x: colX, y: colsY, w: colW, h: 2.65, name: `${prefix}_col_${i}`,
      paragraphs: [
        {
          align: 'left', afterPts: 4,
          runs: [
            { text: `${seg.pct}%`, format: { font, size: 28, bold: true, color: col } },
            ...(seg.valueText ? [{ text: `   ${seg.valueText}`, format: { font, size: 13, bold: true, color: palette.muted } }] : []),
          ],
        },
        { align: 'left', afterPts: 6, runs: [{ text: seg.title, format: { font, size: 15, bold: true, color: palette.ink } }] },
        { align: 'left', lineSpacing: 1.32, runs: [{ text: seg.body, format: { font, size: 12, color: palette.body } }] },
      ],
    });
  });
}

/**
 * Capsule KPI / OKR scorecard with proportional fill and goal tick.
 */
export function addKpiScorecard(slide, kpis, {
  trackX = 4.45,
  trackW = 5.75,
  trackH = 0.30,
  startY = 1.82,
  rowGap = 0.96,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
} = {}) {
  makeText(slide, {
    x: trackX, y: startY - 0.37, w: trackW, h: 0.24,
    name: 'kpi_track_hint',
    paragraphs: [{
      align: 'left',
      runs: [{ text: '0% to 100% scale   ·   Vertical line marks target goal', format: { font, size: 9.5, color: palette.muted } }],
    }],
  });

  kpis.forEach((k, i) => {
    const ry = startY + i * rowGap;
    makeText(slide, {
      x: 0.90, y: ry - 0.08, w: 3.35, h: 0.60,
      anchor: 'center',
      name: `kpi_lbl_${i}`,
      paragraphs: [
        { align: 'left', afterPts: 2, runs: [{ text: k.name, format: { font, size: 13.5, bold: true, color: palette.primary } }] },
        { align: 'left', runs: [{ text: k.sub, format: { font, size: 10.5, color: palette.muted } }] },
      ],
    });

    makeShape(slide, {
      preset: 'roundRect', x: trackX, y: ry + 0.06, w: trackW, h: trackH,
      fill: palette.slateTrack, adj: 50000, name: `kpi_track_${i}`,
    });

    const fillW = +(trackW * (Math.min(100, Math.max(0, k.pct)) / 100)).toFixed(3);
    makeShape(slide, {
      preset: 'roundRect', x: trackX, y: ry + 0.06, w: fillW, h: trackH,
      fill: k.col, adj: 50000, name: `kpi_fill_${i}`,
    });

    if (k.targetPct !== null && k.targetPct !== undefined) {
      const tx = +(trackX + trackW * (k.targetPct / 100)).toFixed(3);
      makeLine(slide, {
        x1: tx, y1: ry - 0.02, x2: tx, y2: ry + trackH + 0.14,
        color: palette.primary, pt: 1.5, name: `kpi_tick_${i}`,
      });
    }

    makeText(slide, {
      x: 10.50, y: ry - 0.06, w: 1.95, h: 0.56,
      anchor: 'center',
      name: `kpi_val_${i}`,
      paragraphs: [{
        align: 'right',
        runs: [
          { text: k.valLbl, format: { font, size: 22, bold: true, color: palette.primary } },
          { text: `   ${k.rating}`, format: { font, size: 12.5, bold: true, color: k.col } },
        ],
      }],
    });
  });
}

/**
 * Clean native PowerPoint table with bottom-only hairline dividers and optional highlight column.
 */
export function addCleanTable(slide, {
  x = 0.90,
  y = 1.78,
  w = 11.53,
  headers,
  rows,
  colWidths = null,
  colAligns = null,
  headerH = 0.54,
  rowH = 0.56,
  highlightCol = null,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
  name = 'clean_table',
}) {
  const allRows = [headers, ...rows];
  allRows.forEach((r, ri) => r.forEach((cellTxt, ci) => assertNoEmDash(String(cellTxt), `${name}_${ri}_${ci}`)));

  const totalH = headerH + rows.length * rowH;
  const colW = colWidths
    ? colWidths.map((cw) => inches(cw))
    : headers.map(() => inches(w / headers.length));
  const rowHts = [inches(headerH), ...rows.map(() => inches(rowH))];

  const tbl = addSlideTable(slide, {
    x: inches(x), y: inches(y), w: inches(w), h: inches(totalH),
    rows: allRows,
    colWidths: colW,
    rowHeights: rowHts,
    firstRow: false,
    bandRow: false,
    name,
  });
  setTableStyleFlags(tbl, { firstRow: false, bandRow: false });

  allRows.forEach((r, ri) => {
    const isHeader = ri === 0;
    const isAlt = ri > 0 && ri % 2 === 0;
    r.forEach((txt, ci) => {
      const cell = getTableCell(tbl, ri, ci);
      const isHighlighted = highlightCol === ci;
      let fillCol = palette.white;
      if (isHeader) fillCol = isHighlighted ? palette.accent : palette.primary;
      else if (isHighlighted) fillCol = palette.tintSoft;
      else if (isAlt) fillCol = '#F7FAF9';

      setTableCellFill(cell, fillCol);
      setTableCellBorders(cell, {
        left: null,
        right: null,
        top: null,
        bottom: isHeader ? null : { color: palette.divider, widthEmu: emuLine(0.75) },
      });
      setTableCellAnchor(cell, 'center');
      setTableCellMargins(cell, {
        left: inches(0.14), right: inches(0.14), top: inches(0.06), bottom: inches(0.06),
      });

      const align = (colAligns && colAligns[ci]) || 'left';
      setTableCellParagraphs(cell, [{
        align,
        runs: [{
          text: String(txt),
          format: {
            font,
            size: isHeader ? 11.5 : 11.5,
            bold: isHeader || isHighlighted || ci === 0,
            color: isHeader ? palette.white : (isHighlighted ? palette.primary : palette.body),
          },
        }],
      }]);
    });
  });

  return tbl;
}

/**
 * Horizontal 3-to-5 stage architecture / pipeline / workflow diagram.
 */
export function addArchitectureFlow(slide, steps, {
  x = 0.90,
  y = 2.05,
  w = 11.53,
  h = 3.65,
  darkMode = false,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
  prefix = 'arch',
} = {}) {
  const n = steps.length;
  const gap = 0.38;
  const cardW = +((w - gap * (n - 1)) / n).toFixed(3);

  steps.forEach((st, i) => {
    const cx = +(x + i * (cardW + gap)).toFixed(3);
    const fill = darkMode ? mixHex(palette.primaryMid, '#FFFFFF', 0.07) : palette.white;
    const stroke = darkMode ? mixHex(palette.accentLight, '#FFFFFF', 0.20) : palette.divider;
    const accentCol = st.color || (
      darkMode
        ? (i === n - 1 ? palette.goldBright : palette.accentBright)
        : (i === 0 ? palette.primary : i === n - 1 ? palette.accent : palette.midNeutral)
    );

    makeShape(slide, {
      preset: 'roundRect',
      x: cx, y, w: cardW, h,
      fill,
      stroke,
      strokePt: 1.0,
      adj: 4500,
      name: `${prefix}_box_${i}`,
    });

    makeShape(slide, {
      preset: 'roundRect',
      x: cx + 0.22, y: y + 0.22, w: 0.56, h: 0.07,
      fill: accentCol,
      adj: 50000,
      name: `${prefix}_bar_${i}`,
    });

    const paragraphs = [
      { align: 'left', afterPts: 6, runs: [{ text: st.tag || `STAGE 0${i + 1}`, format: { font, size: 9.5, bold: true, color: accentCol, spc: 90 } }] },
      { align: 'left', afterPts: 10, runs: [{ text: st.title, format: { font, size: 15, bold: true, color: darkMode ? palette.white : palette.primary } }] },
    ];

    (st.items || []).forEach((item, ii) => {
      assertNoEmDash(item, `${prefix}_item_${i}_${ii}`);
      paragraphs.push({
        align: 'left',
        lineSpacing: 1.30,
        afterPts: ii < st.items.length - 1 ? 6 : 0,
        runs: [
          { text: '·  ', format: { font, size: 12, bold: true, color: accentCol } },
          { text: item, format: { font, size: 11.2, color: darkMode ? '#D6E2ED' : palette.body } },
        ],
      });
    });

    makeText(slide, {
      x: cx + 0.22, y: y + 0.42, w: cardW - 0.44, h: h - 0.60,
      name: `${prefix}_txt_${i}`,
      paragraphs,
    });

    if (i < n - 1) {
      const lx1 = +(cx + cardW + 0.06).toFixed(3);
      const lx2 = +(cx + cardW + gap - 0.06).toFixed(3);
      const midY = +(y + h / 2).toFixed(3);
      makeLine(slide, {
        x1: lx1, y1: midY, x2: lx2, y2: midY,
        color: darkMode ? palette.accentBright : palette.accent,
        pt: 1.6,
        name: `${prefix}_conn_${i}`,
      });
    }
  });
}

/**
 * Framed image / product screenshot preserving aspect ratio with optional editorial caption.
 */
export function addFramedImage(slide, {
  imagePath,
  x, y, w, h,
  fit = 'contain',
  borderColor = null,
  matteFill = null,
  caption = null,
  palette = THEMES.executiveNavy,
  font = DEFAULT_FONT,
  name = 'framed_img',
}) {
  const bytes = new Uint8Array(fs.readFileSync(imagePath));
  const ext = path.extname(imagePath).toLowerCase().replace('.', '');
  const format = ext === 'jpg' ? 'jpeg' : ext;

  if (matteFill || borderColor) {
    makeShape(slide, {
      preset: 'roundRect',
      x, y, w, h,
      fill: matteFill || palette.white,
      stroke: borderColor || palette.divider,
      strokePt: 0.9,
      adj: 3500,
      name: `${name}_frame`,
    });
  }

  const pad = (matteFill || borderColor) ? 0.08 : 0;
  const img = addSlideImage(slide, bytes, {
    x: inches(x + pad),
    y: inches(y + pad),
    w: inches(w - 2 * pad),
    h: inches(h - 2 * pad),
    format,
    fit,
    name,
  });

  if (caption) {
    makeText(slide, {
      x, y: y + h + 0.10, w, h: 0.28,
      name: `${name}_cap`,
      paragraphs: [{ align: 'left', runs: [{ text: caption, format: { font, size: 10, color: palette.muted } }] }],
    });
  }
  return img;
}

export function defaultFonts() {
  const bundledDir = path.resolve(__dirname, '../assets/fonts');
  const homeDir = path.join(process.env.HOME || '', '.fonts');
  const fontDir = fs.existsSync(path.join(bundledDir, 'PlusJakartaSans-Regular.ttf')) ? bundledDir : homeDir;
  return [
    { family: DEFAULT_FONT, source: path.join(fontDir, 'PlusJakartaSans-Regular.ttf'), bold: false },
    { family: DEFAULT_FONT, source: path.join(fontDir, 'PlusJakartaSans-Bold.ttf'), bold: true },
  ];
}

export async function finalizeAndVerifyDeck({
  pres,
  rawPath,
  outPath,
  pngDir,
  fonts = defaultFonts(),
  embedScriptPath = path.join(__dirname, 'embed_fonts.py'),
}) {
  const rawBytes = await savePresentation(pres);
  fs.writeFileSync(rawPath, rawBytes);

  const fontMap = new Map();
  for (const f of fonts) {
    if (!fontMap.has(f.family)) fontMap.set(f.family, {});
    fontMap.get(f.family)[f.bold ? 'bold' : 'regular'] = f.source;
  }
  const embedArgs = [embedScriptPath, rawPath, outPath];
  for (const [family, slots] of fontMap.entries()) {
    embedArgs.push('--font', `${family}|${slots.regular || ''}|${slots.bold || ''}`);
  }
  execFileSync('python3', embedArgs, { stdio: 'inherit' });

  const finalBytes = fs.readFileSync(outPath);
  const finalPres = await loadPresentation(finalBytes);
  const validationErrors = validatePresentation(finalPres);

  const measurer = buildFontkitMeasurer({ fonts });
  const allowedFamilies = new Set(fonts.map(f => f.family));
  const resolveFamily = (name) => (allowedFamilies.has(name) ? name : substituteFamily(name));

  fs.mkdirSync(pngDir, { recursive: true });
  const slides = getSlides(finalPres);
  let totalOutside = 0;
  let totalTextIssues = 0;

  slides.forEach((slide, idx) => {
    const num = idx + 1;
    const outside = findShapesOutsideCanvas(slide, finalPres);
    const textIssues = auditTextLayout(finalPres, slide, { measureText: measurer, resolveFamily });
    if (outside.length) {
      console.error(`Slide ${num} shapes outside canvas:`, outside.map(s => getShapeName(s)));
      totalOutside += outside.length;
    }
    if (textIssues.length) {
      console.error(`Slide ${num} text audit issues:`, textIssues);
      totalTextIssues += textIssues.length;
    }
    const png = renderSlideToImage(finalPres, slide, {
      width: 1400,
      measureText: measurer,
      fontFiles: fonts.map(f => f.source),
      resolveFamily,
    });
    fs.writeFileSync(path.join(pngDir, `slide_${num}.png`), png);
  });

  const auditScript = path.join(__dirname, 'audit_inputs.py');
  execFileSync('python3', [auditScript, '--check-pptx', outPath], { stdio: 'inherit' });

  const summary = {
    slides: slides.length,
    validationErrors: validationErrors.length,
    outside: totalOutside,
    textAuditIssues: totalTextIssues,
  };
  console.log('VERIFICATION SUMMARY:', JSON.stringify(summary));
  if (validationErrors.length || totalOutside || totalTextIssues) {
    throw new Error(`Deck failed QA gate: ${JSON.stringify(summary)}`);
  }
  return summary;
}
