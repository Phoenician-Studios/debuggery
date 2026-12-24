package com.example.bakery;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class SignInHiddenTest {
  private final AccountStore accounts = new AccountStore();
  private final List<Account> welcomed = new ArrayList<>();
  private final SignIn signIn = new SignIn(accounts, welcomed::add);

  @Test
  void aReturningCustomerKeepsTheirOnlyAccount() {
    Account first = signIn.signIn("noor@example.com");
    Account second = signIn.signIn(" Noor@Example.com");

    assertThat(second).isEqualTo(first);
    assertThat(accounts.count()).isEqualTo(1);
  }

  @Test
  void everyNewCustomerGetsAnAccountAndAWelcome() {
    Account noor = signIn.signIn("noor@example.com");
    Account sam = signIn.signIn("sam@example.com");

    assertThat(accounts.count()).isEqualTo(2);
    assertThat(welcomed).containsExactly(noor, sam);
  }
}
