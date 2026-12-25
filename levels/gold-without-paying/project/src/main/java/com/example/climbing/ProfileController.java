package com.example.climbing;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The gateway checks who is signed in and passes their email address on in a header. */
@RestController
@RequestMapping("/me")
public class ProfileController {
  private final Profiles profiles;

  public ProfileController(Profiles profiles) {
    this.profiles = profiles;
  }

  @GetMapping
  public Member show(@RequestHeader("X-Member") String email) {
    return profiles.find(email);
  }

  /**
   * The page gets the member from here, has a box for the display name and one for the city, and
   * sends the whole member back.
   */
  @PutMapping
  public Member update(
      @RequestHeader("X-Member") String email, @RequestBody Member changes) {
    return profiles.update(email, changes);
  }
}
