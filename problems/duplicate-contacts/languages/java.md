`add` returns `false` when the set already has the key. So one call checks for a duplicate and stores the key.

Without an argument, `toLowerCase` follows the default locale of the computer it runs on. In a Turkish locale, `I` becomes `ı`, a letter without a dot, and `INFO@example.com` would no longer match `info@example.com`. `Locale.ROOT` gives the same result everywhere.
