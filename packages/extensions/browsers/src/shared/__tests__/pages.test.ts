import { describe, expect, it } from 'vitest';

import { isYouTubeUrl, pageKind, stripPlaylistParams } from '../pages';

describe('isYouTubeUrl', () => {
  it('accepts youtube.com hosts', () => {
    expect(isYouTubeUrl('https://www.youtube.com/watch?v=abc')).toBe(true);
    expect(isYouTubeUrl('https://youtube.com/')).toBe(true);
    expect(isYouTubeUrl('https://m.youtube.com/shorts/xyz')).toBe(true);
    expect(isYouTubeUrl('https://music.youtube.com/watch?v=abc')).toBe(true);
  });

  it('rejects non-YouTube URLs', () => {
    expect(isYouTubeUrl('https://example.com/watch?v=abc')).toBe(false);
    expect(isYouTubeUrl('https://notyoutube.com/')).toBe(false);
    expect(isYouTubeUrl('not a url')).toBe(false);
  });
});

describe('pageKind', () => {
  it('detects shorts pages', () => {
    expect(pageKind('https://www.youtube.com/shorts/abc123')).toBe('shorts');
    expect(pageKind('https://www.youtube.com/shorts')).toBe('shorts');
    expect(pageKind('https://m.youtube.com/shorts/abc')).toBe('shorts');
  });

  it('detects watch pages', () => {
    expect(pageKind('https://www.youtube.com/watch?v=abc')).toBe('watch');
    expect(pageKind('https://www.youtube.com/watch?v=abc&list=PL123')).toBe(
      'watch'
    );
  });

  it('detects feed pages', () => {
    expect(pageKind('https://www.youtube.com/')).toBe('feed');
    expect(pageKind('https://youtube.com')).toBe('feed');
    expect(pageKind('https://www.youtube.com/feed/subscriptions')).toBe('feed');
    expect(pageKind('https://www.youtube.com/feed/trending')).toBe('feed');
    expect(pageKind('https://m.youtube.com/')).toBe('feed');
  });

  it('returns other for everything else', () => {
    expect(pageKind('https://www.youtube.com/shortened')).toBe('other');
    expect(pageKind('https://www.youtube.com/results?search_query=x')).toBe(
      'other'
    );
    expect(pageKind('garbage')).toBe('other');
  });
});

describe('stripPlaylistParams', () => {
  it('removes list and index params', () => {
    const out = stripPlaylistParams(
      'https://www.youtube.com/watch?v=abc&list=PL123&index=4&t=10'
    );
    expect(out).toBe('https://www.youtube.com/watch?v=abc&t=10');
  });

  it('returns null when there is no list param', () => {
    expect(stripPlaylistParams('https://www.youtube.com/watch?v=abc')).toBe(
      null
    );
    expect(stripPlaylistParams('https://www.youtube.com/')).toBe(null);
  });

  it('keeps unrelated params untouched', () => {
    const out = stripPlaylistParams(
      'https://www.youtube.com/watch?v=abc&list=RDMM&feature=share&pp=xyz'
    );
    expect(out).toBe(
      'https://www.youtube.com/watch?v=abc&feature=share&pp=xyz'
    );
  });

  it('returns null for invalid URLs', () => {
    expect(stripPlaylistParams('not a url')).toBe(null);
  });
});
