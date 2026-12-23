export interface Product {
  name: string;
}

/** Asks the search API for products matching a query. */
export type SearchApi = (query: string) => Promise<Product[]>;

/**
 * The search box in the site header. onInput runs on every keystroke and
 * the dropdown shows whatever is in results.
 */
export class SearchBox {
  results: Product[] = [];
  private readonly searchApi: SearchApi;
  private shownQuery = '';

  constructor(searchApi: SearchApi) {
    this.searchApi = searchApi;
  }

  async onInput(query: string): Promise<void> {
    const found = await this.searchApi(query);
    if (query.length < this.shownQuery.length) return;
    this.shownQuery = query;
    this.results = found;
  }
}
