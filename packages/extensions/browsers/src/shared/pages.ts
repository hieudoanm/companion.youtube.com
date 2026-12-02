const YOUTUBE_HOST = /(^|\.)(youtube\.com|youtu\.be)$/;

export const isYouTubeUrl = (url: string): boolean => {
  try {
    return YOUTUBE_HOST.test(new URL(url).hostname);
  } catch {
    return false;
  }
};

export type PageKind = 'shorts' | 'watch' | 'feed' | 'other';

export const pageKind = (url: string): PageKind => {
  try {
    const { pathname } = new URL(url);
    if (pathname === '/shorts' || pathname.startsWith('/shorts/')) {
      return 'shorts';
    }
    if (pathname === '/watch') {
      return 'watch';
    }
    if (
      pathname === '/' ||
      pathname === '/feed' ||
      pathname.startsWith('/feed/')
    ) {
      return 'feed';
    }
    return 'other';
  } catch {
    return 'other';
  }
};

/** Query params that turn a /watch URL into a playlist queue. */
export const PLAYLIST_PARAMS = ['list', 'index'] as const;

/**
 * Return `url` with playlist params removed, or null when there is nothing
 * to strip. Only touches `list`/`index` — every other param (v, t, feature,
 * pp, …) is preserved.
 */
export const stripPlaylistParams = (url: string): string | null => {
  try {
    const parsed = new URL(url);
    const params = parsed.searchParams;
    if (!params.has('list')) return null;
    for (const key of PLAYLIST_PARAMS) params.delete(key);
    parsed.search = params.toString();
    return parsed.toString();
  } catch {
    return null;
  }
};
