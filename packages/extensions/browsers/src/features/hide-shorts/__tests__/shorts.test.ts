import { describe, expect, it } from 'vitest';

import { HIDDEN_ATTR, isShortsHref, sweepShorts } from '../shorts';

const mount = (html: string): void => {
  document.body.innerHTML = html;
};

describe('isShortsHref', () => {
  it('matches relative and absolute shorts hrefs', () => {
    expect(isShortsHref('/shorts/abc')).toBe(true);
    expect(isShortsHref('/shorts')).toBe(true);
    expect(isShortsHref('https://www.youtube.com/shorts/abc')).toBe(true);
    expect(isShortsHref('https://m.youtube.com/shorts/abc')).toBe(true);
  });

  it('rejects non-shorts hrefs', () => {
    expect(isShortsHref('/watch?v=abc')).toBe(false);
    expect(isShortsHref('https://example.com/shorts/abc')).toBe(false);
    expect(isShortsHref(null)).toBe(false);
    expect(isShortsHref('')).toBe(false);
  });
});

describe('sweepShorts', () => {
  it('hides feed items that link to shorts', () => {
    mount(`
      <ytd-rich-item-renderer>
        <a href="https://www.youtube.com/shorts/xyz">short</a>
      </ytd-rich-item-renderer>
      <ytd-rich-item-renderer>
        <a href="/watch?v=normal">normal</a>
      </ytd-rich-item-renderer>`);

    expect(sweepShorts()).toBe(1);

    const items = document.querySelectorAll('ytd-rich-item-renderer');
    expect(items[0].hasAttribute(HIDDEN_ATTR)).toBe(true);
    expect(items[0].getAttribute('style')).toContain('display: none');
    expect(items[1].hasAttribute(HIDDEN_ATTR)).toBe(false);
  });

  it('hides the sidebar Shorts entry', () => {
    mount(`
      <ytd-mini-guide-entry-renderer>
        <a href="/shorts/featured">Shorts</a>
      </ytd-mini-guide-entry-renderer>
      <ytd-mini-guide-entry-renderer>
        <a href="/feed/subscriptions">Subscriptions</a>
      </ytd-mini-guide-entry-renderer>`);

    expect(sweepShorts()).toBe(1);
    const entries = document.querySelectorAll('ytd-mini-guide-entry-renderer');
    expect(entries[0].hasAttribute(HIDDEN_ATTR)).toBe(true);
    expect(entries[1].hasAttribute(HIDDEN_ATTR)).toBe(false);
  });

  it('hides reel shelves even without matching links', () => {
    mount('<ytd-reel-shelf-renderer></ytd-reel-shelf-renderer>');
    expect(sweepShorts()).toBe(1);
  });

  it('is idempotent across repeated sweeps', () => {
    mount(`
      <ytd-grid-video-renderer>
        <a href="/shorts/abc">short</a>
      </ytd-grid-video-renderer>`);

    expect(sweepShorts()).toBe(1);
    expect(sweepShorts()).toBe(0);
  });

  it('hides only the closest item, not ancestor shelves', () => {
    mount(`
      <ytd-rich-shelf-renderer>
        <ytd-rich-item-renderer>
          <a href="/shorts/abc">short</a>
        </ytd-rich-item-renderer>
        <ytd-rich-item-renderer>
          <a href="/watch?v=keep">keep</a>
        </ytd-rich-item-renderer>
      </ytd-rich-shelf-renderer>`);

    sweepShorts();
    const shelf = document.querySelector('ytd-rich-shelf-renderer');
    expect(shelf?.hasAttribute(HIDDEN_ATTR)).toBe(false);
    const items = document.querySelectorAll('ytd-rich-item-renderer');
    expect(items[0].hasAttribute(HIDDEN_ATTR)).toBe(true);
    expect(items[1].hasAttribute(HIDDEN_ATTR)).toBe(false);
  });
});
