package com.example.noodlebar;

import java.util.List;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** What guests can order right now. */
@Service
public class MenuService {
  static final String CACHE = "menu";

  private final JdbcClient db;

  public MenuService(JdbcClient db) {
    this.db = db;
  }

  /** The dishes that aren't sold out. Names without a translation are in English. */
  @Cacheable(CACHE)
  public List<Dish> menu(String language) {
    return db.sql(
            """
            select id, coalesce(translations.name, dishes.name) as name, price_cents, vegetarian
            from dishes
            left join translations on dish_id = id and language = :language
            where portions > 0
            order by id
            """)
        .param("language", language)
        .query(Dish.class)
        .list();
  }
}
