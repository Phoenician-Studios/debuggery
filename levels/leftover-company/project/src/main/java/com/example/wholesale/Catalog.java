package com.example.wholesale;

import java.util.Map;
import org.springframework.stereotype.Component;

@Component
public class Catalog {
  private final Map<String, Product> products =
      Map.of(
          "olive-oil", new Product("olive-oil", 4200, 80),
          "sea-salt", new Product("sea-salt", 900, 5));

  public Product find(String sku) {
    Product product = products.get(sku);
    if (product == null) {
      throw new UnknownProductException(sku);
    }
    return product;
  }
}
