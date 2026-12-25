import { setZXingModuleOverrides } from 'barcode-detector';

// Safari can't read QR codes by itself, so expo-camera uses this package. It would get its scanner from a
// server of someone else; this way it comes along with Forged.
// On the web, the address of the file.
const scanner: string = require('zxing-wasm/reader/zxing_reader.wasm');
setZXingModuleOverrides({
  locateFile: (file: string, folder: string) => (file.endsWith('.wasm') ? scanner : folder + file),
});

export * from 'barcode-detector';
