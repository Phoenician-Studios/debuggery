import { z } from 'zod/mini';

/**
 * A page of this site that signing in can come back to. It ends up in a cookie and in a redirect, so
 * it has to start like one of our own addresses and can't hold anything that ends either of them.
 */
export const returnAddressSchema = z
  .string()
  .check(
    z.maxLength(200),
    z.regex(
      /^\/(?:(?:incidents|reviews|labs|problems|paths)\/[a-z0-9-]+|(?:lessons|dsa|big-o)\/[a-z0-9-]+(?:#[a-z]+)?|#\/[\w\-./?=&+%*]*)?$/,
    ),
  );
