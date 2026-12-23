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
  return body as Cart;
}

/** The number on the cart badge in the header. */
export function itemCount(cart: Cart): number {
  return cart.items.reduce((count, item) => count + Number(item.quantity), 0);
}

export function subtotalCents(cart: Cart): number {
  return cart.items.reduce((total, item) => total + item.quantity * item.priceCents, 0);
}
