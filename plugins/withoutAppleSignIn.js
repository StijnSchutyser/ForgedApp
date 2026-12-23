const { withEntitlementsPlist } = require('expo/config-plugins');

/**
 * Expo adds "Sign in with Apple" to every app that has expo-apple-authentication, also with
 * usesAppleSignIn off. With it, even a build for the simulator needs a certificate from Apple.
 * This takes it out again as long as usesAppleSignIn in app.json is false.
 */
module.exports = (config) =>
  withEntitlementsPlist(config, (mod) => {
    if (!mod.ios?.usesAppleSignIn) delete mod.modResults['com.apple.developer.applesignin'];
    return mod;
  });
