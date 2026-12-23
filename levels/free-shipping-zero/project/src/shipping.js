const DEFAULT_FREE_SHIPPING_OVER_CENTS = 5000;
const FLAT_RATE_CENTS = 599;

/**
 * Shipping for an order. Each store can set freeShippingOverCents in its
 * settings; stores that leave it out, or set it to null, get the default.
 */
export function shippingCents(subtotalCents, storeSettings) {
  const threshold = storeSettings.freeShippingOverCents || DEFAULT_FREE_SHIPPING_OVER_CENTS; // @fault
  // @probe threshold "free shipping threshold in use": threshold
  const shipping = subtotalCents >= threshold ? 0 : FLAT_RATE_CENTS;
  // @probe shipping "shipping charged": shipping
  return shipping;
}
