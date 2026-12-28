import { File, Paths } from 'expo-file-system';

/** Opens the share sheet of the phone, to keep the file or send it to another app. */
export async function shareCsv(name: string, content: string) {
  // In the cache, which the system empties by itself: Android may still be reading it after this is done.
  const file = new File(Paths.cache, name);
  await file.write(content);
  // Only loaded here: a build of the app from before this package would stop at the import.
  const { shareAsync } = await import('expo-sharing');
  await shareAsync(file.uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text', dialogTitle: name });
}
