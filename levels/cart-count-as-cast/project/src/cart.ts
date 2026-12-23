export interface CartItem {
  sku: string;
  quantity: number;
  priceCents: number;
}

export interface Cart {
  items: CartItem[];
}

/** Calls the cart API and resolves to the parsed JSON body, typed any like Response.json(). */
export type FetchJson = (path: string) => Promise<any>;

export async function loadCart(fetchJson: FetchJson, cartId: string): Promise<Cart> {
  const body = await fetchJson(`/carts/${cartId}`);
  // @probe body "the API's response body": body
  return body as Cart; // @fault
}

/** The number on the cart badge in the header. */
export function itemCount(cart: Cart): number {
  const badgeCount = cart.items.reduce((count, item) => count + item.quantity, 0);
  // @probe count "count for the badge": { badgeCount, type: typeof badgeCount }
  return badgeCount;
}

export function subtotalCents(cart: Cart): number {
  return cart.items.reduce((total, item) => total + item.quantity * item.priceCents, 0);
}
