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
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(searchApi: SearchApi) {
    this.searchApi = searchApi;
  }

  onInput(query: string): Promise<void> {
    clearTimeout(this.timer);
    return new Promise((resolve) => {
      this.timer = setTimeout(async () => {
        this.results = await this.searchApi(query);
        resolve();
      }, 20);
    });
  }
}
