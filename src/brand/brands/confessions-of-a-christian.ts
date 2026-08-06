import { BrandTokens } from '../types';

/**
 * Confessions of a Christian.
 *
 * ⚠️ PLACEHOLDER TOKENS — NOT THE REAL BRAND.
 *
 * Unlike The Christ Perspective, no canonical brand profile exists for this
 * one yet, so the values below are a warmer, more personal counterpoint to
 * TCP's cold editorial palette — chosen so the two are visibly distinct when
 * rendered side by side, not because they are correct.
 *
 * To make this real: replace the hex values, fonts and rules here. Nothing
 * else in the codebase needs to change — that is the point of the split. If
 * this brand also gets a `brand-deck` profile, mirror it the way
 * `the-christ-perspective.ts` mirrors its profile so decks and video stay in
 * step.
 */
export const confessionsOfAChristian: BrandTokens = {
  id: 'coc',
  name: 'Confessions of a Christian',

  colors: {
    background: '#12100E',
    backgroundDeep: '#0B0A09',
    surface: '#211D19',
    hairline: '#332D26',

    ink: '#F2EAE0',
    inkMuted: '#CBBCAB',
    inkFaint: '#8F8175',

    accent: '#C46A3F', // warm terracotta
    accentSoft: '#DA8A62',

    buttonFill: '#C46A3F',
    buttonInk: '#12100E',
    buttonEdge: null,
  },

  fonts: {
    display:
      "'Georgia', 'Times New Roman', 'Liberation Serif', serif",
    body: "'Helvetica Neue', Arial, 'Liberation Sans', sans-serif",
    label: "'Helvetica Neue', Arial, 'Liberation Sans', sans-serif",
  },

  type: {
    displayWeight: 600,
    bodyWeight: 400,
    displayTracking: -0.015,
    labelTracking: 0.1,
    labelUppercase: true,
  },

  radius: {
    pill: 999,
    card: 28,
  },

  rules: {
    // Warmer brand, looser accent budget, and the accent may fill.
    accentMaxCoverage: 0.18,
    accentAsFill: true,
    forbiddenInk: [],
  },
};
