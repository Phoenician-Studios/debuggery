package com.example.noodlebar;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** The menu that guests open with the QR code on their table. */
@RestController
public class MenuController {
  private final MenuService menus;

  public MenuController(MenuService menus) {
    this.menus = menus;
  }

  @GetMapping("/menu")
  public List<Dish> menu(
      @RequestParam(defaultValue = "en") String language,
      @RequestParam(defaultValue = "false") boolean vegetarian) {
    List<Dish> dishes = menus.menu(language);
    return vegetarian ? dishes.stream().filter(Dish::vegetarian).toList() : dishes;
  }
}
