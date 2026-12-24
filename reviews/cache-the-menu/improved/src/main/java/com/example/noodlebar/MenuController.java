package com.example.noodlebar;

import java.util.List;
import java.util.Set;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** The menu that guests open with the QR code on their table. */
@RestController
public class MenuController {
  /** The languages the kitchen translates to. Everything else gets the English menu. */
  private static final Set<String> LANGUAGES = Set.of("en", "es", "vi");

  private final MenuService menus;

  public MenuController(MenuService menus) {
    this.menus = menus;
  }

  @GetMapping("/menu")
  public List<Dish> menu(
      @RequestParam(defaultValue = "en") String language,
      @RequestParam(defaultValue = "false") boolean vegetarian) {
    List<Dish> dishes = menus.menu(LANGUAGES.contains(language) ? language : "en");
    return vegetarian ? dishes.stream().filter(Dish::vegetarian).toList() : dishes;
  }
}
