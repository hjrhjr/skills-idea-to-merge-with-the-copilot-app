export type Bookmark = {
  url: string;
  slug: string;
};

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const SLUG_PATTERN = /^mona-[0-9A-Za-z]{4,12}$/;

export function normalizeUrl(value: string): string {
  const input = value.trim();
  if (!input) {
    throw new TypeError('A URL is required.');
  }

  const hasProtocol = /^[A-Za-z][A-Za-z\d+.-]*:\/\//.test(input);
  const candidate = hasProtocol ? input : `https://${input}`;
  const url = new URL(candidate);

  if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
    throw new TypeError('Enter an HTTP or HTTPS URL.');
  }

  return url.href;
}

function parseBookmark(value: unknown): Bookmark | null {
  if (!value || typeof value !== 'object') {
    return null;
  }

  const candidate = value as Record<string, unknown>;
  if (
    typeof candidate.url !== 'string' ||
    typeof candidate.slug !== 'string' ||
    !SLUG_PATTERN.test(candidate.slug)
  ) {
    return null;
  }

  try {
    return {
      url: normalizeUrl(candidate.url),
      slug: candidate.slug,
    };
  } catch {
    return null;
  }
}

export function loadBookmarks(value: string | null): Bookmark[] {
  if (!value?.trim()) {
    return [];
  }

  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .map(parseBookmark)
      .filter((bookmark): bookmark is Bookmark => bookmark !== null);
  } catch {
    return [];
  }
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url} :: ${bookmark.slug}`;
}

export function generateSlug(
  randomBytes: Uint8Array = crypto.getRandomValues(new Uint8Array(4)),
): string {
  const encoded = Array.from(randomBytes, (byte) => BASE62[byte % BASE62.length]).join('');
  return `mona-${encoded.slice(0, 4).padEnd(4, '0')}`;
}
