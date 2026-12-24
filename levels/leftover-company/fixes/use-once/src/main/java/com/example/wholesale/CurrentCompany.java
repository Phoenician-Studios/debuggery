package com.example.wholesale;

/** The company that the current request was made for, or null for a visitor. */
public final class CurrentCompany {
  private static final ThreadLocal<String> ID = new ThreadLocal<>();

  private CurrentCompany() {}

  public static void set(String companyId) {
    ID.set(companyId);
  }

  public static String id() {
    String companyId = ID.get();
    ID.remove();
    return companyId;
  }

  public static void clear() {
    ID.remove();
  }
}
