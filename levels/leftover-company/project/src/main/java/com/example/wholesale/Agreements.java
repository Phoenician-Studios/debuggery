package com.example.wholesale;

import java.util.Map;
import org.springframework.stereotype.Component;

/** Prices that a company has agreed on with sales. */
@Component
public class Agreements {
  private final Map<String, Map<String, Integer>> prices =
      Map.of(
          "harbor-foods", Map.of("olive-oil", 3100),
          "corner-deli", Map.of("olive-oil", 3900));

  public int priceInCents(String company, Product product) {
    return prices
        .getOrDefault(company, Map.of())
        .getOrDefault(product.sku(), product.publicPriceInCents());
  }
}
