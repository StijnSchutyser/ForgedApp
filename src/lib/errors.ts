import { isAuthError } from '@supabase/supabase-js';

/** Shown when a table, column or function is missing in Supabase; the user can't do anything about that. */
export const NOT_NOW = 'Dit lukt nu niet. Probeer het later opnieuw.';

const OFFLINE = 'Geen verbinding. Controleer je internet en probeer het opnieuw.';

/** The answers of Supabase Auth, by their code. */
const AUTH_ERRORS: Record<string, string> = {
  invalid_credentials: 'Dit e-mailadres en wachtwoord horen niet bij elkaar. Kijk ze na of kies een nieuw wachtwoord.',
  email_not_confirmed: 'Je e-mailadres is nog niet bevestigd. Tik op de knop in de mail die we je stuurden.',
  user_already_exists: 'Er is al een account met dit e-mailadres. Log in of kies een nieuw wachtwoord.',
  email_exists: 'Er is al een account met dit e-mailadres. Log in of kies een nieuw wachtwoord.',
  email_address_invalid: 'Vul een geldig e-mailadres in, bijvoorbeeld naam@voorbeeld.be.',
  validation_failed: 'Vul een geldig e-mailadres in, bijvoorbeeld naam@voorbeeld.be.',
  email_address_not_authorized: 'Naar dit e-mailadres kunnen we nog geen mails sturen.',
  weak_password: 'Dit wachtwoord is te makkelijk te raden. Kies een langer wachtwoord met letters en cijfers.',
  same_password: 'Dit is je huidige wachtwoord. Kies een ander wachtwoord.',
  over_email_send_rate_limit: 'We stuurden je net al een mail. Wacht enkele minuten en probeer het opnieuw.',
  over_request_rate_limit: 'Je hebt het te vaak na elkaar geprobeerd. Wacht enkele minuten en probeer het opnieuw.',
  otp_expired: 'Deze link is verlopen of al gebruikt. Vraag een nieuwe aan.',
  session_expired: 'Je bent uitgelogd. Log opnieuw in.',
  session_not_found: 'Je bent uitgelogd. Log opnieuw in.',
  user_banned: 'Dit account is geblokkeerd.',
  signup_disabled: 'Een nieuw account maken kan nu niet. Probeer het later opnieuw.',
};

/** The code of an error of Supabase Auth, or undefined for any other error. */
export function authErrorCode(error: unknown) {
  return isAuthError(error) ? error.code : undefined;
}

/**
 * What to tell the user about an error. Messages of our own are already written for them; those of
 * Supabase, the network or the phone are technical and in English, so those get a text from here.
 */
export function errorText(error: unknown, fallback = 'Er ging iets mis. Probeer het opnieuw.') {
  if (isAuthError(error)) {
    // No status: the request never got an answer.
    if (!error.status) return OFFLINE;
    return AUTH_ERRORS[error.code ?? ''] ?? fallback;
  }
  const own = error instanceof Error && error.name === 'Error' && !('code' in error);
  return own ? error.message : fallback;
}
