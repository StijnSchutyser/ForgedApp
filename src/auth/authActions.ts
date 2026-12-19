import * as AppleAuthentication from 'expo-apple-authentication';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from '../lib/supabase';

// Closes the browser popup correctly when the app comes back from a login page.
WebBrowser.maybeCompleteAuthSession();

/** Thrown when the user closes a login window themselves; not shown as an error. */
export class AuthCancelled extends Error {}

export async function signInWithEmail(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

/**
 * Returns true when the user still has to confirm their email address.
 * The link in the confirmation email opens the app on auth/confirm and signs the user in.
 */
export async function signUpWithEmail(email: string, password: string): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: Linking.createURL('auth/confirm') },
  });
  if (error) throw error;
  return data.session === null;
}

/**
 * Google login through the browser. Works in Expo Go; the redirect URL
 * (exp://… in Expo Go, forged://… in a real build) must be allowed in Supabase.
 */
export async function signInWithGoogle() {
  const redirectTo = Linking.createURL('auth/callback');

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') throw new AuthCancelled();

  await createSessionFromUrl(result.url);
}

/** True when a link contains a login result from Supabase (tokens, a code or an error). */
export function hasAuthResult(url: string) {
  return /[?#&](access_token|code|error|error_description)=/.test(url);
}

/** Reads the tokens Supabase put in a link (login or password reset) and signs the user in. */
export async function createSessionFromUrl(url: string) {
  // Supabase puts the result in the query (?code=) or in the fragment (#access_token=).
  const [beforeHash, hash = ''] = url.split('#');
  const query = beforeHash.split('?')[1] ?? '';
  const params = new URLSearchParams(query);
  new URLSearchParams(hash).forEach((value, key) => params.set(key, value));

  const errorDescription = params.get('error_description') ?? params.get('error');
  if (errorDescription) throw new Error(errorDescription);

  const code = params.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return;
  }

  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (!access_token || !refresh_token) throw new Error('Geen inloggegevens ontvangen.');

  const { error } = await supabase.auth.setSession({ access_token, refresh_token });
  if (error) throw error;
}

/**
 * Sends the "reset your password" email. The link in it opens the app on the
 * reset-password screen (exp://… in Expo Go, forged://… in a real build).
 */
export async function sendPasswordReset(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: Linking.createURL('reset-password'),
  });
  if (error) throw error;
}

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

/** Native Sign in with Apple (iOS only). */
export async function signInWithApple() {
  let credential: AppleAuthentication.AppleAuthenticationCredential;
  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') throw new AuthCancelled();
    throw e;
  }

  if (!credential.identityToken) throw new Error('Apple gaf geen identiteitstoken terug.');

  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
  });
  if (error) throw error;

  // Apple only shares the name on the very first login, so save it right away.
  if (credential.fullName?.givenName || credential.fullName?.familyName) {
    const fullName = [credential.fullName.givenName, credential.fullName.familyName]
      .filter(Boolean)
      .join(' ');
    await supabase.auth.updateUser({ data: { full_name: fullName } });
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
