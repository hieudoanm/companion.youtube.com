import { describe, expect, it } from 'vitest';

import { isYouTubeUrl } from './pages';

describe('isYouTubeUrl', () => {
  it('matches youtube.com and subdomains', () => {
    expect(isYouTubeUrl('https://youtube.com/chat/abc')).toBe(true);
    expect(isYouTubeUrl('https://youtube.com/')).toBe(true);
    expect(isYouTubeUrl('https://www.youtube.com/new')).toBe(true);
  });

  it('rejects other hosts and invalid URLs', () => {
    expect(isYouTubeUrl('https://example.com/')).toBe(false);
    expect(isYouTubeUrl('https://notyoutube.com/')).toBe(false);
    expect(isYouTubeUrl('https://youtube.com.evil.com/')).toBe(false);
    expect(isYouTubeUrl('not a url')).toBe(false);
  });
});
