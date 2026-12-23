import type { User } from '@supabase/supabase-js';

export type LoginName = { firstName: string; lastName: string };

/** Same limit as the name columns in Supabase. */
export const NAME_MAX = 50;

/**
 * Apple gives the name to the app, not to Supabase, and only at the very first login. It is kept
 * here too, because the onboarding opens before Supabase has stored it.
 */
let appleName: LoginName | null = null;

export function rememberAppleName(name: LoginName | null) {
  appleName = name;
}

const text = (value: unknown) => (typeof value === 'string' ? value.trim().slice(0, NAME_MAX) : '');

/** The name that came along with a Google or Apple login; empty parts when it didn't. */
export function nameFromLogin(user: User | undefined): LoginName {
  if (appleName && user?.app_metadata.providers?.includes('apple')) return appleName;

  const data = user?.user_metadata ?? {};
  const firstName = text(data.given_name);
  const lastName = text(data.family_name);
  if (firstName || lastName) return { firstName, lastName };

  // Google only passes the full name: the first word is the first name, the rest the last name.
  const [first = '', ...rest] = text(data.full_name ?? data.name).split(/\s+/);
  return { firstName: first, lastName: rest.join(' ') };
}
