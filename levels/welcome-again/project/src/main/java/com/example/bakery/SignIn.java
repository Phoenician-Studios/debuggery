package com.example.bakery;

import java.util.Locale;
import java.util.Optional;

/** Signs people in with a link sent to their email address. There are no passwords. */
public class SignIn {
  private final AccountStore accounts;
  private final Mailer mailer;

  public SignIn(AccountStore accounts, Mailer mailer) {
    this.accounts = accounts;
    this.mailer = mailer;
  }

  /** The account for this address. Somebody new gets one, and an email to welcome them. */
  public Account signIn(String typed) {
    String email = typed.strip().toLowerCase(Locale.ROOT);
    Optional<Account> existing = accounts.findByEmail(email);
    // @probe existing "account found": existing
    Account account = existing.orElse(createAccount(email)); // @fault
    // @probe count "account used, accounts stored": account.number() + ", " + accounts.count()
    return account;
  }

  private Account createAccount(String email) {
    Account account = accounts.save(email);
    mailer.sendWelcome(account);
    return account;
  }
}
