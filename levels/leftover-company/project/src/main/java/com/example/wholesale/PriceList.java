package com.example.wholesale;

import org.springframework.stereotype.Service;

@Service
public class PriceList {
  private final Catalog catalog;
  private final Agreements agreements;

  public PriceList(Catalog catalog, Agreements agreements) {
    this.catalog = catalog;
    this.agreements = agreements;
  }

  /** What the current company pays, or the public price if nobody is signed in. */
  public int priceInCents(String sku) {
    Product product = catalog.find(sku);
    String company = CurrentCompany.id();
    // @probe company "company": company
    if (company == null) {
      return product.publicPriceInCents();
    }
    return agreements.priceInCents(company, product);
  }
}
