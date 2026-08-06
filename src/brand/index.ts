import React, { createContext, useContext } from 'react';
import { BrandTokens } from './types';
import { neutral } from './brands/neutral';
import { theChristPerspective } from './brands/the-christ-perspective';
import { confessionsOfAChristian } from './brands/confessions-of-a-christian';

export type { BrandTokens } from './types';
export { neutral, theChristPerspective, confessionsOfAChristian };

/**
 * Every brand the video system can render. Add one by dropping a file in
 * `./brands/` and registering it here — no component changes.
 */
export const BRANDS = {
  neutral,
  tcp: theChristPerspective,
  coc: confessionsOfAChristian,
} satisfies Record<string, BrandTokens>;

export type BrandId = keyof typeof BRANDS;

export const BRAND_IDS = Object.keys(BRANDS) as BrandId[];

/**
 * Accepts an id or a full token object, so a composition prop can be a short
 * string from the CLI (`--props '{"brand":"tcp"}'`) while code can still pass
 * a one-off palette without registering it.
 */
export const resolveBrand = (brand?: BrandId | BrandTokens): BrandTokens => {
  if (!brand) return neutral;
  if (typeof brand === 'string') {
    const found = BRANDS[brand];
    if (!found) {
      throw new Error(
        `Unknown brand "${brand}". Registered brands: ${BRAND_IDS.join(', ')}`
      );
    }
    return found;
  }
  return brand;
};

const BrandContext = createContext<BrandTokens>(neutral);

export const BrandProvider: React.FC<{
  brand?: BrandId | BrandTokens;
  children: React.ReactNode;
}> = ({ brand, children }) =>
  React.createElement(
    BrandContext.Provider,
    { value: resolveBrand(brand) },
    children
  );

/** Read the active brand's tokens. Defaults to `neutral` outside a provider. */
export const useBrand = (): BrandTokens => useContext(BrandContext);
