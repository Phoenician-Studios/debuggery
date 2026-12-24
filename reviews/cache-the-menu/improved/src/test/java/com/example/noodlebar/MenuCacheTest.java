package com.example.noodlebar;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
class MenuCacheTest {
  @Autowired MenuController menu;
  @Autowired KitchenService kitchen;
  @Autowired JdbcClient db;

  @BeforeEach
  void openTheKitchen() {
    db.sql("delete from translations").update();
    db.sql("delete from dishes").update();
    kitchen.addDish(new Dish(1, "Beef noodle soup", 14_50, false), 20);
    kitchen.addDish(new Dish(2, "Mushroom udon", 13_00, true), 1);
  }

  @Test
  @DisplayName("the second guest gets the menu without asking the database")
  void cached() {
    var first = menu.menu("en", false);
    db.sql("delete from dishes").update();
    assertThat(menu.menu("en", false)).isEqualTo(first).hasSize(2);
  }

  @Test
  @DisplayName("a new price shows right away")
  void newPrice() {
    menu.menu("en", false);
    kitchen.changePrice(1, 15_00);
    assertThat(menu.menu("en", false)).first().extracting(Dish::priceCents).isEqualTo(15_00);
  }

  @Test
  @DisplayName("a new dish and a new translation show right away")
  void newDish() {
    menu.menu("es", false);
    kitchen.addDish(new Dish(3, "Iced tea", 4_00, true), 50);
    kitchen.translate(3, "es", "Té helado");
    assertThat(menu.menu("es", false)).last().extracting(Dish::name).isEqualTo("Té helado");
  }

  @Test
  @DisplayName("a dish leaves the menu with its last portion")
  void lastPortion() {
    menu.menu("en", false);
    kitchen.takePortion(2);
    assertThat(menu.menu("en", false)).extracting(Dish::name).containsExactly("Beef noodle soup");
  }

  @Test
  @DisplayName("a language we don't have gets the English menu")
  void unknownLanguage() {
    kitchen.translate(1, "xx", "Never shown");
    assertThat(menu.menu("xx", false)).isEqualTo(menu.menu("en", false));
  }
}
