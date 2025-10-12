export function generateGameUrl(
  gameUrl: string,
  hashToken: string,
  prefLang: string = 'pt-BR',
  exitUrl?: string,
): string {
  const url = `${gameUrl}?token="${hashToken}"&prefLang="${prefLang}"`;
  return `${url}${exitUrl ? `&exitUrl="${exitUrl}"` : ''}`;
}
