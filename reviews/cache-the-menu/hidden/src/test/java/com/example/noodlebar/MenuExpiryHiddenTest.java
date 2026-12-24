package com.example.noodlebar;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cache.CacheManager;

/** With an expiry time that's short enough to wait for, in a cache that can have one. */
@SpringBootTest(properties = "spring.cache.caffeine.spec=expireAfterWrite=PT0.05S")
class MenuExpiryHiddenTest {
  @Autowired MenuController menu;
  @Autowired KitchenService kitchen;
  @Autowired CacheManager caches;

  @Test
  @DisplayName("an old menu that's stored just after the cache was cleared goes away by itself")
  void storedTooLate() throws InterruptedException {
    kitchen.addDish(new Dish(1, "Beef noodle soup", 14_50, false), 20);
    List<Dish> oldMenu = menu.menu("en", false);
    kitchen.changePrice(1, 15_00);
    // What a slow request does that had read the menu before the price changed.
    caches.getCache("menu").put("en", oldMenu);

    Thread.sleep(200);

    assertThat(menu.menu("en", false)).first().extracting(Dish::priceCents).isEqualTo(15_00);
  }
}
