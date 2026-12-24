package com.example.bakery;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class AccountStore {
  private final List<Account> accounts = new ArrayList<>();

  /** The oldest account with this address, if there is one. */
  public Optional<Account> findByEmail(String email) {
    return accounts.stream().filter(account -> account.email().equals(email)).findFirst();
  }

  /** Keeps one account for each address. */
  public Account save(String email) {
    Optional<Account> existing = findByEmail(email);
    if (existing.isPresent()) {
      return existing.get();
    }
    Account account = new Account(accounts.size() + 1, email);
    accounts.add(account);
    return account;
  }

  public int count() {
    return accounts.size();
  }
}
