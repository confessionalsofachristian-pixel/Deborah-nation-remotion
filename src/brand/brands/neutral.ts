import { BrandTokens } from '../types';

/**
 * Neutral.
 *
 * The unbranded light palette the motion system was first built against: a
 * background between white and grey, an almost-white surface, one blue accent.
 * It belongs to no brand.
 *
 * Keep it. It is useful for two things — checking whether a new composition
 * reads on its motion alone before any brand is applied, and as the control
 * when comparing brands, since it is the one palette with no opinions to
 * confuse the comparison.
 */
export const neutral: BrandTokens = {
  id: 'neutral',
  name: 'Neutral',

  colors: {
    background: '#F0F0F2',
    backgroundDeep: '#E4E4E8',
    surface: '#FBFBFD',
    hairline: '#DCDCE2',

    ink: '#1D1D1F',
    inkMuted: '#6E6E73',
    inkFaint: '#9A9AA0',

    accent: '#0071E3',
    accentSoft: '#3A93F0',

    buttonFill: '#0071E3',
    buttonInk: '#FFFFFF',
    buttonEdge: null,
  },

  fonts: {
    display:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, "Helvetica Neue", Arial, sans-serif',
    body: '-apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, "Helvetica Neue", Arial, sans-serif',
    label:
      '-apple-system, BlinkMacSystemFont, "SF Pro Display", Inter, "Helvetica Neue", Arial, sans-serif',
  },

  type: {
    displayWeight: 600,
    bodyWeight: 400,
    displayTracking: -0.02,
    labelTracking: 0,
    labelUppercase: false,
  },

  radius: {
    pill: 999,
    card: 44,
  },

  rules: {
    accentMaxCoverage: 0.25,
    accentAsFill: true,
    forbiddenInk: [],
  },
};
