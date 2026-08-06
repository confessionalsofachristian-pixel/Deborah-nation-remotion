/**
 * A brand's design system, expressed as tokens the motion components consume.
 *
 * The point of this file is separation: *how things move* (springs, morphs,
 * offsets — see `src/motion/`) is independent of *how things look* (this). One
 * editing style can be rendered in any brand, and one brand can be rendered in
 * any editing style, because neither knows about the other.
 *
 * Colours are semantic roles, not a palette dump. `accent` is not "the gold" —
 * it is "the one colour that carries emphasis", and each brand decides what
 * that is. That is what lets the same component render correctly across brands
 * with genuinely different rules.
 */
export type BrandTokens = {
  id: string;
  name: string;

  colors: {
    /** Dominant field. Most of the frame is this. */
    background: string;
    /** Deeper value for vignettes and floors. */
    backgroundDeep: string;
    /** Cards and surfaces that sit on the background. */
    surface: string;
    /** Structural dividers only. */
    hairline: string;

    /** Primary text. */
    ink: string;
    /** Secondary text. */
    inkMuted: string;
    /** Captions, footers, least important. */
    inkFaint: string;

    /** The single emphasis colour. */
    accent: string;
    /** Lighter accent, for highlights. */
    accentSoft: string;

    /**
     * Buttons and pills are split out because brands disagree about whether
     * the accent may be used as a large fill. A brand with a strict accent
     * budget fills its buttons with a neutral and uses the accent only for the
     * edge and the icon — so this cannot be derived from `accent` alone.
     */
    buttonFill: string;
    buttonInk: string;
    /** Optional hairline edge on buttons. `null` for none. */
    buttonEdge: string | null;
  };

  fonts: {
    /** Headlines. */
    display: string;
    /** Body copy. */
    body: string;
    /** Eyebrows, labels, numbers — usually uppercase and tracked. */
    label: string;
  };

  type: {
    displayWeight: number;
    bodyWeight: number;
    /** em. Display type is usually tightened. */
    displayTracking: number;
    /** em. Labels are usually opened up. */
    labelTracking: number;
    /** Some brands set labels in uppercase as a rule. */
    labelUppercase: boolean;
  };

  radius: {
    pill: number;
    card: number;
  };

  /**
   * Constraints the brand imposes, carried in code so they are checkable rather
   * than living only in a style guide nobody opens mid-render.
   */
  rules: {
    /**
     * Rough share of frame the accent may occupy, 0–1. A brand that says
     * "if the slide reads as gold, it's wrong" wants something like 0.05.
     */
    accentMaxCoverage: number;
    /** Whether the accent may be used as a large filled area at all. */
    accentAsFill: boolean;
    /** Text colours that must never appear (e.g. pure white on a warm brand). */
    forbiddenInk: string[];
  };
};
