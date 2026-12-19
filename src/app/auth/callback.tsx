import { Redirect } from 'expo-router';

/**
 * Google login returns to forged://auth/callback. The login code handles the result
 * itself; this route only exists so the router doesn't show "page not found" for that link.
 */
export default function AuthCallback() {
  return <Redirect href="/" />;
}
