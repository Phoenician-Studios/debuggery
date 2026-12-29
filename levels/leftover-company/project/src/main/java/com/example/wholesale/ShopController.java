package com.example.wholesale;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ShopController {
  private final Catalog catalog;
  private final PriceList prices;

  public ShopController(Catalog catalog, PriceList prices) {
    this.catalog = catalog;
    this.prices = prices;
  }

  @GetMapping("/prices/{sku}")
  public int price(@PathVariable String sku) {
    return prices.priceInCents(sku);
  }

  /** Responds with the total in cents. */
  @PostMapping("/orders")
  public int order(@RequestParam String sku, @RequestParam int quantity) {
    Product product = catalog.find(sku);
    if (quantity > product.inStock()) {
      throw new IllegalStateException("Only " + product.inStock() + " of " + sku + " in stock");
    }
    return quantity * prices.priceInCents(sku);
  }
}
