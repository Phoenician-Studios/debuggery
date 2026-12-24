package com.example.climbing;

/** A member of the climbing gym, as we store them and as their profile page gets them. */
public class Member {
  private String email;
  private String displayName;
  private String city;
  private String plan;
  private int guestPasses;

  public String getEmail() {
    return email;
  }

  public void setEmail(String email) {
    this.email = email;
  }

  public String getDisplayName() {
    return displayName;
  }

  public void setDisplayName(String displayName) {
    this.displayName = displayName;
  }

  public String getCity() {
    return city;
  }

  public void setCity(String city) {
    this.city = city;
  }

  public String getPlan() {
    return plan;
  }

  public void setPlan(String plan) {
    this.plan = plan;
  }

  public int getGuestPasses() {
    return guestPasses;
  }

  public void setGuestPasses(int guestPasses) {
    this.guestPasses = guestPasses;
  }
}
