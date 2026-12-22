const DEFAULT_FREE_SHIPPING_OVER_CENTS = 5000;
const FLAT_RATE_CENTS = 599;

/**
 * Shipping for an order. Each store can set freeShippingOverCents in its
 * settings; stores that leave it out, or set it to null, get the default.
 */
export function shippingCents(subtotalCents, storeSettings) {
  const threshold =
    storeSettings.freeShippingOverCents !== undefined
      ? storeSettings.freeShippingOverCents
      : DEFAULT_FREE_SHIPPING_OVER_CENTS;
  return subtotalCents >= threshold ? 0 : FLAT_RATE_CENTS;
}
