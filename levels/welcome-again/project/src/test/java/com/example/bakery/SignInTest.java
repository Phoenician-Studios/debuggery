package com.example.bakery;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class SignInTest {
  @Test
  void aReturningCustomerIsWelcomedOnlyOnce() {
    List<Account> welcomed = new ArrayList<>();
    SignIn signIn = new SignIn(new AccountStore(), welcomed::add);

    signIn.signIn("noor@example.com");
    signIn.signIn("noor@example.com");

    assertThat(welcomed).hasSize(1);
  }
}
