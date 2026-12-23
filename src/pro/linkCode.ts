/** In front of the code in the QR code, so the scanner recognises ours. Capitals keep the QR code small. */
const PREFIX = 'FORGED:';
/** The characters create_link_code() in Supabase uses. */
const CODE = /^[2-9A-HJ-NP-Z]{8}$/;

export const CODE_LENGTH = 8;

export const qrText = (code: string) => PREFIX + code;

/** "K7QF2MXP" -> "K7QF 2MXP", easier to read out. */
export const readableCode = (code: string) => `${code.slice(0, 4)} ${code.slice(4)}`;

/** The code from a scanned QR code; null when it isn't one of ours. */
export function codeFromQr(text: string): string | null {
  return text.startsWith(PREFIX) ? parseCode(text.slice(PREFIX.length)) : null;
}

/** The code as someone typed it, with or without spaces and capitals; null when it can't be right. */
export function parseCode(text: string): string | null {
  const code = text.replace(/[\s-]/g, '').toUpperCase();
  return CODE.test(code) ? code : null;
}
