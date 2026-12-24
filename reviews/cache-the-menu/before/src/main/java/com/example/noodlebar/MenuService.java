package com.example.noodlebar;

import java.util.List;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** What guests can order right now. */
@Service
public class MenuService {
  private final JdbcClient db;

  public MenuService(JdbcClient db) {
    this.db = db;
  }

  /** The dishes that aren't sold out. Names without a translation are in English. */
  public List<Dish> menu(String language, boolean vegetarianOnly) {
    return db.sql(
            """
            select id, coalesce(translations.name, dishes.name) as name, price_cents, vegetarian
            from dishes
            left join translations on dish_id = id and language = :language
            where portions > 0 and (vegetarian or not :vegetarianOnly)
            order by id
            """)
        .param("language", language)
        .param("vegetarianOnly", vegetarianOnly)
        .query(Dish.class)
        .list();
  }
}
