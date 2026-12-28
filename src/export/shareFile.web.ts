/** On a phone the share sheet, like in the app; on a computer the file is downloaded. Call it right from a tap. */
export async function shareCsv(name: string, content: string) {
  const file = new File([content], name, { type: 'text/csv' });
  const phone = window.matchMedia('(pointer: coarse)').matches;
  if (phone && navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file] });
    } catch (error) {
      // The user closed the sheet. Anything else: download it instead.
      if ((error as Error).name === 'AbortError') return;
    }
  }
  download(file);
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  // Not right away: Safari still has to read it.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
