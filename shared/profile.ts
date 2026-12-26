import { z } from 'zod/mini';

/** The avatars to pick from, in the order they're offered. Each one is a file in `web/public/avatars`. */
export const avatarIds = [
  'planet',
  'rocket',
  'moon',
  'astronaut',
  'sun',
  'comet',
  'earth',
  'satellite',
  'telescope',
  'flying-saucer',
  'black-hole',
  'asteroid',
] as const;

export type AvatarId = (typeof avatarIds)[number];

/** For players who haven't picked one, or whose pick isn't in the set any more. */
const defaultAvatar: AvatarId = 'planet';

export const avatarOrDefault = (saved: string | null): AvatarId =>
  avatarIds.find((id) => id === saved) ?? defaultAvatar;

export const maxNameLength = 30;

/** At least one character that a person can see. Without it the header would have an empty button. */
const visibleCharacter = /[^\s\p{Default_Ignorable_Code_Point}]/u;
/** Line breaks, control characters, and the ones that change which way the text runs. */
const unwantedCharacter = /[\p{Cc}\p{Zl}\p{Zp}\p{Bidi_Control}]/u;

const nameSchema = z.string().check(
  z.trim(),
  // Counted in code points, because `length` counts most emoji as two.
  z.refine((name) => [...name].length <= maxNameLength),
  z.refine((name) => visibleCharacter.test(name) && !unwantedCharacter.test(name)),
);

/** What a browser sends to `POST /api/account/profile`. */
export const profileSchema = z.object({
  /** Null to go by the name from GitHub or Google. */
  chosenName: z.nullable(nameSchema),
  avatar: z.enum(avatarIds),
});

export type Profile = z.infer<typeof profileSchema>;
