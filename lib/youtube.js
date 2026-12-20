/**
 * Utility untuk video YouTube yang ditampilkan dengan tampilan khas Mahatma Academy.
 */

const DEFAULT_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://mahatma.id';

/**
 * Mengambil ID video dari berbagai format link YouTube:
 * youtube.com/watch?v=ID, youtu.be/ID, youtube.com/shorts/ID, youtube.com/embed/ID, youtube.com/live/ID, atau ID langsung.
 */
export function getYoutubeId(input) {
  if (!input || typeof input !== 'string') return null;
  const value = input.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(value)) return value;

  try {
    const url = new URL(value.startsWith('http') ? value : `https://${value}`);
    const host = url.hostname.replace(/^www\.|^m\./, '');

    if (host === 'youtu.be') {
      const id = url.pathname.split('/')[1];
      return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      const v = url.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

      const parts = url.pathname.split('/').filter(Boolean);
      const marker = parts.findIndex(p => ['shorts', 'embed', 'live', 'v'].includes(p));
      if (marker !== -1 && /^[a-zA-Z0-9_-]{11}$/.test(parts[marker + 1] || '')) {
        return parts[marker + 1];
      }
    }
  } catch {
    return null;
  }

  return null;
}

export function isYoutubeShort(input) {
  return typeof input === 'string' && input.includes('/shorts/');
}

/** Thumbnail resolusi tinggi. maxresdefault tidak selalu ada, jadi pakai onError ke hqdefault. */
export function getYoutubeThumb(id, quality = 'maxresdefault') {
  if (!id) return '';
  return `https://i.ytimg.com/vi/${id}/${quality}.jpg`;
}

export function getYoutubeEmbedUrl(id, { autoplay = true } = {}) {
  const params = new URLSearchParams({
    autoplay: autoplay ? '1' : '0',
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    color: 'white',
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function getVideoPath(id) {
  return `/video/${id}`;
}

export function getVideoAbsoluteUrl(id) {
  return `${DEFAULT_SITE_URL}/video/${id}`;
}
