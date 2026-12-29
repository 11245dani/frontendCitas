export async function shareContent(data: { title: string; text: string; url?: string }): Promise<'shared' | 'copied' | 'failed'> {
  if (navigator.share) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch {
      return 'failed';
    }
  }

  try {
    const fallbackText = [data.title, data.text, data.url].filter(Boolean).join('\n');
    await navigator.clipboard.writeText(fallbackText);
    return 'copied';
  } catch {
    return 'failed';
  }
}