package com.example.noodlebar;

/** A dish on the menu, with its name in the guest's language. */
public record Dish(int id, String name, int priceCents, boolean vegetarian) {}
