import { memoize } from './memoize.ts';

export interface Parcel {
  weightKg: number;
  postcode: string;
}

const RATE_PER_KG_PENCE: Record<string, number> = { N: 120, S: 150, W: 180 };

/** Price in pence. Memoized because checkout asks for it on every render. */
export const quoteShipping = memoize((parcel: Parcel): number => {
  const region = parcel.postcode.charAt(0);
  const rate = RATE_PER_KG_PENCE[region] ?? 250;
  return 300 + Math.ceil(parcel.weightKg) * rate;
});
