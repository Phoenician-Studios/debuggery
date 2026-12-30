/** What a list needs to know about a Blueprint. The page itself loads only when it's opened. */
export interface BlueprintSummary {
  id: string;
  title: string;
  about: string;
  /** Roughly how long it takes. */
  minutes: number;
}

export const ticketSale: BlueprintSummary = {
  id: 'ticket-sale',
  title: 'Sell 1,500 tickets to 20,000 people',
  about: 'Repair a ticket shop, then watch a busy evening hit it.',
  minutes: 25,
};

export const shortLinks: BlueprintSummary = {
  id: 'short-links',
  title: 'Keep 300 million short links working',
  about: 'Repair a link shortener, then read one of its links out on a big radio show.',
  minutes: 25,
};

export const orderConfirmations: BlueprintSummary = {
  id: 'order-confirmations',
  title: 'Confirm 15,000 orders while email is slow',
  about: 'Repair the checkout of a plant shop, then send a big sale through it.',
  minutes: 25,
};

/** Says what a page is about in a tab or a search result, after its own title. */
export const pageKind = 'System design lab';

/** In the order to play them. */
export const blueprints: readonly BlueprintSummary[] = [ticketSale, shortLinks, orderConfirmations];
