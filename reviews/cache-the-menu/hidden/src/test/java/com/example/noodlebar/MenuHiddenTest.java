package com.example.noodlebar;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cache.CacheManager;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
class MenuHiddenTest {
  @Autowired MenuController menu;
  @Autowired KitchenService kitchen;
  @Autowired CacheManager caches;
  @Autowired JdbcClient db;

  @BeforeEach
  void openTheKitchen() {
    db.sql("delete from translations").update();
    db.sql("delete from dishes").update();
    kitchen.addDish(new Dish(1, "Beef noodle soup", 14_50, false), 20);
    kitchen.addDish(new Dish(2, "Mushroom udon", 13_00, true), 1);
  }

  @Test
  @DisplayName("a dish that sells out while people look at the menu disappears from it")
  void soldOut() {
    menu.menu("en", false);
    kitchen.takePortion(2);
    assertThat(menu.menu("en", false)).extracting(Dish::name).containsExactly("Beef noodle soup");
  }

  @Test
  @DisplayName("made-up languages don't each keep a copy of the menu in memory")
  void madeUpLanguages() {
    var madeUp = List.of("x1", "x2", "x3");
    madeUp.forEach(language -> menu.menu(language, false));
    assertThat(madeUp).noneMatch(language -> caches.getCache("menu").get(language) != null);
  }

  @Test
  @DisplayName("a new price shows in every language")
  void everyLanguage() {
    menu.menu("en", false);
    menu.menu("es", false);
    kitchen.changePrice(1, 15_00);
    assertThat(menu.menu("en", false)).first().extracting(Dish::priceCents).isEqualTo(15_00);
    assertThat(menu.menu("es", false)).first().extracting(Dish::priceCents).isEqualTo(15_00);
  }

  @Test
  @DisplayName("a vegetarian guest doesn't change the menu for the next one")
  void vegetarianFirst() {
    assertThat(menu.menu("en", true)).hasSize(1);
    assertThat(menu.menu("en", false)).hasSize(2);
  }
}
