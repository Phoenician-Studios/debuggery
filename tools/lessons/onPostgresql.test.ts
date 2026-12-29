import { describe, expect, it } from 'vitest';
import { jdbcUrlOf } from './checkers/onPostgresql.ts';

describe('jdbcUrlOf', () => {
  it('moves the user and the password to the end', () => {
    expect(jdbcUrlOf('postgres://ana:p%40ss@localhost:5432/lesson')).toBe(
      'jdbc:postgresql://localhost:5432/lesson?user=ana&password=p%40ss',
    );
  });

  it('leaves out a password that isn’t there', () => {
    expect(jdbcUrlOf('postgres://ana@localhost:5439/lesson')).toBe(
      'jdbc:postgresql://localhost:5439/lesson?user=ana',
    );
  });

  it('keeps the options of the connection', () => {
    expect(jdbcUrlOf('postgres://ana@db.example:5432/lesson?sslmode=verify-full')).toBe(
      'jdbc:postgresql://db.example:5432/lesson?sslmode=verify-full&user=ana',
    );
  });
});
