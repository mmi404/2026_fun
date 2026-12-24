/** Getting the card out of the page. Every failure has a plainer way behind it. */

export function save(file: File): void {
  const url = URL.createObjectURL(file);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = file.name;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

export async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Must be called straight from the tap, with the picture already made: phones refuse a share sheet
 * opened after waiting. Resolves to what still needs doing by hand.
 */
export function send(file: File | undefined, text: string, url: string): Promise<'done' | 'fallback'> {
  const data: ShareData = { text: `${text}\n${url}` };
  if (file && navigator.canShare?.({ files: [file] })) data.files = [file];
  if (!navigator.share) return Promise.resolve('fallback');
  return navigator.share(data).then(
    () => 'done',
    (error: unknown) => ((error as Error)?.name === 'AbortError' ? 'done' : 'fallback'),
  );
}
