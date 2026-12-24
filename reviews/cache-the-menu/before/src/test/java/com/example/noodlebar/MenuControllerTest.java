package com.example.noodlebar;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;

@SpringBootTest
class MenuControllerTest {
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

  private List<String> names(String language, boolean vegetarian) {
    return menu.menu(language, vegetarian).stream().map(Dish::name).toList();
  }

  @Test
  @DisplayName("names are in the guest's language, or in English if nobody translated them")
  void languages() {
    kitchen.translate(2, "es", "Udon con setas");
    assertThat(names("es", false)).containsExactly("Beef noodle soup", "Udon con setas");
    assertThat(names("en", false)).containsExactly("Beef noodle soup", "Mushroom udon");
  }

  @Test
  @DisplayName("guests can ask for the vegetarian dishes only")
  void vegetarian() {
    assertThat(names("en", true)).containsExactly("Mushroom udon");
  }

  @Test
  @DisplayName("the last portion is sold once, and then the dish is off the menu")
  void soldOut() {
    assertThat(kitchen.takePortion(2)).isTrue();
    assertThat(kitchen.takePortion(2)).isFalse();
    assertThat(names("en", false)).containsExactly("Beef noodle soup");
  }
}
