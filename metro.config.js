// Only here for the web version of Forged; iPhone and Android build exactly as without this file.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

/** Packages that crash or fall short in a browser, and what the web version uses instead. */
const WEB_VERSIONS = {
  'expo-notifications': 'web/expo-notifications.ts',
  'expo-file-system': 'web/expo-file-system.ts',
  'barcode-detector': 'web/barcode-detector.ts',
};

// The QR scanner of the web version (web/barcode-detector.ts).
config.resolver.assetExts.push('wasm');

config.resolver.resolveRequest = (context, name, platform) => {
  const file = platform === 'web' && WEB_VERSIONS[name];
  // Our replacement itself may ask for the real package.
  if (file && context.originModulePath !== path.join(__dirname, file)) {
    return { type: 'sourceFile', filePath: path.join(__dirname, file) };
  }
  return context.resolveRequest(context, name, platform);
};

module.exports = config;
