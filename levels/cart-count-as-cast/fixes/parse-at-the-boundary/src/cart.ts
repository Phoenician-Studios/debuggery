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
  const body: unknown = await fetchJson(`/carts/${cartId}`);
  return parseCart(body);
}

/** Checks the response really is a cart, converting numbers the API sends as strings. */
function parseCart(body: unknown): Cart {
  const items = (body as { items?: unknown }).items;
  if (!Array.isArray(items)) throw new Error('Cart response has no items list');
  return {
    items: items.map((item: { sku?: unknown; quantity?: unknown; priceCents?: unknown }) => ({
      sku: String(item.sku),
      quantity: toNumber(item.quantity, 'quantity'),
      priceCents: toNumber(item.priceCents, 'priceCents'),
    })),
  };
}

function toNumber(value: unknown, field: string): number {
  const number = typeof value === 'string' ? Number(value) : value;
  if (typeof number !== 'number' || !Number.isFinite(number)) {
    throw new Error(`Cart item has an invalid ${field}: ${JSON.stringify(value)}`);
  }
  return number;
}

/** The number on the cart badge in the header. */
export function itemCount(cart: Cart): number {
  return cart.items.reduce((count, item) => count + item.quantity, 0);
}

export function subtotalCents(cart: Cart): number {
  return cart.items.reduce((total, item) => total + item.quantity * item.priceCents, 0);
}
