/**
 * What each Level is called in its address, by id. The id often names the bug, and people share
 * addresses. A public name says what somebody noticed, never what caused it.
 */
export const publicNames: Readonly<Record<string, string>> = {
  'pagination-gap': 'products-nobody-could-find',
  'price-range-sort': 'rake-cheaper-than-a-trowel',
  'free-shipping-zero': 'still-paying-for-shipping',
  'paid-in-full-floats': 'paid-in-full-still-overdue',
  'parseint-import': 'monday-was-fine',
  'settings-draft-copy': 'cancel-that-doesnt-cancel',
  'week-fill-shared': 'spin-class-every-day',
  'notes-from-table-4': 'notes-nobody-gave',
  'async-foreach-total': 'out-of-stock-everywhere',
  'refund-switch-default': 'refunded-then-shipped',
  'version-sort-text': 'please-downgrade',
  'cart-map-json': 'cart-that-emptied-itself',
  'lost-this-callback': 'pallet-crashes-the-screen',
  'not-your-booking': 'not-your-booking',
  'season-ticket-charged': 'season-ticket-charged',
  'customer-search-injection': 'nobody-called-omalley',
  'someone-elses-invoice': 'someone-elses-invoice',
  'gold-without-paying': 'gold-without-paying',
  'session-spread-first': 'his-sisters-door-code',
  'token-in-the-log': 'token-everyone-could-read',
  'cart-count-as-cast': '023-items-in-your-cart',
  'price-from-before': '140-dollars-for-a-flat-tire',
  'shared-default-settings': 'email-off-for-everyone',
  'renewal-date-overflow': 'month-that-billing-skipped',
  'delivery-date-utc': 'arriving-saturday',
  'async-filter-newsletter': 'newsletter-after-unsubscribing',
  'unawaited-try-fallback': 'fallback-that-never-fell-back',
  'reminders-all-or-nothing': 'reminder-every-hour',
  'memoize-object-key': 'same-quote-for-everyone',
  'coupon-regex-global': 'every-other-coupon',
  'listener-bind-off': 'slow-by-the-afternoon',
  'reminders-for-one-patient': 'reminders-for-one-patient',
  'reply-before-parent': 'replies-that-never-show-up',
  'stale-search-results': 'searched-cat-got-candles',
  'report-without-sales': 'report-without-sales',
  'welcome-again': 'welcome-again',
  'n-plus-one-summary': 'dashboard-slower-every-week',
  'lazy-statement': 'statement-never-sent',
  'transactional-self-call': 'declined-but-still-ordered',
  'leftover-company': 'best-customers-price',
  'lru-cache-read': 'forgets-the-busiest-page',
  'rate-limit-window': 'ten-requests-in-a-second',
  'profile-fetch-stampede': 'twelve-requests-for-one-face',
  'oversold-last-item': 'oversold-last-item',
};

const nameById = new Map(Object.entries(publicNames));
const idByName = new Map(Object.entries(publicNames).map(([id, name]) => [name, id]));

export function publicNameOf(levelId: string): string {
  return nameById.get(levelId) ?? levelId;
}

/** The Level that a public name stands for. Links from before there were public names have the id. */
export function levelIdOf(name: string): string {
  return idByName.get(name) ?? name;
}
