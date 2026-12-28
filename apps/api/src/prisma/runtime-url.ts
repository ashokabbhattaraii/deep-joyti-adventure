// Vercel instances can hold session slots while idle. Runtime queries use
// unnamed statements and do not require a persistent database session.
export function runtimeUrl(raw: string, vercel: boolean): string {
  if (!vercel) return raw;
  const url = new URL(raw);
  if (
    ['postgres:', 'postgresql:'].includes(url.protocol) &&
    url.hostname.endsWith('.pooler.supabase.com') &&
    (!url.port || url.port === '5432')
  ) {
    url.port = '6543';
    return url.href;
  }
  return raw;
}
