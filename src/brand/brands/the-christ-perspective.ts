import { BrandTokens } from '../types';

/**
 * The Christ Perspective.
 *
 * Colour tokens, typography and rules mirror the canonical brand profile used
 * by the `brand-deck` skill (`brands/the-christ-perspective/profile.md`), so a
 * deck and a video made on the same day are the same brand. If that profile
 * changes, change this to match.
 *
 * Identity: premium, editorial, cinematic — "The Economist meets A24".
 * Restraint and negative space do the work. Elite documentary before Christian
 * brand: never flashy, never churchy.
 *
 * The dominance rule is the thing to protect. Black is at least ~70% of frame,
 * ivory carries the text, and gold is an accent of roughly 5% or less. If a
 * frame reads as gold, it is wrong — so the button fills with ivory and gold is
 * left to the edge and the icon.
 */
export const theChristPerspective: BrandTokens = {
  id: 'tcp',
  name: 'The Christ Perspective',

  colors: {
    background: '#0A0A0C',
    backgroundDeep: '#060608',
    surface: '#1A1A1F',
    hairline: '#2A2A2E',

    ink: '#E9E2D2', // ivory — warm, never pure white
    inkMuted: '#C6BFB0',
    inkFaint: '#8A857B',

    accent: '#B08D57', // gold — the single accent
    accentSoft: '#C9AE7E',

    buttonFill: '#E9E2D2', // ivory, not gold: protects the accent budget
    buttonInk: '#0A0A0C',
    buttonEdge: null,
  },

  fonts: {
    display: "'Times New Roman', Georgia, 'Liberation Serif', serif",
    body: "'Times New Roman', Georgia, 'Liberation Serif', serif",
    label: "Arial, 'Helvetica Neue', 'Liberation Sans', sans-serif",
  },

  type: {
    displayWeight: 400, // the serif carries the weight, not the boldness
    bodyWeight: 400,
    displayTracking: -0.01,
    labelTracking: 0.18, // eyebrows are tracked wide
    labelUppercase: true,
  },

  radius: {
    // Editorial, not consumer-tech. Corners are nearly square.
    pill: 4,
    card: 2,
  },

  rules: {
    accentMaxCoverage: 0.05,
    accentAsFill: false,
    forbiddenInk: ['#FFFFFF', '#FFF', 'white'],
  },
};
