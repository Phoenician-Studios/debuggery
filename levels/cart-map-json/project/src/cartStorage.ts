/** Quantity of each product in the cart, keyed by SKU. */
export type Cart = Map<string, number>;

/** The bits of localStorage the cart needs, so tests can pass in a fake. */
export interface Storage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const CART_KEY = 'cart';

/** Saves the cart so it survives a page reload. */
export function saveCart(storage: Storage, cart: Cart): void {
  const json = JSON.stringify(cart); // @fault
  // @probe saved "what was written to storage": json
  storage.setItem(CART_KEY, json);
}

export function loadCart(storage: Storage): Cart {
  const saved = storage.getItem(CART_KEY);
  if (saved === null) return new Map();
  return new Map(Object.entries(JSON.parse(saved) as Record<string, number>));
}
