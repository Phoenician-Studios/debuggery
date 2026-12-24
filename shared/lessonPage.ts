import { z } from 'zod/mini';

/** The address of a lesson that has a page of its own, such as `/lessons/java-arrays`. */
export const lessonPageSchema = z
  .string()
  .check(z.maxLength(120), z.regex(/^\/lessons\/[a-z0-9-]+$/));
