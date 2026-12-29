package com.example.noodlebar;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** What the kitchen does on its tablet. */
@Service
public class KitchenService {
  private final JdbcClient db;

  public KitchenService(JdbcClient db) {
    this.db = db;
  }

  /** Puts a dish on the menu, with the portions there are today. */
  @CacheEvict(cacheNames = MenuService.CACHE, allEntries = true)
  public void addDish(Dish dish, int portions) {
    db.sql("insert into dishes values (?, ?, ?, ?, ?)")
        .params(dish.id(), dish.name(), dish.priceCents(), dish.vegetarian(), portions)
        .update();
  }

  @CacheEvict(cacheNames = MenuService.CACHE, allEntries = true)
  public void translate(int dishId, String language, String name) {
    db.sql("merge into translations values (?, ?, ?)").params(dishId, language, name).update();
  }

  @CacheEvict(cacheNames = MenuService.CACHE, allEntries = true)
  public void changePrice(int dishId, int priceCents) {
    db.sql("update dishes set price_cents = ? where id = ?").params(priceCents, dishId).update();
  }

  /** Counts one portion less when a dish is ordered. Returns false if there's none left. */
  @CacheEvict(cacheNames = MenuService.CACHE, allEntries = true)
  public boolean takePortion(int dishId) {
    return db.sql("update dishes set portions = portions - 1 where id = ? and portions > 0")
            .param(dishId)
            .update()
        == 1;
  }
}
