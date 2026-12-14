/**
 * Auto-link plain URLs and domain names in an HTML string without modifying
 * attributes inside HTML tags (such as `<img src="https://...">`) or content
 * already wrapped in `<a>...</a>`.
 */
export function autoLinkHtml(html: string, linkStyle?: string): string {
  if (!html) return '';

  const styleAttr = linkStyle ? ` style="${linkStyle}"` : '';
  const urlRegex =
    /(https?:\/\/[^\s<>"']+)|\b((?:[a-zA-Z0-9-]+\.)+(?:com|org|net|io|co|sa|gov|edu|info|ae|me))(\/[^\s<>"']*)?/gi;

  // Split into existing <a>...</a> blocks / HTML tags (odd indices) and plain text (even indices).
  const parts = html.split(/(<a\b[^>]*>[\s\S]*?<\/a>|<[^>]+>)/gi);

  return parts
    .map((part, index) => {
      if (index % 2 === 1 || !part) return part;
      return part.replace(urlRegex, (_match, fullUrl: string | undefined, domain: string | undefined, path = '') => {
        const href = fullUrl || `https://${domain}${path}`;
        const label = fullUrl || `${domain}${path}`;
        return `<a href="${href}" target="_blank" rel="noopener noreferrer"${styleAttr}>${label}</a>`;
      });
    })
    .join('');
}

