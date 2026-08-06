---
name: brand-design-system
description: Apply any brand's design system (colours, typography, corner language, accent rules) to any editing or motion style, so the same video component renders on-brand for The Christ Perspective, Confessions of a Christian, or any other brand. Use when asked to make something on-brand, switch a video or graphic to a different brand, apply brand colours to an edit, add a new brand, keep video consistent with decks, or when a request names a brand (TCP, COC) alongside a style.
---

# Brand design system

Two things are independent here, and keeping them independent is the whole
design:

- **Style** — *how things move.* Springs, morphs, offsets, holds, the press.
  Lives in `src/motion/`. See the `tcp-ytc-edit-style` skill.
- **Brand** — *how things look.* Colour, typography, corner language, accent
  rules. Lives in `src/brand/`.

Neither imports the other's decisions. That means one style renders in any
brand, one brand renders in any style, and adding either does not touch the
other.

## Rendering in a brand

Every composition takes a `brand` prop:

```bash
npm run render:capcut -- LowerThird --format alpha-mov --props '{"brand":"tcp"}'
npm run render:capcut -- LowerThird --format alpha-mov --props '{"brand":"coc"}'
npx remotion still src/index.ts AppleMotionDemo out/x.png --frame=300 --props '{"brand":"tcp"}'
```

Registered brands live in `src/brand/index.ts`:

| id | Brand | Tokens |
|---|---|---|
| `tcp` | The Christ Perspective | Real — mirrors the `brand-deck` profile |
| `coc` | Confessions of a Christian | **Placeholder** — needs real values |
| `neutral` | none | The unbranded light palette; useful as a control |

## Writing components that respect the brand

Never hardcode a colour, font or radius in a composition. Read tokens:

```tsx
const brand = useBrand();
// brand.colors.ink / .surface / .accent / .buttonFill / .buttonInk ...
// brand.fonts.display / .body / .label
// brand.radius.pill / .card
```

For text, set the **role** rather than the font — `display`, `body` or `label`.
The brand then decides typeface, weight, tracking and case. That is what lets
one `WordReveal` render as a tight sans headline for one brand and a serif
headline for another, with the label variant coming out as tracked uppercase.

```tsx
<WordReveal text="Deborah" role="display" />
<WordReveal text="Prophetess and Judge" role="label" />
```

## The rules are tokens, not folklore

`brand.rules` carries constraints in code so they are checkable mid-render
instead of living in a style guide nobody opens:

- `accentAsFill` — may the accent be used as a large filled area? For a brand
  whose guide says *"if it reads as gold, it's wrong"* this is `false`, and the
  button fills with ivory while gold is left to the bar, the edge and the icon.
  **This is why `buttonFill` exists as its own token and is not derived from
  `accent`.**
- `accentMaxCoverage` — roughly how much of frame the accent may occupy.
- `forbiddenInk` — colours that must never appear as text. A warm brand that
  uses ivory forbids pure `#FFFFFF`.

When you add a large shape, check `accentAsFill` before reaching for
`colors.accent`.

## Adding a brand

1. Copy `src/brand/brands/neutral.ts` to `src/brand/brands/<name>.ts`.
2. Fill in the tokens. Every field is required — that is deliberate, so a new
   brand cannot silently inherit another brand's decisions.
3. Register it in the `BRANDS` map in `src/brand/index.ts`.
4. Render an existing composition in it and **look at the frames**. Brand bugs
   are invisible in source: low-contrast text, an accent that has taken over,
   a radius that fights the typography.

No component changes. If a composition needs editing to support a new brand,
that composition is hardcoding something it should be reading from tokens.

## Keeping brands in sync with decks

`the-christ-perspective.ts` mirrors the canonical profile used by the
`brand-deck` skill (`brands/the-christ-perspective/profile.md`) — same hexes,
same type roles, same dominance rule. A deck and a video made the same day
should be the same brand. **If that profile changes, change the token file to
match**, and treat the profile as the source of truth when they disagree.

## Gotchas

- **`coc` tokens are placeholders.** They were chosen to be visibly distinct
  from TCP, not to be correct. Replace them before shipping anything branded
  COC.
- **Fonts are stacks, not webfonts.** Deliberate: renders stay identical
  offline and in CI. A brand calling for a licensed face needs that font
  installed on the render machine, and the stack's fallback is what CI will
  use — check the frames if it matters.
- **Dark brands change what "transparent" means.** An overlay designed against
  a near-black brand background may be invisible over dark footage. Render the
  overlay and composite it over a representative frame before assuming it
  reads — see the `capcut-pipeline` skill.
- **Radius carries as much brand as colour.** TCP's near-square corners are as
  much a part of its editorial identity as the gold. Don't normalise them.
