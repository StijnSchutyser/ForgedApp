import * as AppleAuthentication from 'expo-apple-authentication';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { NOT_NOW } from '../lib/errors';
import { isDatabaseBehind, supabase } from '../lib/supabase';
import { deleteAvatarFiles } from '../profile/profileApi';
import { NAME_MAX, rememberAppleName } from './loginName';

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

  if (Platform.OS === 'web') {
    // Safari blocks the popup, so the whole page goes to Google and comes back on auth/callback.
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } });
    if (error) throw error;
    return;
  }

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
  // Someone who presses Cancel at Google comes back with this.
  if (params.get('error') === 'access_denied' && !params.get('error_code')) throw new AuthCancelled();
  if (errorDescription) throw new Error('Inloggen is niet gelukt. Probeer het opnieuw.');

  const code = params.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return;
  }

  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (!access_token || !refresh_token) throw new Error('Inloggen is niet gelukt. Probeer het opnieuw.');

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

  if (!credential.identityToken) throw new Error('Inloggen met Apple is niet gelukt. Probeer het opnieuw.');

  // Apple only shares the name on the very first login. Remember it before signing in, so the
  // onboarding has it right away, and save it afterwards.
  const firstName = credential.fullName?.givenName?.trim().slice(0, NAME_MAX) ?? '';
  const lastName = credential.fullName?.familyName?.trim().slice(0, NAME_MAX) ?? '';
  const hasName = !!(firstName || lastName);
  rememberAppleName(hasName ? { firstName, lastName } : null);

  const { error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
  });
  if (error) throw error;

  if (hasName) {
    await supabase.auth.updateUser({
      data: {
        full_name: [firstName, lastName].filter(Boolean).join(' '),
        given_name: firstName,
        family_name: lastName,
      },
    });
  }
}

export async function signOut() {
  rememberAppleName(null);
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Permanently deletes the signed-in user's account: profile photos, profile and login.
 * Cannot be undone. Needs the delete_own_account function in Supabase
 * (supabase/migrations/20261220000000_delete_own_account.sql).
 */
export async function deleteAccount(userId: string) {
  // 1. Profile photos in avatars/<user id>/ (the database can't remove storage files itself).
  await deleteAvatarFiles(userId);

  // 2. The account itself; the profile row is removed with it.
  const { error } = await supabase.rpc('delete_own_account');
  if (error) {
    if (isDatabaseBehind(error)) {
      throw new Error(`${NOT_NOW} Je account is niet verwijderd.`);
    }
    throw error;
  }

  rememberAppleName(null);
  // 3. Forget the session on this device. "local": the account no longer exists on the server.
  await supabase.auth.signOut({ scope: 'local' });
}
